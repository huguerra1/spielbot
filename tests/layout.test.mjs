// Unit tests of toolkit/fframes/layout.mjs. Run: node --test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { problems, toRust } from '../toolkit/fframes/layout.mjs';

const LAYOUT = {
    viewBox: [990, 538],
    components: [
        { id: 'api', type: 'backend', label: 'API', x: 40, y: 250, width: 300, height: 104 },
        { id: 'db', type: 'database', label: 'Orders "main"', x: 548.5, y: 78, width: 300, height: 104 },
    ],
    boundaries: [{ label: 'Production', x: 20, y: 40, width: 900, height: 400 }],
    connections: [
        { from: 'api', to: 'db', label: 'SQL', points: [[340, 302], [400, 302], [400, 130], [548.5, 130]], labelAt: [370, 290] },
        { from: 'db', to: 'api', label: null, points: [[600, 182], [600, 270]] },
    ],
};

test('a laid out diagram becomes one Diagram const with boxes, routes and frames', () => {
    const rs = toRust('orders', LAYOUT, { components: [{ id: 'api', sublabel: 'REST' }] });
    assert.match(rs, /pub const DIAGRAM: Diagram = Diagram \{\n {4}width: 990\.0,\n {4}height: 538\.0,/);
    assert.match(rs, /Node \{ id: "api", label: "API", sub: "REST", icon: "server", rect: Rect::new\(40\.0, 250\.0, 300\.0, 104\.0\) \}/);
    assert.match(rs, /label: "Orders \\"main\\"", sub: "", icon: "database", rect: Rect::new\(548\.5,/);
    assert.match(rs, /points: &\[\(340\.0, 302\.0\), \(400\.0, 302\.0\), \(400\.0, 130\.0\), \(548\.5, 130\.0\)\], label_at: Some\(\(370\.0, 290\.0\)\)/);
    assert.match(rs, /from: "db", to: "api", label: "", points: &\[\(600\.0, 182\.0\), \(600\.0, 270\.0\)\], label_at: None/);
    assert.match(rs, /Group \{ label: "Production", rect: Rect::new\(20\.0, 40\.0, 900\.0, 400\.0\) \}/);
});

test("archify's report becomes one line per problem with its first suggested fix", () => {
    const report = { ok: false, diagnostics: [
        { code: 'layout/component-overlap', severity: 'error', message: 'Components "a" and "b" overlap.\n  details', supportedFixes: ['move "b" right', 'or shrink'] },
        { code: 'layout/hint', severity: 'info', message: 'ignored' },
    ] };
    assert.equal(problems(JSON.stringify(report)), '  error layout/component-overlap: Components "a" and "b" overlap. (fix: move "b" right)');
    assert.equal(problems('not json'), null);
});
