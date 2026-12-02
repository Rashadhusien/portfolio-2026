My old portfolio was a port of someone else's design. It looked good, but it didn't look like *me*. So I rebuilt it around my own brand — paper, ink and one red — and in two languages, because half the people I make content for read Arabic first.

Here are the parts that surprised me.

## Two languages, two root layouts

English lives at `/` and Arabic at `/ar`. I wanted both pages to be fully static and to have the right `lang` and `dir` on the `<html>` tag from the first byte — not patched in later with JavaScript.

The cleanest way in the App Router was two root layouts in route groups:

```tsx
// app/(ar)/layout.tsx
export default function ArabicLayout({ children }) {
  return (
    <RootDocument locale="ar" fonts={fontsAr}>
      {children}
    </RootDocument>
  );
}
```

All the text lives in two dictionaries with the exact same shape, so every component just asks for the words in the current language.

## Arabic letters refuse to be split

My headings animate letter by letter. In Arabic that breaks completely: the letters of a word are joined, and wrapping each one in its own `<span>` disconnects them.

The fix was small — Arabic words stay whole and animate word by word:

```ts
const ARABIC = /[؀-ۿ]/;

export function splitTextIntoChars(text: string): string[][] {
  return text.split(' ').map((word) => (ARABIC.test(word) ? [word] : word.split('')));
}
```

The next surprise: English words inside an Arabic sentence came out reversed — `Front-End` showed as `dnE-tnorF`. Each letter was an inline block in a right-to-left line. Giving every word `dir="auto"` fixed it.

## The loading screen that made the page jump

Lighthouse gave the Arabic home page a layout shift (CLS) of **0.88**. The culprit was my loading screen: it waited to measure the window before rendering, and it left the screen by animating `bottom`, which moves layout.

Rendering it in the first HTML with a fixed `viewBox`, and moving it out with a `transform`, brought CLS down to **0.04**.

## Fonts per language

Both languages were preloading every font — fourteen files. Splitting the fonts by language brought it down to **four** files for English and **eight** for Arabic, and the decorative fonts now load only when a page needs them.

## What I took away

- Build bilingual from the data up. If the text isn't in a dictionary, it will be forgotten in one language.
- RTL isn't just `dir="rtl"`. Logical properties (`start`/`end`), word direction and letter joining all matter.
- Measure before you guess. Every big win here came from reading what Lighthouse actually blamed.
