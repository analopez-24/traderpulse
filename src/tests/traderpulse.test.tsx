import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import {
  getLevelFromXP,
  getProgressPercent,
  computeGamificationStatus,
  getXPForNextLevel,
} from '../lib/gamification'
import Page from '../app/page'

// ── Unit: gamification.ts ─────────────────────────────────────────────────────

describe('getLevelFromXP', () => {
  it('returns level 1 at 0 XP', () => {
    expect(getLevelFromXP(0).level).toBe(1)
  })
  it('returns level 2 at 100 XP', () => {
    expect(getLevelFromXP(100).level).toBe(2)
  })
  it('returns level 3 at 300 XP', () => {
    expect(getLevelFromXP(300).level).toBe(3)
  })
  it('returns level 5 at 1000 XP', () => {
    expect(getLevelFromXP(1000).level).toBe(5)
  })
  it('returns correct level name', () => {
    expect(getLevelFromXP(0).name).toBe('Novice Trader')
    expect(getLevelFromXP(300).name).toBe('Analyst')
  })
})

describe('getProgressPercent', () => {
  it('returns 0 at level start', () => {
    expect(getProgressPercent(0)).toBe(0)
  })
  it('returns 50 at midpoint of level', () => {
    expect(getProgressPercent(50)).toBe(50)
  })
  it('returns 100 at max level', () => {
    expect(getProgressPercent(1000)).toBe(100)
  })
})

describe('getXPForNextLevel', () => {
  it('returns 100 when at level 1', () => {
    expect(getXPForNextLevel(0)).toBe(100)
  })
  it('returns 300 when at level 2', () => {
    expect(getXPForNextLevel(100)).toBe(300)
  })
})

describe('computeGamificationStatus', () => {
  it('computes full status correctly', () => {
    const status = computeGamificationStatus(150, ['first_search'])
    expect(status.xp).toBe(150)
    expect(status.level).toBe(2)
    expect(status.levelName).toBe('Apprentice')
    expect(status.progressPercent).toBeGreaterThan(0)
    expect(status.badges.find(b => b.id === 'first_search')?.earned).toBe(true)
    expect(status.badges.find(b => b.id === 'bull_spotter')?.earned).toBe(false)
  })

  it('marks all earned badges correctly', () => {
    const status = computeGamificationStatus(0, ['first_search', 'bull_spotter'])
    const earned = status.badges.filter(b => b.earned).map(b => b.id)
    expect(earned).toContain('first_search')
    expect(earned).toContain('bull_spotter')
  })
})

// ── Integration: Page component ───────────────────────────────────────────────

describe('Page component', () => {
  it('renders app title', () => {
    render(<Page />)
    expect(screen.getByText('TraderPulse')).toBeDefined()
  })

  it('renders ticker tape', () => {
    render(<Page />)
    expect(screen.getByTestId('ticker-tape')).toBeDefined()
  })

  it('renders search input', () => {
    render(<Page />)
    expect(screen.getByTestId('search-input')).toBeDefined()
  })

  it('renders gamification panel', () => {
    render(<Page />)
    expect(screen.getByTestId('gamification-panel')).toBeDefined()
  })

  it('shows level display', () => {
    render(<Page />)
    expect(screen.getByTestId('level-display')).toBeDefined()
  })

  it('shows progress bar', () => {
    render(<Page />)
    expect(screen.getByTestId('progress-bar')).toBeDefined()
  })

  it('shows stock panel after searching valid ticker', () => {
    render(<Page />)
    const input = screen.getByTestId('search-input')
    fireEvent.change(input, { target: { value: 'AAPL' } })
    fireEvent.click(screen.getByTestId('search-button'))
    expect(screen.getByTestId('stock-panel')).toBeDefined()
  })

  it('shows sentiment badge after search', () => {
    render(<Page />)
    fireEvent.change(screen.getByTestId('search-input'), { target: { value: 'AAPL' } })
    fireEvent.click(screen.getByTestId('search-button'))
    expect(screen.getByTestId('sentiment-badge')).toBeDefined()
  })

  it('shows error for invalid ticker', () => {
    render(<Page />)
    fireEvent.change(screen.getByTestId('search-input'), { target: { value: 'FAKE' } })
    fireEvent.click(screen.getByTestId('search-button'))
    expect(screen.getByTestId('error-message')).toBeDefined()
  })

  it('earns first_search badge after search', () => {
    render(<Page />)
    fireEvent.change(screen.getByTestId('search-input'), { target: { value: 'AAPL' } })
    fireEvent.click(screen.getByTestId('search-button'))
    const badge = screen.getByTestId('badge-first_search')
    expect(badge.style.opacity).not.toBe('0.5')
  })

  it('searches on Enter key', () => {
    render(<Page />)
    const input = screen.getByTestId('search-input')
    fireEvent.change(input, { target: { value: 'TSLA' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(screen.getByTestId('stock-panel')).toBeDefined()
  })

  it('clicking ticker tape sets selected stock', () => {
    render(<Page />)
    const tape = screen.getByTestId('ticker-tape')
    fireEvent.click(tape.firstChild as Element)
    expect(screen.getByTestId('stock-panel')).toBeDefined()
  })
})
