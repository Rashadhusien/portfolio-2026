import type { CSSProperties } from 'react';
import {
  getCharClassName,
  getWordWrapperClassName,
  splitTextIntoChars,
} from '@/lib/functions';

type SplitTextProps = {
  text: string;
  isFancyFont?: boolean;
  isNewLine?: boolean;
  className?: string;
  isSpace?: boolean;
  id?: string;
  /** Hide from screen readers when a plain-text copy of the same content exists. */
  ariaHidden?: boolean;
  /** Letters rise when the text scrolls into view (CSS, no GSAP). Without it, GSAP animates `.letters`. */
  reveal?: boolean;
};

export function SplitText({
  text,
  isFancyFont = false,
  isNewLine = false,
  className,
  isSpace = true,
  id,
  ariaHidden = false,
  reveal = false,
}: SplitTextProps) {
  const words = splitTextIntoChars(text);
  const charClass = getCharClassName(isFancyFont, reveal);
  let n = 0; // running letter index for the reveal stagger
  const wordClass = getWordWrapperClassName(isNewLine, isSpace);

  return (
    <p id={id} className={className} aria-hidden={ariaHidden || undefined} data-reveal={reveal ? 'letters' : undefined}>
      {!ariaHidden && <span className="sr-only">{text}</span>}
      {words.map((word, wordIndex) => (
        <span key={wordIndex} className={wordClass} aria-hidden="true" dir="auto">
          {word.map((char, charIndex) => (
            <span key={charIndex} className={charClass} style={reveal ? ({ '--i': n++ } as CSSProperties) : undefined}>
              {char}
            </span>
          ))}
        </span>
      ))}{' '}
    </p>
  );
}
