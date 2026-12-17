/* ══ ألوان المحرك للثيمات التلاتة (بتتزامن مع متغيرات CSS في utils/theme.js) ══ */
export const PALETTES = {
  green: {
    ink: '#051f20',
    deep: '#0b2b26',
    moss: '#235347',
    accent: '#8ef0d2',
    accentSoft: '#5ec9a8',
    x7: '#eef8f0',
    outline: '#8eb69b',
    cursorBg: '#daf1de',
  },
  red: {
    ink: '#1a0a07',
    deep: '#261009',
    moss: '#8a2a12',
    accent: '#ffa046',
    accentSoft: '#f2672b',
    x7: '#fff4e3',
    outline: '#d9a773',
    cursorBg: '#ffe7c2',
  },
  gold: {
    ink: '#1a1408',
    deep: '#2a1f0e',
    moss: '#8a6d3b',
    accent: '#e8c96a',
    accentSoft: '#c9a54e',
    x7: '#fff8e8',
    outline: '#c9a54e',
    cursorBg: '#f5e6c0',
  },
}

export const paletteOf = (name) => PALETTES[name] ?? PALETTES.green
