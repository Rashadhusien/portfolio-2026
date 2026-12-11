import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkMarkdown, headingsOf } from '../src/lib/markdown/check';

test('editor checks: words, reading time, links and pictures the site would drop', () => {
  const md = [
    '## مقدمة',
    'كلام عربي هنا، and some English words.',
    '[ok](https://example.com) [site](/blog/x) [bad](javascript:alert(1)) [empty](https://)',
    '![fine](https://abc123.public.blob.vercel-storage.com/blog/x/a.webp) ![no](https://evil.example/a.png)',
    '```ts',
    'const link = "[x](javascript:y)"; // not counted',
    '```',
  ].join('\n');
  const c = checkMarkdown(md);
  assert.deepEqual(c.badLinks, ['javascript:alert(1', 'https://']);
  assert.deepEqual(c.badImages, ['https://evil.example/a.png']);
  assert.equal(c.minutes, 1);
  assert.ok(c.words >= 14 && c.words <= 20, `words: ${c.words}`);
  assert.deepEqual(checkMarkdown(''), { words: 0, minutes: 0, badLinks: [], badImages: [] });
  assert.equal(checkMarkdown('word '.repeat(1000)).minutes, 5);
});

test('headings for a translation skip code blocks', () => {
  assert.deepEqual(headingsOf('# A\ntext\n```\n# not a heading\n```\n## B  \n###nope'), ['# A', '## B']);
});
