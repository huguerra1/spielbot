// Sidecar files of a video, from the same clock as the composition: subtitles (SRT and WebVTT) with everything the
// voice says, and the chapter list a video platform reads from a description.

const stamp = (t, sep) => {
    const ms = Math.round(t * 1000), p = (n, w = 2) => String(n).padStart(w, '0');
    return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)}${sep}${p(ms % 1000, 3)}`;
};
/** A cue ends where the next one starts, so two are never on screen together. */
const lines = (cues, sep) => cues.map((c, i) =>
    `${stamp(c.start, sep)} --> ${stamp(Math.min(c.end, cues[i + 1]?.start ?? c.end), sep)}\n${c.text}\n`);

/** @param cues [{ start, end, text }] in video time (s), in order */
export const srt = (cues) => lines(cues, ',').map((l, i) => `${i + 1}\n${l}`).join('\n');
export const vtt = (cues) => `WEBVTT\n\n${lines(cues, '.').join('\n')}`;

/** "0:00 Title" then one line per chapter: the format YouTube turns into chapters. Empty without chapters. */
export function chapters(title, list) {
    if (!list.length) return '';
    const at = (t) => {
        const s = Math.floor(t), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, ss = String(s % 60).padStart(2, '0');
        return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
    };
    return [{ start: 0, title }, ...list].map((c) => `${at(c.start)} ${c.title}`).join('\n') + '\n';
}
