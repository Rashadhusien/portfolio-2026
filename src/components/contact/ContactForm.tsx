'use client';

import { useActionState, useEffect, useOptimistic, useState, type FormEvent } from 'react';
import { sendContactMessage, type ContactState } from '@/lib/actions/contact';
import { validateContact, type ContactErrors } from '@/lib/contact-rules';
import { useDict } from '@/lib/i18n-client';

function Chips({ name, label, options, value }: { name: string; label: string; options: string[]; value?: string }) {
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
              defaultChecked={value ? o === value : i === 0 && name === 'type'}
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
  // "Sent ✓" shows as soon as the message passes the checks; if the server then says no, the
  // form comes back with what was typed and the reason.
  const [shown, showSent] = useOptimistic<ContactState, ContactState>(state, (_now, next) => next);
  const send = (data: FormData) => {
    showSent({ status: 'ok' });
    return action(data);
  };
  const [startedAt, setStartedAt] = useState('');
  const [formKey, setFormKey] = useState(0);
  const [dismissed, setDismissed] = useState<ContactState | null>(null);
  // Errors found in the browser before sending (same rules as the server), so there's no round trip.
  // They apply until the server answers again (`after` is the state they were found on).
  const [local, setLocal] = useState<{ errors: ContactErrors; after: ContactState } | null>(null);

  const checkFirst = (e: FormEvent<HTMLFormElement>) => {
    const data = new FormData(e.currentTarget);
    const errors = validateContact({
      name: String(data.get('name') ?? ''),
      email: String(data.get('email') ?? ''),
      message: String(data.get('message') ?? ''),
    });
    const first = Object.keys(errors)[0];
    if (!first) return setLocal(null);
    e.preventDefault(); // not sent, so nothing is reset; the server checks again on the real send
    setLocal({ errors, after: state });
    e.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  };

  useEffect(() => {
    // When the form was shown — used server-side to drop instant bot submissions.
    const id = setTimeout(() => setStartedAt(String(Date.now())), 0);
    return () => clearTimeout(id);
  }, [formKey]);

  if (shown.status === 'ok' && shown !== dismissed) {
    return (
      <div role="status" className="bg-teal flex min-h-[28rem] flex-col justify-between rounded-[var(--radius-cam)] p-8 text-white md:p-10">
        <span className="bg-mustard grid size-12 place-items-center rounded-full text-2xl text-ink">✓</span>
        <div>
          <h2 className="heading-2 leading-tight font-semibold">{t.success.title}</h2>
          <p className="mt-3 text-lg text-white/85">{t.success.text}</p>
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              setDismissed(state);
              setFormKey((k) => k + 1);
            }}
            className="bg-paper text-ink mt-8 min-h-11 rounded-full px-5 py-2.5 text-sm font-semibold uppercase disabled:opacity-60"
          >
            {t.success.again}
          </button>
        </div>
      </div>
    );
  }

  const localErrors = local && local.after === state ? local.errors : null;
  const fields = localErrors ?? (state.status === 'error' ? state.fields ?? {} : {});
  const values = state.status === 'error' ? state.values ?? {} : {};
  const errorText = localErrors
    ? t.errors.invalid
    : state.status === 'error'
      ? state.code === 'invalid'
        ? t.errors.invalid
        : state.code === 'tooFast'
          ? t.errors.tooFast
          : t.errors.failed
      : '';

  return (
    <form
      key={formKey}
      action={send}
      onSubmit={checkFirst}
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
            defaultValue={values.name}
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
            defaultValue={values.email}
            required
            maxLength={120}
            aria-invalid={fields.email || undefined}
            className={`${inputClass(fields.email)} text-start`}
          />
          {fields.email && <span className="text-red-ink mt-1 block text-sm">{t.errors.email}</span>}
        </label>
      </div>

      <Chips name="type" label={t.form.type} options={t.form.types} value={values.type} />
      <Chips name="budget" label={t.form.budget} options={t.form.budgets} value={values.budget} />
      <Chips name="timeline" label={t.form.timeline} options={t.form.timelines} value={values.timeline} />

      <label className="block">
        <span className="text-ink-muted mb-2 block font-mono text-xs tracking-wider uppercase">
          {t.form.message}
        </span>
        <textarea
          name="message"
          required
          rows={6}
          maxLength={4000}
          defaultValue={values.message}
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
