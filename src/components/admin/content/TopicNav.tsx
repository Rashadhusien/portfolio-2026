'use client';

import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Plus } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { createTopicAction, orderAction } from '@/lib/actions/admin-content';
import { Button } from '../ui/button';
import { input } from './fields';

export type TopicRow = { id: string; title: string; out: number; total: number };

const href = (roadmapId: string, topic: string) => `/admin/content/${roadmapId}?topic=${topic}`;

function Item({ t, i, roadmapId, current }: { t: TopicRow; i: number; roadmapId: string; current: boolean }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: t.id });
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={`group flex items-center rounded-lg ${isDragging ? 'bg-paper-raised relative z-10 shadow-lg' : ''}`}>
      <Link
        href={href(roadmapId, t.id)}
        aria-current={current ? 'page' : undefined}
        className="aria-[current=page]:bg-ink/10 flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-lg px-2 text-sm mouse:hover:bg-ink/5"
      >
        <span className="text-ink-muted w-5 shrink-0 font-mono text-xs">{String(i + 1).padStart(2, '0')}</span>
        <span dir="auto" className="min-w-0 flex-1 truncate text-start font-semibold">
          {t.title}
        </span>
        <span className="text-ink-muted shrink-0 font-mono text-xs tabular-nums">
          {t.out}/{t.total}
        </span>
      </Link>
      <button
        ref={setActivatorNodeRef}
        type="button"
        className="text-ink-muted flex size-11 shrink-0 cursor-grab touch-none items-center justify-center rounded-lg opacity-60 active:cursor-grabbing mouse:hover:opacity-100"
        aria-label={`Drag ${t.title} to reorder`}
        {...attributes}
        {...listeners}
      >
        <GripVertical className="size-4" />
      </button>
    </li>
  );
}

/** Topics of the roadmap. Wide screens: a list beside the episodes, drag to reorder. Phones: a picker. */
export function TopicNav({ roadmapId, topics, current }: { roadmapId: string; topics: TopicRow[]; current: string }) {
  const router = useRouter();
  const [list, setList] = useState(topics);
  const [seen, setSeen] = useState(topics);
  const [, start] = useTransition();
  // New data from the server (after a save elsewhere) replaces the local order.
  if (seen !== topics) {
    setSeen(topics);
    setList(topics);
  }
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const next = arrayMove(list, list.findIndex((x) => x.id === active.id), list.findIndex((x) => x.id === over.id));
    setList(next);
    start(async () => {
      const res = await orderAction({ roadmapId, ids: next.map((t) => t.id) });
      if (res.status === 'error') {
        toast.error(res.message);
        setList(topics);
      } else toast.success('Topic order saved.');
      router.refresh();
    });
  };
  const all = list.reduce((a, t) => ({ out: a.out + t.out, total: a.total + t.total }), { out: 0, total: 0 });

  const add = (
    <form action={createTopicAction}>
      <input type="hidden" name="roadmapId" value={roadmapId} />
      <Button variant="outline" size="lg" className="w-full">
        <Plus /> Add topic
      </Button>
    </form>
  );

  return (
    <>
      <div className="flex gap-2 md:hidden">
        <label className="min-w-0 flex-1">
          <span className="sr-only">Topic</span>
          <select className={input + ' font-semibold'} value={current} onChange={(e) => router.push(href(roadmapId, e.target.value))}>
            <option value="all">
              All topics ({all.out}/{all.total})
            </option>
            {list.map((t, i) => (
              <option key={t.id} value={t.id}>
                {String(i + 1).padStart(2, '0')} · {t.title} ({t.out}/{t.total})
              </option>
            ))}
          </select>
        </label>
        <form action={createTopicAction}>
          <input type="hidden" name="roadmapId" value={roadmapId} />
          <Button variant="outline" size="icon" className="size-11" aria-label="Add topic">
            <Plus />
          </Button>
        </form>
      </div>

      <nav aria-label="Topics" className="hidden md:block">
        <p className="text-ink-muted mb-2 px-2 text-xs font-semibold tracking-wide uppercase">Topics</p>
        <Link
          href={href(roadmapId, 'all')}
          aria-current={current === 'all' ? 'page' : undefined}
          className="aria-[current=page]:bg-ink/10 flex min-h-11 items-center justify-between gap-2 rounded-lg px-2 text-sm font-semibold mouse:hover:bg-ink/5"
        >
          All topics
          <span className="text-ink-muted font-mono text-xs tabular-nums">
            {all.out}/{all.total}
          </span>
        </Link>
        <DndContext id={`topics-${roadmapId}`} sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={list.map((t) => t.id)} strategy={verticalListSortingStrategy}>
            <ol className="mt-1 space-y-0.5">
              {list.map((t, i) => (
                <Item key={t.id} t={t} i={i} roadmapId={roadmapId} current={current === t.id} />
              ))}
            </ol>
          </SortableContext>
        </DndContext>
        <div className="mt-3">{add}</div>
      </nav>
    </>
  );
}
