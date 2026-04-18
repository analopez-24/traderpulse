'use client'

import { useState } from 'react'
import { computeGamificationStatus } from '@/lib/gamification'

const MOCK_STOCKS: Record<string, { price: number; change: number; sentiment: 'Bullish' | 'Bearish' | 'Neutral'; summary: string }> = {
  AAPL: { price: 189.45, change: 1.23, sentiment: 'Bullish', summary: 'Strong iPhone sales and services growth drive optimism.' },
  GOOGL: { price: 175.30, change: -0.85, sentiment: 'Neutral', summary: 'Ad revenue stable; AI investments creating uncertainty.' },
  TSLA: { price: 248.10, change: -3.20, sentiment: 'Bearish', summary: 'Margin pressure and competition weigh on outlook.' },
  MSFT: { price: 415.60, change: 2.10, sentiment: 'Bullish', summary: 'Azure growth and Copilot adoption accelerating.' },
  AMZN: { price: 195.80, change: 0.45, sentiment: 'Bullish', summary: 'AWS momentum and retail margin improvement.' },
  NVDA: { price: 875.20, change: 12.40, sentiment: 'Bullish', summary: 'AI chip demand remains insatiable.' },
}

const TICKERS = Object.keys(MOCK_STOCKS)

export default function Page() {
  const [searchInput, setSearchInput] = useState('')
  const [selectedTicker, setSelectedTicker] = useState<string | null>(null)
  const [xp, setXp] = useState(0)
  const [earnedBadges, setEarnedBadges] = useState<string[]>([])
  const [searchedTickers, setSearchedTickers] = useState<string[]>([])
  const [error, setError] = useState('')

  const status = computeGamificationStatus(xp, earnedBadges)

  function earnBadge(id: string) {
    setEarnedBadges(prev => prev.includes(id) ? prev : [...prev, id])
  }

  function handleSearch() {
    const ticker = searchInput.trim().toUpperCase()
    if (!ticker) return
    if (!MOCK_STOCKS[ticker]) {
      setError(`Symbol "${ticker}" not found. Try: ${TICKERS.join(', ')}`)
      return
    }
    setError('')
    setSelectedTicker(ticker)

    let gained = 10
    const newSearched = searchedTickers.includes(ticker) ? searchedTickers : [...searchedTickers, ticker]
    setSearchedTickers(newSearched)

    earnBadge('first_search')
    if (MOCK_STOCKS[ticker].sentiment === 'Bullish') earnBadge('bull_spotter')
    if (MOCK_STOCKS[ticker].sentiment === 'Bearish') earnBadge('bear_hunter')
    if (newSearched.length >= 3) earnBadge('diversified')

    const newXp = xp + gained
    if (newXp >= 500) earnBadge('power_user')
    setXp(newXp)
  }

  const stock = selectedTicker ? MOCK_STOCKS[selectedTicker] : null

  return (
    <main style={{ minHeight: '100vh', background: 'var(--dark)', padding: '1.5rem' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>

        {/* Header */}
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.8rem', color: 'var(--green)', letterSpacing: '0.05em' }}>TraderPulse</h1>
            <p style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>AI-Powered Market Dashboard</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ color: 'var(--gold)', fontSize: '0.85rem' }}>⚡ {xp} XP</p>
            <p style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>Level {status.level} · {status.levelName}</p>
          </div>
        </header>

        {/* Ticker Tape */}
        <div data-testid="ticker-tape" style={{
          background: 'var(--card)',
          border: '1px solid var(--border)',
          borderRadius: '8px',
          padding: '0.75rem 1rem',
          marginBottom: '1.5rem',
          display: 'flex',
          gap: '2rem',
          overflowX: 'auto',
        }}>
          {TICKERS.map(t => {
            const s = MOCK_STOCKS[t]
            return (
              <div key={t} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', whiteSpace: 'nowrap', cursor: 'pointer' }}
                onClick={() => { setSelectedTicker(t); setSearchInput(t) }}>
                <span style={{ color: '#e2e8f0', fontSize: '0.85rem', fontWeight: 'bold' }}>{t}</span>
                <span style={{ color: '#a0aec0', fontSize: '0.8rem' }}>${s.price}</span>
                <span style={{ color: s.change >= 0 ? 'var(--green)' : 'var(--red)', fontSize: '0.78rem' }}>
                  {s.change >= 0 ? '+' : ''}{s.change}
                </span>
              </div>
            )
          })}
        </div>

        {/* Search */}
        <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <input
            type="text"
            placeholder="Enter ticker symbol (e.g. AAPL)"
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
            data-testid="search-input"
            style={{
              flex: 1,
              padding: '0.75rem 1rem',
              background: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              color: '#e2e8f0',
              fontFamily: 'Courier New, monospace',
              fontSize: '0.9rem',
              outline: 'none',
            }}
          />
          <button
            onClick={handleSearch}
            data-testid="search-button"
            style={{
              padding: '0.75rem 1.5rem',
              background: 'var(--green)',
              color: 'var(--dark)',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontFamily: 'Courier New, monospace',
              fontWeight: 'bold',
            }}
          >
            Analyze
          </button>
        </div>

        {error && (
          <p data-testid="error-message" style={{ color: 'var(--red)', marginBottom: '1rem', fontSize: '0.85rem' }}>{error}</p>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          {/* Stock Info */}
          <div>
            {stock && selectedTicker ? (
              <div data-testid="stock-panel" style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '12px', padding: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div>
                    <h2 style={{ fontSize: '1.5rem', color: '#e2e8f0' }}>{selectedTicker}</h2>
                    <p style={{ fontSize: '2rem', color: 'var(--green)', fontWeight: 'bold' }}>${stock.price}</p>
                  </div>
                  <span style={{
                    padding: '0.3rem 0.8rem',
                    borderRadius: '20px',
                    fontSize: '0.8rem',
                    fontWeight: 'bold',
                    background: stock.sentiment === 'Bullish' ? 'rgba(0,255,136,0.15)' : stock.sentiment === 'Bearish' ? 'rgba(255,68,102,0.15)' : 'rgba(245,158,11,0.15)',
                    color: stock.sentiment === 'Bullish' ? 'var(--green)' : stock.sentiment === 'Bearish' ? 'var(--red)' : 'var(--gold)',
                  }} data-testid="sentiment-badge">
                    {stock.sentiment === 'Bullish' ? '🐂' : stock.sentiment === 'Bearish' ? '🐻' : '⚖️'} {stock.sentiment}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                  <span style={{ color: stock.change >= 0 ? 'var(--green)' : 'var(--red)', fontSize: '1rem' }}>
                    {stock.change >= 0 ? '▲' : '▼'} {Math.abs(stock.change)}
                  </span>
                  <span style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>today</span>
                </div>
                <p style={{ color: '#a0aec0', fontSize: '0.85rem', lineHeight: '1.5', padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px' }}>
                  🤖 {stock.summary}
                </p>
              </div>
            ) : (
              <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '12px', padding: '2rem', textAlign: 'center' }}>
                <p style={{ color: 'var(--muted)' }}>Search a ticker to see analysis</p>
              </div>
            )}
          </div>

          {/* Gamification Panel */}
          <div data-testid="gamification-panel" style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '12px', padding: '1.5rem' }}>
            <h3 style={{ color: 'var(--gold)', marginBottom: '1rem', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              ⚡ Gamification
            </h3>

            {/* Level */}
            <div style={{ marginBottom: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                <span data-testid="level-display" style={{ color: '#e2e8f0', fontSize: '0.9rem' }}>
                  Level {status.level} · {status.levelName}
                </span>
                <span style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>{status.xp} XP</span>
              </div>
              <div style={{ background: 'var(--border)', borderRadius: '4px', height: '8px', overflow: 'hidden' }}>
                <div
                  data-testid="progress-bar"
                  style={{
                    height: '100%',
                    width: `${status.progressPercent}%`,
                    background: 'linear-gradient(90deg, var(--green), var(--gold))',
                    borderRadius: '4px',
                    transition: 'width 0.4s ease',
                  }}
                />
              </div>
              <p style={{ color: 'var(--muted)', fontSize: '0.75rem', marginTop: '0.3rem' }}>
                {status.xpProgress} / {status.xpForNextLevel - (LEVELS_XP[status.level - 1] ?? 0)} XP to next level
              </p>
            </div>

            {/* Badges */}
            <div>
              <p style={{ color: 'var(--muted)', fontSize: '0.75rem', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Badges</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {status.badges.map(badge => (
                  <div
                    key={badge.id}
                    data-testid={`badge-${badge.id}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      padding: '0.5rem 0.75rem',
                      borderRadius: '6px',
                      background: badge.earned ? 'rgba(0,255,136,0.08)' : 'rgba(255,255,255,0.02)',
                      border: `1px solid ${badge.earned ? 'rgba(0,255,136,0.3)' : 'var(--border)'}`,
                      opacity: badge.earned ? 1 : 0.5,
                    }}
                  >
                    <span style={{ fontSize: '1.1rem' }}>{badge.icon}</span>
                    <div>
                      <p style={{ color: badge.earned ? '#e2e8f0' : 'var(--muted)', fontSize: '0.82rem' }}>{badge.name}</p>
                      <p style={{ color: 'var(--muted)', fontSize: '0.72rem' }}>{badge.description}</p>
                    </div>
                    {badge.earned && <span style={{ marginLeft: 'auto', color: 'var(--green)', fontSize: '0.75rem' }}>✓</span>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

// helper for XP display
const LEVELS_XP = [0, 0, 100, 300, 600, 1000]
