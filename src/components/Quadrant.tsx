import { useDroppable } from '@dnd-kit/core';
import type { FC } from 'react';
import { TaskCard } from './TaskCard';
import type { Task } from './TaskCard';

export interface QuadrantData {
  id: string;
  /** index shown in the badge */
  index: number;
  tone: 'do' | 'plan' | 'delegate' | 'delete';
  title: string;
  subtitle: string;
  hint: string;
}

interface QuadrantProps {
  quadrant: QuadrantData;
  tasks: Task[];
  onDeleteTask: (taskId: string) => void;
}

export const Quadrant: FC<QuadrantProps> = ({ quadrant, tasks, onDeleteTask }) => {
  const { setNodeRef, isOver } = useDroppable({ id: quadrant.id });

  return (
    <section
      ref={setNodeRef}
      data-tone={quadrant.tone}
      className={`quadrant${isOver ? ' is-over' : ''}`}
    >
      <header className="quadrant__head">
        <span className="quadrant__badge">{quadrant.index}</span>
        <div className="quadrant__heading">
          <h2 className="quadrant__title">{quadrant.title}</h2>
          <p className="quadrant__subtitle">{quadrant.subtitle}</p>
        </div>
        <span className="quadrant__count">{tasks.length}</span>
      </header>

      <div className="quadrant__body">
        {tasks.length > 0 ? (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              tone={quadrant.tone}
              onDelete={onDeleteTask}
            />
          ))
        ) : (
          <div className="quadrant__empty">{quadrant.hint}</div>
        )}
      </div>
    </section>
  );
};
