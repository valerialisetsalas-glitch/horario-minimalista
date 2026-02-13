import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Database } from '../types';
import type { Session } from '@supabase/supabase-js';

type Schedule = Database['public']['Tables']['schedules']['Row'];
type ScheduleType = Database['public']['Tables']['schedule_types']['Row'];

export function useSchedule(session: Session | null) {
    const [schedules, setSchedules] = useState<Schedule[]>([]);
    const [types, setTypes] = useState<ScheduleType[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (session) {
            fetchData();
        }
    }, [session]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [schedulesRes, typesRes] = await Promise.all([
                supabase.from('schedules').select('*'),
                supabase.from('schedule_types').select('*'),
            ]);

            if (schedulesRes.error) throw schedulesRes.error;
            if (typesRes.error) throw typesRes.error;

            setSchedules(schedulesRes.data || []);
            setTypes(typesRes.data || []);
        } catch (error) {
            console.error('Error fetching data:', error);
        } finally {
            setLoading(false);
        }
    };

    const addSchedule = async (schedule: Database['public']['Tables']['schedules']['Insert']) => {
        const { data, error } = await supabase.from('schedules').insert(schedule as unknown as never).select().single();
        if (error) throw error;
        setSchedules((prev) => [...prev, data]);
        return data;
    };

    const updateSchedule = async (id: string, updates: Database['public']['Tables']['schedules']['Update']) => {
        // Optimistic update
        const oldSchedules = [...schedules];
        setSchedules((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));

        try {
            const { data, error } = await supabase.from('schedules').update(updates as unknown as never).eq('id', id).select().single();
            if (error) throw error;
            // Update with confirmed data from server
            setSchedules((prev) => prev.map((s) => (s.id === id ? data : s)));
            return data;
        } catch (error) {
            // Rollback on error
            setSchedules(oldSchedules);
            throw error;
        }
    };

    const deleteSchedule = async (id: string) => {
        const { error } = await supabase.from('schedules').delete().eq('id', id);
        if (error) throw error;
        setSchedules((prev) => prev.filter((s) => s.id !== id));
    };

    const addType = async (type: Database['public']['Tables']['schedule_types']['Insert']) => {
        const { data, error } = await supabase.from('schedule_types').insert(type as unknown as never).select().single();
        if (error) throw error;
        setTypes((prev) => [...prev, data]);
        return data;
    };

    const updateType = async (id: string, updates: Database['public']['Tables']['schedule_types']['Update']) => {
        const { data, error } = await supabase.from('schedule_types').update(updates as unknown as never).eq('id', id).select().single();
        if (error) throw error;
        setTypes((prev) => prev.map((t) => (t.id === id ? data : t)));
        return data;
    };

    const deleteType = async (id: string) => {
        const { error } = await supabase.from('schedule_types').delete().eq('id', id);
        if (error) throw error;
        setTypes((prev) => prev.filter((t) => t.id !== id));
        // Also update local schedules to remove this type reference if we wanted to be optimistic, 
        // but Supabase might handle it via CASCADE or SET NULL depending on schema. 
        // Our schema says: "on delete cascade", so events will be deleted.
        // Let's reflect that locally to avoid phantom events.
        setSchedules((prev) => prev.filter(s => s.type_id !== id));
    };

    return { schedules, types, loading, addSchedule, updateSchedule, deleteSchedule, addType, updateType, deleteType, refresh: fetchData };
}
