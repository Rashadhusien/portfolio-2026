'use client';

import { Bold, Code, Heading2, ImagePlus, Info, Link2, List } from 'lucide-react';
import { useEffect, useRef, useState, useTransition, type ReactNode } from 'react';
import { toast } from 'sonner';
import { previewMarkdownAction } from '@/lib/actions/admin-blog';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { IMAGE_TYPES, uploadImage } from './uploadImage';

type Locale = 'en' | 'ar';

/** Markdown with a small toolbar and the site's own rendering next to it (or in its own tab on phones). */
export function MarkdownEditor({
  locale,
  slug,
  value,
  onChange,
  folder = 'blog',
}: {
  locale: Locale;
  slug: string;
  value: string;
  onChange: (v: string) => void;
  folder?: 'blog';
}) {
  const area = useRef<HTMLTextAreaElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const [view, setView] = useState<'write' | 'preview'>('write');
  const [preview, setPreview] = useState<ReactNode>(null);
  const [rendering, startRender] = useTransition();
  const [uploading, setUploading] = useState(false);
  const dir = locale === 'ar' ? 'rtl' : 'ltr';

  // Render a moment after typing stops.
  useEffect(() => {
    const t = setTimeout(() => {
      startRender(async () => setPreview(await previewMarkdownAction(value)));
    }, 700);
    return () => clearTimeout(t);
  }, [value]);

  /** Wraps the selection (or a placeholder) and selects what was inserted. */
  const insert = (before: string, after = '', placeholder = '') => {
    const el = area.current;
    if (!el) return;
    const { selectionStart: s, selectionEnd: e } = el;
    const picked = value.slice(s, e) || placeholder;
    const next = value.slice(0, s) + before + picked + after + value.slice(e);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(s + before.length, s + before.length + picked.length);
    });
  };
  /** Like insert, on its own lines (blank line before and after). */
  const block = (before: string, after = '', placeholder = '') => {
    const s = area.current?.selectionStart ?? value.length;
    const head = value.slice(0, s);
    const lead = s === 0 || head.endsWith('\n\n') ? '' : head.endsWith('\n') ? '\n' : '\n\n';
    insert(lead + before, `${after}\n\n`, placeholder);
  };

  const addImage = async (f: File | undefined) => {
    if (!f) return;
    setUploading(true);
    try {
      const url = await uploadImage(folder, slug, f);
      block('![', `](${url})`, ar ? 'وصف الصورة' : 'What the picture shows');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      if (file.current) file.current.value = '';
    }
  };

  const ar = locale === 'ar';
  // [label, icon, on its own lines?, before, after, placeholder]
  const tools: [string, ReactNode, boolean, string, string, string][] = [
    ['Heading', <Heading2 key="h" />, true, '## ', '', ar ? 'عنوان' : 'Heading'],
    ['Bold', <Bold key="b" />, false, '**', '**', ar ? 'كلام مهم' : 'bold text'],
    ['Link', <Link2 key="l" />, false, '[', '](https://)', ar ? 'اللينك' : 'link text'],
    ['List', <List key="li" />, true, '- ', '', ar ? 'أول نقطة' : 'First point'],
    ['Code block', <Code key="c" />, true, '```ts\n', '\n```', 'const x = 1;'],
    ['Callout', <Info key="i" />, true, '> [!TIP]\n> ', '', ar ? 'معلومة مهمة' : 'Something worth knowing'],
  ];

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="toolbar" aria-label="Formatting" className="flex flex-wrap gap-1">
          {tools.map(([label, icon, own, before, after, placeholder]) => (
            <Button
              key={label}
              type="button"
              variant="ghost"
              size="icon"
              aria-label={label}
              title={label}
              onClick={() => (own ? block(before, after, placeholder) : insert(before, after, placeholder))}
            >
              {icon}
            </Button>
          ))}
          <Button type="button" variant="ghost" size="icon" aria-label="Add a picture" title="Add a picture" disabled={uploading} onClick={() => file.current?.click()}>
            <ImagePlus />
          </Button>
          <input ref={file} type="file" accept={IMAGE_TYPES} className="sr-only" tabIndex={-1} onChange={(e) => addImage(e.target.files?.[0])} />
        </div>
        <div className="bg-ink/5 flex rounded-lg p-1 lg:hidden" role="group" aria-label="View">
          {(['write', 'preview'] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className="aria-pressed:bg-paper-raised min-h-11 rounded-md px-4 text-sm font-semibold capitalize aria-pressed:shadow-sm"
            >
              {v}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Textarea
          ref={area}
          id={`body-${locale}`}
          dir={dir}
          aria-label="Text (Markdown)"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`min-h-[60svh] font-mono leading-relaxed ${view === 'write' ? '' : 'hidden lg:block'}`}
          placeholder={locale === 'ar' ? 'اكتب هنا… ## عنوان، **كلام مهم**، ```كود```' : 'Write here… ## Heading, **bold**, ```code```'}
        />
        <div
          aria-label="Preview"
          aria-busy={rendering}
          dir={dir}
          lang={locale}
          className={`post-body border-line bg-paper min-h-[60svh] overflow-x-auto rounded-xl border px-4 py-2 lg:max-h-[80svh] lg:overflow-y-auto ${view === 'preview' ? '' : 'hidden lg:block'} ${rendering ? 'opacity-70' : ''}`}
        >
          {value.trim() ? preview : <p className="text-ink-muted py-4 text-sm">The preview shows here.</p>}
        </div>
      </div>
      <p className="text-ink-muted text-xs">
        Markdown. A callout starts with <code dir="ltr">&gt; [!NOTE]</code>, <code dir="ltr">[!TIP]</code> or <code dir="ltr">[!WARNING]</code>. HTML is not
        allowed.
      </p>
    </div>
  );
}

