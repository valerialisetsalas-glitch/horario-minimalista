import { useState, useEffect } from 'react';
import { Dialog } from '../ui/Dialog';
import { Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import type { Database } from '../../types';

type Schedule = Database['public']['Tables']['schedules']['Row'];
type ScheduleType = Database['public']['Tables']['schedule_types']['Row'];

interface EventModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (event: any) => Promise<void>;
    onDelete?: (id: string) => Promise<void>;
    types: ScheduleType[];
    initialData?: Partial<Schedule>;
}

export default function EventModal({ isOpen, onClose, onSave, onDelete, types, initialData }: EventModalProps) {
    const [title, setTitle] = useState(initialData?.title || '');
    const [dayOfWeek, setDayOfWeek] = useState(initialData?.day_of_week || 1);
    const [startTime, setStartTime] = useState(initialData?.start_time || '09:00');
    const [endTime, setEndTime] = useState(initialData?.end_time || '10:00');
    const [typeId, setTypeId] = useState(initialData?.type_id || '');
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setTitle(initialData?.title || '');
            setDayOfWeek(initialData?.day_of_week || 1);
            setStartTime(initialData?.start_time || '09:00');
            setEndTime(initialData?.end_time || '10:00');
            setTypeId(initialData?.type_id || (types.length > 0 ? types[0].id : ''));
        }
    }, [isOpen, initialData, types]);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await onSave({
            title,
            day_of_week: Number(dayOfWeek),
            start_time: startTime,
            end_time: endTime,
            type_id: typeId,
        });
        onClose();
    };

    const handleDelete = async () => {
        if (initialData?.id && onDelete) {
            await onDelete(initialData.id);
            onClose();
        }
    };

    return (
        <Dialog isOpen={isOpen} onClose={onClose} title={initialData?.id ? 'Editar Horario' : 'Nuevo Horario'}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-secondary mb-1">Título</label>
                    <input
                        type="text"
                        required
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full rounded-md border border-border bg-background px-3 py-2 text-primary focus:ring-1 focus:ring-primary outline-none"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-secondary mb-1">Día</label>
                        <select
                            value={dayOfWeek}
                            onChange={(e) => setDayOfWeek(Number(e.target.value))}
                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-primary focus:ring-1 focus:ring-primary outline-none"
                        >
                            {[
                                { val: 1, label: 'Lunes' },
                                { val: 2, label: 'Martes' },
                                { val: 3, label: 'Miércoles' },
                                { val: 4, label: 'Jueves' },
                                { val: 5, label: 'Viernes' },
                                { val: 6, label: 'Sábado' },
                                { val: 7, label: 'Domingo' }
                            ].map((d) => (
                                <option key={d.val} value={d.val}>{d.label}</option>
                            ))}
                        </select>
                    </div>

                    {/* Category Selection */}
                    <div>
                        <label className="block text-sm font-medium text-secondary mb-1">Categoría</label>
                        <select
                            value={typeId}
                            onChange={(e) => setTypeId(e.target.value)}
                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-primary focus:ring-1 focus:ring-primary outline-none"
                            required
                        >
                            <option value="" disabled>Seleccionar</option>
                            {types.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-secondary mb-1">Inicio</label>
                        <input
                            type="time"
                            required
                            value={startTime}
                            onChange={(e) => setStartTime(e.target.value)}
                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-primary focus:ring-1 focus:ring-primary outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-secondary mb-1">Fin</label>
                        <input
                            type="time"
                            required
                            value={endTime}
                            onChange={(e) => setEndTime(e.target.value)}
                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-primary focus:ring-1 focus:ring-primary outline-none"
                        />
                    </div>
                </div>

                <div className="flex justify-between pt-4">
                    {initialData?.id ? (
                        <button
                            type="button"
                            onClick={() => setIsDeleting(true)}
                            className="flex items-center gap-2 text-red-500 hover:text-red-600 transition-colors text-sm font-medium"
                        >
                            <Trash2 size={16} /> Eliminar
                        </button>
                    ) : <div></div>}
                    <button
                        type="submit"
                        className="bg-primary text-white px-6 py-2 rounded-md hover:opacity-90 transition-opacity font-medium shadow-sm"
                    >
                        Guardar
                    </button>
                </div>
            </form>

            <ConfirmDialog
                isOpen={isDeleting}
                onClose={() => setIsDeleting(false)}
                onConfirm={handleDelete}
                title="¿Eliminar Evento?"
                message="¿Estás seguro de que quieres eliminar este evento del horario? Esta acción no se puede deshacer."
            />
        </Dialog>
    );
}
