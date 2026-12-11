'use client';

import { AlertTriangle, Bold, Code, Columns2, Copy, Heading2, ImagePlus, Info, Link2, List, Maximize2, Minimize2 } from 'lucide-react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useTransition, type ClipboardEvent, type DragEvent, type KeyboardEvent, type ReactNode } from 'react';
import { toast } from 'sonner';
import { previewMarkdownAction } from '@/lib/actions/admin-blog';
import { checkMarkdown, headingsOf } from '@/lib/markdown/check';
import { Button } from './ui/button';
import { IMAGE_TYPES, uploadImage } from './uploadImage';

type Locale = 'en' | 'ar';
type View = 'write' | 'preview' | 'both';

const KEYS = 'Ctrl+S save · Ctrl+B bold · Ctrl+K link · Ctrl+Shift+P preview · Esc leave full screen';

/**
 * Markdown with a toolbar, the site's own rendering, and a full-screen mode.
 * Pictures can be pasted or dropped in (they upload to Blob). Under the text: words, reading time,
 * and links or pictures the site would drop. Shortcuts in KEYS; Ctrl+S saves the form it is in.
 */
export function MarkdownEditor({
  locale,
  slug,
  value,
  onChange,
  other,
  title,
  folder = 'blog',
}: {
  locale: Locale;
  slug: string;
  value: string;
  onChange: (v: string) => void;
  /** The same text in the other language: its headings can start this one. */
  other?: string;
  /** Shown at the top in full screen. */
  title?: string;
  folder?: 'blog';
}) {
  const area = useRef<HTMLTextAreaElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const latest = useRef(value);
  useLayoutEffect(() => {
    latest.current = value;
  }, [value]);
  const [full, setFull] = useState(false);
  const [view, setView] = useState<View>('write');
  const [preview, setPreview] = useState<ReactNode>(null);
  const [rendering, startRender] = useTransition();
  const [uploading, setUploading] = useState(0);
  const [dropping, setDropping] = useState(false);
  const ar = locale === 'ar';
  const dir = ar ? 'rtl' : 'ltr';
  const check = useMemo(() => checkMarkdown(value), [value]);
  const otherHeadings = useMemo(() => (other ? headingsOf(other) : []), [other]);
  const canCopyHeadings = otherHeadings.length > 0 && headingsOf(value).length === 0;

  // Render a moment after typing stops.
  useEffect(() => {
    const t = setTimeout(() => {
      startRender(async () => setPreview(await previewMarkdownAction(value)));
    }, 700);
    return () => clearTimeout(t);
  }, [value]);

  // Full screen: the page behind doesn't scroll, and the text keeps the cursor.
  useEffect(() => {
    if (!full) return;
    const html = document.documentElement;
    const before = html.style.overflow;
    html.style.overflow = 'hidden';
    area.current?.focus({ preventScroll: true });
    return () => {
      html.style.overflow = before;
    };
  }, [full]);

  /** Wraps the selection (or a placeholder) and selects what was inserted. */
  const insert = (before: string, after = '', placeholder = '') => {
    const el = area.current;
    const v = latest.current;
    const s = el?.selectionStart ?? v.length;
    const e = el?.selectionEnd ?? v.length;
    const picked = v.slice(s, e) || placeholder;
    onChange(v.slice(0, s) + before + picked + after + v.slice(e));
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(s + before.length, s + before.length + picked.length);
    });
  };
  /** Like insert, on its own lines (blank line before and after). */
  const block = (before: string, after = '', placeholder = '') => {
    const v = latest.current;
    const s = area.current?.selectionStart ?? v.length;
    const head = v.slice(0, s);
    const lead = s === 0 || head.endsWith('\n\n') ? '' : head.endsWith('\n') ? '\n' : '\n\n';
    insert(lead + before, `${after}\n\n`, placeholder);
  };

  /** Uploads pictures (picked, pasted or dropped) and puts them where the cursor is. */
  const addImages = async (files: File[]) => {
    const pics = files.filter((f) => IMAGE_TYPES.split(',').includes(f.type));
    if (files.length && !pics.length) toast.error('Only WebP, AVIF, PNG or JPEG pictures.');
    if (!pics.length) return;
    setUploading((n) => n + pics.length);
    const done: string[] = [];
    for (const f of pics) {
      try {
        done.push(`![${ar ? 'وصف الصورة' : 'What the picture shows'}](${await uploadImage(folder, slug, f)})`);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : `${f.name}: upload failed`);
      } finally {
        setUploading((n) => n - 1);
      }
    }
    if (file.current) file.current.value = '';
    if (done.length) block(done.join('\n\n'));
  };

  const onPaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const files = [...e.clipboardData.files];
    if (!files.length) return;
    e.preventDefault();
    void addImages(files);
  };
  const onDrop = (e: DragEvent<HTMLTextAreaElement>) => {
    setDropping(false);
    const files = [...e.dataTransfer.files];
    if (!files.length) return;
    e.preventDefault();
    void addImages(files);
  };

  const togglePreview = () => setView((v) => (v === 'preview' ? 'write' : 'preview'));

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape' && full) {
      e.preventDefault();
      setFull(false);
      return;
    }
    if (!(e.ctrlKey || e.metaKey)) return;
    const k = e.key.toLowerCase();
    if (k === 's') {
      e.preventDefault();
      area.current?.form?.requestSubmit();
    } else if (k === 'b' && !e.shiftKey) {
      e.preventDefault();
      insert('**', '**', ar ? 'كلام مهم' : 'bold text');
    } else if (k === 'k' && !e.shiftKey) {
      e.preventDefault();
      insert('[', '](https://)', ar ? 'اللينك' : 'link text');
    } else if (k === 'p' && e.shiftKey) {
      e.preventDefault();
      togglePreview();
    }
  };

  const copyHeadings = () => {
    const v = latest.current.trimEnd();
    onChange((v ? `${v}\n\n` : '') + otherHeadings.join('\n\n\n\n') + '\n\n');
    toast.success(`${otherHeadings.length} heading${otherHeadings.length === 1 ? '' : 's'} copied. Translate them, and write under each.`);
  };

  // [label, icon, on its own lines?, before, after, placeholder, shortcut]
  const tools: [string, ReactNode, boolean, string, string, string, string?][] = [
    ['Heading', <Heading2 key="h" />, true, '## ', '', ar ? 'عنوان' : 'Heading'],
    ['Bold', <Bold key="b" />, false, '**', '**', ar ? 'كلام مهم' : 'bold text', 'Ctrl+B'],
    ['Link', <Link2 key="l" />, false, '[', '](https://)', ar ? 'اللينك' : 'link text', 'Ctrl+K'],
    ['List', <List key="li" />, true, '- ', '', ar ? 'أول نقطة' : 'First point'],
    ['Code block', <Code key="c" />, true, '```ts\n', '\n```', 'const x = 1;'],
    ['Callout', <Info key="i" />, true, '> [!TIP]\n> ', '', ar ? 'معلومة مهمة' : 'Something worth knowing'],
  ];

  const showWrite = view !== 'preview';
  const showPreview = view !== 'write';
  // Not full screen: wide screens always show both, phones switch.
  const writeCls = full ? (showWrite ? '' : 'hidden') : `${showWrite ? '' : 'hidden'} lg:block`;
  const previewCls = full ? (showPreview ? '' : 'hidden') : `${showPreview ? '' : 'hidden'} lg:block`;
  const views: { v: View; label: string; wideOnly?: boolean }[] = [
    { v: 'write', label: 'Write' },
    { v: 'preview', label: 'Preview' },
    ...(full ? [{ v: 'both' as View, label: 'Both', wideOnly: true }] : []),
  ];
  const problems = check.badLinks.length + check.badImages.length;

  return (
    <div
      onKeyDown={onKeyDown}
      role={full ? 'dialog' : undefined}
      aria-modal={full || undefined}
      aria-label={full ? `${title ? `${title} · ` : ''}${ar ? 'العربي' : 'English'}, full screen` : undefined}
      className={
        full
          ? 'bg-paper fixed inset-0 z-[60] flex flex-col gap-2 px-[max(0.75rem,env(safe-area-inset-left))] pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(0.5rem,env(safe-area-inset-bottom))] md:px-6'
          : 'space-y-2'
      }
    >
      <div className={`flex flex-wrap items-center justify-between gap-2 ${full ? 'border-line border-b pb-2' : ''}`}>
        <div role="toolbar" aria-label="Formatting" className="flex flex-wrap gap-1">
          {tools.map(([label, icon, own, before, after, placeholder, key]) => (
            <Button
              key={label}
              type="button"
              variant="ghost"
              size="icon"
              className="size-11"
              aria-label={label}
              title={key ? `${label} (${key})` : label}
              aria-keyshortcuts={key?.replace('Ctrl', 'Control')}
              onClick={() => (own ? block(before, after, placeholder) : insert(before, after, placeholder))}
            >
              {icon}
            </Button>
          ))}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-11"
            aria-label="Add a picture"
            title="Add a picture (or paste / drop one in the text)"
            disabled={uploading > 0}
            onClick={() => file.current?.click()}
          >
            <ImagePlus />
          </Button>
          <input
            ref={file}
            type="file"
            multiple
            accept={IMAGE_TYPES}
            className="sr-only"
            tabIndex={-1}
            onChange={(e) => addImages([...(e.target.files ?? [])])}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className={`bg-ink/5 flex rounded-lg p-1 ${full ? '' : 'lg:hidden'}`} role="group" aria-label="View">
            {views.map(({ v, label, wideOnly }) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                aria-keyshortcuts={v === 'preview' ? 'Control+Shift+P' : undefined}
                onClick={() => setView(v)}
                className={`aria-pressed:bg-paper-raised min-h-11 items-center gap-1.5 rounded-md px-3 text-sm font-semibold aria-pressed:shadow-sm ${wideOnly ? 'hidden lg:inline-flex' : 'inline-flex'}`}
              >
                {v === 'both' && <Columns2 aria-hidden className="size-4" />}
                {label}
              </button>
            ))}
          </div>
          {full && (
            <Button type="submit" size="lg" aria-keyshortcuts="Control+S">
              Save
            </Button>
          )}
          <Button
            type="button"
            variant={full ? 'outline' : 'ghost'}
            size={full ? 'lg' : 'icon'}
            className={full ? '' : 'size-11'}
            aria-label={full ? 'Leave full screen' : 'Full screen'}
            title={full ? 'Leave full screen (Esc)' : 'Full screen'}
            aria-keyshortcuts={full ? 'Escape' : undefined}
            onClick={() => setFull((f) => !f)}
          >
            {full ? <Minimize2 /> : <Maximize2 />}
            {full && <span className="hidden sm:inline">Done</span>}
          </Button>
        </div>
      </div>

      {canCopyHeadings && (
        <div className="bg-ink/5 flex flex-wrap items-center gap-3 rounded-xl p-3 text-sm">
          <span className="min-w-0 flex-1">
            The {ar ? 'English' : 'Arabic'} text has {otherHeadings.length} heading{otherHeadings.length === 1 ? '' : 's'}. Start with the same parts?
          </span>
          <Button type="button" variant="outline" size="lg" onClick={copyHeadings}>
            <Copy /> Copy the headings
          </Button>
        </div>
      )}

      <div className={`grid gap-4 ${full ? `min-h-0 flex-1 ${view === 'both' ? 'lg:grid-cols-2' : ''}` : 'lg:grid-cols-2'}`}>
        <textarea
          ref={area}
          id={`body-${locale}`}
          dir={dir}
          lang={locale}
          aria-label={`Text in ${ar ? 'Arabic' : 'English'} (Markdown)`}
          aria-describedby={`body-${locale}-status`}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onPaste={onPaste}
          onDragOver={(e) => {
            if (e.dataTransfer.types.includes('Files')) {
              e.preventDefault();
              setDropping(true);
            }
          }}
          onDragLeave={() => setDropping(false)}
          onDrop={onDrop}
          className={`border-line bg-paper-raised placeholder:text-ink-muted w-full rounded-xl border px-4 py-3 text-base leading-relaxed outline-none focus-visible:border-red ${ar ? 'font-sans' : 'font-mono'} ${full ? 'h-full min-h-0 resize-none' : 'min-h-[60svh]'} ${dropping ? 'border-red border-dashed bg-red-soft/30' : ''} ${writeCls}`}
          placeholder={ar ? 'اكتب هنا… ## عنوان، **كلام مهم**، ```كود```. الصور: الصقها أو اسحبها هنا.' : 'Write here… ## Heading, **bold**, ```code```. Pictures: paste or drop them here.'}
        />
        <div
          aria-label="Preview"
          aria-busy={rendering}
          className={`border-line bg-paper overflow-x-auto rounded-xl border ${full ? 'min-h-0 overflow-y-auto' : 'min-h-[60svh] lg:max-h-[80svh] lg:overflow-y-auto'} ${previewCls} ${rendering ? 'opacity-70' : ''}`}
        >
          {/* The same wrapper as the post and lesson pages, so it reads as it will on the site. */}
          <div dir={dir} lang={locale} className="post-body mx-auto max-w-3xl px-4 py-2">
            {value.trim() ? preview : <p className="text-ink-muted py-4 text-sm">The preview shows here.</p>}
          </div>
        </div>
      </div>

      <div id={`body-${locale}-status`} className="space-y-2 text-xs">
        <p className="text-ink-muted flex flex-wrap gap-x-4 gap-y-1">
          <span aria-live="polite">
            {check.words.toLocaleString()} word{check.words === 1 ? '' : 's'}
            {check.minutes > 0 && ` · ${check.minutes} min read`}
          </span>
          {uploading > 0 && <span aria-live="polite">Uploading {uploading} picture{uploading === 1 ? '' : 's'}…</span>}
          <span className="hidden md:inline">{KEYS}</span>
        </p>
        {problems > 0 && (
          <div role="status" className="bg-red-soft text-red-ink flex gap-2 rounded-lg px-3 py-2 text-sm">
            <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />
            <div className="min-w-0">
              {check.badLinks.length > 0 && (
                <p>
                  {check.badLinks.length === 1 ? 'This link shows' : 'These links show'} as plain text on the site:{' '}
                  {check.badLinks.map((u) => (
                    <code key={u} dir="ltr" className="me-2 break-all">
                      {u}
                    </code>
                  ))}
                  Links go to a site path (/…), https, or mailto.
                </p>
              )}
              {check.badImages.length > 0 && (
                <p>
                  {check.badImages.length === 1 ? 'This picture won’t show' : 'These pictures won’t show'}:{' '}
                  {check.badImages.map((u) => (
                    <code key={u} dir="ltr" className="me-2 break-all">
                      {u}
                    </code>
                  ))}
                  Upload it here (paste or drop), or use one from /images.
                </p>
              )}
            </div>
          </div>
        )}
        {!full && (
          <p className="text-ink-muted">
            Markdown. A callout starts with <code dir="ltr">&gt; [!NOTE]</code>, <code dir="ltr">[!TIP]</code> or <code dir="ltr">[!WARNING]</code>. HTML is not
            allowed.
          </p>
        )}
      </div>
    </div>
  );
}
