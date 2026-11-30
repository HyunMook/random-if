const separator = String.raw`[\s\d\p{P}\p{S}]*`;
const dictionary = ["개새끼", "좆같", "존나", "지랄", "ㅅㅂ", "ㅆㅂ", "ㅂㅅ", "ㅈㄴ"];
const patterns = dictionary.map(word => [...word].join(separator));
patterns.push(
  `시${separator}발(?!점|역|차|지)`,
  `[씨싀쉬]${separator}발`,
  `[시씨]${separator}bal`,
  `병${separator}신(?!년)`,
  `(?<![일이삼사오육칠팔구십0-9])등${separator}신(?!대|상)`,
);

// Preserve the first character, masking separators along with the rest of the match.
const profanity = new RegExp(patterns.join("|"), "giu");

export function maskProfanity(text: string): string {
  return text.replace(profanity, match => match[0] + "*".repeat([...match].length - 1));
}
