import { useState, useRef, useEffect } from 'react';
import { startOfWeek, addDays, format } from 'date-fns';
import { es } from 'date-fns/locale';
import { DndContext, DragOverlay, useSensor, useSensors, PointerSensor, TouchSensor } from '@dnd-kit/core';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { cn } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';
import { useSchedule } from '../../hooks/useSchedule';
import { useToast } from '../../context/ToastContext';
import EventBlock from './EventBlock';
import DroppableSlot from './DroppableSlot';
import EventModal from './EventModal';
import CategoryManager from './CategoryManager';
import type { Database } from '../../types';

type Schedule = Database['public']['Tables']['schedules']['Row'];

export default function WeeklyView() {
    const { user, session } = useAuth();
    const { schedules, types, loading, addSchedule, updateSchedule, deleteSchedule, addType, updateType, deleteType, refresh } = useSchedule(session);
    const { showToast } = useToast();

    // Auto-scroll ref
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    const [modalOpen, setModalOpen] = useState(false);
    const [categoryManagerOpen, setCategoryManagerOpen] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState<Partial<Schedule> | undefined>(undefined);
    const [activeId, setActiveId] = useState<string | null>(null);
    const [filterTypeId, setFilterTypeId] = useState<string | null>(null);

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        }),
        useSensor(TouchSensor, {
            activationConstraint: {
                delay: 250,
                tolerance: 5,
            },
        })
    );

    const today = new Date();
    const weekStart = startOfWeek(today, { weekStartsOn: 1 }); // Monday

    const days = Array.from({ length: 7 }, (_, i) => {
        const date = addDays(weekStart, i);
        return {
            date,
            dayName: format(date, 'EEE', { locale: es }), // Lun
            dayNumber: format(date, 'd'), // 12
            dayValue: i + 1, // 1 for Monday, 7 for Sunday (as stored in DB)
            isToday: format(date, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd'),
        };
    });

    const hours = Array.from({ length: 24 }, (_, i) => i);

    const filteredSchedules = filterTypeId
        ? schedules.filter(s => s.type_id === filterTypeId)
        : schedules;

    // Auto-scroll logic
    useEffect(() => {
        if (!loading && schedules.length > 0 && scrollContainerRef.current) {
            const timer = setTimeout(() => {
                if (!scrollContainerRef.current) return;

                // Find earliest start time
                let minMinutes = 24 * 60;
                schedules.forEach(s => {
                    const [h, m] = s.start_time.split(':').map(Number);
                    const total = h * 60 + m;
                    if (total < minMinutes) minMinutes = total;
                });

                if (minMinutes < 24 * 60) {
                    const targetHour = Math.max(0, Math.floor(minMinutes / 60) - 1);
                    const scrollTop = targetHour * 60; // 60px per hour
                    scrollContainerRef.current.scrollTo({ top: scrollTop, behavior: 'smooth' });
                }
            }, 100); // Small delay to ensure DOM is fully rendered

            return () => clearTimeout(timer);
        }
    }, [loading, schedules.length]); // Re-run when loading finishes or schedules count changes

    const handleSlotClick = (dayValue: number, hour: number) => {
        const startTime = `${hour.toString().padStart(2, '0')}:00`;
        const endTime = `${(hour + 1).toString().padStart(2, '0')}:00`;

        setSelectedEvent({
            day_of_week: dayValue,
            start_time: startTime,
            end_time: endTime,
        });
        setModalOpen(true);
    };

    const handleEventClick = (event: Schedule) => {
        setSelectedEvent(event);
        setModalOpen(true);
    };

    const handleSave = async (eventData: any) => {
        try {
            if (!user) return;

            const payload = {
                ...eventData,
                user_id: user.id
            };

            if (selectedEvent?.id) {
                await updateSchedule(selectedEvent.id, payload);
                showToast('Evento actualizado', 'success');
            } else {
                await addSchedule(payload);
                showToast('Evento creado', 'success');
            }
            refresh();
        } catch (e) {
            console.error(e);
            showToast('Error al guardar evento', 'error');
        }
    };

    const handleAddType = async (typeData: any) => {
        if (!user) return;
        try {
            const res = await addType(typeData);
            showToast('Categoría creada', 'success');
            return res;
        } catch (e) {
            showToast('Error al crear categoría', 'error');
            throw e;
        }
    }

    const handleUpdateType = async (id: string, updates: any) => {
        if (!user) return;
        try {
            const res = await updateType(id, updates);
            showToast('Categoría actualizada', 'success');
            return res;
        } catch (e) {
            showToast('Error al actualizar categoría', 'error');
            throw e;
        }
    }

    const handleDeleteType = async (id: string) => {
        if (!user) return;
        try {
            const res = await deleteType(id);
            showToast('Categoría eliminada', 'success');
            return res;
        } catch (e) {
            showToast('Error al eliminar categoría', 'error');
            throw e;
        }
    }

    const handleDeleteSchedule = async (id: string) => {
        try {
            await deleteSchedule(id);
            showToast('Evento eliminado', 'success');
            refresh();
        } catch (e) {
            console.error(e);
            showToast('Error al eliminar evento', 'error');
        }
    };

    const handleDragStart = (event: DragStartEvent) => {
        setActiveId(event.active.id as string);
    };

    // Custom collision detection to match Google Calendar (top edge based)
    const topEdgeCollisionDetection = (args: any) => {
        const { active, droppableContainers, pointerCoordinates } = args;

        if (!active || !active.rect.current.translated || !pointerCoordinates) return [];

        // We want the horizontal position to come from the pointer (day column)
        // but the vertical position to come from the top edge of the dragged element
        const topEdgeY = active.rect.current.translated.top;
        const pointerX = pointerCoordinates.x;

        // Find droppables that contain this "top edge point"
        const collisions = droppableContainers.filter((container: any) => {
            const rect = container.rect.current;
            if (!rect) return false;

            return (
                pointerX >= rect.left &&
                pointerX <= rect.right &&
                topEdgeY >= rect.top &&
                topEdgeY <= rect.bottom
            );
        });

        return collisions.map((c: any) => ({ id: c.id }));
    };

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;

        if (!over) {
            setActiveId(null);
            return;
        }

        const activeEvent = active.data.current?.event as Schedule;
        const overData = over.data.current as { day: number; hour: number; minute?: number };

        if (!activeEvent || !overData) {
            setActiveId(null);
            return;
        }

        const [startH, startM] = activeEvent.start_time.split(':').map(Number);
        const [endH, endM] = activeEvent.end_time.split(':').map(Number);
        const durationMinutes = (endH * 60 + endM) - (startH * 60 + startM);

        const newStartHour = overData.hour;
        const newStartMinute = overData.minute || 0;
        const newStartTimeStr = `${newStartHour.toString().padStart(2, '0')}:${newStartMinute.toString().padStart(2, '0')}`;

        const newStartTotalMinutes = newStartHour * 60 + newStartMinute;
        const newEndTotalMinutes = newStartTotalMinutes + durationMinutes;
        const newEndHour = Math.floor(newEndTotalMinutes / 60);
        const newEndMinute = newEndTotalMinutes % 60;
        const newEndTimeStr = `${newEndHour.toString().padStart(2, '0')}:${newEndMinute.toString().padStart(2, '0')}`;

        if (activeEvent.day_of_week !== overData.day || activeEvent.start_time !== newStartTimeStr) {
            try {
                // Trigger update (optimistic update inside)
                const promise = updateSchedule(activeEvent.id, {
                    day_of_week: overData.day,
                    start_time: newStartTimeStr,
                    end_time: newEndTimeStr,
                });

                // Clear active ID in the same tick to batch with the state update
                setActiveId(null);
                await promise;
            } catch (e) {
                showToast('Error al mover evento', 'error');
                setActiveId(null);
            }
        } else {
            setActiveId(null);
        }
    };

    if (loading) return <div className="p-8 text-center">Cargando horario...</div>;

    const activeEventData = schedules.find(s => s.id === activeId);
    const activeEventType = activeEventData ? types.find(t => t.id === activeEventData.type_id) : undefined;

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={topEdgeCollisionDetection}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
        >
            <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-secondary">Filtrar:</span>
                    <select
                        value={filterTypeId || ''}
                        onChange={(e) => setFilterTypeId(e.target.value || null)}
                        className="rounded-md border border-border bg-background px-2 py-1 text-sm outline-none focus:ring-1 focus:ring-primary"
                    >
                        <option value="">Todos</option>
                        {types.map(t => (
                            <option key={t.id} value={t.id}>{t.label}</option>
                        ))}
                    </select>
                </div>
                <button
                    onClick={() => setCategoryManagerOpen(true)}
                    className="text-sm font-medium text-primary hover:underline underline-offset-4"
                >
                    Gestionar Categorías
                </button>
            </div>

            <div
                ref={scrollContainerRef}
                className="h-[calc(100vh-14rem)] overflow-auto bg-surface border border-border rounded-lg shadow-sm relative"
            >
                <div className="flex min-w-max">

                    {/* Time Column */}
                    <div className="sticky left-0 z-40 w-16 flex-shrink-0 flex flex-col border-r border-border bg-background shadow-[4px_0_24px_-12px_rgba(0,0,0,0.1)]">
                        <div className="sticky top-0 z-50 h-[53px] bg-background border-b border-border flex items-center justify-center font-medium text-xs text-secondary/50">
                        </div>
                        {hours.map((hour) => (
                            <div key={hour} className="h-[60px] border-b border-border/50 text-right px-2 py-1">
                                <span className="text-xs text-secondary/70 font-medium">
                                    {format(new Date().setHours(hour, 0, 0, 0), 'HH:mm')}
                                </span>
                            </div>
                        ))}
                    </div>

                    {/* Day Columns */}
                    {days.map((day) => (
                        <div
                            key={day.dayValue}
                            className="flex-1 min-w-[200px] flex flex-col border-r border-border last:border-r-0"
                        >
                            {/* Header */}
                            <div className={cn(
                                "sticky top-0 z-30 h-[53px] border-b border-border py-2 text-center transition-colors",
                                day.isToday ? "bg-primary/5 backdrop-blur-sm" : "bg-background"
                            )}>
                                <div className="text-xs font-medium text-secondary uppercase tracking-wider">{day.dayName}</div>
                                <div className={cn(
                                    "text-lg font-bold leading-none mt-0.5",
                                    day.isToday ? "text-primary" : "text-primary/70"
                                )}>
                                    {day.dayNumber}
                                </div>
                            </div>

                            {/* Slots Container */}
                            <div className="relative flex-1 group">
                                {hours.map((hour) => (
                                    <DroppableSlot
                                        key={hour}
                                        day={day.dayValue}
                                        hour={hour}
                                        onClick={() => handleSlotClick(day.dayValue, hour)}
                                    />
                                ))}

                                {filteredSchedules
                                    .filter(s => s.day_of_week === day.dayValue)
                                    .map(event => (
                                        <EventBlock
                                            key={event.id}
                                            event={event}
                                            type={types.find(t => t.id === event.type_id)}
                                            onClick={handleEventClick}
                                        />
                                    ))
                                }
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <DragOverlay dropAnimation={null}>
                {activeEventData ? (
                    <div style={{
                        opacity: 0.9,
                        pointerEvents: 'none',
                        width: '200px',
                    }}>
                        <div
                            className="rounded-md p-2 text-white shadow-2xl overflow-hidden border border-white/40 ring-2 ring-black/5"
                            style={{
                                backgroundColor: activeEventType?.color_hex || '#333333',
                                height: `${(parseInt(activeEventData.end_time.split(':')[0]) * 60 + parseInt(activeEventData.end_time.split(':')[1])) - (parseInt(activeEventData.start_time.split(':')[0]) * 60 + parseInt(activeEventData.start_time.split(':')[1]))}px`,
                            }}
                        >
                            <div className="text-xs font-bold leading-tight">{activeEventData.title}</div>
                            <div className="text-[10px] opacity-80">
                                {activeEventData.start_time.slice(0, 5)} - {activeEventData.end_time.slice(0, 5)}
                            </div>
                        </div>
                    </div>
                ) : null}
            </DragOverlay>

            <EventModal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                onSave={handleSave}
                onDelete={handleDeleteSchedule}
                types={types}
                initialData={selectedEvent}
            />

            <CategoryManager
                isOpen={categoryManagerOpen}
                onClose={() => setCategoryManagerOpen(false)}
                types={types}
                onAdd={handleAddType}
                onUpdate={handleUpdateType}
                onDelete={handleDeleteType}
                userId={user?.id || ''}
            />

        </DndContext>
    );
}
