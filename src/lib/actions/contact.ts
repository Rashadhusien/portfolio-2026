'use server';

import { headers } from 'next/headers';
import { Resend } from 'resend';
import { getDict, type Locale } from '@/lib/dict';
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

// Best-effort limit per IP (instances are reused on Fluid Compute, so this catches bursts).
const recent = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

function rateLimited(ip: string) {
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  hits.push(now);
  recent.set(ip, hits);
  return hits.length > MAX_PER_WINDOW;
}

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

  const h = await headers();
  const ip = (h.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown';
  if (rateLimited(ip)) return { status: 'error', code: 'tooFast', values };

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error('[contact] RESEND_API_KEY is not set');
    return { status: 'error', code: 'failed', values };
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
      return { status: 'error', code: 'failed', values };
    }
    return { status: 'ok' };
  } catch (err) {
    console.error('[contact] send failed', err instanceof Error ? err.message : err);
    return { status: 'error', code: 'failed', values };
  }
}
