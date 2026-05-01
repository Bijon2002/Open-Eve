// Personalised scoring engine for Marisilin Bijosilin (Bijon)
// Stack: MERN · Laravel · FastAPI · PostgreSQL · Docker · React · Node.js

export function scoreJob(job) {
  let score = 0;
  const title = (job.title || '').toLowerCase();
  const tags  = (job.tags  || []).join(' ').toLowerCase();
  const text  = title + ' ' + tags;

  // ── TIER 1: Perfect match — +10 ──────────────────────────────────
  if (text.includes('full stack') || text.includes('fullstack') ||
      text.includes('full-stack'))       score += 10;
  if (text.includes('mern'))              score += 10;
  // React + Node together = effectively full stack
  if (text.includes('react') && text.includes('node')) score += 10;

  // ── TIER 2: Strong match — +7 or +6 ─────────────────────────────
  if (text.includes('react'))             score += 7;
  if (text.includes('frontend') || text.includes('front-end') ||
      text.includes('front end'))         score += 7;
  if (text.includes('node') || text.includes('node.js') ||
      text.includes('nodejs'))            score += 7;
  if (text.includes('backend') || text.includes('back-end') ||
      text.includes('back end'))          score += 7;
  if (text.includes('laravel'))           score += 6;
  if (text.includes('php'))               score += 5;

  // ── TIER 3: Good match — +5 or +4 ───────────────────────────────
  if (text.includes('javascript') || text.includes(' js ') ||
      text.includes('js developer'))      score += 5;
  if (text.includes('software engineer') || text.includes('software developer')) score += 4;
  if (text.includes('web developer') || text.includes('web application')) score += 4;
  if (text.includes('express') || text.includes('expressjs'))   score += 3;
  if (text.includes('mongodb') || text.includes('mongoose'))    score += 3;
  if (text.includes('next.js') || text.includes('nextjs'))      score += 3;
  if (text.includes('fastapi') || text.includes('fast api'))    score += 3;
  if (text.includes('postgresql') || text.includes('postgres')) score += 2;
  if (text.includes('docker'))                                   score += 2;
  if (text.includes('rest api') || text.includes('restful'))    score += 2;

  // ── POSITIVE BOOSTS ───────────────────────────────────────────────
  // Level boosts (you are a junior/intern level)
  if (text.includes('junior') || text.includes('jr.') ||
      text.includes('entry level') || text.includes('entry-level')) score += 3;
  if (text.includes('graduate') || text.includes('fresher'))         score += 3;
  if (text.includes('intern') || text.includes('internship'))        score += 2;

  // Location boosts (prefer remote or Sri Lanka)
  if (text.includes('remote') || text.includes('work from home') ||
      text.includes('wfh'))                                           score += 2;
  if (text.includes('sri lanka') || text.includes('jaffna') ||
      text.includes('colombo'))                                        score += 3;

  // ── NEGATIVE PENALTIES ───────────────────────────────────────────
  // Seniority penalties (you don't have the experience for these yet)
  if (text.includes('senior') || text.includes('sr.') ||
      text.includes(' lead ') || text.includes('principal'))          score -= 5;
  if (text.includes('director') || text.includes('head of') ||
      text.includes('chief') || text.includes(' vp '))                score -= 10;

  // Experience requirement penalties
  const yearsMatch = text.match(/(\d+)\+?\s*years?/i);
  if (yearsMatch) {
    const years = parseInt(yearsMatch[1]);
    if (years >= 7)  score -= 10;
    else if (years >= 5) score -= 5;
    else if (years >= 3) score -= 2;
  }

  // Completely irrelevant stack penalties
  if (text.includes('ios developer') || text.includes('swift') ||
      text.includes('kotlin') || text.includes('flutter') ||
      text.includes('unity') || text.includes('game developer') ||
      text.includes('data scientist') || text.includes('machine learning engineer') ||
      text.includes('devops engineer') || text.includes('cloud architect')) score -= 8;

  return Math.max(0, score); // never return negative
}

// Assign tier label based on final score
export function getTier(score) {
  if (score >= 15) return 'hot';
  if (score >= 10) return 'good';
  return 'possible';
}
