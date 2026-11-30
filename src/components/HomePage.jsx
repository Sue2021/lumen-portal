	import { useState, useEffect, useRef } from 'react'
import { useMsal } from '@azure/msal-react'
import lumenLogo from "../assets/images/lumen.png";

const ROLE_STYLES = {
  admin: 'bg-red-500/20 text-red-200 border-red-400/30',
  moderator: 'bg-yellow-500/20 text-yellow-200 border-yellow-400/30',
  user: 'bg-green-500/20 text-green-200 border-green-400/30',
}

const pulseColors = ['#a21caf','#0891b2','#d97706','#059669','#e11d48','#7c3aed','#2563eb','#db2777','#0d9488','#ea580c']
const pulseGlows  = ['#c026d3aa','#06b6d4aa','#f59e0baa','#10b981aa','#f43f5eaa','#8b5cf6aa','#3b82f6aa','#ec4899aa','#14b8a6aa','#fb923caa']
const lumenColors = ['#0ea5e9','#6366f1','#0891b2','#0d9488','#2563eb','#7c3aed','#059669','#0369a1','#818cf8','#14b8a6']
const lumenGlows  = ['#0ea5e9aa','#6366f1aa','#0891b2aa','#0d9488aa','#2563ebaa','#7c3aedaa','#059669aa','#0369a1aa','#818cf8aa','#14b8a6aa']

const pulseTree = {
  id: 'pulse-root', label: 'Pulse PR & Media', icon: '📡', palette: 'pulse',
  children: [
    { id: 'p-headshots',  label: 'Elite Corporate Headshots',     icon: '📸', children: [] },
    { id: 'p-fashion',    label: 'Elite Fashion Photography',      icon: '👗', url: 'http://72.167.222.162:3002', children: [] },
    { id: 'p-snowdrop',   label: 'Snowdrop Photography',           icon: '❄️', children: [] },
    { id: 'p-djhara',     label: 'DJ Hara',                        icon: '🎧', children: [] },
    { id: 'p-healing',    label: 'Healing with Hara',              icon: '🌿', children: [] },
    { id: 'p-aurapop',    label: 'Aurapop',                        icon: '✨', children: [] },
    { id: 'p-dcevents',   label: 'DC Corporate Events',            icon: '🏛️', children: [] },
    { id: 'p-ffnn',       label: 'Federal Financial News Network', icon: '📰', children: [] },
    { id: 'p-lafreesia',  label: 'La Freesia Films',               icon: '🎬', children: [] },
  ]
}

const lumenTree = {
  id: 'lumen-root', label: 'Lumen Consulting', icon: '💡', palette: 'lumen',
  children: [
    { id: 'l-consulting',   label: 'Consulting',                     icon: '🤝', children: [] },
    { id: 'l-lighthouse',   label: 'Lumen Lighthouse AI & Robotics', icon: '🤖', children: [] },
    { id: 'l-leadership',   label: 'Lumen Leadership',               icon: '🏆', children: [] },
    { id: 'l-bizintel',     label: 'Business Intelligence',          icon: '📊', children: [] },
    { id: 'l-llila',        label: 'LLILA',                          icon: '🌐', children: [] },
    { id: 'l-learning',     label: 'Learning Valley',                icon: '🎓', children: [] },
    { id: 'l-photoacademy', label: 'American Photo Academy',         icon: '📷', children: [] },
    { id: 'l-apps',         label: 'Lumen Apps',                     icon: '📱', children: [] },
    { id: 'l-humancentric', label: 'Human Centric Design',           icon: '🧩', children: [] },
  ]
}

export default function HomePage() {
  const { instance, accounts } = useMsal()
  const [userRole, setUserRole] = useState('loading')
  const mapRef = useRef(null)
  const worldRef = useRef(null)
  const svgRef = useRef(null)
  const flyToRef = useRef(null)

  const displayName = accounts[0]?.name ?? accounts[0]?.username ?? 'User'
  const userEmail = accounts[0]?.username ?? ''

  useEffect(() => {
    if (!userEmail) { setUserRole('unknown'); return }
    fetch('/api/auth/identify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: userEmail })
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setUserRole(data?.role ?? 'unknown'))
      .catch(() => setUserRole('unknown'))
  }, [userEmail])

  useEffect(() => {
    const container = mapRef.current
    const world = worldRef.current
    const svg = svgRef.current
    if (!container || !world || !svg) return

    const WORLD_W = 4000, WORLD_H = 4000
    const PULSE_X = 1750, PULSE_Y = 2000
    const LUMEN_X = 2250, LUMEN_Y = 2000

    const expanded = new Set()
    const bubbleMap = {}
    const lineMap = {}

    svg.setAttribute('viewBox', `0 0 ${WORLD_W} ${WORLD_H}`)

    let panX = 0, panY = 0
    let isDragging = false, dragStartX = 0, dragStartY = 0, panStartX = 0, panStartY = 0

    function applyPan() {
      world.style.transform = `translate(${panX}px, ${panY}px)`
    }

    function centerOn(wx, wy) {
      panX = container.offsetWidth / 2 - wx
      panY = container.offsetHeight / 2 - wy
      applyPan()
    }

    function removeRoot(tree) {
      if (!bubbleMap[tree.id]) return
      if (expanded.has(tree.id)) {
        collapseNode(tree)
        bubbleMap[tree.id].el.classList.remove('bm-expanded')
        expanded.delete(tree.id)
      }
      const data = bubbleMap[tree.id]
      data.el.classList.remove('bm-visible')
      setTimeout(() => { data.el.parentNode?.removeChild(data.el) }, 420)
      delete bubbleMap[tree.id]
    }

    function flyTo(which) {
      const isPulse = which === 'pulse'
      const treeToShow = isPulse ? pulseTree : lumenTree
      const treeToHide = isPulse ? lumenTree : pulseTree
      const tx = isPulse ? PULSE_X : LUMEN_X
      const ty = isPulse ? PULSE_Y : LUMEN_Y
      const color = isPulse ? pulseColors[0] : lumenColors[0]
      const palette = isPulse ? 'pulse' : 'lumen'

      removeRoot(treeToHide)

      if (!bubbleMap[treeToShow.id]) {
        createBubble(treeToShow, tx, ty, 0, color, palette)
      }

      world.style.transition = 'transform 0.6s cubic-bezier(0.4,0,0.2,1)'
      centerOn(tx, ty - 30)
      setTimeout(() => { world.style.transition = '' }, 650)
    }

    flyToRef.current = flyTo

    function getPalette(p) {
      return p === 'lumen'
        ? { colors: lumenColors, glows: lumenGlows }
        : { colors: pulseColors, glows: pulseGlows }
    }

    function getGlow(color, palette) {
      const { colors, glows } = getPalette(palette)
      const i = colors.indexOf(color)
      return i >= 0 ? glows[i] : '#ffffff55'
    }

    function levelClass(depth, palette) {
      if (depth === 0) return palette === 'lumen' ? 'bm-root-lumen' : 'bm-root-pulse'
      if (depth === 1) return 'bm-l1'
      if (depth === 2) return 'bm-l2'
      return 'bm-l3'
    }

    function getRadius(depth) {
      if (depth === 0) return 235
      if (depth === 1) return 155
      return 115
    }

    function createBubble(node, x, y, depth, color, palette) {
      const el = document.createElement('div')
      el.className = `bm-bubble ${levelClass(depth, palette)}`
      el.style.left = x + 'px'
      el.style.top  = y + 'px'
      const glow = getGlow(color, palette)

      if (depth === 0) {
        el.style.background = `radial-gradient(circle at 35% 35%, ${color}dd, ${color}55)`
        el.style.boxShadow  = `0 0 55px ${glow}66, 0 0 110px ${glow}22, inset 0 1px 0 rgba(255,255,255,0.18)`
        if (palette === 'lumen') {
          [0,1,2].forEach(i => {
            const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
            c.classList.add('bm-pulse-circle')
            c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 67)
            c.style.animationDelay = (i * 0.8) + 's'
            svg.appendChild(c)
          })
        }
      } else {
        el.style.background = `radial-gradient(circle at 35% 35%, ${color}cc, ${color}44)`
        el.style.boxShadow  = `0 0 22px ${glow}44, inset 0 1px 0 rgba(255,255,255,0.10)`
      }

      el.innerHTML = `<div class="bm-bubble-inner">
        <div class="bm-bubble-icon">${node.icon}</div>
        <div class="bm-bubble-label">${node.label}</div>
      </div>`

      el.addEventListener('click', e => {
        e.stopPropagation()
        toggleNode(node, x, y, depth, color, palette, el)
      })

      world.appendChild(el)
      bubbleMap[node.id] = { el, x, y, depth, color, palette, parentId: null }
      requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('bm-visible')))
      return el
    }

    function toggleNode(node, px, py, depth, color, palette, el) {
      if (!node.children || node.children.length === 0) {
        el.style.transform = 'translate(-50%, -50%) scale(1.22)'
        setTimeout(() => { el.style.transform = '' }, 260)

	if (node.url) window.open(node.url, '_blank', 'noopener,noreferrer')   // <-- new
        return
      }
      if (expanded.has(node.id)) {
        collapseNode(node)
        el.classList.remove('bm-expanded')
        expanded.delete(node.id)
      } else {
        expanded.add(node.id)
        el.classList.add('bm-expanded')
        spawnChildren(node, px, py, depth, color, palette)
      }
    }

    function spawnChildren(node, px, py, depth, color, palette) {
      const kids = node.children
      const n = kids.length
      const r = getRadius(depth)
      const { colors } = getPalette(palette)
      let baseAngle = -Math.PI / 2
      const data = bubbleMap[node.id]
      if (data?.parentId) {
        const gp = bubbleMap[data.parentId]
        if (gp) baseAngle = Math.atan2(py - gp.y, px - gp.x)
      }
      const arc = n <= 1 ? 0 : (depth === 0 ? Math.PI * 2 : Math.PI * 1.3)
      const start = baseAngle - arc / 2
      kids.forEach((child, i) => {
        const angle = n <= 1 ? baseAngle : start + (arc / (n - 1 || 1)) * i
        const cx = px + Math.cos(angle) * r
        const cy = py + Math.sin(angle) * r
        const childColor = depth === 0 ? colors[(i + 1) % colors.length] : color
        createBubble(child, cx, cy, depth + 1, childColor, palette)
        drawLine(node.id, child.id, px, py, cx, cy, childColor)
        bubbleMap[child.id].parentId = node.id
      })
    }

    function drawLine(fromId, toId, x1, y1, x2, y2, color) {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line')
      line.classList.add('bm-connector')
      line.setAttribute('x1', x1); line.setAttribute('y1', y1)
      line.setAttribute('x2', x2); line.setAttribute('y2', y2)
      line.setAttribute('stroke', color)
      svg.appendChild(line)
      lineMap[fromId + '__' + toId] = line
    }

    function collapseNode(node) {
      if (!node.children) return
      node.children.forEach(child => {
        if (expanded.has(child.id)) { collapseNode(child); expanded.delete(child.id) }
        const data = bubbleMap[child.id]
        if (data) {
          data.el.classList.remove('bm-visible')
          setTimeout(() => { data.el.parentNode?.removeChild(data.el) }, 420)
          delete bubbleMap[child.id]
        }
        const key = node.id + '__' + child.id
        if (lineMap[key]) { svg.removeChild(lineMap[key]); delete lineMap[key] }
      })
    }

    const onMouseDown = e => {
      if (e.target.closest('.bm-bubble') || e.target.closest('#bm-nav')) return
      isDragging = true
      dragStartX = e.clientX; dragStartY = e.clientY
      panStartX = panX; panStartY = panY
      container.style.cursor = 'grabbing'
    }
    const onMouseMove = e => {
      if (!isDragging) return
      panX = panStartX + e.clientX - dragStartX
      panY = panStartY + e.clientY - dragStartY
      world.style.transition = 'none'
      applyPan()
    }
    const onMouseUp = () => { isDragging = false; container.style.cursor = 'grab' }
    const onTouchStart = e => {
      if (e.target.closest('.bm-bubble')) return
      const t = e.touches[0]
      isDragging = true
      dragStartX = t.clientX; dragStartY = t.clientY
      panStartX = panX; panStartY = panY
    }
    const onTouchMove = e => {
      if (!isDragging) return
      const t = e.touches[0]
      panX = panStartX + t.clientX - dragStartX
      panY = panStartY + t.clientY - dragStartY
      world.style.transition = 'none'
      applyPan()
    }
    const onTouchEnd = () => { isDragging = false }

    container.addEventListener('mousedown', onMouseDown)
    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseup', onMouseUp)
    container.addEventListener('touchstart', onTouchStart, { passive: true })
    document.addEventListener('touchmove', onTouchMove, { passive: true })
    document.addEventListener('touchend', onTouchEnd)

    centerOn(2000, 2000)

    return () => {
      container.removeEventListener('mousedown', onMouseDown)
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseup', onMouseUp)
      container.removeEventListener('touchstart', onTouchStart)
      document.removeEventListener('touchmove', onTouchMove)
      document.removeEventListener('touchend', onTouchEnd)
    }
  }, [])

  const handleLogout = () => {
    instance.logoutRedirect({ postLogoutRedirectUri: window.location.origin })
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=Space+Mono:ital@0;1&display=swap');

        .bm-page { font-family: 'Syne', sans-serif; }


        /* ── Bubbles ── */
        .bm-bubble {
          position: absolute; border-radius: 50%;
          display: flex; align-items: center; justify-content: center; text-align: center;
          cursor: pointer; z-index: 2;
          transition: transform 0.2s cubic-bezier(.34,1.56,.64,1), box-shadow 0.22s ease, opacity 0.38s ease;
          transform: translate(-50%, -50%) scale(0); opacity: 0;
        }
        .bm-bubble.bm-visible  { transform: translate(-50%, -50%) scale(1); opacity: 1; }
        .bm-bubble:hover       { transform: translate(-50%, -50%) scale(1.13) !important; z-index: 10; }
        .bm-bubble:active      { transform: translate(-50%, -50%) scale(0.93) !important; }
        .bm-bubble.bm-expanded { box-shadow: 0 0 0 3px rgba(255,255,255,0.22), 0 0 35px currentColor !important; }

        .bm-bubble-inner { padding: 8px; display: flex; flex-direction: column; align-items: center; gap: 4px; pointer-events: none; }
        .bm-bubble-icon  { font-size: 1.3em; line-height: 1; }
        .bm-bubble-label {
          font-family: 'Syne', sans-serif; font-weight: 700;
          font-size: 0.62em; line-height: 1.2; letter-spacing: 0.01em;
          max-width: 84px; word-break: break-word; color: #f0f0ff;
        }
        .bm-root-pulse, .bm-root-lumen { width: 132px; height: 132px; border: 1.5px solid rgba(255,255,255,0.15); }
        .bm-root-lumen { border-color: rgba(14,165,233,0.28); }
        .bm-root-pulse .bm-bubble-label,
        .bm-root-lumen .bm-bubble-label { font-size: 0.79em; max-width: 112px; }
        .bm-l1 { width: 96px; height: 96px; border: 1.5px solid rgba(255,255,255,0.10); }
        .bm-l2 { width: 68px; height: 68px; border: 1px solid rgba(255,255,255,0.08); }
        .bm-l3 { width: 52px; height: 52px; border: 1px solid rgba(255,255,255,0.06); }

        .bm-connector { stroke-width: 1.5; stroke-opacity: 0.32; stroke-dasharray: 5 4; }

        @keyframes bmPulseRing { 0% { r: 67px; opacity: 0.5; } 100% { r: 120px; opacity: 0; } }
        .bm-pulse-circle { pointer-events: none; fill: none; stroke: #0ea5e9; stroke-width: 1.2; animation: bmPulseRing 2.4s ease-out infinite; }

        .bm-nav-pill {
          font-family: 'Space Mono', monospace; font-size: 0.62em;
          letter-spacing: 0.1em; text-transform: uppercase;
          padding: 6px 16px; border-radius: 999px;
          border: 1px solid rgba(255,255,255,0.12);
          background: rgba(7,7,14,0.7); backdrop-filter: blur(8px);
          cursor: pointer; transition: all 0.2s; color: #9999bb;
        }
        .bm-nav-pill:hover { background: rgba(255,255,255,0.06); color: #fff; }
        .bm-nav-pulse { border-color: #c026d3; color: #e879f9; }
        .bm-nav-lumen { border-color: #0ea5e9; color: #7dd3fc; }

        @keyframes bmFadeHint { 0%{opacity:1} 70%{opacity:1} 100%{opacity:0} }
        .bm-hint {
          position: absolute; bottom: 24px; left: 50%; transform: translateX(-50%);
          font-family: 'Space Mono', monospace; font-size: 0.67em; color: #44445a;
          letter-spacing: 0.12em; text-transform: uppercase; pointer-events: none;
          white-space: nowrap; animation: bmFadeHint 4s ease 2s forwards; z-index: 100;
        }
      `}</style>

      <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>

        {/* ── Header ── */}
        <header className="bg-lumen-blue text-white shadow-md" style={{ flexShrink: 0 }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src={lumenLogo} alt="Lumen" className="w-8 h-8" />
              <div>
                <h1 className="text-xl font-bold leading-tight">Lumen Consulting</h1>
                <p className="text-blue-200 text-xs">Business Portal</p>
              </div>
            </div>
            <div className="flex items-center gap-4">

              {/* Avatar + user info */}
              <div className="hidden sm:flex items-center gap-3">
                {/* Initials avatar */}
                <div className="w-9 h-9 rounded-full bg-white/15 border border-white/25 flex items-center justify-center text-sm font-bold text-white flex-shrink-0 shadow-inner">
                  {displayName.charAt(0).toUpperCase()}
                </div>

                {/* Name + role */}
                <div>
                  <p className="text-sm font-semibold leading-tight truncate max-w-[180px]">{displayName}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <p className="text-blue-200 text-xs leading-none">Signed in</p>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border capitalize ${ROLE_STYLES[userRole] ?? 'bg-white/10 text-white/70 border-white/20'}`}>
                      {userRole === 'loading' ? '...' : userRole}
                    </span>
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div className="hidden sm:block w-px h-8 bg-white/15" />

              {/* Sign out */}
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 bg-white/8 hover:bg-white/15 text-white/80 hover:text-white text-xs font-semibold px-4 py-2 rounded-lg transition-all duration-200 border border-white/15 tracking-wide uppercase"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h6a2 2 0 012 2v1" />
                </svg>
              </button>

            </div>
          </div>
        </header>

        {/* Bubble map */}
        <div
          ref={mapRef}
          style={{
            flex: 1, position: 'relative', overflow: 'hidden',
            background: '#07070e', cursor: 'grab', userSelect: 'none', color: '#f0f0ff'
          }}
        >
          {/* Nav pills */}
          <div id="bm-nav" style={{ position: 'absolute', top: 16, left: '50%', transform: 'translateX(-50%)', zIndex: 100, display: 'flex', flexDirection: 'row', gap: 12 }}>
            <button className="bm-nav-pill bm-nav-pulse" onClick={() => flyToRef.current?.('pulse')}>Pulse PR</button>
            <button className="bm-nav-pill bm-nav-lumen" onClick={() => flyToRef.current?.('lumen')}>Lumen</button>
          </div>

          {/* Infinite canvas */}
          <div
            ref={worldRef}
            style={{ position: 'absolute', top: 0, left: 0, width: 4000, height: 4000, zIndex: 1, transformOrigin: '0 0' }}
          >
            <svg
              ref={svgRef}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 1 }}
            />
          </div>

          <div className="bm-hint">Click bubbles to expand · Drag to pan · Use nav to jump</div>
        </div>
      </div>
    </>
  )
}
