// The difficulty ladder every learning game shares. Pure, so it is tested without a browser.
// Each finished item is recorded once: right on the first try, or not.
// Three first-try answers in a row move up a level; two misses in a row move down one.
// The child never sees a "wrong" screen, only an easier or harder next item.
export const UP_AFTER = 3
export const DOWN_AFTER = 2

export function createLadder(maxLevel, level = 1) {
  const lvl = Math.min(Math.max(1, Math.floor(level)), maxLevel)
  return { level: lvl, maxLevel, streak: 0, misses: 0 }
}

export function recordItem(ladder, firstTry) {
  if (firstTry) {
    const streak = ladder.streak + 1
    if (streak >= UP_AFTER && ladder.level < ladder.maxLevel) return { ...ladder, level: ladder.level + 1, streak: 0, misses: 0 }
    return { ...ladder, streak: Math.min(streak, UP_AFTER), misses: 0 }
  }
  const misses = ladder.misses + 1
  if (misses >= DOWN_AFTER && ladder.level > 1) return { ...ladder, level: ladder.level - 1, streak: 0, misses: 0 }
  return { ...ladder, streak: 0, misses: Math.min(misses, DOWN_AFTER) }
}
