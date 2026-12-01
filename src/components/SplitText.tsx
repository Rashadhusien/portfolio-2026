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
};

export function SplitText({
  text,
  isFancyFont = false,
  isNewLine = false,
  className,
  isSpace = true,
  id,
  ariaHidden = false,
}: SplitTextProps) {
  const words = splitTextIntoChars(text);
  const charClass = getCharClassName(isFancyFont);
  const wordClass = getWordWrapperClassName(isNewLine, isSpace);

  return (
    <p id={id} className={className} aria-hidden={ariaHidden || undefined}>
      {!ariaHidden && <span className="sr-only">{text}</span>}
      {words.map((word, wordIndex) => (
        <span key={wordIndex} className={wordClass} aria-hidden="true" dir="auto">
          {word.map((char, charIndex) => (
            <span key={charIndex} className={charClass}>
              {char}
            </span>
          ))}
        </span>
      ))}{' '}
    </p>
  );
}
