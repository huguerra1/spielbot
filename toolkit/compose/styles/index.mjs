// The presets a project can name in project.json "style". Each file documents its reference and signature.
export const STYLES = ['slate', 'mono', 'daylight', 'aurora', 'ledger', 'vapor', 'noir', 'studio', 'field', 'dusk'];
export const DEFAULT_STYLE = 'slate';

export async function loadStyle(name = DEFAULT_STYLE) {
    if (!STYLES.includes(name)) throw new Error(`unknown style "${name}" (${STYLES.join(', ')})`);
    return (await import(`./${name}.mjs`)).default;
}
