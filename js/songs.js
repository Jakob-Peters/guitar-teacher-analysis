// Reads a pasted chord sheet (plain "chords over lyrics", ChordPro or a bare chord list) into sections of chords.
// Only the chords are kept; lyrics and tab lines are dropped.
import { parseChord } from './theory.js';

export function parseSong(text) {
  const sections = [];
  let cur = null;
  const add = chords => { if (!cur) sections.push(cur = { name: '', chords: [] }); cur.chords.push(...chords); };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('{')) continue;
    const head = /^\[([^\]]+)\]$/.exec(line) || /^([A-Za-z][A-Za-z -]*\d*):$/.exec(line);
    if (head && !parseChord(head[1], true)) { sections.push(cur = { name: head[1], chords: [] }); continue; }
    const inline = [...line.matchAll(/\[([^\]]+)\]/g)].map(m => m[1]).filter(t => parseChord(t, true));
    if (inline.length) { add(inline); continue; }
    const tokens = line.replace(/[|(),]/g, ' ').split(/\s+/).filter(t => t && !/^(x\d+|\d+x|N\.?C\.?|[-–.%/:]+)$/i.test(t));
    const chords = tokens.filter(t => parseChord(t, true));
    if (chords.length && chords.length >= tokens.length * 0.6) add(chords);
  }
  return sections.filter(s => s.chords.length);
}

const starter = (title, text) => ({ title, sections: parseSong(text), builtin: true });
export const STARTER_SONGS = [
  starter('When the Saints Go Marching In (traditional)', `[Verse]\nC C C C\nC C G7 G7\nC C7 F F\nC G7 C C`),
  starter('Swing Low, Sweet Chariot (traditional)', `[Chorus]\nD D G D\nD D A7 A7\nD D7 G D\nD A7 D D`),
  starter('House of the Rising Sun (traditional)', `[Verse]\nAm C D F\nAm C E E\nAm C D F\nAm E Am E`),
];
