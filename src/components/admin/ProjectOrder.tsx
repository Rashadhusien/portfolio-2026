'use client';

import { closestCenter, DndContext, KeyboardSensor, PointerSensor, TouchSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Pencil, Star } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useActionState, useState } from 'react';
import type { SaveState } from '@/lib/actions/admin-settings';
import { saveProjectOrderAction } from '@/lib/actions/admin-projects';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { useSaveToast } from './useSaveToast';

export type ProjectRow = { slug: string; name: string; category: string; cover: string | null; hidden: boolean };

function Row({ row, index, onFeature }: { row: ProjectRow; index: number; onFeature: () => void }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: row.slug });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`border-line bg-paper-raised flex items-center gap-3 rounded-2xl border p-2 pe-3 ${isDragging ? 'relative z-10 shadow-lg' : ''}`}
    >
      <Button
        ref={setActivatorNodeRef}
        type="button"
        variant="ghost"
        size="icon"
        className="shrink-0 cursor-grab touch-none active:cursor-grabbing"
        aria-label={`Drag ${row.name} to reorder`}
        {...attributes}
        {...listeners}
      >
        <GripVertical />
      </Button>
      <div className="bg-paper relative hidden aspect-video w-24 shrink-0 overflow-hidden rounded-lg sm:block">
        {row.cover && <Image src={row.cover} alt="" fill sizes="96px" className="object-cover object-top" />}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{row.name}</p>
        <p className="text-ink-muted truncate text-sm">{row.category}</p>
        <div className="mt-1 flex gap-1.5">
          {index === 0 && <Badge className="bg-mustard-soft text-ink">Featured</Badge>}
          {row.hidden && <Badge variant="outline">Hidden</Badge>}
        </div>
      </div>
      {index > 0 && (
        <Button type="button" variant="outline" size="icon" onClick={onFeature} aria-label={`Make ${row.name} the featured project`} title="Make featured">
          <Star />
        </Button>
      )}
      <Button asChild variant="outline" size="icon">
        <Link href={`/admin/projects/${row.slug}`} aria-label={`Edit ${row.name}`}>
          <Pencil />
        </Link>
      </Button>
    </li>
  );
}

/** The projects in site order. Drag (or use the keyboard) to reorder; the first one is featured. */
export function ProjectOrder({ initial }: { initial: ProjectRow[] }) {
  const [rows, setRows] = useState(initial);
  const [state, action, pending] = useActionState<SaveState, FormData>(saveProjectOrderAction, { status: 'idle' });
  useSaveToast(state);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const order = rows.map((r) => r.slug).join(',');
  const dirty = order !== initial.map((r) => r.slug).join(',') && !(state.status === 'saved');

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    setRows((r) => arrayMove(r, r.findIndex((x) => x.slug === active.id), r.findIndex((x) => x.slug === over.id)));
  };

  return (
    <form action={action} className="mt-6 space-y-4">
      <input type="hidden" name="order" value={order} />
      <DndContext id="project-order" sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={rows.map((r) => r.slug)} strategy={verticalListSortingStrategy}>
          <ol className="space-y-2">
            {rows.map((row, i) => (
              <Row key={row.slug} row={row} index={i} onFeature={() => setRows((r) => arrayMove(r, i, 0))} />
            ))}
          </ol>
        </SortableContext>
      </DndContext>
      <div className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-10 flex flex-wrap items-center gap-3 border-t border-line bg-paper/95 py-3 backdrop-blur md:bottom-0">
        <Button size="lg" disabled={pending}>
          {pending ? 'Saving…' : 'Save order'}
        </Button>
        <p aria-live="polite" className="text-ink-muted text-sm">
          {dirty ? 'Order changed, not saved yet' : 'The first project is featured on the home page.'}
        </p>
      </div>
    </form>
  );
}
