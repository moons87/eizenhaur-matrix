import { useDroppable } from '@dnd-kit/core';
import type { FC } from 'react';
import { TaskCard } from './TaskCard';
import type { Task } from './TaskCard';

interface TaskListProps {
  id: string;
  tasks: Task[];
  onDeleteTask: (taskId: string) => void;
}

export const TaskList: FC<TaskListProps> = ({ id, tasks, onDeleteTask }) => {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <aside ref={setNodeRef} className={`panel${isOver ? ' is-over' : ''}`}>
      <header className="panel__head">
        <h2 className="panel__title">Тапсырмалар тізімі</h2>
        <span className="panel__count">{tasks.length}</span>
      </header>

      <div className="panel__body">
        {tasks.length > 0 ? (
          tasks.map((task) => (
            <TaskCard key={task.id} task={task} onDelete={onDeleteTask} />
          ))
        ) : (
          <div className="panel__empty">Барлық тапсырма матрица бойынша бөлінді</div>
        )}
      </div>
    </aside>
  );
};
