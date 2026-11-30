const separator = String.raw`[\d\p{P}\p{S}\p{Cf}]{0,2}`;
const dictionary = ["개새끼", "개새기", "새끼야", "좆같", "좆까", "미친놈", "존나", "지랄", "ㅅㅂ", "ㅆㅂ", "ㅂㅅ", "ㅈㄴ", "ㅄ", "ㅈㄹ"];
const patterns = dictionary.map(word => [...word].join(separator));
patterns.push(
  `(?<![0-9])시${separator}발(?!점|역|차|지)`,
  `[씨싀쉬]${separator}발`,
  `씨${separator}[빨바]`, `시${separator}팔`,
  `[시씨쉬]${separator}bal`, `si${separator}발`,
  `병${separator}신(?!년)`,
  `(?<![0-9])등${separator}신(?!대|상)`,
);

// Preserve the first character, masking separators along with the rest of the match.
const profanity = new RegExp(String.raw`(?<!\p{Script=Hangul})(?:${patterns.join("|")})`, "giu");

export function maskProfanity(text: string): string {
  return text.normalize("NFC").replace(profanity, match =>
    match.length === 1 ? "*" : match[0] + "*".repeat([...match].length - 1));
}
