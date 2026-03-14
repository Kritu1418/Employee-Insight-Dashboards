import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()

  function handleSubmit(e) {
    e.preventDefault()
    const ok = login(username, password)
    if (ok) {
      navigate('/list')
    } else {
      setError('Invalid credentials. Try testuser / Test123')
    }
  }

  return (
    <div style={{minHeight:'100vh',background:'#f8fafc',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:"'Inter',system-ui,sans-serif"}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');`}</style>

      <div style={{width:'100%',maxWidth:440,padding:'0 24px'}}>
        {/* Logo area */}
        <div style={{textAlign:'center',marginBottom:40}}>
          <div style={{width:52,height:52,background:'#4f46e5',borderRadius:14,display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 16px',boxShadow:'0 8px 24px rgba(79,70,229,0.3)'}}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="white" strokeWidth="2" strokeLinecap="round"/>
              <circle cx="9" cy="7" r="4" stroke="white" strokeWidth="2"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" stroke="white" strokeWidth="2" strokeLinecap="round"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75" stroke="white" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <h1 style={{fontSize:26,fontWeight:700,color:'#0f172a',letterSpacing:'-0.03em',marginBottom:6}}>Employee Insights</h1>
          <p style={{color:'#64748b',fontSize:14}}>Sign in to access the dashboard</p>
        </div>

        {/* Card */}
        <div style={{background:'#ffffff',borderRadius:16,padding:36,boxShadow:'0 1px 3px rgba(0,0,0,0.08),0 8px 32px rgba(0,0,0,0.06)',border:'1px solid #e2e8f0'}}>
          <div style={{marginBottom:20}}>
            <label style={{display:'block',fontSize:13,fontWeight:500,color:'#374151',marginBottom:6}}>Username</label>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="Enter username"
              style={{width:'100%',padding:'10px 14px',border:'1.5px solid #e2e8f0',borderRadius:8,fontSize:14,color:'#1e293b',background:'#f8fafc',outline:'none',transition:'border 0.2s',boxSizing:'border-box'}}
              onFocus={e => e.target.style.borderColor='#4f46e5'}
              onBlur={e => e.target.style.borderColor='#e2e8f0'}
            />
          </div>

          <div style={{marginBottom:20}}>
            <label style={{display:'block',fontSize:13,fontWeight:500,color:'#374151',marginBottom:6}}>Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter password"
              style={{width:'100%',padding:'10px 14px',border:'1.5px solid #e2e8f0',borderRadius:8,fontSize:14,color:'#1e293b',background:'#f8fafc',outline:'none',transition:'border 0.2s',boxSizing:'border-box'}}
              onFocus={e => e.target.style.borderColor='#4f46e5'}
              onBlur={e => e.target.style.borderColor='#e2e8f0'}
            />
          </div>

          {error && (
            <div style={{background:'#fef2f2',border:'1px solid #fecaca',borderRadius:8,padding:'10px 14px',marginBottom:16}}>
              <p style={{color:'#dc2626',fontSize:13}}>{error}</p>
            </div>
          )}

          <button
            onClick={handleSubmit}
            style={{width:'100%',background:'#4f46e5',color:'white',padding:'11px',borderRadius:8,fontSize:14,fontWeight:600,border:'none',cursor:'pointer',boxShadow:'0 4px 12px rgba(79,70,229,0.3)',transition:'all 0.2s'}}
            onMouseEnter={e => e.target.style.background='#4338ca'}
            onMouseLeave={e => e.target.style.background='#4f46e5'}
          >
            Sign In
          </button>

          <p style={{textAlign:'center',fontSize:12,color:'#94a3b8',marginTop:16}}>
            Use: <strong style={{color:'#64748b'}}>testuser</strong> / <strong style={{color:'#64748b'}}>Test123</strong>
          </p>
        </div>
      </div>
    </div>
  )
}