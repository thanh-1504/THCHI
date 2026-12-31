const BANNED = ['admin', 'administrator', 'quản trị', 'quan tri', 'quản trị viên', 'ban quản trị', 'thchi'];
const LETTER = '[\\p{L}\\p{M}\\p{N}]';
const pattern = new RegExp(
  `(?<!${LETTER})(?:${BANNED.map((name) => name.normalize('NFC')).join('|')})(?!${LETTER})`,
  'u',
);

export function isBannedName(name: string): boolean {
  const normalized = name
    .normalize('NFC')
    .toLowerCase()
    .replace(/\p{Cf}/gu, '') 
    .replace(/\s+/g, ' ');
  return pattern.test(normalized);
}
