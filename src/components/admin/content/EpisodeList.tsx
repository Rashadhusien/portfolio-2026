'use client';

import { closestCenter, DndContext, KeyboardSensor, PointerSensor, TouchSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ArrowDown, ArrowUp, Ellipsis, GripVertical, Link2, Link2Off, NotebookPen, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { bulkEpisodesAction, orderAction } from '@/lib/actions/admin-content';
import { STAGES } from '@/lib/content/schema';
import { Button } from '../ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { STAGE_LABEL, StageBadge, input } from './fields';

export type EpisodeRow = {
  id: string;
  title: string;
  part: number;
  format: string;
  stage: string;
  hasLink: boolean;
  hasLesson: boolean;
  nodeId: string;
  topic: string;
};

function Row({
  e,
  roadmapId,
  showTopic,
  sortable,
  selected,
  onSelect,
  onMove,
  first,
  last,
}: {
  e: EpisodeRow;
  roadmapId: string;
  showTopic: boolean;
  sortable: boolean;
  selected: boolean;
  onSelect: (on: boolean) => void;
  onMove: (by: number) => void;
  first: boolean;
  last: boolean;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: e.id, disabled: !sortable });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`border-line flex items-center gap-1 rounded-2xl border p-1 ${selected ? 'border-red bg-red-soft/40' : 'bg-paper-raised'} ${isDragging ? 'relative z-10 shadow-lg' : ''}`}
    >
      <label className="flex size-11 shrink-0 cursor-pointer items-center justify-center">
        <input type="checkbox" className="accent-red size-5" checked={selected} onChange={(ev) => onSelect(ev.target.checked)} aria-label={`Select ${e.title}`} />
      </label>
      <Link href={`/admin/content/${roadmapId}/${e.id}`} className="min-w-0 flex-1 rounded-lg px-1 py-2 mouse:hover:bg-ink/5">
        <span className="flex items-start justify-between gap-2">
          <span dir="auto" className="min-w-0 text-start font-semibold break-words">
            {e.title}
          </span>
          <StageBadge stage={e.stage} />
        </span>
        <span className="text-ink-muted mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
          {showTopic && <span dir="auto">{e.topic}</span>}
          <span>
            Part {e.part} · {e.format === 'short' ? 'short' : 'long'}
          </span>
          <span className={`inline-flex items-center gap-1 ${e.hasLink ? '' : e.stage === 'published' ? 'text-red-ink font-semibold' : ''}`}>
            {e.hasLink ? <Link2 aria-hidden className="size-3.5" /> : <Link2Off aria-hidden className="size-3.5" />}
            {e.hasLink ? 'Linked' : 'No link'}
          </span>
          <span className={`inline-flex items-center gap-1 ${e.hasLesson ? 'text-teal-ink' : ''}`}>
            <NotebookPen aria-hidden className="size-3.5" />
            {e.hasLesson ? 'Lesson' : 'No lesson'}
          </span>
        </span>
      </Link>
      {sortable && (
        <>
          <button
            ref={setActivatorNodeRef}
            type="button"
            className="text-ink-muted hidden size-11 shrink-0 cursor-grab touch-none items-center justify-center rounded-lg active:cursor-grabbing sm:flex"
            aria-label={`Drag ${e.title} to reorder`}
            {...attributes}
            {...listeners}
          >
            <GripVertical className="size-4" />
          </button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="size-11 shrink-0" aria-label={`More for ${e.title}`}>
                <Ellipsis />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem className="min-h-11 gap-3" disabled={first} onSelect={() => onMove(-1)}>
                <ArrowUp /> Move up
              </DropdownMenuItem>
              <DropdownMenuItem className="min-h-11 gap-3" disabled={last} onSelect={() => onMove(1)}>
                <ArrowDown /> Move down
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      )}
    </li>
  );
}

/**
 * The episodes of a topic (or of all topics). Tick several for one change: a stage or another topic.
 * In one topic with no filter on, drag (or ⋯ → Move up / down) to reorder; the order saves straight away.
 */
export function EpisodeList({
  roadmapId,
  nodeId,
  rows,
  topics,
  sortable,
}: {
  roadmapId: string;
  nodeId: string | null;
  rows: EpisodeRow[];
  topics: { id: string; title: string }[];
  sortable: boolean;
}) {
  const router = useRouter();
  const [list, setList] = useState(rows);
  const [seen, setSeen] = useState(rows);
  if (seen !== rows) {
    setSeen(rows);
    setList(rows);
  }
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [busy, start] = useTransition();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const saveOrder = (next: EpisodeRow[]) => {
    setList(next);
    if (!nodeId) return;
    start(async () => {
      const res = await orderAction({ roadmapId, nodeId, ids: next.map((e) => e.id) });
      if (res.status === 'error') {
        toast.error(res.message);
        setList(rows);
      } else toast.success('Order saved.');
      router.refresh();
    });
  };
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    saveOrder(arrayMove(list, list.findIndex((x) => x.id === active.id), list.findIndex((x) => x.id === over.id)));
  };

  const bulk = (change: { stage?: string; nodeId?: string }) =>
    start(async () => {
      const res = await bulkEpisodesAction({ roadmapId, ids: [...picked], ...change });
      if (res.status === 'error') toast.error(res.message);
      else {
        toast.success(res.message);
        setPicked(new Set());
      }
      router.refresh();
    });

  const allPicked = list.length > 0 && list.every((e) => picked.has(e.id));

  return (
    <>
      {list.length > 1 && (
        <label className="text-ink-muted mt-4 inline-flex min-h-11 cursor-pointer items-center gap-3 px-3 text-sm font-semibold">
          <input type="checkbox" className="accent-red size-5" checked={allPicked} onChange={(ev) => setPicked(ev.target.checked ? new Set(list.map((e) => e.id)) : new Set())} />
          Select all {list.length}
        </label>
      )}
      <DndContext id={`episodes-${nodeId ?? 'all'}`} sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={list.map((e) => e.id)} strategy={verticalListSortingStrategy} disabled={!sortable}>
          <ol className="mt-2 space-y-2" aria-busy={busy}>
            {list.map((e, i) => (
              <Row
                key={e.id}
                e={e}
                roadmapId={roadmapId}
                showTopic={!nodeId}
                sortable={sortable}
                selected={picked.has(e.id)}
                onSelect={(on) =>
                  setPicked((p) => {
                    const n = new Set(p);
                    if (on) n.add(e.id);
                    else n.delete(e.id);
                    return n;
                  })
                }
                onMove={(by) => saveOrder(arrayMove(list, i, i + by))}
                first={i === 0}
                last={i === list.length - 1}
              />
            ))}
          </ol>
        </SortableContext>
      </DndContext>

      {picked.size > 0 && (
        <div
          role="region"
          aria-label="Change selected episodes"
          className="border-line bg-paper-raised fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-30 flex flex-wrap items-center gap-2 rounded-2xl border p-2 shadow-lg md:sticky md:inset-x-auto md:bottom-4 md:mt-4"
        >
          <span className="px-2 text-sm font-semibold">{picked.size} selected</span>
          <label className="min-w-36 flex-1">
            <span className="sr-only">Set stage</span>
            <select className={input} disabled={busy} value="" onChange={(ev) => ev.target.value && bulk({ stage: ev.target.value })}>
              <option value="">Set stage…</option>
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  {STAGE_LABEL[s]}
                </option>
              ))}
            </select>
          </label>
          {topics.length > 1 && (
            <label className="min-w-36 flex-1">
              <span className="sr-only">Move to topic</span>
              <select className={input} disabled={busy} value="" onChange={(ev) => ev.target.value && bulk({ nodeId: ev.target.value })}>
                <option value="">Move to topic…</option>
                {topics.map((t, i) => (
                  <option key={t.id} value={t.id} disabled={t.id === nodeId}>
                    {String(i + 1).padStart(2, '0')} · {t.title}
                  </option>
                ))}
              </select>
            </label>
          )}
          <Button type="button" variant="ghost" size="icon" className="size-11" onClick={() => setPicked(new Set())} aria-label="Clear the selection">
            <X />
          </Button>
        </div>
      )}
    </>
  );
}
