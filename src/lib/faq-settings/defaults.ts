import { faq as faqEn } from '@/lib/faq';
import { faq as faqAr } from '@/lib/faq.ar';
import { faqToSettings } from './apply';
import type { FaqSettings } from './schema';

/** The chat as written in the code. */
export const defaultFaq: FaqSettings = { en: faqToSettings(faqEn), ar: faqToSettings(faqAr) };
