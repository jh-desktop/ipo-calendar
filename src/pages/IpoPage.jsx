import { useState, useMemo } from 'react'
import { parseDateRange, getStatus, dDay, BrokerChip } from '../utils.jsx'

function fmt(str) {
  if (!str) return '-'
  return str.replace(/(\d{4})\.(\d{2})\.(\d{2})/, '$2/$3')
    .replace(/~(\d{2})\.(\d{2})/, ' ~ $1/$2')
    .replace(/~(\d{4})\.(\d{2})\.(\d{2})/, ' ~ $2/$3')
}

function IpoCard({ item, detail, onExpand, expanded }) {
  const { start } = parseDateRange(item.dateRange)
  const status = getStatus(item.dateRange)
  const dd = status === 'upcoming' ? dDay(start) : null

  return (
    <div className={`ipo-card ${status}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.25rem' }}>
            <span className={`status-badge ${status}`}>
              {status === 'active' ? '🔴 청약 중' : status === 'upcoming' ? '🟡 청약 예정' : '⚫ 완료'}
            </span>
            {dd && <span className="d-day">{dd}</span>}
          </div>
          <div className="ipo-name">{item.name}</div>
        </div>
        {item.competition && (
          <div className="competition-badge">
            <div style={{ fontSize: '0.62rem', color: '#94a3b8' }}>경쟁률</div>
            <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#f59e0b' }}>{item.competition}</div>
          </div>
        )}
      </div>

      <div className="ipo-info-grid">
        <div className="ipo-info-item">
          <div className="ipo-info-label">청약기간</div>
          <div className="ipo-info-val">{fmt(item.dateRange)}</div>
        </div>
        <div className="ipo-info-item">
          <div className="ipo-info-label">공모가</div>
          <div className="ipo-info-val">
            {item.confirmedPrice
              ? <span style={{ color: '#4ade80' }}>{item.confirmedPrice}원</span>
              : <span style={{ color: '#64748b' }}>{item.priceRange ? item.priceRange + '원' : '-'}</span>}
          </div>
        </div>
      </div>

      {item.brokers.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: '0.625rem' }}>
          {item.brokers.map(b => <BrokerChip key={b} name={b} />)}
        </div>
      )}

      <button className="expand-btn" onClick={() => onExpand(item.no)}>
        {expanded ? '▲ 접기' : '▼ 상세 보기'}
      </button>

      {expanded && (
        <div className="detail-panel">
          {!detail ? (
            <div style={{ color: '#64748b', fontSize: '0.8rem', padding: '0.5rem 0' }}>불러오는 중...</div>
          ) : (
            <>
              {/* 핵심 일정만 */}
              <div className="detail-section-title">📅 일정</div>
              <div className="detail-schedule">
                {detail.schedule?.subscriptionDate && (
                  <div className="schedule-row">
                    <span>청약기간</span><span>{detail.schedule.subscriptionDate}</span>
                  </div>
                )}
                {detail.schedule?.announcementDate && (
                  <div className="schedule-row">
                    <span>배정공고일</span><span>{detail.schedule.announcementDate}</span>
                  </div>
                )}
                {detail.schedule?.paymentDate && (
                  <div className="schedule-row">
                    <span>납입일</span><span>{detail.schedule.paymentDate}</span>
                  </div>
                )}
                {detail.schedule?.refundDate && (
                  <div className="schedule-row highlight">
                    <span>환불일</span><span>{detail.schedule.refundDate}</span>
                  </div>
                )}
              </div>

            </>
          )}
        </div>
      )}
    </div>
  )
}

const TABS = [
  { key: 'active',   label: '청약 중' },
  { key: 'upcoming', label: '청약 예정' },
  { key: 'done',     label: '청약 완료' },
]

export default function IpoPage({ items, loading, error }) {
  const [tab, setTab] = useState(() => {
    const hasActive = items.some(i => getStatus(i.dateRange) === 'active')
    return hasActive ? 'active' : 'upcoming'
  })
  const [expandedId, setExpandedId] = useState(null)
  const [details, setDetails] = useState({})

  const handleExpand = async (no) => {
    if (expandedId === no) { setExpandedId(null); return }
    setExpandedId(no)
    if (details[no]) return
    try {
      const data = await fetch(`/api/ipo-detail?no=${no}`).then(r => r.json())
      setDetails(prev => ({ ...prev, [no]: data }))
    } catch { }
  }

  const tabCounts = useMemo(() => {
    const c = { active: 0, upcoming: 0, done: 0 }
    items.forEach(i => { const s = getStatus(i.dateRange); if (c[s] !== undefined) c[s]++ })
    return c
  }, [items])

  const filtered = useMemo(() =>
    items.filter(i => getStatus(i.dateRange) === tab),
    [items, tab]
  )

  if (loading) return (
    <div className="page">
      <div className="page-title">📋 공모주 일정</div>
      <div className="loading-wrap"><div className="spinner" />
        <div style={{ color: '#64748b', fontSize: '0.85rem', marginTop: '1rem' }}>불러오는 중...</div>
      </div>
    </div>
  )

  if (error) return (
    <div className="page">
      <div className="page-title">📋 공모주 일정</div>
      <div className="empty-state">⚠️ 데이터를 불러오지 못했습니다</div>
    </div>
  )

  return (
    <div className="page">
      <div className="page-title">📋 공모주 일정</div>
      <div style={{ fontSize: '0.72rem', color: '#475569', marginBottom: '1rem' }}>출처: 38커뮤니케이션</div>

      <div className="tab-row">
        {TABS.map(t => (
          <button key={t.key} className={`tab-btn ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>
            {t.label}
            {tabCounts[t.key] > 0 && (
              <span className={`tab-count ${tab === t.key ? 'active' : ''}`}>{tabCounts[t.key]}</span>
            )}
          </button>
        ))}
      </div>

      {filtered.length === 0
        ? <div className="empty-state">해당 항목이 없습니다</div>
        : filtered.map(item => (
          <IpoCard key={item.no} item={item} detail={details[item.no]}
            expanded={expandedId === item.no} onExpand={handleExpand} />
        ))
      }
    </div>
  )
}
