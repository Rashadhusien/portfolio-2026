'use client';

import { useActionState, useEffect, useId, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { IMAGE_TYPES, uploadImage } from './uploadImage';
import { Confirm } from './Confirm';
import { Switch } from './ui/switch';
import { useSaveToast } from './useSaveToast';
import type { SaveState } from '@/lib/actions/admin-settings';
import { savePortfolioSection } from '@/lib/actions/admin-portfolio';

/*
 * A form for a list of items described by fields (text, long text, one-per-line list, yes/no,
 * choice, or a nested list). Used by /admin/portfolio for every section.
 */

export type FieldSpec =
  | { key: string; label: string; type: 'text' | 'textarea' | 'lines' | 'bool' | 'url' | 'image'; hint?: string }
  | { key: string; label: string; type: 'select'; options: readonly string[] }
  | { key: string; label: string; type: 'list'; fields: FieldSpec[]; title: string; blank: Item };

type Item = Record<string, unknown>;

const input = 'min-h-11 w-full rounded-lg border border-line bg-paper-raised px-3 py-2 text-base focus-visible:border-red';
const small = 'min-h-11 min-w-11 rounded-lg border border-line px-3 text-sm font-semibold disabled:opacity-40 mouse:hover:border-red';

function move<T>(list: T[], i: number, by: number): T[] {
  const j = i + by;
  if (j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

/** Text for an item's collapsed row: its first filled text field. */
const label = (item: Item, title: string) => {
  const v = Object.values(item).find((x) => typeof x === 'string' && x.trim());
  return (v as string | undefined) ?? title;
};

/** A picture: upload one, or keep / type a /images/… path. */
function ImageField({ spec, value, onChange }: { spec: FieldSpec; value: string; onChange: (v: unknown) => void }) {
  const [busy, setBusy] = useState(false);
  const id = useId();
  return (
    <div className="space-y-1.5">
      <span className="text-ink-muted block text-xs font-semibold">{spec.label}</span>
      <div className="flex items-center gap-3">
        <div className="bg-paper border-line relative size-16 shrink-0 overflow-hidden rounded-full border">
          {value && /^(\/images\/|https:\/\/)/.test(value) && <Image src={value} alt="" fill sizes="64px" className="object-cover" />}
        </div>
        <input
          id={id}
          type="file"
          accept={IMAGE_TYPES}
          className="sr-only"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (!f) return;
            setBusy(true);
            try {
              onChange(await uploadImage('people', 'photo', f));
            } catch (err) {
              toast.error(err instanceof Error ? err.message : 'Upload failed');
            } finally {
              setBusy(false);
            }
          }}
        />
        <Button type="button" variant="outline" disabled={busy} onClick={() => document.getElementById(id)?.click()}>
          <ImagePlus /> {busy ? 'Uploading…' : value ? 'Change photo' : 'Upload photo'}
        </Button>
        {value && (
          <Button type="button" variant="ghost" onClick={() => onChange('')}>
            Remove
          </Button>
        )}
      </div>
    </div>
  );
}

function Field({ spec, value, onChange, rtl }: { spec: FieldSpec; value: unknown; onChange: (v: unknown) => void; rtl: boolean }) {
  const dir = rtl ? 'rtl' : 'ltr';
  if (spec.type === 'bool') {
    return (
      <label className="border-line flex min-h-12 items-center gap-3 rounded-xl border px-4">
        <Switch checked={!!value} onCheckedChange={onChange} />
        <span className="text-sm font-semibold">{spec.label}</span>
      </label>
    );
  }
  if (spec.type === 'image') return <ImageField spec={spec} value={String(value ?? '')} onChange={onChange} />;
  if (spec.type === 'list') {
    return <Items title={spec.title} fields={spec.fields} blank={spec.blank} items={(value as Item[]) ?? []} onChange={onChange} rtl={rtl} nested />;
  }
  let control;
  if (spec.type === 'select') {
    control = (
      <select className={input} value={String(value ?? '')} onChange={(e) => onChange(e.target.value)}>
        {spec.options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    );
  } else if (spec.type === 'textarea') {
    control = <textarea dir={dir} className={input + ' min-h-28'} value={String(value ?? '')} onChange={(e) => onChange(e.target.value)} />;
  } else if (spec.type === 'lines') {
    control = (
      <textarea
        dir={dir}
        className={input + ' min-h-28'}
        value={((value as string[]) ?? []).join('\n')}
        onChange={(e) => onChange(e.target.value.split('\n'))}
      />
    );
  } else {
    control = (
      <input
        dir={spec.type === 'url' ? 'ltr' : dir}
        inputMode={spec.type === 'url' ? 'url' : undefined}
        className={input}
        value={String(value ?? '')}
        onChange={(e) => onChange(e.target.value)}
      />
    );
  }
  return (
    <label className="block">
      <span className="text-ink-muted mb-1 block text-xs font-semibold">
        {spec.label}
        {spec.type === 'lines' && ' (one per line)'}
      </span>
      {control}
      {'hint' in spec && spec.hint && <span className="text-ink-muted mt-1 block text-xs">{spec.hint}</span>}
    </label>
  );
}

function Items({
  title,
  fields,
  blank,
  items,
  onChange,
  rtl,
  nested = false,
}: {
  title: string;
  fields: FieldSpec[];
  blank: Item;
  items: Item[];
  onChange: (v: Item[]) => void;
  rtl: boolean;
  nested?: boolean;
}) {
  // Stable keys for React while items move; not saved.
  const [keys, setKeys] = useState(() => items.map(() => crypto.randomUUID()));
  const update = (next: Item[], nextKeys: string[]) => {
    setKeys(nextKeys);
    onChange(next);
  };
  return (
    <div className="space-y-2">
      {nested && <p className="text-ink-muted text-xs font-semibold">{title}s</p>}
      {items.map((item, i) => (
        <details key={keys[i]} className={`border-line rounded-2xl border ${nested ? '' : 'bg-paper-raised'}`}>
          <summary className="flex min-h-12 cursor-pointer items-center gap-3 px-4 py-2">
            <span className="text-ink-muted font-mono text-xs">{String(i + 1).padStart(2, '0')}</span>
            <span dir="auto" className="min-w-0 flex-1 truncate text-start font-semibold">
              {label(item, title)}
            </span>
          </summary>
          <div className="border-line space-y-3 border-t p-4">
            {fields.map((f) => (
              <Field key={f.key} spec={f} rtl={rtl} value={item[f.key]} onChange={(v) => onChange(items.map((x, k) => (k === i ? { ...x, [f.key]: v } : x)))} />
            ))}
            <div className="flex gap-2">
              <button type="button" className={small} disabled={i === 0} onClick={() => update(move(items, i, -1), move(keys, i, -1))} aria-label={`Move ${title} up`}>
                ↑
              </button>
              <button type="button" className={small} disabled={i === items.length - 1} onClick={() => update(move(items, i, 1), move(keys, i, 1))} aria-label={`Move ${title} down`}>
                ↓
              </button>
              <Confirm
                label={`Remove ${title}`}
                title={`Remove this ${title.toLowerCase()}?`}
                description="It goes from the site when you save."
                onConfirm={() => update(items.filter((_, k) => k !== i), keys.filter((_, k) => k !== i))}
              >
                <Trash2 />
              </Confirm>
            </div>
          </div>
        </details>
      ))}
      <button type="button" className={small} onClick={() => update([...items, structuredClone(blank)], [...keys, crypto.randomUUID()])}>
        + Add {title.toLowerCase()}
      </button>
    </div>
  );
}

/** Lines lists: drop the empty lines before saving. */
function clean(items: Item[], fields: FieldSpec[]): Item[] {
  return items.map((item) => {
    const out: Item = { ...item };
    for (const f of fields) {
      if (f.type === 'lines') out[f.key] = ((item[f.key] as string[]) ?? []).map((s) => s.trim()).filter(Boolean);
      if (f.type === 'list') out[f.key] = clean((item[f.key] as Item[]) ?? [], f.fields);
    }
    return out;
  });
}

export function ListEditor({
  section,
  locale,
  title,
  fields,
  blank,
  initial,
}: {
  section: string;
  locale: 'en' | 'ar';
  title: string;
  fields: FieldSpec[];
  blank: Item;
  initial: Item[];
}) {
  const [items, setItems] = useState(initial);
  const [changedAt, setChangedAt] = useState(0);
  const [sentAt, setSentAt] = useState(0);
  const [state, action, pending] = useActionState<SaveState, FormData>(savePortfolioSection, { status: 'idle' });

  useSaveToast(state);
  // Changed after the last save (or never saved and changed).
  const dirty = changedAt > (state.status === 'saved' ? sentAt : 0);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener('beforeunload', warn);
    return () => removeEventListener('beforeunload', warn);
  }, [dirty]);

  return (
    <form action={action} onSubmit={() => setSentAt(Date.now())} className="mt-6 space-y-6">
      <input type="hidden" name="section" value={section} />
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="payload" value={JSON.stringify(clean(items, fields))} />
      <Items
        title={title}
        fields={fields}
        blank={blank}
        items={items}
        rtl={locale === 'ar'}
        onChange={(v) => {
          setItems(v);
          setChangedAt(Date.now());
        }}
      />
      <div className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-10 flex flex-wrap items-center gap-3 border-t border-line bg-paper/95 py-3 backdrop-blur md:bottom-0">
        <button disabled={pending} className="bg-red text-on-red min-h-12 rounded-xl px-6 font-semibold disabled:opacity-60 mouse:hover:bg-red-ink">
          {pending ? 'Saving…' : 'Save'}
        </button>
        <p aria-live="polite" className="text-sm">
          {dirty && state.status !== 'error' && <span className="text-ink-muted">Unsaved changes</span>}
          {state.status === 'error' && <span className="text-red-ink">{state.message}</span>}
        </p>
        {state.status === 'error' && state.issues && (
          <ul className="text-red-ink w-full list-inside list-disc text-sm">
            {state.issues.slice(0, 8).map((i) => (
              <li key={i.path + i.message}>
                <code dir="ltr">#{Number(i.path.split('.')[0]) + 1} {i.path.split('.').slice(1).join('.')}</code>: {i.message}
              </li>
            ))}
          </ul>
        )}
      </div>
    </form>
  );
}
