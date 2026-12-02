/** Contact form rules, shared by the browser (instant feedback) and the server action (the real check). */
export type ContactField = 'name' | 'email' | 'message';
export type ContactErrors = Partial<Record<ContactField, true>>;

/** What the visitor typed, sent back after an error so the form can refill itself. */
export type ContactValues = Partial<Record<ContactField | 'type' | 'budget' | 'timeline', string>>;

export function validateContact(v: { name: string; email: string; message: string }): ContactErrors {
  const errors: ContactErrors = {};
  if (v.name.trim().length < 2) errors.name = true;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) errors.email = true;
  if (v.message.trim().length < 20) errors.message = true;
  return errors;
}
