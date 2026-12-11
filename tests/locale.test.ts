import assert from 'node:assert/strict';
import { test } from 'node:test';
import { localePath, switchLocalePath } from '../src/lib/locale';

test('switching language keeps the page; the home page is "/" even when prerendered as "/index"', () => {
  assert.equal(switchLocalePath('en', '/'), '/ar');
  assert.equal(switchLocalePath('en', '/index'), '/ar');
  assert.equal(switchLocalePath('ar', '/ar'), '/');
  assert.equal(switchLocalePath('ar', '/ar/index'), '/');
  assert.equal(switchLocalePath('en', '/content/dsa/t01-part-1'), '/ar/content/dsa/t01-part-1');
  assert.equal(switchLocalePath('ar', '/ar/blog/x'), '/blog/x');
  assert.equal(switchLocalePath('en', '/blog/indexing'), '/ar/blog/indexing');
  assert.equal(localePath('ar', '/'), '/ar');
});
