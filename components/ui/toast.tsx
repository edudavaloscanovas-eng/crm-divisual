'use client'
import { useEffect, useState } from 'react'

let _setMsg: ((msg: string) => void) | null = null

export function showToast(msg: string) {
  _setMsg?.(msg)
}

export function Toast() {
  const [msg, setMsg] = useState('')

  useEffect(() => {
    _setMsg = setMsg
    return () => { _setMsg = null }
  }, [])

  useEffect(() => {
    if (!msg) return
    const t = setTimeout(() => setMsg(''), 2200)
    return () => clearTimeout(t)
  }, [msg])

  if (!msg) return null

  return (
    <div className="fadein" style={{
      position: 'fixed', right: 24, bottom: 24,
      background: 'var(--surface-2)', border: '1px solid var(--gold-line)',
      color: 'var(--text)',
      padding: '12px 16px', borderRadius: 10,
      fontSize: 13, display: 'flex', alignItems: 'center', gap: 10,
      zIndex: 50,
      boxShadow: '0 12px 36px rgba(0,0,0,0.6)',
    }}>
      <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--gold)', flexShrink: 0 }} />
      {msg}
    </div>
  )
}
