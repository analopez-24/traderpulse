export type Badge = {
  id: string
  name: string
  description: string
  icon: string
  earned: boolean
}

export type GamificationStatus = {
  xp: number
  level: number
  levelName: string
  xpForNextLevel: number
  xpProgress: number
  progressPercent: number
  badges: Badge[]
}

export const LEVELS = [
  { level: 1, name: 'Novice Trader', xpRequired: 0 },
  { level: 2, name: 'Apprentice', xpRequired: 100 },
  { level: 3, name: 'Analyst', xpRequired: 300 },
  { level: 4, name: 'Senior Analyst', xpRequired: 600 },
  { level: 5, name: 'Market Expert', xpRequired: 1000 },
]

export const ALL_BADGES: Badge[] = [
  { id: 'first_search', name: 'First Search', description: 'Search your first stock', icon: '🔍', earned: false },
  { id: 'bull_spotter', name: 'Bull Spotter', description: 'Find a bullish sentiment', icon: '🐂', earned: false },
  { id: 'bear_hunter', name: 'Bear Hunter', description: 'Find a bearish sentiment', icon: '🐻', earned: false },
  { id: 'diversified', name: 'Diversified', description: 'Analyze 3 different stocks', icon: '📊', earned: false },
  { id: 'power_user', name: 'Power User', description: 'Reach 500 XP', icon: '⚡', earned: false },
]

export function getLevelFromXP(xp: number): { level: number; name: string } {
  let current = LEVELS[0]
  for (const lvl of LEVELS) {
    if (xp >= lvl.xpRequired) current = lvl
  }
  return { level: current.level, name: current.name }
}

export function getXPForNextLevel(xp: number): number {
  for (let i = 0; i < LEVELS.length - 1; i++) {
    if (xp < LEVELS[i + 1].xpRequired) return LEVELS[i + 1].xpRequired
  }
  return LEVELS[LEVELS.length - 1].xpRequired
}

export function getProgressPercent(xp: number): number {
  const { level } = getLevelFromXP(xp)
  const currentLevelData = LEVELS.find(l => l.level === level)!
  const nextLevelData = LEVELS.find(l => l.level === level + 1)

  if (!nextLevelData) return 100

  const xpInLevel = xp - currentLevelData.xpRequired
  const xpNeeded = nextLevelData.xpRequired - currentLevelData.xpRequired
  return Math.min(100, Math.round((xpInLevel / xpNeeded) * 100))
}

export function computeGamificationStatus(xp: number, earnedBadgeIds: string[]): GamificationStatus {
  const { level, name: levelName } = getLevelFromXP(xp)
  const xpForNextLevel = getXPForNextLevel(xp)
  const progressPercent = getProgressPercent(xp)
  const currentLevelXP = LEVELS.find(l => l.level === level)!.xpRequired
  const xpProgress = xp - currentLevelXP

  const badges = ALL_BADGES.map(b => ({
    ...b,
    earned: earnedBadgeIds.includes(b.id),
  }))

  return { xp, level, levelName, xpForNextLevel, xpProgress, progressPercent, badges }
}
