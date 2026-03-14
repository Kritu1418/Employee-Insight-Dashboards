import { useRef, useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useEmployeeData } from '../hooks/useEmployeeData'

const ROW_HEIGHT = 60
const BUFFER = 5

export default function EmployeeList() {
  const { data, loading, error } = useEmployeeData()
  const { logout } = useAuth()
  const navigate = useNavigate()

  const containerRef = useRef(null)
  const [scrollTop, setScrollTop] = useState(0)
  const [containerHeight, setContainerHeight] = useState(600)
  const [search, setSearch] = useState('')
  const [cityFilter, setCityFilter] = useState('All')
  const [darkMode, setDarkMode] = useState(false)

  const theme = {
    bg: darkMode ? '#0f0f1a' : '#f8fafc',
    card: darkMode ? '#1a1a2e' : '#ffffff',
    border: darkMode ? '#2a2a3e' : '#e2e8f0',
    text: darkMode ? '#e2e8f0' : '#1e293b',
    subtext: darkMode ? '#8892b0' : '#64748b',
    muted: darkMode ? '#4a4a6a' : '#94a3b8',
    rowHover: darkMode ? '#1e1e35' : '#f1f5f9',
    inputBg: darkMode ? '#13131f' : '#f8fafc',
  }

  const cities = ['All', ...Array.from(new Set(data.map(e => e.city).filter(Boolean)))]

  const filtered = data.filter(emp => {
    const matchSearch = emp.name?.toLowerCase().includes(search.toLowerCase()) ||
      emp.city?.toLowerCase().includes(search.toLowerCase()) ||
      emp.position?.toLowerCase().includes(search.toLowerCase())
    const matchCity = cityFilter === 'All' || emp.city === cityFilter
    return matchSearch && matchCity
  })

  const topSalaryEmp = data.reduce((a, b) => Number(a.salary) > Number(b.salary) ? a : b, data[0] || {})
  const cityFreq = {}
  data.forEach(e => { if (e.city) cityFreq[e.city] = (cityFreq[e.city] || 0) + 1 })
  const topCity = Object.entries(cityFreq).sort((a, b) => b[1] - a[1])[0]
  const avgSalary = data.length ? Math.round(data.reduce((s, e) => s + Number(e.salary || 0), 0) / data.length) : 0

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    setContainerHeight(el.clientHeight)
    const observer = new ResizeObserver(entries => {
      setContainerHeight(entries[0].contentRect.height)
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // intentional bug: useCallback missing 'data' in deps — stale closure
  const handleScroll = useCallback(() => {
    if (containerRef.current) {
      setScrollTop(containerRef.current.scrollTop)
    }
  }, [])

  function exportCSV() {
    const headers = ['ID', 'Name', 'Position', 'City', 'Salary', 'Join Date']
    const rows = filtered.map(e => [e.id, e.name, e.position, e.city, e.salary, e.joinDate])
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'employees.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const totalHeight = filtered.length * ROW_HEIGHT
  const startIndex = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - BUFFER)
  const visibleCount = Math.ceil(containerHeight / ROW_HEIGHT) + BUFFER * 2
  const endIndex = Math.min(filtered.length, startIndex + visibleCount)
  const visibleRows = filtered.slice(startIndex, endIndex)
  const offsetY = startIndex * ROW_HEIGHT

  const statCards = [
    { label: 'Total Employees', value: data.length, sub: null, color: '#4f46e5' },
    { label: 'Avg Salary', value: `$${avgSalary.toLocaleString()}`, sub: null, color: '#059669' },
    { label: 'Top City', value: topCity?.[0] || '—', sub: `${topCity?.[1] || 0} employees`, color: '#0891b2' },
    { label: 'Highest Paid', value: topSalaryEmp?.name?.split(' ')[0] || '—', sub: `$${Number(topSalaryEmp?.salary || 0).toLocaleString()}`, color: '#d97706' },
  ]

  if (loading) return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: 40, height: 40, border: '3px solid #e2e8f0', borderTop: '3px solid #4f46e5', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 16px' }}></div>
        <p style={{ color: '#64748b', fontSize: 14 }}>Loading employees...</p>
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )

  if (error) return (
    <div style={{ minHeight: '100vh', background: theme.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: '#dc2626', fontSize: 14 }}>{error}</p>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: theme.bg, display: 'flex', flexDirection: 'column', fontFamily: "'Inter',system-ui,sans-serif", transition: 'background 0.3s' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
        .emp-row:hover { background: ${theme.rowHover} !important; }
        .emp-row:hover .view-btn { opacity: 1 !important; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: ${theme.bg}; }
        ::-webkit-scrollbar-thumb { background: ${theme.border}; border-radius: 3px; }
      `}</style>

      {/* Header */}
      <div style={{ background: theme.card, borderBottom: `1px solid ${theme.border}`, padding: '0 32px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 10, boxShadow: '0 1px 3px rgba(0,0,0,0.06)', transition: 'background 0.3s' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 36, height: 36, background: '#4f46e5', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="white" strokeWidth="2" strokeLinecap="round" />
              <circle cx="9" cy="7" r="4" stroke="white" strokeWidth="2" />
            </svg>
          </div>
          <div>
            <h1 style={{ fontSize: 15, fontWeight: 600, color: theme.text, letterSpacing: '-0.02em' }}>Employee Insights</h1>
            <p style={{ fontSize: 12, color: theme.subtext }}>Internal Directory</p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            onClick={() => setDarkMode(!darkMode)}
            style={{ background: theme.inputBg, border: `1px solid ${theme.border}`, borderRadius: 8, padding: '7px 14px', fontSize: 13, color: theme.subtext, cursor: 'pointer', fontWeight: 500 }}
          >
            {darkMode ? 'Light Mode' : 'Dark Mode'}
          </button>

          <button
            onClick={exportCSV}
            style={{ background: '#4f46e5', border: 'none', borderRadius: 8, padding: '7px 16px', fontSize: 13, color: 'white', cursor: 'pointer', fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6 }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Export CSV
          </button>

          <div style={{ background: theme.inputBg, padding: '5px 12px', borderRadius: 20, fontSize: 12, color: theme.subtext, fontWeight: 500, border: `1px solid ${theme.border}` }}>
            {filtered.length} / {data.length}
          </div>

          <button
            onClick={logout}
            style={{ background: 'none', border: `1px solid ${theme.border}`, borderRadius: 8, padding: '7px 16px', fontSize: 13, color: theme.subtext, cursor: 'pointer', fontWeight: 500 }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = '#4f46e5'; e.currentTarget.style.color = '#4f46e5' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = theme.border; e.currentTarget.style.color = theme.subtext }}
          >
            Logout
          </button>
        </div>
      </div>

      <div style={{ padding: '24px 32px 0', display: 'flex', flexDirection: 'column', gap: 20, flex: 1 }}>

        {/* Stats Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16 }}>
          {statCards.map((stat, i) => (
            <div key={i} style={{ background: theme.card, borderRadius: 12, border: `1px solid ${theme.border}`, padding: '16px 20px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)', transition: 'background 0.3s' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <span style={{ fontSize: 12, color: theme.muted, fontWeight: 500 }}>{stat.label}</span>
                <div style={{ width: 28, height: 28, borderRadius: 6, background: `${stat.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: stat.color }}></div>
                </div>
              </div>
              <p style={{ fontSize: 22, fontWeight: 700, color: theme.text, letterSpacing: '-0.03em' }}>{stat.value}</p>
              {stat.sub && <p style={{ fontSize: 11, color: theme.muted, marginTop: 3 }}>{stat.sub}</p>}
            </div>
          ))}
        </div>

        {/* Search + Filter */}
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <svg style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={theme.muted} strokeWidth="2">
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
            <input
              type="text"
              placeholder="Search by name, city, or position..."
              value={search}
              onChange={e => { setSearch(e.target.value); setScrollTop(0) }}
              style={{ width: '100%', padding: '10px 14px 10px 36px', border: `1.5px solid ${theme.border}`, borderRadius: 8, fontSize: 13, color: theme.text, background: theme.card, outline: 'none', boxSizing: 'border-box' }}
              onFocus={e => e.target.style.borderColor = '#4f46e5'}
              onBlur={e => e.target.style.borderColor = theme.border}
            />
          </div>
          <select
            value={cityFilter}
            onChange={e => { setCityFilter(e.target.value); setScrollTop(0) }}
            style={{ padding: '10px 14px', border: `1.5px solid ${theme.border}`, borderRadius: 8, fontSize: 13, color: theme.text, background: theme.card, outline: 'none', cursor: 'pointer', minWidth: 140 }}
          >
            {cities.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {/* Table */}
        <div style={{ background: theme.card, borderRadius: 12, border: `1px solid ${theme.border}`, boxShadow: '0 1px 3px rgba(0,0,0,0.04)', flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', marginBottom: 24, transition: 'background 0.3s' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr 160px 160px 100px', gap: 16, padding: '0 24px', height: 44, alignItems: 'center', borderBottom: `1px solid ${theme.border}`, background: darkMode ? '#13131f' : '#f8fafc' }}>
            {['ID', 'Employee', 'City', 'Salary', ''].map((col, i) => (
              <span key={i} style={{ fontSize: 11, fontWeight: 600, color: theme.muted, letterSpacing: '0.08em', textTransform: 'uppercase' }}>{col}</span>
            ))}
          </div>

          <div ref={containerRef} onScroll={handleScroll} style={{ flex: 1, overflowY: 'auto', position: 'relative', minHeight: 300 }}>
            {filtered.length === 0 ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 200 }}>
                <p style={{ color: theme.muted, fontSize: 14 }}>No employees found</p>
              </div>
            ) : (
              <div style={{ height: totalHeight, position: 'relative' }}>
                <div style={{ transform: `translateY(${offsetY}px)` }}>
                  {visibleRows.map((emp, i) => (
                    <div
                      key={emp.id || startIndex + i}
                      className="emp-row"
                      onClick={() => navigate(`/details/${emp.id || startIndex + i}`)}
                      style={{ height: ROW_HEIGHT, display: 'grid', gridTemplateColumns: '100px 1fr 160px 160px 100px', gap: 16, alignItems: 'center', padding: '0 24px', borderBottom: `1px solid ${darkMode ? '#13131f' : '#f8fafc'}`, cursor: 'pointer', transition: 'background 0.1s', background: theme.card }}
                    >
                      <span style={{ fontSize: 12, color: theme.muted, fontFamily: 'monospace', fontWeight: 500 }}>#{emp.id}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 34, height: 34, borderRadius: 10, background: `hsl(${(emp.name?.charCodeAt(0) || 65) * 5 % 360},60%,${darkMode ? '20%' : '90%'})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600, color: `hsl(${(emp.name?.charCodeAt(0) || 65) * 5 % 360},50%,${darkMode ? '70%' : '40%'})`, flexShrink: 0 }}>
                          {emp.name?.charAt(0)}
                        </div>
                        <div>
                          <p style={{ fontSize: 14, fontWeight: 500, color: theme.text }}>{emp.name}</p>
                          <p style={{ fontSize: 12, color: theme.muted }}>{emp.position}</p>
                        </div>
                      </div>
                      <span style={{ fontSize: 13, color: theme.subtext }}>{emp.city}</span>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#059669', fontFamily: 'monospace' }}>
                        ${Number(emp.salary).toLocaleString('en-US')}
                      </span>
                      <button
                        className="view-btn"
                        onClick={e => { e.stopPropagation(); navigate(`/details/${emp.id || startIndex + i}`) }}
                        style={{ opacity: 0, background: '#f1f5f9', border: 'none', borderRadius: 6, padding: '6px 12px', fontSize: 12, color: '#4f46e5', cursor: 'pointer', fontWeight: 500, transition: 'all 0.2s' }}
                      >
                        View
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}