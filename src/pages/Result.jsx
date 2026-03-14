import { useLocation, useNavigate } from 'react-router-dom'
import { useEmployeeData } from '../hooks/useEmployeeData'

function SalaryChart({ data }) {
  const cityMap = {}
  data.forEach(emp => {
    const city = emp.city || 'Unknown'
    const salary = Number(emp.salary || 0)
    if (!cityMap[city]) cityMap[city] = { total: 0, count: 0 }
    cityMap[city].total += salary
    cityMap[city].count += 1
  })

  const cities = Object.entries(cityMap).map(([city, val]) => ({
    city,
    avg: Math.round(val.total / val.count)
  })).slice(0, 7)

  const maxVal = Math.max(...cities.map(c => c.avg))
  const chartW = 560
  const chartH = 200
  const barW = 52
  const gap = (chartW - cities.length * barW) / (cities.length + 1)

  return (
    <svg viewBox={`0 0 ${chartW} ${chartH + 50}`} className="w-full">
      {/* Grid lines */}
      {[0.25, 0.5, 0.75, 1].map(pct => (
        <line
          key={pct}
          x1={0} y1={chartH * (1 - pct)}
          x2={chartW} y2={chartH * (1 - pct)}
          stroke="#f1f5f9" strokeWidth="1"
        />
      ))}

      {cities.map((c, i) => {
        const barH = (c.avg / maxVal) * chartH
        const x = gap + i * (barW + gap)
        const y = chartH - barH
        const colors = ['#4f46e5','#7c3aed','#0891b2','#059669','#d97706','#dc2626','#64748b']

        return (
          <g key={c.city}>
            <rect x={x} y={y} width={barW} height={barH} fill={colors[i % colors.length]} rx="4" opacity="0.85" />
            <text x={x + barW / 2} y={chartH + 18} textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="Inter,sans-serif">
              {c.city.slice(0, 9)}
            </text>
            <text x={x + barW / 2} y={y - 6} textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="Inter,sans-serif" fontWeight="600">
              ${(c.avg / 1000).toFixed(0)}k
            </text>
          </g>
        )
      })}
      <line x1={0} y1={chartH} x2={chartW} y2={chartH} stroke="#e2e8f0" strokeWidth="1.5" />
    </svg>
  )
}

function CityMap({ data }) {
  const cityCoords = {
    'Edinburgh': [-3.19, 55.95],
    'Tokyo': [139.69, 35.68],
    'San Francisco': [-122.41, 37.77],
    'New York': [-74.00, 40.71],
    'London': [-0.12, 51.50],
    'Sidney': [151.20, -33.86],
    'Singapore': [103.81, 1.35],
  }

  const cityCount = {}
  data.forEach(emp => {
    const city = emp.city || ''
    if (city) cityCount[city] = (cityCount[city] || 0) + 1
  })

  const lngs = Object.values(cityCoords).map(c => c[0])
  const lats = Object.values(cityCoords).map(c => c[1])
  const minLng = Math.min(...lngs) - 10
  const maxLng = Math.max(...lngs) + 10
  const minLat = Math.min(...lats) - 10
  const maxLat = Math.max(...lats) + 10
  const mapW = 560, mapH = 280

  function project(lng, lat) {
    const x = ((lng - minLng) / (maxLng - minLng)) * mapW
    const y = mapH - ((lat - minLat) / (maxLat - minLat)) * mapH
    return [x, y]
  }

  const maxCount = Math.max(...Object.values(cityCount), 1)
  const colors = ['#4f46e5','#7c3aed','#0891b2','#059669','#d97706','#dc2626','#64748b']

  return (
    <svg viewBox={`0 0 ${mapW} ${mapH}`} style={{width:'100%',borderRadius:8}}>
      <rect width={mapW} height={mapH} fill="#f8fafc" rx="8" />
      {/* Grid */}
      {[...Array(6)].map((_, i) => (
        <line key={i} x1={i * mapW/5} y1={0} x2={i * mapW/5} y2={mapH} stroke="#e2e8f0" strokeWidth="0.5" />
      ))}
      {[...Array(5)].map((_, i) => (
        <line key={i} x1={0} y1={i * mapH/4} x2={mapW} y2={i * mapH/4} stroke="#e2e8f0" strokeWidth="0.5" />
      ))}

      {Object.entries(cityCoords).map(([city, [lng, lat]], idx) => {
        const [x, y] = project(lng, lat)
        const count = cityCount[city] || 0
        const r = count > 0 ? 6 + (count / maxCount) * 16 : 5
        const col = colors[idx % colors.length]

        return (
          <g key={city}>
            {count > 0 && <circle cx={x} cy={y} r={r + 8} fill={col} opacity="0.1" />}
            <circle cx={x} cy={y} r={r} fill={count > 0 ? col : '#e2e8f0'} stroke="white" strokeWidth="2" />
            {count > 0 && (
              <text x={x} y={y + 1} textAnchor="middle" fill="white" fontSize="8" fontWeight="700" fontFamily="Inter,sans-serif" dominantBaseline="middle">
                {count}
              </text>
            )}
            <text x={x + r + 6} y={y + 4} fill="#64748b" fontSize="10" fontFamily="Inter,sans-serif" fontWeight="500">
              {city}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export default function Result() {
  const { state } = useLocation()
  const { data } = useEmployeeData()
  const navigate = useNavigate()
  const mergedImage = state?.mergedImage
  const emp = state?.emp || {}

  return (
    <div style={{minHeight:'100vh',background:'#f8fafc',fontFamily:"'Inter',system-ui,sans-serif"}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');`}</style>

      {/* Header */}
      <div style={{background:'#ffffff',borderBottom:'1px solid #e2e8f0',padding:'0 32px',height:64,display:'flex',alignItems:'center',justifyContent:'space-between',boxShadow:'0 1px 3px rgba(0,0,0,0.04)'}}>
        <div style={{display:'flex',alignItems:'center',gap:12}}>
          <button
            onClick={() => navigate('/list')}
            style={{background:'none',border:'1px solid #e2e8f0',borderRadius:8,padding:'7px 14px',fontSize:13,color:'#64748b',cursor:'pointer',display:'flex',alignItems:'center',gap:6,fontWeight:500}}
            onMouseEnter={e=>e.currentTarget.style.borderColor='#4f46e5'}
            onMouseLeave={e=>e.currentTarget.style.borderColor='#e2e8f0'}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
            Back
          </button>
          <span style={{color:'#e2e8f0'}}>|</span>
          <h1 style={{fontSize:15,fontWeight:600,color:'#0f172a'}}>Verification Results</h1>
        </div>
      </div>

      <div style={{maxWidth:900,margin:'32px auto',padding:'0 32px',display:'flex',flexDirection:'column',gap:24}}>

        {/* Top row */}
        <div style={{display:'grid',gridTemplateColumns:mergedImage ? '1fr 1fr' : '1fr',gap:24}}>

          {mergedImage && (
            <div style={{background:'#ffffff',borderRadius:12,border:'1px solid #e2e8f0',padding:24,boxShadow:'0 1px 3px rgba(0,0,0,0.04)'}}>
              <h3 style={{fontSize:14,fontWeight:600,color:'#0f172a',marginBottom:4}}>Audit Image</h3>
              <p style={{fontSize:12,color:'#94a3b8',marginBottom:16}}>Photo with signature overlay</p>
              <img src={mergedImage} alt="Audit" style={{width:'100%',borderRadius:8,border:'1px solid #e2e8f0'}} />
              <button
                onClick={() => {
                  const link = document.createElement('a')
                  link.href = mergedImage
                  link.download = `audit_${emp.name || 'employee'}.png`
                  link.click()
                }}
                style={{marginTop:12,width:'100%',background:'#f8fafc',border:'1px solid #e2e8f0',borderRadius:8,padding:'9px',fontSize:13,color:'#4f46e5',cursor:'pointer',fontWeight:500}}
              >
                Download Image
              </button>
            </div>
          )}

          {/* Employee summary */}
          <div style={{background:'#ffffff',borderRadius:12,border:'1px solid #e2e8f0',padding:24,boxShadow:'0 1px 3px rgba(0,0,0,0.04)'}}>
            <h3 style={{fontSize:14,fontWeight:600,color:'#0f172a',marginBottom:4}}>Employee Summary</h3>
            <p style={{fontSize:12,color:'#94a3b8',marginBottom:20}}>Verified record details</p>
            <div style={{display:'flex',flexDirection:'column',gap:12}}>
              {Object.entries(emp).slice(0,6).map(([k, v]) => (
                <div key={k} style={{display:'flex',justifyContent:'space-between',padding:'8px 0',borderBottom:'1px solid #f8fafc'}}>
                  <span style={{fontSize:12,color:'#94a3b8',textTransform:'capitalize'}}>{k}</span>
                  <span style={{fontSize:13,color:'#1e293b',fontWeight:500}}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Salary Chart */}
        <div style={{background:'#ffffff',borderRadius:12,border:'1px solid #e2e8f0',padding:24,boxShadow:'0 1px 3px rgba(0,0,0,0.04)'}}>
          <h3 style={{fontSize:14,fontWeight:600,color:'#0f172a',marginBottom:4}}>Salary Distribution by City</h3>
          <p style={{fontSize:12,color:'#94a3b8',marginBottom:20}}>Average salary across office locations</p>
          {data.length > 0 ? <SalaryChart data={data} /> : <p style={{fontSize:13,color:'#94a3b8'}}>No data</p>}
        </div>

        {/* City Map */}
        <div style={{background:'#ffffff',borderRadius:12,border:'1px solid #e2e8f0',padding:24,boxShadow:'0 1px 3px rgba(0,0,0,0.04)'}}>
          <h3 style={{fontSize:14,fontWeight:600,color:'#0f172a',marginBottom:4}}>Global Office Locations</h3>
          <p style={{fontSize:12,color:'#94a3b8',marginBottom:20}}>Employee distribution across cities</p>
          {data.length > 0 ? <CityMap data={data} /> : <p style={{fontSize:13,color:'#94a3b8'}}>No data</p>}
        </div>

      </div>
    </div>
  )
}