import { useState } from 'react';
import { Dialog } from '../ui/Dialog';
import { Plus, Trash2, Edit2, Check } from 'lucide-react';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import type { Database } from '../../types';

type ScheduleType = Database['public']['Tables']['schedule_types']['Row'];

interface CategoryManagerProps {
    isOpen: boolean;
    onClose: () => void;
    types: ScheduleType[];
    onAdd: (type: any) => Promise<void>;
    onUpdate: (id: string, updates: any) => Promise<void>;
    onDelete: (id: string) => Promise<void>;
    userId: string;
}

export default function CategoryManager({ isOpen, onClose, types, onAdd, onUpdate, onDelete, userId }: CategoryManagerProps) {
    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [deleteId, setDeleteId] = useState<string | null>(null);

    // Form states
    const [name, setName] = useState('');
    const [color, setColor] = useState('#333333');

    const resetForm = () => {
        setName('');
        setColor('#333333');
        setIsAdding(false);
        setEditingId(null);
    };

    const handleAdd = async () => {
        if (!name) return;
        await onAdd({
            label: name,
            color_hex: color,
            user_id: userId
        });
        resetForm();
    };

    const handleUpdate = async () => {
        if (!name || !editingId) return;
        await onUpdate(editingId, {
            label: name,
            color_hex: color,
        });
        resetForm();
    };

    const startEdit = (type: ScheduleType) => {
        setEditingId(type.id);
        setName(type.label);
        setColor(type.color_hex);
        setIsAdding(false);
    };

    const confirmDelete = async () => {
        if (deleteId) {
            await onDelete(deleteId);
            setDeleteId(null);
        }
    };

    const colors = [
        '#333333', // Black
        '#666666', // Grey
        '#999999', // Light Grey
        '#ef4444', // Red
        '#f97316', // Orange
        '#eab308', // Yellow
        '#22c55e', // Green
        '#3b82f6', // Blue
        '#a855f7', // Purple
        '#ec4899', // Pink
    ];

    if (!isOpen) return null;

    return (
        <Dialog isOpen={isOpen} onClose={onClose} title="Gestionar Categorías">
            <div className="space-y-4">
                {/* List */}
                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                    {types.map(type => (
                        <div key={type.id} className="flex items-center justify-between p-2 border border-border rounded-md bg-background hover:bg-surface/50 transition-colors">
                            <div className="flex items-center gap-3">
                                <div className="w-4 h-4 rounded-full border border-border" style={{ backgroundColor: type.color_hex }}></div>
                                <span className="text-sm font-medium">{type.label}</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <button
                                    onClick={() => startEdit(type)}
                                    className="p-1.5 text-secondary hover:text-primary rounded-md hover:bg-background"
                                >
                                    <Edit2 size={14} />
                                </button>
                                <button
                                    onClick={() => setDeleteId(type.id)}
                                    className="p-1.5 text-secondary hover:text-red-500 rounded-md hover:bg-background"
                                >
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Add / Edit Form */}
                <div className="border-t border-border pt-4">
                    {!isAdding && !editingId ? (
                        <button
                            onClick={() => setIsAdding(true)}
                            className="flex items-center justify-center w-full gap-2 p-2 text-sm font-medium border border-dashed border-border rounded-md text-secondary hover:text-primary hover:border-primary transition-colors"
                        >
                            <Plus size={16} /> Nueva Categoría
                        </button>
                    ) : (
                        <div className="space-y-3 bg-surface p-3 rounded-md border border-border">
                            <h4 className="text-xs font-semibold text-secondary uppercase tracking-wider">
                                {isAdding ? 'Nueva Categoría' : 'Editar Categoría'}
                            </h4>
                            <div>
                                <input
                                    type="text"
                                    placeholder="Nombre..."
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                    className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-primary outline-none"
                                />
                            </div>
                            <div>
                                <label className="text-xs text-secondary mb-1 block">Color</label>
                                <div className="flex flex-wrap gap-2">
                                    {colors.map(c => (
                                        <button
                                            key={c}
                                            onClick={() => setColor(c)}
                                            className={`w-6 h-6 rounded-full border-2 transition-all ${color === c ? 'border-primary scale-110' : 'border-transparent hover:scale-110'}`}
                                            style={{ backgroundColor: c }}
                                        />
                                    ))}
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    onClick={resetForm}
                                    className="px-3 py-1.5 text-xs font-medium text-secondary hover:text-primary"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={isAdding ? handleAdd : handleUpdate}
                                    className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-primary text-white rounded-md hover:opacity-90"
                                >
                                    <Check size={14} /> Guardar
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <ConfirmDialog
                isOpen={!!deleteId}
                onClose={() => setDeleteId(null)}
                onConfirm={confirmDelete}
                title="¿Eliminar Categoría?"
                message="¿Estás seguro de que quieres eliminar esta categoría? Se eliminarán todos los eventos asociados a ella."
            />
        </Dialog>
    );
}
