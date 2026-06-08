import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FC } from 'react';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCorners,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { RotateCcw } from 'lucide-react';
import { Quadrant } from './Quadrant';
import type { QuadrantData } from './Quadrant';
import { TaskList } from './TaskList';
import { TaskCard } from './TaskCard';
import type { Task } from './TaskCard';

const LIST_ID = 'task-list';
const STORAGE_KEY = 'eisenhower-matrix-v2';

const QUADRANTS: QuadrantData[] = [
  {
    id: 'do',
    index: 1,
    tone: 'do',
    title: 'Орындау',
    subtitle: 'Маңызды · Жедел',
    hint: 'Жедел әрі маңызды тапсырмаларды осында сүйреңіз',
  },
  {
    id: 'plan',
    index: 2,
    tone: 'plan',
    title: 'Жоспарлау',
    subtitle: 'Маңызды · Жедел емес',
    hint: 'Маңызды, бірақ жедел емес тапсырмаларды осында сүйреңіз',
  },
  {
    id: 'delegate',
    index: 3,
    tone: 'delegate',
    title: 'Тапсыру',
    subtitle: 'Маңызды емес · Жедел',
    hint: 'Жедел, бірақ маңызды емес тапсырмаларды осында сүйреңіз',
  },
  {
    id: 'delete',
    index: 4,
    tone: 'delete',
    title: 'Жою',
    subtitle: 'Маңызды емес · Жедел емес',
    hint: 'Құндылығы жоқ тапсырмаларды осында сүйреңіз',
  },
];

const DEFAULT_TASKS: Task[] = [
  { id: '1', title: 'Қаржылық пирамида ұғымын және оның негізгі белгілерін түсіндіру' },
  { id: '2', title: 'Қаржылық пирамиданы заңды инвестициялық жобалардан ажырату' },
  {
    id: '3',
    title:
      'Қаржылық алаяқтықтан қорғану жолдарын талдау және қаржылық қауіпсіздік дағдыларын қалыптастыру',
  },
  { id: '4', title: 'Қаржылық сауаттылықтың мәнін түсіндіру' },
  { id: '5', title: 'Жеке бюджетті жоспарлау және қаржыны тиімді басқару дағдыларын қалыптастыру' },
  { id: '6', title: 'Қаржылық қауіпсіздік пен алаяқтықтан қорғану жолдарын талдау' },
  { id: '7', title: 'Қаржылық пирамида ұғымын және оның заңсыз қызмет түрі екенін түсіндіру' },
  {
    id: '8',
    title:
      'Қазақстан Республикасының заңнамасындағы қаржылық пирамидаларға қатысты нормаларды қарастыру',
  },
  { id: '9', title: 'Қаржылық қауіпсіздік пен құқықтық сауаттылықты қалыптастыру' },
];

type Columns = Record<string, Task[]>;

const emptyColumns = (): Columns => ({
  [LIST_ID]: [],
  do: [],
  plan: [],
  delegate: [],
  delete: [],
});

const initialColumns = (): Columns => ({ ...emptyColumns(), [LIST_ID]: DEFAULT_TASKS });

const loadColumns = (): Columns => {
  if (typeof window === 'undefined') return initialColumns();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialColumns();
    const parsed = JSON.parse(raw) as Columns;
    // merge against the known shape so a schema change never breaks the board
    const base = emptyColumns();
    for (const key of Object.keys(base)) {
      if (Array.isArray(parsed[key])) base[key] = parsed[key];
    }
    return base;
  } catch {
    return initialColumns();
  }
};

export const EisenhowerMatrix: FC = () => {
  const [columns, setColumns] = useState<Columns>(loadColumns);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(columns));
    } catch {
      /* storage unavailable — ignore */
    }
  }, [columns]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 140, tolerance: 6 } }),
    useSensor(KeyboardSensor),
  );

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveId(String(event.active.id));
  }, []);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;

    const taskId = String(active.id);
    const target = String(over.id);

    setColumns((prev) => {
      // locate the source column + the task object
      let source: string | null = null;
      for (const [col, list] of Object.entries(prev)) {
        if (list.some((t) => t.id === taskId)) {
          source = col;
          break;
        }
      }
      if (!source) return prev;

      // `over` may be a column id or another card id — resolve to a column
      const destination = target in prev ? target : findColumnOfCard(prev, target);
      if (!destination || destination === source) return prev;

      const task = prev[source].find((t) => t.id === taskId);
      if (!task) return prev;

      return {
        ...prev,
        [source]: prev[source].filter((t) => t.id !== taskId),
        [destination]: [...prev[destination], task],
      };
    });
  }, []);

  const handleDeleteTask = useCallback((taskId: string) => {
    setColumns((prev) => {
      const next: Columns = {};
      for (const [col, list] of Object.entries(prev)) {
        next[col] = list.filter((t) => t.id !== taskId);
      }
      return next;
    });
  }, []);

  const handleReset = useCallback(() => setColumns(initialColumns()), []);

  const activeTask = useMemo(
    () => (activeId ? Object.values(columns).flat().find((t) => t.id === activeId) ?? null : null),
    [activeId, columns],
  );

  const placed = useMemo(
    () => QUADRANTS.reduce((sum, q) => sum + columns[q.id].length, 0),
    [columns],
  );
  const total = useMemo(() => Object.values(columns).flat().length, [columns]);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <div className="app">
        <div className="container">
          <header className="masthead">
            <div>
              <p className="masthead__eyebrow">Басымдықтарды басқару</p>
              <h1 className="masthead__title">
                <em>Эйзенхауэр</em> матрицасы
              </h1>
              <p className="masthead__sub">
                Карточкаларды квадранттарға сүйреп апарып, тапсырмаларды
                маңыздылығы мен жеделдігі бойынша бөліңіз.
              </p>
            </div>

            <div className="masthead__aside">
              <div className="stat">
                <span className="stat__num">
                  {placed}
                  <span style={{ color: 'var(--ink-3)' }}>/{total}</span>
                </span>
                <span className="stat__label">бөлінді</span>
              </div>
              <button type="button" className="reset-btn" onClick={handleReset}>
                <RotateCcw size={14} style={{ verticalAlign: '-2px', marginRight: 6 }} />
                Қалпына келтіру
              </button>
            </div>
          </header>

          <div className="board">
            <div className="matrix">
              <div className="axis axis--x">
                <span>Жедел</span>
                <span>Жедел емес</span>
              </div>
              <div className="axis axis--y">
                <span>Маңызды</span>
                <span>Маңызды емес</span>
              </div>

              <div className="matrix__grid">
                {QUADRANTS.map((quadrant) => (
                  <Quadrant
                    key={quadrant.id}
                    quadrant={quadrant}
                    tasks={columns[quadrant.id]}
                    onDeleteTask={handleDeleteTask}
                  />
                ))}
              </div>
            </div>

            <TaskList id={LIST_ID} tasks={columns[LIST_ID]} onDeleteTask={handleDeleteTask} />
          </div>
        </div>
      </div>

      <DragOverlay dropAnimation={{ duration: 220, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' }}>
        {activeTask ? <TaskCard task={activeTask} isOverlay /> : null}
      </DragOverlay>
    </DndContext>
  );
};

function findColumnOfCard(columns: Columns, cardId: string): string | null {
  for (const [col, list] of Object.entries(columns)) {
    if (list.some((t) => t.id === cardId)) return col;
  }
  return null;
}
