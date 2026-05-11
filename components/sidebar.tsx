'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { LayoutDashboard, Users, Kanban, Plus, Activity, Briefcase, FileText, Settings, ChevronRight } from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/types/database'

const NAV_MAIN = [
  { href: '/',          label: 'Dashboard', icon: LayoutDashboard },
  { href: '/contacts',  label: 'Contacts',  icon: Users },
  { href: '/pipeline',  label: 'Pipeline',  icon: Kanban },
  { href: '/deals/new', label: 'New deal',  icon: Plus },
]

const NAV_INSIGHTS = [
  { href: '#', label: 'Activities',  icon: Activity,  count: null },
  { href: '#', label: 'Companies',   icon: Briefcase, count: null },
  { href: '#', label: 'Documents',   icon: FileText,  count: null },
]

interface SidebarProps {
  profile: Profile | null
  contactCount?: number
  activeDealCount?: number
}

export function Sidebar({ profile, contactCount = 0, activeDealCount = 0 }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/'
    return pathname.startsWith(href)
  }

  const handleSignOut = async () => {
    const sb = createClient()
    await sb.auth.signOut()
    router.push('/login')
  }

  const counts: Record<string, number | undefined> = {
    '/contacts': contactCount,
    '/pipeline': activeDealCount,
  }

  return (
    <aside style={{
      background: 'var(--surface-1)',
      borderRight: '1px solid var(--border-soft)',
      display: 'flex',
      flexDirection: 'column',
      position: 'sticky',
      top: 0,
      height: '100vh',
      width: 240,
      flexShrink: 0,
    }}>
      {/* Brand */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '22px 22px 24px',
        borderBottom: '1px solid var(--border-soft)',
      }}>
        <div style={{
          width: 30, height: 30, borderRadius: 8,
          background: 'var(--gold)', color: '#0a0a0a',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontWeight: 700, fontSize: 14,
        }}>A</div>
        <div>
          <div style={{ fontWeight: 600, letterSpacing: '-0.01em', fontSize: 15 }}>Aurum</div>
          <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2, letterSpacing: '0.04em' }}>CRM · AI Agency</div>
        </div>
      </div>

      {/* Workspace nav */}
      <div style={{ padding: '18px 14px 6px' }}>
        <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--text-3)', padding: '0 10px 8px', fontWeight: 500 }}>
          Workspace
        </div>
        {NAV_MAIN.map(item => {
          const I = item.icon
          const active = isActive(item.href)
          const count = counts[item.href]
          return (
            <Link key={item.href} href={item.href} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '8px 10px',
              borderRadius: 7,
              color: active ? 'var(--text)' : 'var(--text-2)',
              fontSize: 13, fontWeight: 500,
              width: '100%', textAlign: 'left',
              textDecoration: 'none',
              background: active ? 'var(--surface-2)' : 'transparent',
              transition: 'background .12s, color .12s',
              position: 'relative',
            }}>
              {active && (
                <span style={{
                  position: 'absolute', left: 0, width: 3, height: 16,
                  background: 'var(--gold)', borderRadius: 2,
                }} />
              )}
              <I size={16} />
              <span>{item.label}</span>
              {count != null && (
                <span className="mono" style={{
                  marginLeft: 'auto', fontSize: 11,
                  color: active ? 'var(--gold)' : 'var(--text-3)',
                }}>{count}</span>
              )}
            </Link>
          )
        })}
      </div>

      {/* Insights nav */}
      <div style={{ padding: '18px 14px 6px' }}>
        <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--text-3)', padding: '0 10px 8px', fontWeight: 500 }}>
          Insights
        </div>
        {NAV_INSIGHTS.map(item => {
          const I = item.icon
          return (
            <button key={item.label} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '8px 10px',
              borderRadius: 7,
              color: 'var(--text-2)',
              fontSize: 13, fontWeight: 500,
              width: '100%', textAlign: 'left',
            }}>
              <I size={16} />
              <span>{item.label}</span>
            </button>
          )
        })}
      </div>

      {/* Account */}
      <div style={{ padding: '18px 14px 6px' }}>
        <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'var(--text-3)', padding: '0 10px 8px', fontWeight: 500 }}>
          Account
        </div>
        <button style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '8px 10px',
          borderRadius: 7,
          color: 'var(--text-2)',
          fontSize: 13, fontWeight: 500,
          width: '100%', textAlign: 'left',
        }}>
          <Settings size={16} /><span>Settings</span>
        </button>
      </div>

      {/* Footer */}
      <div style={{
        marginTop: 'auto',
        borderTop: '1px solid var(--border-soft)',
        padding: 16,
        display: 'flex', alignItems: 'center', gap: 10,
      }}>
        <Avatar name={profile?.name || 'User'} size={32} gold />
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{profile?.name || 'User'}</div>
          <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{profile?.role || 'member'}</div>
        </div>
        <button
          onClick={handleSignOut}
          style={{ color: 'var(--text-3)', flexShrink: 0 }}
          title="Sign out"
        >
          <ChevronRight size={14} />
        </button>
      </div>
    </aside>
  )
}
