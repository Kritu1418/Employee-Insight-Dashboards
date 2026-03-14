import { useRef, useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useEmployeeData } from '../hooks/useEmployeeData'

export default function Details() {
  const { id } = useParams()
  const { data } = useEmployeeData()
  const navigate = useNavigate()

  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const sigCanvasRef = useRef(null)

  const [photo, setPhoto] = useState(null)
  const [stream, setStream] = useState(null)
  const [signing, setSigning] = useState(false)
  const [isDrawing, setIsDrawing] = useState(false)
  const [cameraOn, setCameraOn] = useState(false)

  const emp = data.find((e, i) => String(e.id || i) === String(id)) || {}

  async function startCamera() {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: true })
      videoRef.current.srcObject = s
      setStream(s)
      setCameraOn(true)
    } catch (err) {
      alert('Camera access denied: ' + err.message)
    }
  }

  function stopCamera() {
    if (stream) {
      stream.getTracks().forEach(t => t.stop())
      setStream(null)
      setCameraOn(false)
    }
  }

  function capturePhoto() {
    const video = videoRef.current
    const canvas = canvasRef.current
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext('2d').drawImage(video, 0, 0)
    const dataUrl = canvas.toDataURL('image/png')
    setPhoto(dataUrl)
    stopCamera()
    setSigning(true)
  }

  useEffect(() => {
    if (!signing || !sigCanvasRef.current || !photo) return
    const canvas = sigCanvasRef.current
    const ctx = canvas.getContext('2d')
    const img = new Image()
    img.onload = () => {
      canvas.width = img.width
      canvas.height = img.height
      ctx.drawImage(img, 0, 0)
    }
    img.src = photo
  }, [signing, photo])

  function getPos(e, canvas) {
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const clientY = e.touches ? e.touches[0].clientY : e.clientY
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    }
  }

  function startDraw(e) {
    e.preventDefault()
    setIsDrawing(true)
    const canvas = sigCanvasRef.current
    const ctx = canvas.getContext('2d')
    const pos = getPos(e, canvas)
    ctx.beginPath()
    ctx.moveTo(pos.x, pos.y)
    ctx.strokeStyle = '#4f46e5'
    ctx.lineWidth = 3
    ctx.lineCap = 'round'
  }

  function draw(e) {
    e.preventDefault()
    if (!isDrawing) return
    const canvas = sigCanvasRef.current
    const ctx = canvas.getContext('2d')
    const pos = getPos(e, canvas)
    ctx.lineTo(pos.x, pos.y)
    ctx.stroke()
  }

  function endDraw(e) {
    e.preventDefault()
    setIsDrawing(false)
  }

  function mergeAndSave() {
    const canvas = sigCanvasRef.current
    const merged = canvas.toDataURL('image/png')
    navigate('/result', { state: { mergedImage: merged, emp } })
  }

  const fields = [
    { label: 'Employee ID', value: emp.id },
    { label: 'Full Name', value: emp.name },
    { label: 'Position', value: emp.position },
    { label: 'City', value: emp.city },
    { label: 'Salary', value: emp.salary ? `$${Number(emp.salary).toLocaleString()}` : '—' },
    { label: 'Join Date', value: emp.joinDate },
  ]

  return (
    <div style={{minHeight:'100vh',background:'#f8fafc',fontFamily:"'Inter',system-ui,sans-serif"}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');`}</style>

      {/* Header */}
      <div style={{background:'#ffffff',borderBottom:'1px solid #e2e8f0',padding:'0 32px',height:64,display:'flex',alignItems:'center',justifyContent:'space-between',boxShadow:'0 1px 3px rgba(0,0,0,0.04)'}}>
        <div style={{display:'flex',alignItems:'center',gap:12}}>
          <button
            onClick={() => { stopCamera(); navigate('/list') }}
            style={{background:'none',border:'1px solid #e2e8f0',borderRadius:8,padding:'7px 14px',fontSize:13,color:'#64748b',cursor:'pointer',display:'flex',alignItems:'center',gap:6,fontWeight:500}}
            onMouseEnter={e=>e.currentTarget.style.borderColor='#4f46e5'}
            onMouseLeave={e=>e.currentTarget.style.borderColor='#e2e8f0'}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
            Back
          </button>
          <span style={{color:'#e2e8f0'}}>|</span>
          <h1 style={{fontSize:15,fontWeight:600,color:'#0f172a'}}>Employee Details</h1>
        </div>
      </div>

      <div style={{maxWidth:900,margin:'32px auto',padding:'0 32px',display:'grid',gridTemplateColumns:'1fr 1fr',gap:24}}>

        {/* Employee Info Card */}
        <div style={{background:'#ffffff',borderRadius:12,border:'1px solid #e2e8f0',padding:24,boxShadow:'0 1px 3px rgba(0,0,0,0.04)'}}>
          <div style={{display:'flex',alignItems:'center',gap:14,marginBottom:24,paddingBottom:20,borderBottom:'1px solid #f1f5f9'}}>
            <div style={{width:52,height:52,borderRadius:14,background:`hsl(${(emp.name?.charCodeAt(0)||65)*5 % 360},60%,90%)`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:20,fontWeight:700,color:`hsl(${(emp.name?.charCodeAt(0)||65)*5 % 360},50%,40%)`}}>
              {emp.name?.charAt(0)}
            </div>
            <div>
              <h2 style={{fontSize:16,fontWeight:600,color:'#0f172a'}}>{emp.name || 'Employee'}</h2>
              <p style={{fontSize:13,color:'#64748b'}}>{emp.position || '—'}</p>
            </div>
          </div>

          <div style={{display:'flex',flexDirection:'column',gap:14}}>
            {fields.map(f => (
              <div key={f.label} style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                <span style={{fontSize:12,color:'#94a3b8',fontWeight:500,textTransform:'uppercase',letterSpacing:'0.06em'}}>{f.label}</span>
                <span style={{fontSize:13,color:'#1e293b',fontWeight:500}}>{f.value || '—'}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Camera / Signature Card */}
        <div style={{background:'#ffffff',borderRadius:12,border:'1px solid #e2e8f0',padding:24,boxShadow:'0 1px 3px rgba(0,0,0,0.04)'}}>
          <h3 style={{fontSize:14,fontWeight:600,color:'#0f172a',marginBottom:4}}>Identity Verification</h3>
          <p style={{fontSize:12,color:'#94a3b8',marginBottom:20}}>Capture photo and sign to verify</p>

          {!photo && (
            <div>
              <div style={{background:'#f8fafc',borderRadius:10,border:'1px solid #e2e8f0',overflow:'hidden',marginBottom:16,minHeight:200,display:'flex',alignItems:'center',justifyContent:'center'}}>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  style={{width:'100%',display: cameraOn ? 'block' : 'none',borderRadius:10}}
                />
                {!cameraOn && (
                  <div style={{textAlign:'center',padding:32}}>
                    <div style={{width:48,height:48,background:'#f1f5f9',borderRadius:12,display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 12px'}}>
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="1.5">
                        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                        <circle cx="12" cy="13" r="4"/>
                      </svg>
                    </div>
                    <p style={{fontSize:13,color:'#94a3b8'}}>Camera preview will appear here</p>
                  </div>
                )}
              </div>
              <canvas ref={canvasRef} style={{display:'none'}} />

              {!cameraOn ? (
                <button
                  onClick={startCamera}
                  style={{width:'100%',background:'#4f46e5',color:'white',border:'none',borderRadius:8,padding:'11px',fontSize:14,fontWeight:600,cursor:'pointer',boxShadow:'0 4px 12px rgba(79,70,229,0.25)'}}
                >
                  Start Camera
                </button>
              ) : (
                <button
                  onClick={capturePhoto}
                  style={{width:'100%',background:'#059669',color:'white',border:'none',borderRadius:8,padding:'11px',fontSize:14,fontWeight:600,cursor:'pointer',boxShadow:'0 4px 12px rgba(5,150,105,0.25)'}}
                >
                  Capture Photo
                </button>
              )}
            </div>
          )}

          {signing && (
            <div>
              <p style={{fontSize:12,color:'#64748b',marginBottom:10}}>Draw your signature over the photo</p>
              <canvas
                ref={sigCanvasRef}
                style={{width:'100%',borderRadius:10,border:'2px dashed #c7d2fe',cursor:'crosshair',touchAction:'none',marginBottom:16}}
                onMouseDown={startDraw}
                onMouseMove={draw}
                onMouseUp={endDraw}
                onTouchStart={startDraw}
                onTouchMove={draw}
                onTouchEnd={endDraw}
              />
              <button
                onClick={mergeAndSave}
                style={{width:'100%',background:'#4f46e5',color:'white',border:'none',borderRadius:8,padding:'11px',fontSize:14,fontWeight:600,cursor:'pointer',boxShadow:'0 4px 12px rgba(79,70,229,0.25)'}}
              >
                Save & View Results
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}