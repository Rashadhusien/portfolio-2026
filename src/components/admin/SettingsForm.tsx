'use client';

import { useActionState, useState } from 'react';
import { useSaveToast } from './useSaveToast';
import { saveSettings, type SaveState } from '@/lib/actions/admin-settings';
import type { LocaleSettings, NowEntry, NowItem, SiteSettings } from '@/lib/settings/schema';

type Lang = 'en' | 'ar';
const LANGS: { id: Lang; label: string }[] = [
  { id: 'en', label: 'English' },
  { id: 'ar', label: 'العربية' },
];

const input =
  'min-h-11 w-full rounded-lg border border-line bg-paper-raised px-3 py-2 text-base focus-visible:border-red';
const small = 'min-h-11 min-w-11 rounded-lg border border-line px-2 text-sm font-semibold disabled:opacity-40 mouse:hover:border-red';

function move<T>(list: T[], i: number, by: number): T[] {
  const j = i + by;
  if (j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-ink-muted">{label}</span>
      {children}
    </label>
  );
}

function RowTools({ i, count, onMove, onRemove }: { i: number; count: number; onMove: (by: number) => void; onRemove: () => void }) {
  return (
    <div className="flex gap-2">
      <button type="button" className={small} onClick={() => onMove(-1)} disabled={i === 0} aria-label="Move up">
        ↑
      </button>
      <button type="button" className={small} onClick={() => onMove(1)} disabled={i === count - 1} aria-label="Move down">
        ↓
      </button>
      <button type="button" className={small} onClick={onRemove} disabled={count === 1} aria-label="Remove">
        ✕
      </button>
    </div>
  );
}

function LangColumn({ lang, value, onChange }: { lang: Lang; value: LocaleSettings; onChange: (v: LocaleSettings) => void }) {
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const setNow = (now: NowItem[]) => onChange({ ...value, now });
  const setEntries = (nowEntries: NowEntry[]) => onChange({ ...value, nowEntries });

  return (
    <div dir={dir} lang={lang} className="space-y-8">
      <section className="space-y-3">
        <h3 className="font-semibold">{lang === 'ar' ? 'متاح للشغل من' : 'Available from'}</h3>
        <input className={input} value={value.availableFrom} maxLength={24} onChange={(e) => onChange({ ...value, availableFrom: e.target.value })} />
      </section>

      <section className="space-y-3">
        <h3 className="font-semibold">{lang === 'ar' ? 'كارت "دلوقتي" في أول الصفحة' : '“Currently” card (hero)'}</h3>
        {value.now.map((item, i) => (
          <div key={i} className="space-y-2 rounded-xl border border-line p-3">
            <div className="grid gap-2 sm:grid-cols-[8rem_1fr]">
              <Field label="Label">
                <input className={input} value={item.label} maxLength={40} onChange={(e) => setNow(value.now.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)))} />
              </Field>
              <Field label="Text">
                <input className={input} value={item.text} maxLength={140} onChange={(e) => setNow(value.now.map((x, k) => (k === i ? { ...x, text: e.target.value } : x)))} />
              </Field>
            </div>
            <Field label="Link (optional: /path or https://)">
              <input dir="ltr" className={input} value={item.href ?? ''} maxLength={300} onChange={(e) => setNow(value.now.map((x, k) => (k === i ? { ...x, href: e.target.value } : x)))} />
            </Field>
            <RowTools i={i} count={value.now.length} onMove={(by) => setNow(move(value.now, i, by))} onRemove={() => setNow(value.now.filter((_, k) => k !== i))} />
          </div>
        ))}
        {value.now.length < 5 && (
          <button type="button" className={small + ' px-4'} onClick={() => setNow([...value.now, { label: '', text: '' }])}>
            + Add line
          </button>
        )}
      </section>

      <section className="space-y-3">
        <h3 className="font-semibold">{lang === 'ar' ? 'صفحة /now' : '/now page'}</h3>
        {value.nowEntries.map((entry, i) => (
          <div key={i} className="space-y-2 rounded-xl border border-line p-3">
            <div className="grid gap-2 sm:grid-cols-[8rem_1fr]">
              <Field label="Label">
                <input className={input} value={entry.label} maxLength={40} onChange={(e) => setEntries(value.nowEntries.map((x, k) => (k === i ? { ...x, label: e.target.value } : x)))} />
              </Field>
              <Field label="Title">
                <input className={input} value={entry.title} maxLength={120} onChange={(e) => setEntries(value.nowEntries.map((x, k) => (k === i ? { ...x, title: e.target.value } : x)))} />
              </Field>
            </div>
            <Field label="Text">
              <textarea className={input + ' min-h-24'} value={entry.body} maxLength={600} onChange={(e) => setEntries(value.nowEntries.map((x, k) => (k === i ? { ...x, body: e.target.value } : x)))} />
            </Field>
            <Field label="Link (optional)">
              <input dir="ltr" className={input} value={entry.href ?? ''} maxLength={300} onChange={(e) => setEntries(value.nowEntries.map((x, k) => (k === i ? { ...x, href: e.target.value } : x)))} />
            </Field>
            <RowTools i={i} count={value.nowEntries.length} onMove={(by) => setEntries(move(value.nowEntries, i, by))} onRemove={() => setEntries(value.nowEntries.filter((_, k) => k !== i))} />
          </div>
        ))}
        {value.nowEntries.length < 12 && (
          <button type="button" className={small + ' px-4'} onClick={() => setEntries([...value.nowEntries, { label: '', title: '', body: '' }])}>
            + Add block
          </button>
        )}
      </section>
    </div>
  );
}

export function SettingsForm({ initial }: { initial: SiteSettings }) {
  const [value, setValue] = useState<SiteSettings>(initial);
  const [lang, setLang] = useState<Lang>('en');
  const [state, action, pending] = useActionState<SaveState, FormData>(saveSettings, { status: 'idle' });
  useSaveToast(state);

  const mismatch = value.en.now.length !== value.ar.now.length || value.en.nowEntries.length !== value.ar.nowEntries.length;

  return (
    <form action={action} className="mt-6">
      <input type="hidden" name="payload" value={JSON.stringify(value)} />

      <div className="max-w-xs">
        <Field label="/now page last updated">
          <input type="month" className={input} value={value.nowUpdated} required onChange={(e) => setValue({ ...value, nowUpdated: e.target.value })} />
        </Field>
      </div>

      {mismatch && (
        <p role="status" className="mt-4 rounded-lg bg-mustard-soft px-3 py-2 text-sm text-ink">
          English and Arabic have a different number of items. Check that nothing is missing in one language.
        </p>
      )}

      {/* Phones: one language at a time. lg: both side by side. */}
      <div role="tablist" aria-label="Language" className="mt-6 flex gap-2 lg:hidden">
        {LANGS.map((l) => (
          <button
            key={l.id}
            type="button"
            role="tab"
            aria-selected={lang === l.id}
            onClick={() => setLang(l.id)}
            className="min-h-11 flex-1 rounded-lg border border-line text-sm font-semibold aria-selected:border-ink aria-selected:bg-ink aria-selected:text-paper"
          >
            {l.label}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        {LANGS.map((l) => (
          <div key={l.id} className={lang === l.id ? '' : 'max-lg:hidden'}>
            <h2 className="mb-4 hidden text-sm font-semibold tracking-wide text-ink-muted uppercase lg:block">{l.label}</h2>
            <LangColumn lang={l.id} value={value[l.id]} onChange={(v) => setValue({ ...value, [l.id]: v })} />
          </div>
        ))}
      </div>

      <div className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-10 mt-8 flex flex-wrap items-center gap-3 border-t border-line bg-paper/95 py-3 backdrop-blur md:bottom-0">
        <button
          disabled={pending}
          className="min-h-12 rounded-xl bg-red px-6 font-semibold text-on-red disabled:opacity-60 mouse:hover:bg-red-ink"
        >
          {pending ? 'Saving…' : 'Save'}
        </button>
        <p aria-live="polite" className="text-sm">
          {state.status === 'error' && <span className="text-red-ink">{state.message}</span>}
        </p>
        {state.status === 'error' && state.issues && (
          <ul className="w-full list-inside list-disc text-sm text-red-ink">
            {state.issues.slice(0, 8).map((i) => (
              <li key={i.path + i.message}>
                <code dir="ltr">{i.path}</code>: {i.message}
              </li>
            ))}
          </ul>
        )}
      </div>
    </form>
  );
}
