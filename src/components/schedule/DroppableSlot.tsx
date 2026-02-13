import { useDroppable } from '@dnd-kit/core';
import { cn } from '../../lib/utils';


interface DroppableSlotProps {
    day: number;
    hour: number;
    onClick: () => void;
    children?: React.ReactNode;
}

export default function DroppableSlot({ day, hour, onClick, children }: DroppableSlotProps) {
    const { setNodeRef: setTopRef, isOver: isTopOver } = useDroppable({
        id: `slot-${day}-${hour}-00`,
        data: { day, hour, minute: 0 },
    });

    const { setNodeRef: setBottomRef, isOver: isBottomOver } = useDroppable({
        id: `slot-${day}-${hour}-30`,
        data: { day, hour, minute: 30 },
    });

    return (
        <div
            className="h-[60px] border-b border-border/50 relative group flex flex-col"
        >
            <div
                ref={setTopRef}
                onClick={onClick}
                className={cn(
                    "flex-1 w-full transition-colors cursor-pointer",
                    isTopOver ? "bg-primary/5" : "hover:bg-black/5"
                )}
            />
            <div
                ref={setBottomRef}
                onClick={onClick}
                className={cn(
                    "flex-1 w-full transition-colors cursor-pointer border-t border-transparent group-hover:border-border/20", // Subtle visual cue for half-hour on hover
                    isBottomOver ? "bg-primary/5" : "hover:bg-black/5"
                )}
            />
            {children}
        </div>
    );
}
