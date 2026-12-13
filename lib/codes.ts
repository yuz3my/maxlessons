import { randomInt } from 'crypto';

// Sem 0/O/1/I pra ninguém confundir na hora de digitar.
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateCode() {
  const part = () => Array.from({ length: 4 }, () => ALPHA[randomInt(ALPHA.length)]).join('');
  return `MAX-${part()}-${part()}-${part()}`;
}

export function normalizeCode(input: string) {
  return input.trim().toUpperCase().replace(/\s+/g, '');
}

// Palavras simples: o filtro do Roblox costuma deixar passar (números longos viram ####).
const WORDS = [
  'pink', 'chrome', 'rain', 'neon', 'velvet', 'cherry', 'sugar', 'lemon', 'satin', 'glitter',
  'star', 'honey', 'mango', 'cloud', 'pearl', 'ruby', 'silver', 'violet', 'candy', 'peach',
  'mint', 'coral', 'disco', 'comet', 'lily', 'berry', 'sunset', 'ocean', 'maple', 'daisy',
];

export function generatePhrase() {
  const w = () => WORDS[randomInt(WORDS.length)];
  return `max ${w()} ${w()} ${w()}`;
}
