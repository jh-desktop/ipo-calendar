import { useState, useEffect, useRef } from 'react'
import IpoPage from './pages/IpoPage'
import CalendarPage from './pages/CalendarPage'
import './App.css'

export default function App() {
  const [view, setView] = useState('list')
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const exitingRef = useRef(false)

  useEffect(() => {
    window.history.pushState(null, '')
    const handlePop = () => {
      if (exitingRef.current) { window.history.back(); return }
      if (window.confirm('앱을 종료하시겠습니까?')) {
        exitingRef.current = true
        window.history.back()
      } else {
        window.history.pushState(null, '')
      }
    }
    window.addEventListener('popstate', handlePop)
    return () => window.removeEventListener('popstate', handlePop)
  }, [])

  useEffect(() => {
    fetch('/api/ipo-list')
      .then(r => r.json())
      .then(data => setItems(data.items || []))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <>
      {view === 'list'
        ? <IpoPage items={items} loading={loading} error={error} />
        : <CalendarPage items={items} loading={loading} />
      }

      {/* 하단 네비게이션 */}
      <nav className="bottom-nav">
        <button className={`bottom-nav-btn ${view === 'list' ? 'active' : ''}`} onClick={() => setView('list')}>
          <span>📋</span>
          <span>목록</span>
        </button>
        <button className={`bottom-nav-btn ${view === 'calendar' ? 'active' : ''}`} onClick={() => setView('calendar')}>
          <span>📅</span>
          <span>캘린더</span>
        </button>
      </nav>
    </>
  )
}
