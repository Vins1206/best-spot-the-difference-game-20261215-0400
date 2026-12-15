// Pure game rules for Double Take: no DOM, no canvas, so Node tests can import
// this file directly and exercise diff detection, scoring, hints and winning.

export const TIME_LIMIT = 240; // seconds per level
export const WRONG_PENALTY = 5; // seconds shaved off for a wrong click
export const HINTS_PER_LEVEL = 3;
export const HINT_COOLDOWN = 8; // seconds between hints

export function createRun(level) {
  return {
    levelId: level.id,
    found: new Set(),
    total: level.diffs.length,
    score: 0,
    streak: 0,
    bestStreak: 0,
    mistakes: 0,
    hintsLeft: HINTS_PER_LEVEL,
    hintReadyAt: 0,
    timeLeft: TIME_LIMIT,
    elapsed: 0,
    status: 'playing', // playing | won | lost
  };
}

export function remaining(run) {
  return run.total - run.found.size;
}

/** Nearest unfound difference within its radius of (x, y), or null. */
export function diffAt(level, run, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const d of level.diffs) {
    if (run.found.has(d.id)) continue;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
  }
  return best;
}

/**
 * Apply a click at panel coordinates (x, y). Mutates run; returns an event:
 * {type:'found', diff, gained} | {type:'wrong'} | {type:'ignored'} | {type:'won', diff, gained}
 */
export function applyClick(level, run, x, y) {
  if (run.status !== 'playing') return { type: 'ignored' };
  const diff = diffAt(level, run, x, y);
  if (!diff) {
    run.mistakes += 1;
    run.streak = 0;
    run.score = Math.max(0, run.score - 50);
    run.timeLeft = Math.max(0, run.timeLeft - WRONG_PENALTY);
    if (run.timeLeft <= 0) run.status = 'lost';
    return { type: 'wrong', x, y };
  }
  run.found.add(diff.id);
  run.streak += 1;
  run.bestStreak = Math.max(run.bestStreak, run.streak);
  const gained = 100 + (run.streak - 1) * 25;
  run.score += gained;
  if (remaining(run) === 0) {
    run.status = 'won';
    run.score += Math.round(run.timeLeft) * 5; // time bonus
    return { type: 'won', diff, gained };
  }
  return { type: 'found', diff, gained };
}

/** Spend a hint: returns the first unfound diff, or null if unavailable. */
export function useHint(level, run, nowSeconds) {
  if (run.status !== 'playing') return null;
  if (run.hintsLeft <= 0 || nowSeconds < run.hintReadyAt) return null;
  const target = level.diffs.find((d) => !run.found.has(d.id));
  if (!target) return null;
  run.hintsLeft -= 1;
  run.hintReadyAt = nowSeconds + HINT_COOLDOWN;
  run.score = Math.max(0, run.score - 75);
  return target;
}

/** Advance the clock; returns true if the run just timed out. */
export function tick(run, dt) {
  if (run.status !== 'playing') return false;
  run.elapsed += dt;
  run.timeLeft = Math.max(0, run.timeLeft - dt);
  if (run.timeLeft <= 0) { run.status = 'lost'; return true; }
  return false;
}

/** 1-3 stars for a finished run: fast, accurate play earns more. */
export function starsFor(run) {
  if (run.status !== 'won') return 0;
  let stars = 1;
  if (run.mistakes <= 3 && run.hintsLeft >= 1) stars += 1;
  if (run.elapsed <= 90 && run.mistakes <= 1) stars += 1;
  return stars;
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
