// Very simple heuristic moderation. Replace with a real AI service in production.
const bannedPatterns = [
  /\b(spam|scam|fraud)\b/i,
  /\b(nazi|terror|bomb)\b/i,
  /\b(hate\s*speech|kill\s+you)\b/i,
];

export function checkContent(text = '') {
  for (const re of bannedPatterns) {
    if (re.test(text)) return { flagged: true, reason: `Matched: ${re}` };
  }
  return { flagged: false };
}
