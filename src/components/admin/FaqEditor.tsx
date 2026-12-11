'use client';

import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';
import { useActionState, useMemo, useState } from 'react';
import { saveFaqAction } from '@/lib/actions/admin-faq';
import type { SaveState } from '@/lib/actions/admin-settings';
import { match, type Faq } from '@/lib/chat';
import * as dataAr from '@/lib/data.ar';
import * as dataEn from '@/lib/data';
import { buildDict } from '@/lib/dict-build';
import { faq as faqAr } from '@/lib/faq.ar';
import { faq as faqEn } from '@/lib/faq';
import { applyFaq } from '@/lib/faq-settings/apply';
import type { FaqItem, FaqLocale } from '@/lib/faq-settings/schema';
import type { ClientDict } from '@/lib/i18n-client';
import { localePath } from '@/lib/locale';
import { Confirm } from './Confirm';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { Textarea } from './ui/textarea';
import { useSaveToast } from './useSaveToast';

type Draft = Omit<FaqItem, 'keys' | 'links'> & { keys: string; links: string; first: boolean; key: string };

const lines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean);
const toDraft = (s: FaqLocale): Draft[] =>
  s.entries.map((e) => ({
    ...e,
    keys: e.keys.join('\n'),
    links: e.links.map((l) => `${l.label} | ${l.url}`).join('\n'),
    first: s.start.includes(e.id),
    key: e.id,
  }));
function fromDraft(items: Draft[], start: string[]): FaqLocale {
  const entries = items.map((e) => ({
    id: e.id,
    builtIn: e.builtIn,
    hidden: e.hidden,
    q: e.q,
    text: e.text,
    keys: lines(e.keys),
    links: lines(e.links).map((l) => {
      const [label, ...url] = l.split('|');
      return { label: label.trim(), url: url.join('|').trim() };
    }),
  }));
  // Keep the saved order of first questions, then add newly starred ones.
  const starred = items.filter((e) => e.first && !e.hidden).map((e) => e.id);
  return { entries, start: [...start.filter((id) => starred.includes(id)), ...starred.filter((id) => !start.includes(id))] };
}

function Entry({ e, set, auto, rtl, tools }: { e: Draft; set: (e: Draft) => void; auto: string; rtl: boolean; tools: React.ReactNode }) {
  const dir = rtl ? 'rtl' : 'ltr';
  const id = (k: string) => `${e.key}-${k}`;
  return (
    <details className={`border-line bg-paper-raised rounded-2xl border ${e.hidden ? 'opacity-60' : ''}`}>
      <summary className="flex min-h-14 cursor-pointer items-center gap-3 px-4 py-2">
        <span dir="auto" className="min-w-0 flex-1 truncate text-start font-semibold">
          {e.q || 'New question'}
        </span>
        {e.first && <span className="bg-mustard-soft text-ink shrink-0 rounded-full px-2 py-0.5 text-xs">First</span>}
        {e.hidden && <span className="border-line shrink-0 rounded-full border px-2 py-0.5 text-xs">Hidden</span>}
        {!e.builtIn && <span className="border-line shrink-0 rounded-full border px-2 py-0.5 text-xs">Yours</span>}
      </summary>
      <div className="border-line space-y-4 border-t p-4">
        <div className="space-y-1.5">
          <Label htmlFor={id('q')} className="text-ink-muted text-xs font-semibold">Question (the button)</Label>
          <Input id={id('q')} dir={dir} value={e.q} onChange={(v) => set({ ...e, q: v.target.value })} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={id('keys')} className="text-ink-muted text-xs font-semibold">Keywords (one per line)</Label>
          <Textarea id={id('keys')} dir={dir} className="min-h-24" value={e.keys} onChange={(v) => set({ ...e, keys: v.target.value })} />
          <p className="text-ink-muted text-xs">A typed question goes to the entry whose words it contains most. Phrases count more than single words.</p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={id('text')} className="text-ink-muted text-xs font-semibold">Answer</Label>
          <Textarea id={id('text')} dir={dir} className="min-h-28" placeholder={e.builtIn ? `Empty = the automatic answer:\n${auto}` : ''} value={e.text} onChange={(v) => set({ ...e, text: v.target.value })} />
          <p className="text-ink-muted text-xs">
            {e.builtIn ? 'Leave it empty to keep the answer built from the site data (it updates by itself). ' : ''}
            You can write {'{name}'}, {'{email}'}, {'{city}'} or {'{available}'}.
          </p>
        </div>
        {(e.text || !e.builtIn) && (
          <div className="space-y-1.5">
            <Label htmlFor={id('links')} className="text-ink-muted text-xs font-semibold">Links (one per line)</Label>
            <Textarea id={id('links')} dir="ltr" className="min-h-20" placeholder="Contact page | /contact" value={e.links} onChange={(v) => set({ ...e, links: v.target.value })} />
          </div>
        )}
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="border-line flex min-h-12 items-center gap-3 rounded-xl border px-4">
            <Switch checked={!e.hidden} onCheckedChange={(v) => set({ ...e, hidden: !v })} />
            <span className="text-sm font-semibold">Show in the chat</span>
          </label>
          <label className="border-line flex min-h-12 items-center gap-3 rounded-xl border px-4">
            <Switch checked={e.first} onCheckedChange={(v) => set({ ...e, first: v })} />
            <span className="text-sm font-semibold">One of the first questions</span>
          </label>
        </div>
        {tools}
      </div>
    </details>
  );
}

export function FaqEditor({ locale, initial }: { locale: 'en' | 'ar'; initial: FaqLocale }) {
  const [items, setItems] = useState(() => toDraft(initial));
  const [question, setQuestion] = useState('');
  const [state, action, pending] = useActionState<SaveState, FormData>(saveFaqAction, { status: 'idle' });
  useSaveToast(state);

  const rtl = locale === 'ar';
  const builtIn: Faq = rtl ? faqAr : faqEn;
  const d: ClientDict = useMemo(
    () => ({ ...buildDict(rtl ? dataAr : dataEn), locale, href: (p: string) => localePath(locale, p) }),
    [rtl, locale],
  );
  const payload = fromDraft(items, initial.start);
  const live = applyFaq(builtIn, payload);
  const hit = question.trim() ? match(live, question) : null;
  const reply = question.trim() ? (hit ? hit.answer(d) : live.fallback(d)) : null;
  const autoAnswer = (id: string) => builtIn.entries.find((x) => x.id === id)?.answer(d).text ?? '';

  const move = (i: number, by: number) => {
    const j = i + by;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    setItems(next);
  };

  return (
    <form action={action} className="mt-6 space-y-6">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="payload" value={JSON.stringify(payload)} />

      <section className="border-line rounded-2xl border border-dashed p-4">
        <Label htmlFor="try" className="font-semibold">
          Try a question
        </Label>
        <Input id="try" dir={rtl ? 'rtl' : 'ltr'} className="mt-2" placeholder={rtl ? 'مثلًا: بكام الموقع؟' : 'e.g. how much is a website?'} value={question} onChange={(e) => setQuestion(e.target.value)} />
        {reply && (
          <div className="mt-3 space-y-1 text-sm" aria-live="polite">
            <p className="text-ink-muted">{hit ? <>Goes to: <strong className="text-ink">{hit.q}</strong></> : 'No match: the “I don’t know” answer.'}</p>
            <p dir="auto" className="bg-paper-raised rounded-xl p-3">
              {reply.text}
            </p>
          </div>
        )}
        <p className="text-ink-muted mt-2 text-xs">Uses this page’s changes before you save.</p>
      </section>

      <ol className="space-y-2">
        {items.map((e, i) => (
          <li key={e.key}>
            <Entry
              e={e}
              rtl={rtl}
              auto={e.builtIn ? autoAnswer(e.id) : ''}
              set={(v) => setItems(items.map((x, k) => (k === i ? v : x)))}
              tools={
                <div className="flex gap-2">
                  <Button type="button" variant="outline" size="icon" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move question up">
                    <ArrowUp />
                  </Button>
                  <Button type="button" variant="outline" size="icon" disabled={i === items.length - 1} onClick={() => move(i, 1)} aria-label="Move question down">
                    <ArrowDown />
                  </Button>
                  {!e.builtIn && (
                    <Confirm label="Remove question" title="Remove this question?" description="It goes from the chat when you save." onConfirm={() => setItems(items.filter((_, k) => k !== i))}>
                      <Trash2 />
                    </Confirm>
                  )}
                </div>
              }
            />
          </li>
        ))}
      </ol>
      <Button
        type="button"
        variant="outline"
        size="lg"
        onClick={() => {
          const key = `q-${crypto.randomUUID().slice(0, 8)}`;
          setItems([...items, { id: key, key, builtIn: false, q: '', keys: '', text: '', links: '', first: false }]);
        }}
      >
        + Add a question
      </Button>

      <div className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-10 flex flex-wrap items-center gap-3 border-t border-line bg-paper/95 py-3 backdrop-blur md:bottom-0">
        <Button size="lg" disabled={pending}>
          {pending ? 'Saving…' : 'Save'}
        </Button>
        {state.status === 'error' && state.issues && (
          <ul className="text-red-ink w-full list-inside list-disc text-sm">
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
