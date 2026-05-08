import { useState, useMemo } from 'react'
import { parseDateRange, getStatus, BrokerChip } from '../utils.jsx'

const DOW = ['일', '월', '화', '수', '목', '금', '토']
const toKey = (d) => d.toISOString().slice(0, 10)
const todayKey = toKey(new Date())

function getCalDays(year, month) {
  const first = new Date(year, month, 1)
  const last  = new Date(year, month + 1, 0)
  const days = []
  for (let i = 0; i < first.getDay(); i++) days.push(null)
  for (let d = 1; d <= last.getDate(); d++) days.push(new Date(year, month, d))
  return days
}

const STATUS_COLOR = { active: '#ef4444', upcoming: '#f59e0b', done: '#334155' }

export default function CalendarPage({ items, loading }) {
  const now = new Date()
  const [year, setYear]  = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth())
  const [selectedKey, setSelectedKey] = useState(todayKey)

  const prevMonth = () => { if (month === 0) { setYear(y => y-1); setMonth(11) } else setMonth(m => m-1) }
  const nextMonth = () => { if (month === 11) { setYear(y => y+1); setMonth(0) } else setMonth(m => m+1) }

  // 날짜 → 공모주 목록 매핑
  const iposByDate = useMemo(() => {
    const map = {}
    items.forEach(item => {
      const { start, end } = parseDateRange(item.dateRange)
      if (!start || !end) return
      const cur = new Date(start)
      while (cur <= end) {
        const key = toKey(cur)
        if (!map[key]) map[key] = []
        map[key].push({ ...item, isStart: toKey(cur) === toKey(start) })
        cur.setDate(cur.getDate() + 1)
      }
    })
    return map
  }, [items])

  const calDays = useMemo(() => getCalDays(year, month), [year, month])
  const selectedIpos = iposByDate[selectedKey] || []

  return (
    <div className="page">
      <div className="page-title">📅 공모주 캘린더</div>

      {/* 월 네비게이션 */}
      <div className="cal-nav">
        <button className="cal-nav-btn" onClick={prevMonth}>‹</button>
        <span className="cal-nav-title">{year}년 {month + 1}월</span>
        <button className="cal-nav-btn" onClick={nextMonth}>›</button>
      </div>

      {loading ? (
        <div className="loading-wrap"><div className="spinner" /></div>
      ) : (
        <>
          {/* 요일 헤더 */}
          <div className="cal-grid">
            {DOW.map((d, i) => (
              <div key={d} className="cal-dow" style={{ color: i === 0 ? '#f87171' : i === 6 ? '#60a5fa' : '#475569' }}>
                {d}
              </div>
            ))}

            {/* 날짜 셀 */}
            {calDays.map((date, i) => {
              if (!date) return <div key={`e${i}`} className="cal-cell empty" />
              const key = toKey(date)
              const dayIpos = iposByDate[key] || []
              const isToday    = key === todayKey
              const isSelected = key === selectedKey
              const dow = date.getDay()

              return (
                <div
                  key={key}
                  className={`cal-cell${isToday ? ' today' : ''}${isSelected ? ' selected' : ''}${dayIpos.length > 0 ? ' has-ipo' : ''}`}
                  onClick={() => setSelectedKey(key)}
                >
                  <div className="cal-day-num" style={{
                    color: isToday ? '#fff' : dow === 0 ? '#f87171' : dow === 6 ? '#60a5fa' : '#e2e8f0'
                  }}>
                    {date.getDate()}
                  </div>
                  {dayIpos.slice(0, 2).map((ipo, j) => {
                    const color = STATUS_COLOR[getStatus(ipo.dateRange)] || '#475569'
                    return (
                      <div key={j} className="cal-ipo-dot" style={{ background: color + '33', borderLeft: `2px solid ${color}` }}>
                        {ipo.name.length > 6 ? ipo.name.slice(0, 5) + '…' : ipo.name}
                      </div>
                    )
                  })}
                  {dayIpos.length > 2 && (
                    <div className="cal-ipo-more">+{dayIpos.length - 2}</div>
                  )}
                </div>
              )
            })}
          </div>

          {/* 선택 날짜 패널 */}
          <div className="cal-selected-panel">
            <div className="cal-selected-title">
              {selectedKey.slice(5).replace('-', '/')} 공모주
              {selectedIpos.length > 0 && <span className="cal-selected-count">{selectedIpos.length}개</span>}
            </div>

            {selectedIpos.length === 0 ? (
              <div style={{ color: '#475569', fontSize: '0.82rem', padding: '0.75rem 0' }}>이 날은 청약 일정이 없습니다</div>
            ) : (
              selectedIpos.map((ipo, i) => (
                <div key={i} className="cal-ipo-item">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                    <span className={`status-badge ${getStatus(ipo.dateRange)}`} style={{ fontSize: '0.65rem' }}>
                      {getStatus(ipo.dateRange) === 'active' ? '청약 중' : getStatus(ipo.dateRange) === 'upcoming' ? '청약 예정' : '완료'}
                    </span>
                    <span className="ipo-name" style={{ fontSize: '0.92rem' }}>{ipo.name}</span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#64748b', marginBottom: '0.4rem' }}>
                    청약 {ipo.dateRange}
                    {ipo.confirmedPrice
                      ? <span style={{ color: '#4ade80', marginLeft: '0.75rem' }}>확정 {ipo.confirmedPrice}원</span>
                      : ipo.priceRange
                        ? <span style={{ marginLeft: '0.75rem' }}>{ipo.priceRange}원</span>
                        : null
                    }
                  </div>
                  {ipo.brokers.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                      {ipo.brokers.map(b => <BrokerChip key={b} name={b} />)}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  )
}
