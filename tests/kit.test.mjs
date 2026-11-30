// Unit tests of toolkit/compose/kit.mjs. Run: node --test tests/
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { esc } from '../toolkit/compose/kit.mjs';

test('esc keeps a value inside a quoted attribute', () => {
    assert.equal(esc(`a" onerror="x`), 'a&quot; onerror=&quot;x');
    assert.equal(esc(`it's`), 'it&#39;s');
});

test('esc escapes markup in text', () => {
    assert.equal(esc('a < b & c > d'), 'a &lt; b &amp; c &gt; d');
});
