import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import type { Database } from '../../types';
import { cn } from '../../lib/utils';

type Schedule = Database['public']['Tables']['schedules']['Row'];
type ScheduleType = Database['public']['Tables']['schedule_types']['Row'];

interface EventBlockProps {
    event: Schedule;
    type?: ScheduleType;
    onClick: (event: Schedule) => void;
}

export default function EventBlock({ event, type, onClick }: EventBlockProps) {
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: event.id,
        data: {
            type: 'Event',
            event,
        },
    });

    // Calculate position and height
    // start_time is "HH:MM:SS"
    const [startHour, startMinute] = event.start_time.split(':').map(Number);
    const [endHour, endMinute] = event.end_time.split(':').map(Number);

    const startTotalMinutes = startHour * 60 + startMinute;
    const endTotalMinutes = endHour * 60 + endMinute;
    const durationMinutes = endTotalMinutes - startTotalMinutes;

    const top = startTotalMinutes;
    const height = durationMinutes;

    const style = {
        top: `${top}px`,
        height: `${height}px`,
        backgroundColor: type?.color_hex || '#333333',
        transform: isDragging ? undefined : CSS.Translate.toString(transform),
        zIndex: isDragging ? 50 : 10,
        opacity: isDragging ? 0 : 1,
        touchAction: 'none' as React.CSSProperties['touchAction'],
    };

    return (
        <div
            ref={setNodeRef}
            {...listeners}
            {...attributes}
            onClick={(e) => {
                if (isDragging) return;
                e.stopPropagation();
                onClick(event);
            }}
            style={style}
            className={cn(
                "absolute left-1 right-1 rounded-md p-2 text-white shadow-sm cursor-grab active:cursor-grabbing hover:brightness-110 transition-colors overflow-hidden",
                "border border-white/10"
            )}
        >
            <div className="text-xs font-bold leading-tight select-none">{event.title}</div>
            <div className="text-[10px] opacity-80 select-none">
                {startHour}:{startMinute.toString().padStart(2, '0')} - {endHour}:{endMinute.toString().padStart(2, '0')}
            </div>
            {type && (
                <div className="text-[9px] uppercase tracking-wider opacity-70 mt-1 select-none">{type.label}</div>
            )}
        </div>
    );
}
