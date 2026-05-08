export function parseDateRange(str) {
  if (!str) return { start: null, end: null }
  const [startStr, endStr] = str.split('~')
  if (!startStr || !endStr) return { start: null, end: null }
  const sp = startStr.trim().split('.')
  const ep = endStr.trim().split('.')
  const year = sp[0], sm = sp[1], sd = sp[2]
  const em = ep.length === 3 ? ep[1] : ep[0]
  const ed = ep.length === 3 ? ep[2] : ep[1]
  return {
    start: new Date(`${year}-${sm}-${sd}`),
    end:   new Date(`${year}-${em}-${ed}`),
  }
}

export function getStatus(dateRange) {
  const { start, end } = parseDateRange(dateRange)
  if (!start || !end) return 'unknown'
  const today = new Date(); today.setHours(0, 0, 0, 0)
  if (today > end)    return 'done'
  if (today >= start) return 'active'
  return 'upcoming'
}

export function dDay(date) {
  if (!date) return null
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const d = new Date(date); d.setHours(0, 0, 0, 0)
  const diff = Math.round((d - today) / 86400000)
  if (diff === 0) return 'D-Day'
  return diff > 0 ? `D-${diff}` : `D+${Math.abs(diff)}`
}

export const BROKER_COLORS = {
  'NH투자증권': '#38bdf8', '한국투자증권': '#f87171', '미래에셋증권': '#fb923c',
  'KB증권': '#facc15', '삼성증권': '#818cf8', '신한투자증권': '#60a5fa',
  '키움증권': '#f472b6', '대신증권': '#34d399', '하나증권': '#2dd4bf',
  '교보증권': '#fb7185', '유진투자증권': '#93c5fd', '현대차증권': '#a78bfa',
  '유안타증권': '#f9a8d4',
}

export function BrokerChip({ name }) {
  const color = BROKER_COLORS[name] || '#94a3b8'
  return (
    <span style={{
      display: 'inline-block', fontSize: '0.7rem', fontWeight: 700,
      padding: '0.22rem 0.6rem', borderRadius: 99,
      background: color + '20', color, border: `1px solid ${color}90`,
    }}>
      {name}
    </span>
  )
}
