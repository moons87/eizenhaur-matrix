import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, X } from 'lucide-react';
import type { FC } from 'react';

export interface Task {
  id: string;
  title: string;
  description?: string;
}

interface TaskCardProps {
  task: Task;
  /** color tone inherited from the container the card currently lives in */
  tone?: string;
  /** rendered inside the floating DragOverlay (no drag listeners needed) */
  isOverlay?: boolean;
  onDelete?: (taskId: string) => void;
}

export const TaskCard: FC<TaskCardProps> = ({ task, tone, isOverlay = false, onDelete }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    disabled: isOverlay,
  });

  const style = isOverlay ? undefined : { transform: CSS.Translate.toString(transform) };

  const className = [
    'card',
    isOverlay ? 'is-overlay' : '',
    isDragging ? 'is-dragging' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article
      ref={setNodeRef}
      style={style}
      data-tone={tone}
      className={className}
      {...(isOverlay ? {} : attributes)}
      {...(isOverlay ? {} : listeners)}
    >
      <GripVertical className="card__grip" size={16} aria-hidden />

      <div className="card__main">
        <h3 className="card__title">{task.title}</h3>
        {task.description && <p className="card__desc">{task.description}</p>}
      </div>

      {onDelete && !isOverlay && (
        <button
          type="button"
          className="card__del"
          aria-label={`«${task.title}» тапсырмасын жою`}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onDelete(task.id);
          }}
        >
          <X size={15} />
        </button>
      )}
    </article>
  );
};
