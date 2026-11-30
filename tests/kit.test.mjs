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

test('icon keeps the hand-drawn set and takes any other name from Lucide', async () => {
    const { icon } = await import('../toolkit/compose/kit.mjs');
    assert.match(icon('check', 32), /M5 12\.5l4\.2 4\.2L19 7/);
    const rocket = icon('rocket', 40);
    assert.match(rocket, /^<svg viewBox="0 0 24 24" width="40" height="40"/);
    assert.match(rocket, /stroke="currentColor"/);
    assert.match(rocket, /<path d="M/);
    assert.doesNotMatch(rocket, /<svg[^>]*>\s*<svg/);
});

test('icon rejects a name that neither set has', async () => {
    const { icon } = await import('../toolkit/compose/kit.mjs');
    assert.throws(() => icon('no-such-icon', 24), /unknown icon "no-such-icon"/);
});

test('a scene leaves the way it came in, mirrored and shorter, unless the preset sets its exit', async () => {
    const { exitOf } = await import('../toolkit/compose/kit.mjs');
    assert.deepEqual(exitOf({ transition: { opacity: 0, y: 16 } }), { opacity: 0, y: -8 });
    assert.deepEqual(exitOf({ transition: { opacity: 0, scale: 0.985 } }), { opacity: 0, scale: 0.985 });
    assert.deepEqual(exitOf({}), { opacity: 0 });
    assert.deepEqual(exitOf({ transition: { opacity: 0, y: 16 }, exit: { opacity: 0, x: -40 } }), { opacity: 0, x: -40 });
});
