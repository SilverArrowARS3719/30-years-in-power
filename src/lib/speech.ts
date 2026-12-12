export interface Verdict { score: number; verdict: string; reactions: string[] }

const TOPICS: [string, RegExp][] = [
  ['jobs', /\b(jobs?|work|wages?|employment)\b/i], ['the economy', /\b(econom\w*|trade|business\w*|growth|prices?)\b/i],
  ['health', /\b(health\w*|hospitals?|doctors?|clinics?)\b/i], ['schools', /\b(schools?|education|teachers?|students?)\b/i],
  ['safety', /\b(safe\w*|security|police|defen[cs]e|army)\b/i], ['housing', /\b(hous\w*|homes?|rent)\b/i],
  ['the environment', /\b(environment|climate|green|water|energy|forests?)\b/i], ['peace', /\b(peace|allies|alliance|diploma\w*)\b/i],
  ['fairness', /\b(fair\w*|justice|corruption|honest\w*|taxe?s?)\b/i],
];

/** Offline judge used when no Gemini key is available. Returns -25..25. */
export function judgeByKeywords(speech: string, country: string): Verdict {
  const words = speech.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const unique = new Set(words).size;
  const covered = TOPICS.filter(([, re]) => re.test(speech)).map(([t]) => t);
  let score = -18;
  score += Math.min(14, words.length / 8); // substance
  score += Math.min(20, covered.length * 4);
  if (/\b(we|our|together)\b/i.test(speech)) score += 3;
  if (/\b(will|promise|plan|build|fix)\b/i.test(speech)) score += 4;
  if (country && speech.toLowerCase().includes(country.toLowerCase())) score += 3;
  if (words.length > 10 && unique / words.length < 0.45) score -= 15; // repeating yourself
  if (words.length < 8) score = -25;
  score = Math.round(Math.max(-25, Math.min(25, score)));
  const reactions = score > 10
    ? ['"Finally, a real plan!"', `"I felt that about ${covered[0] ?? 'our future'}."`, '"Three more years!"']
    : score > -5
      ? ['"Nice words. Show us."', covered.length ? `"What more about ${covered[covered.length - 1]}?"` : '"But what will you DO?"', '"Maybe..."']
      : ['"Boo! That said nothing."', '"Where is the plan?"', '"I am voting for the other one."'];
  return { score, verdict: score > 10 ? 'The crowd roars.' : score > -5 ? 'Polite applause.' : 'Awkward silence, then boos.', reactions };
}
