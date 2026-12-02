'use client';

import { useActionState, useEffect, useState } from 'react';
import { sendContactMessage, type ContactState } from '@/lib/actions/contact';
import { useDict } from '@/lib/i18n-client';

function Chips({ name, label, options }: { name: string; label: string; options: string[] }) {
  return (
    <fieldset>
      <legend className="text-ink-muted mb-3 font-mono text-xs tracking-wider uppercase">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o, i) => (
          <label key={o} className="flex cursor-pointer">
            <input
              type="radio"
              name={name}
              value={o}
              defaultChecked={i === 0 && name === 'type'}
              className="peer sr-only"
            />
            <span className="border-line peer-checked:border-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-red hover:border-ink inline-flex min-h-11 items-center rounded-full border px-4 py-2 text-sm font-semibold transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2">
              {o}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const inputClass = (bad?: boolean) =>
  `bg-paper-raised w-full rounded-[var(--radius-card)] border px-4 py-3 text-base outline-none transition-colors focus:border-ink ${
    bad ? 'border-red-ink' : 'border-line'
  }`;

export function ContactForm() {
  'use memo'; // compiled by the React Compiler (opt-in, see next.config.ts)
  const { ui, locale } = useDict();
  const t = ui.contactPage;
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContactMessage, {
    status: 'idle',
  });
  const [startedAt, setStartedAt] = useState('');
  const [formKey, setFormKey] = useState(0);
  const [dismissed, setDismissed] = useState<ContactState | null>(null);

  useEffect(() => {
    // When the form was shown — used server-side to drop instant bot submissions.
    const id = setTimeout(() => setStartedAt(String(Date.now())), 0);
    return () => clearTimeout(id);
  }, [formKey]);

  if (state.status === 'ok' && state !== dismissed) {
    return (
      <div className="bg-teal flex min-h-[28rem] flex-col justify-between rounded-[var(--radius-cam)] p-8 text-white md:p-10">
        <span className="bg-mustard grid size-12 place-items-center rounded-full text-2xl text-ink">✓</span>
        <div>
          <h2 className="heading-2 leading-tight font-semibold">{t.success.title}</h2>
          <p className="mt-3 text-lg text-white/85">{t.success.text}</p>
          <button
            type="button"
            onClick={() => {
              setDismissed(state);
              setFormKey((k) => k + 1);
            }}
            className="bg-paper text-ink mt-8 rounded-full px-5 py-2.5 text-sm font-semibold uppercase"
          >
            {t.success.again}
          </button>
        </div>
      </div>
    );
  }

  const fields = state.status === 'error' ? state.fields ?? {} : {};
  const errorText =
    state.status === 'error'
      ? state.code === 'invalid'
        ? t.errors.invalid
        : state.code === 'tooFast'
          ? t.errors.tooFast
          : t.errors.failed
      : '';

  return (
    <form
      key={formKey}
      action={action}
      noValidate
      className="bg-paper border-line space-y-8 rounded-[var(--radius-cam)] border p-6 md:p-10"
    >
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="startedAt" value={startedAt} />
      {/* Honeypot: hidden from people, bots fill it in */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <label className="block">
          <span className="text-ink-muted mb-2 block font-mono text-xs tracking-wider uppercase">
            {t.form.name}
          </span>
          <input
            name="name"
            autoComplete="name"
            required
            maxLength={80}
            aria-invalid={fields.name || undefined}
            className={inputClass(fields.name)}
          />
          {fields.name && <span className="text-red-ink mt-1 block text-sm">{t.errors.name}</span>}
        </label>
        <label className="block">
          <span className="text-ink-muted mb-2 block font-mono text-xs tracking-wider uppercase">
            {t.form.email}
          </span>
          <input
            name="email"
            type="email"
            dir="ltr"
            autoComplete="email"
            required
            maxLength={120}
            aria-invalid={fields.email || undefined}
            className={`${inputClass(fields.email)} text-start`}
          />
          {fields.email && <span className="text-red-ink mt-1 block text-sm">{t.errors.email}</span>}
        </label>
      </div>

      <Chips name="type" label={t.form.type} options={t.form.types} />
      <Chips name="budget" label={t.form.budget} options={t.form.budgets} />
      <Chips name="timeline" label={t.form.timeline} options={t.form.timelines} />

      <label className="block">
        <span className="text-ink-muted mb-2 block font-mono text-xs tracking-wider uppercase">
          {t.form.message}
        </span>
        <textarea
          name="message"
          required
          rows={6}
          maxLength={4000}
          placeholder={t.form.messageHint}
          aria-invalid={fields.message || undefined}
          className={`${inputClass(fields.message)} resize-y`}
        />
        {fields.message && <span className="text-red-ink mt-1 block text-sm">{t.errors.message}</span>}
      </label>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="bg-red text-on-red hover:bg-ink rounded-full px-7 py-3.5 text-sm font-semibold uppercase transition-colors disabled:opacity-60"
        >
          {pending ? t.form.sending : `${t.form.send} ${ui.arrow}`}
        </button>
        <p role="status" aria-live="polite" className="text-red-ink text-sm">
          {errorText}
        </p>
      </div>
    </form>
  );
}
