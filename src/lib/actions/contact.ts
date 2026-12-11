'use server';

import { Resend } from 'resend';
import { getDb, hasDb } from '@/db';
import { addMessage, markEmailed } from '@/lib/inbox/repo';
import { getDict, type Locale } from '@/lib/dict';
import { clientIp, isRateLimited } from '@/lib/ratelimit';
import { validateContact, type ContactErrors, type ContactValues } from '@/lib/contact-rules';

export type ContactState =
  | { status: 'idle' }
  | { status: 'ok' }
  | {
      status: 'error';
      code: 'invalid' | 'failed' | 'tooFast';
      fields?: ContactErrors;
      /** React resets the form after an action, so the typed values come back to refill it. */
      values?: ContactValues;
    };

const clean = (v: FormDataEntryValue | null, max: number) =>
  String(v ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .trim()
    .slice(0, max);

export async function sendContactMessage(
  _prev: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const locale: Locale = formData.get('locale') === 'ar' ? 'ar' : 'en';
  const { site, ui } = getDict(locale);
  const f = ui.contactPage.form;

  // Spam guards: hidden honeypot field + a minimum time on the page.
  if (clean(formData.get('website'), 200)) return { status: 'ok' };

  const name = clean(formData.get('name'), 80);
  const email = clean(formData.get('email'), 120);
  const message = clean(formData.get('message'), 4000);
  const pick = (key: string, list: string[]) => {
    const v = clean(formData.get(key), 60);
    return list.includes(v) ? v : '';
  };
  const type = pick('type', f.types);
  const budget = pick('budget', f.budgets);
  const timeline = pick('timeline', f.timelines);
  const values: ContactValues = { name, email, message, type, budget, timeline };

  const startedAt = Number(formData.get('startedAt') ?? 0);
  if (!startedAt || Date.now() - startedAt < 3000) return { status: 'error', code: 'tooFast', values };

  const fields = validateContact({ name, email, message });
  if (Object.keys(fields).length) return { status: 'error', code: 'invalid', fields, values };

  if (await isRateLimited('contact', await clientIp())) return { status: 'error', code: 'tooFast', values };

  // Keep it in the dashboard's inbox first, so a message is never lost if the email fails.
  let savedId: string | null = null;
  if (hasDb()) {
    try {
      savedId = await addMessage(getDb(), { name, email, kind: type, budget, timeline, body: message, locale, emailed: false });
    } catch (err) {
      console.error('[contact] could not save to the inbox', err instanceof Error ? err.message : err);
    }
  }
  const ok: ContactState = { status: 'ok' };
  const failed: ContactState = savedId ? ok : { status: 'error', code: 'failed', values };

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error('[contact] RESEND_API_KEY is not set');
    return failed;
  }

  const lines = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Needs: ${type || '—'}`,
    `Budget: ${budget || '—'}`,
    `Timeline: ${timeline || '—'}`,
    `Language: ${locale === 'ar' ? 'Arabic' : 'English'}`,
    '',
    message,
  ];

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      // Without a verified domain Resend sends from onboarding@resend.dev to the account owner only.
      from: 'Portfolio contact <onboarding@resend.dev>',
      to: [site.email],
      replyTo: email,
      subject: `New project inquiry — ${type || 'General'} — ${name}`,
      text: lines.join('\n'),
    });
    if (error) {
      console.error('[contact] Resend error', error.name);
      return failed;
    }
    if (savedId) await markEmailed(getDb(), savedId).catch(() => {});
    return ok;
  } catch (err) {
    console.error('[contact] send failed', err instanceof Error ? err.message : err);
    return failed;
  }
}
