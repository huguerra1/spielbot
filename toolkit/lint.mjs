// Checks that a project's files agree before any voice or recording is spent on them: every scene of script.md has
// its narration and its other half (beats in scenes.mjs, a card in project.json, a function in motion.mjs).
// Usage: node toolkit/lint.mjs <project>     Exit code 1 when there is an error. A warning does not fail: the script is
// written before the beats and the motion scenes, so a half that is still missing only warns.
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { hasIcon } from './compose/kit.mjs';
import { CARDS } from './compose/styles/base.mjs';
import { DATA_CARDS } from './compose/styles/data.mjs';
import { STYLES } from './compose/styles/index.mjs';

/** What each card type cannot be drawn without. */
const NEEDS = { title: ['title'], chapter: ['title'], list: ['title', 'items'], closing: ['lines'], bars: ['data'], line: ['data'],
    donut: ['data'], table: ['columns', 'rows'], flow: ['steps'], stat: ['value'] };
const TYPES = [...Object.keys(CARDS), ...Object.keys(DATA_CARDS)];

/** The scenes of script.md in order: [{ id, kind, type, phrases }]. `phrases` is null without a narration block. */
export function parseScript(text) {
    return [...text.matchAll(/^### (\S+)\n([\s\S]*?)(?=^### |$(?![\s\S]))/gm)].map(([, id, body]) => {
        const kind = body.match(/\*\*Kind:\*\*\s*(app|card|motion)(?:\s*\((\w+)\))?/);
        const block = body.match(/```narration\n([\s\S]*?)\n```/);
        return { id, kind: kind?.[1], type: kind?.[2], phrases: block ? block[1].split('\n').map((l) => l.trim().split(/\s+/).join(' ')).filter(Boolean) : null };
    });
}

/**
 * @param scenes  parseScript(script.md)
 * @param cfg     project.json
 * @param app     the default export of scenes.mjs ({} without the file)
 * @param motion  the default export of motion.mjs ({} without the file)
 * @param exists  path relative to the project => whether the file is there
 */
export function check({ scenes, cfg, app = {}, motion = {}, exists }) {
    const errors = [], warnings = [];
    const cards = cfg.cards ?? {}, ids = new Set(scenes.map((s) => s.id));
    if (!scenes.length) errors.push('script.md: no "### <scene>" heading');
    if (cfg.style && !STYLES.includes(cfg.style)) errors.push(`project.json: unknown style "${cfg.style}" (${STYLES.join(', ')})`);
    if (cfg.captionsStyle && !['phrase', 'word'].includes(cfg.captionsStyle)) errors.push(`project.json: unknown captionsStyle "${cfg.captionsStyle}" (phrase, word)`);
    for (const id of ids) if (scenes.filter((s) => s.id === id).length > 1) errors.push(`${id}: more than one scene with this id`);
    const engine = cfg.engine ?? 'hyperframes';
    if (!['hyperframes', 'fframes'].includes(engine)) errors.push(`project.json: unknown engine "${engine}" (hyperframes, fframes)`);
    if (engine === 'fframes' && !exists('video/Cargo.toml')) warnings.push('no video/ yet: bin/spielbot video <project> (docs/fframes.md)');
    for (const s of scenes) {
        const n = s.phrases?.length ?? 0;
        if (!n) errors.push(`${s.id}: no narration block`);
        for (const p of s.phrases ?? []) if (p.split(' ').length > 25) warnings.push(`${s.id}: a phrase of more than 25 words ("${p.slice(0, 40)}…")`);
        if (engine === 'fframes') {
            // Every scene is drawn in video/src; app recordings are not placed by this engine yet.
            if (s.kind === 'app') warnings.push(`${s.id}: the fframes engine does not place app recordings yet (docs/fframes.md)`);
        } else if (s.kind === 'app') {
            const beats = app[s.id]?.beats;
            if (!beats) warnings.push(`${s.id}: no beats in scenes.mjs yet (spielbot-explore)`);
            else if (n && beats.length !== n) errors.push(`${s.id}: ${beats.length} beat(s) in scenes.mjs for ${n} phrase(s)`);
        } else if (s.kind === 'card') {
            const c = cards[s.id];
            if (!c) errors.push(`${s.id}: no card in project.json`);
            else if (!TYPES.includes(c.type)) errors.push(`${s.id}: unknown card type "${c.type}" (${TYPES.join(', ')})`);
            else {
                if (s.type && s.type !== c.type) warnings.push(`${s.id}: script.md says card (${s.type}), project.json says ${c.type}`);
                for (const k of NEEDS[c.type]) if (c[k] === undefined || c[k]?.length === 0) errors.push(`${s.id}: card ${c.type} needs "${k}"`);
            }
        } else if (s.kind === 'motion') {
            if (typeof motion[s.id] !== 'function') warnings.push(`${s.id}: no scene in motion.mjs yet (spielbot-compose)`);
        } else {
            errors.push(`${s.id}: no "- **Kind:** app | card (<type>) | motion" line`);
        }
    }
    for (const [id, list] of Object.entries(cfg.badges ?? {})) for (const b of list) if (b.icon && !hasIcon(b.icon)) errors.push(`${id}: unknown badge icon "${b.icon}"`);
    for (const [id, c] of Object.entries(cards)) for (const s of c.steps ?? []) if (s.icon && !hasIcon(s.icon)) errors.push(`${id}: unknown step icon "${s.icon}"`);
    const orphans = { cards, badges: cfg.badges ?? {}, 'music.tracks': cfg.music?.tracks ?? {}, 'scenes.mjs': app, 'motion.mjs': motion };
    for (const [where, map] of Object.entries(orphans)) {
        for (const id of Object.keys(map)) if (!ids.has(id)) warnings.push(`${where}: "${id}" is not a scene of script.md`);
    }
    for (const f of Object.values(cfg.music?.tracks ?? {})) if (!exists(f)) warnings.push(`music: ${f} is missing (docs/music.md)`);
    return { errors, warnings };
}

/** Reads the project in `dir` and checks it. Also returns the scenes, for the summary. */
export async function lint(dir) {
    const load = async (f) => (existsSync(join(dir, f)) ? (await import(pathToFileURL(join(dir, f)))).default ?? {} : {});
    const scenes = parseScript(readFileSync(join(dir, 'script.md'), 'utf8'));
    const cfg = JSON.parse(readFileSync(join(dir, 'project.json'), 'utf8'));
    return { scenes, ...check({ scenes, cfg, app: await load('scenes.mjs'), motion: await load('motion.mjs'), exists: (f) => existsSync(join(dir, f)) }) };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
    const { scenes, errors, warnings } = await lint(resolve(process.argv[2] ?? ''));
    for (const e of errors) console.log(`error  ${e}`);
    for (const w of warnings) console.log(`warn   ${w}`);
    // About 2.6 words per second plus the default 0.7 s pause after each phrase.
    const phrases = scenes.flatMap((s) => s.phrases ?? []);
    const seconds = Math.round(phrases.join(' ').split(' ').length / 2.6 + phrases.length * 0.7);
    console.log(`${errors.length ? `${errors.length} error(s)` : 'ok'}: ${scenes.length} scenes, ${phrases.length} phrases, about ${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`);
    process.exitCode = errors.length ? 1 : 0;
}
