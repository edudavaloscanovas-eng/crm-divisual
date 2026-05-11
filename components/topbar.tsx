'use client'
import { Search, Bell, Sparkles } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import type { Profile } from '@/types/database'

export function Topbar({ profile }: { profile: Profile | null }) {
  return (
    <div style={{
      height: 64,
      borderBottom: '1px solid var(--border-soft)',
      background: 'var(--surface-1)',
      display: 'flex', alignItems: 'center',
      padding: '0 28px',
      gap: 16,
      position: 'sticky', top: 0, zIndex: 5,
      backdropFilter: 'blur(8px)',
    }}>
      <div style={{ flex: 1, maxWidth: 480, position: 'relative' }}>
        <Search size={16} style={{
          position: 'absolute', left: 12, top: '50%',
          transform: 'translateY(-50%)', color: 'var(--text-3)',
        }} />
        <input
          placeholder="Search contacts, deals, companies…"
          style={{
            width: '100%', height: 36,
            padding: '0 14px 0 38px',
            background: 'var(--surface-2)',
            border: '1px solid var(--border-soft)',
            borderRadius: 8,
            color: 'var(--text)', fontSize: 13,
            outline: 'none',
          }}
        />
        <span style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          padding: '2px 6px', borderRadius: 4,
          background: '#161616', border: '1px solid var(--border)',
          fontSize: 11, color: 'var(--text-3)', fontFamily: 'JetBrains Mono, monospace',
          position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
        }}>⌘K</span>
      </div>

      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12 }}>
        <button style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          height: 30, padding: '0 10px',
          borderRadius: 6,
          fontSize: 12, fontWeight: 500,
          border: '1px solid var(--border)',
          background: 'var(--surface-2)',
          color: 'var(--text)',
        }}>
          <Sparkles size={14} /> Ask Aurum AI
        </button>
        <button style={{ position: 'relative', color: 'var(--text-2)' }} aria-label="Notifications">
          <Bell size={16} />
          <span style={{
            position: 'absolute', top: 0, right: 0,
            width: 6, height: 6, borderRadius: '50%', background: 'var(--gold)',
          }} />
        </button>
        <Avatar name={profile?.name || 'User'} size={32} gold />
      </div>
    </div>
  )
}
