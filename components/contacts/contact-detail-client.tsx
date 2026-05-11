'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Mail, Calendar, Plus, Building, AtSign, Phone, Link as LinkIcon, FileText, Users } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Avatar } from '@/components/ui/avatar'
import { StatusPill } from '@/components/ui/status-pill'
import { showToast } from '@/components/ui/toast'
import { fmtMoney, fmtMoneyExact, STAGES } from '@/lib/utils'
import type { Contact, Deal, Activity, ActivityType } from '@/types/database'

interface Props {
  userId: string
  contact: Contact
  initialDeals: Deal[]
  initialActivities: Activity[]
}

const TYPE_CONFIG: Record<ActivityType, { label: string; gold: boolean }> = {
  note:      { label: 'Note',     gold: false },
  email_in:  { label: 'Email ↓',  gold: true  },
  email_out: { label: 'Email ↑',  gold: false },
  call:      { label: 'Call',     gold: false },
  meet:      { label: 'Meeting',  gold: false },
  stage:     { label: 'Stage',    gold: true  },
  task:      { label: 'Task',     gold: false },
}

function Row({ k, v, mono }: { k: string; v: React.ReactNode; mono?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
      <span style={{ color: 'var(--text-3)', fontSize: 12 }}>{k}</span>
      <span className={mono ? 'mono' : ''} style={{ color: 'var(--text)', fontWeight: 500, fontSize: 12 }}>{v}</span>
    </div>
  )
}

export function ContactDetailClient({ userId, contact: c, initialDeals, initialActivities }: Props) {
  const router = useRouter()
  const [deals] = useState<Deal[]>(initialDeals)
  const [activities, setActivities] = useState<Activity[]>(initialActivities)
  const [tab, setTab] = useState<'all' | 'notes' | 'emails' | 'calls'>('all')
  const [composer, setComposer] = useState('')
  const [composerType, setComposerType] = useState<ActivityType>('note')
  const [saving, setSaving] = useState(false)

  const saveNote = async () => {
    if (!composer.trim()) return
    setSaving(true)
    const sb = createClient()
    const payload: Record<string, unknown> = {
      type: composerType,
      contact_id: c.id,
      title: composer.trim().slice(0, 80),
      body: composer.trim(),
      created_by_name: 'You',
      done: false,
      user_id: userId,
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await sb.from('activities').insert(payload as any).select().single()
    if (!error && data) {
      setActivities(prev => [data, ...prev])
      setComposer('')
      showToast('Note saved')
    }
    setSaving(false)
  }

  const filtered = activities.filter(a => {
    if (tab === 'all') return true
    if (tab === 'notes') return a.type === 'note'
    if (tab === 'emails') return a.type === 'email_in' || a.type === 'email_out'
    if (tab === 'calls') return a.type === 'call' || a.type === 'meet'
    return true
  })

  // Group by day label
  const grouped: { day: string; items: Activity[] }[] = []
  filtered.forEach(a => {
    const date = new Date(a.created_at)
    const today = new Date(); today.setHours(0,0,0,0)
    const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1)
    const day = date >= today ? 'Today' : date >= yesterday ? 'Yesterday' :
      date.toLocaleDateString('en', { month: 'short', day: 'numeric' })
    let g = grouped.find(x => x.day === day)
    if (!g) { g = { day, items: [] }; grouped.push(g) }
    g.items.push(a)
  })

  return (
    <div className="fadein" style={{ padding: '28px 32px 64px', display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 1480 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 24, borderBottom: '1px solid var(--border-soft)', paddingBottom: 20 }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-3)', marginBottom: 4 }}>
            <button onClick={() => router.push('/contacts')} style={{ color: 'var(--text-3)', display: 'flex', alignItems: 'center' }}>
              <ArrowLeft size={13} />
            </button>
            Contacts / <span style={{ color: 'var(--gold)' }}>{c.name}</span>
          </div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 600, letterSpacing: '-0.02em' }}>{c.name}</h1>
          <div style={{ color: 'var(--text-3)', fontSize: 13, marginTop: 6 }}>{c.title} · {c.company}</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 36, padding: '0 14px', borderRadius: 8, fontSize: 13, fontWeight: 500, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)' }}>
            <Mail size={14} /> Email
          </button>
          <button style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 36, padding: '0 14px', borderRadius: 8, fontSize: 13, fontWeight: 500, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)' }}>
            <Calendar size={14} /> Schedule
          </button>
          <button style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 36, padding: '0 14px', borderRadius: 8, fontSize: 13, fontWeight: 600, background: 'var(--gold)', color: '#0a0a0a', border: 'none' }}>
            <Plus size={14} /> Log activity
          </button>
        </div>
      </div>

      {/* 3-column layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr 320px', gap: 20 }}>
        {/* LEFT — Profile */}
        <div style={{ background: 'var(--surface-1)', border: '1px solid var(--border-soft)', borderRadius: 14, padding: 24, height: 'fit-content', display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Avatar name={c.name} size={56} gold={c.status === 'customer'} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 16, fontWeight: 600 }}>{c.name}</div>
              <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>{c.title}</div>
              <div style={{ marginTop: 8 }}><StatusPill status={c.status} /></div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {c.company && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13 }}>
                <Building size={14} style={{ color: 'var(--text-3)', flexShrink: 0 }} /><span>{c.company}</span>
              </div>
            )}
            {c.email && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13 }}>
                <AtSign size={14} style={{ color: 'var(--text-3)', flexShrink: 0 }} />
                <a href={`mailto:${c.email}`} style={{ color: 'var(--text)', textDecoration: 'none' }}>{c.email}</a>
              </div>
            )}
            {c.phone && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13 }}>
                <Phone size={14} style={{ color: 'var(--text-3)', flexShrink: 0 }} />
                <span className="mono" style={{ fontSize: 12 }}>{c.phone}</span>
              </div>
            )}
          </div>

          <div style={{ borderTop: '1px solid var(--border-soft)', paddingTop: 18 }}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Details</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {c.industry && <Row k="Industry" v={c.industry} />}
              {c.source && <Row k="Source" v={c.source} />}
              <Row k="Pipeline" v={<span className="mono" style={{ color: 'var(--gold)', fontWeight: 600 }}>{fmtMoneyExact(Number(c.value))}</span>} />
              <Row k="Created" v={new Date(c.created_at).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })} />
            </div>
          </div>

          {c.tags && c.tags.length > 0 && (
            <div style={{ borderTop: '1px solid var(--border-soft)', paddingTop: 18 }}>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Tags</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {c.tags.map(t => (
                  <span key={t} style={{ fontSize: 11, padding: '3px 8px', border: '1px solid var(--border)', borderRadius: 4, color: 'var(--text-2)', background: '#0d0d0d' }}>{t}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* CENTER — Timeline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Composer */}
          <div style={{ background: 'var(--surface-1)', border: '1px solid var(--border-soft)', borderRadius: 14, padding: 16 }}>
            <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
              {(['Note', 'Email', 'Call', 'Meeting', 'Task'] as const).map((t, i) => {
                const types: ActivityType[] = ['note', 'email_out', 'call', 'meet', 'task']
                const type = types[i]
                return (
                  <button key={t} onClick={() => setComposerType(type)} style={{
                    display: 'inline-flex', alignItems: 'center', height: 30, padding: '0 10px',
                    borderRadius: 6, fontSize: 12,
                    background: composerType === type ? 'var(--gold)' : 'var(--surface-2)',
                    color: composerType === type ? '#0a0a0a' : 'var(--text)',
                    border: composerType === type ? 'none' : '1px solid var(--border)',
                    fontWeight: composerType === type ? 600 : 500,
                  }}>{t}</button>
                )
              })}
            </div>
            <textarea
              value={composer}
              onChange={e => setComposer(e.target.value)}
              placeholder="Log a note about this contact…"
              style={{
                width: '100%', minHeight: 72, padding: '10px 12px',
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: 8, color: 'var(--text)', fontSize: 13, resize: 'vertical',
                outline: 'none', lineHeight: 1.5,
              }}
            />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
              <div style={{ display: 'flex', gap: 6 }}>
                <button style={{ color: 'var(--text-3)' }}><LinkIcon size={13} /></button>
                <button style={{ color: 'var(--text-3)' }}><FileText size={13} /></button>
                <button style={{ color: 'var(--text-3)' }}><Users size={13} /></button>
              </div>
              <button
                onClick={saveNote}
                disabled={!composer.trim() || saving}
                style={{
                  display: 'inline-flex', alignItems: 'center', height: 30, padding: '0 10px',
                  borderRadius: 6, fontSize: 12, fontWeight: 600,
                  background: 'var(--gold)', color: '#0a0a0a', border: 'none',
                  opacity: composer.trim() && !saving ? 1 : 0.4,
                  cursor: composer.trim() && !saving ? 'pointer' : 'not-allowed',
                }}>
                {saving ? 'Saving…' : 'Save note'}
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 4, borderBottom: '1px solid var(--border-soft)' }}>
            {[
              { id: 'all' as const, label: 'All activity', count: activities.length },
              { id: 'notes' as const, label: 'Notes', count: activities.filter(a => a.type === 'note').length },
              { id: 'emails' as const, label: 'Emails', count: activities.filter(a => a.type.startsWith('email')).length },
              { id: 'calls' as const, label: 'Calls & meetings', count: activities.filter(a => a.type === 'call' || a.type === 'meet').length },
            ].map(t => (
              <button key={t.id} onClick={() => setTab(t.id)} style={{
                padding: '10px 14px', fontSize: 13, fontWeight: 500,
                color: tab === t.id ? 'var(--text)' : 'var(--text-3)',
                borderBottom: `2px solid ${tab === t.id ? 'var(--gold)' : 'transparent'}`,
                marginBottom: -1,
              }}>
                {t.label} <span className="mono" style={{ fontSize: 11, color: 'var(--text-3)' }}>{t.count}</span>
              </button>
            ))}
          </div>

          {/* Timeline */}
          <div style={{ position: 'relative', paddingLeft: 16 }}>
            <div style={{ position: 'absolute', left: 31, top: 8, bottom: 8, width: 1, background: 'var(--border-soft)' }} />
            {grouped.length === 0 && (
              <div style={{ color: 'var(--text-3)', fontSize: 13, padding: '20px 0' }}>No activities yet.</div>
            )}
            {grouped.map(g => (
              <div key={g.day} style={{ marginBottom: 10 }}>
                <div style={{
                  fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em',
                  color: 'var(--text-3)', margin: '14px 0 10px 0',
                  display: 'inline-block', background: 'var(--bg)', padding: '0 10px 0 0', position: 'relative', zIndex: 1,
                }}>{g.day}</div>
                {g.items.map(t => {
                  const cfg = TYPE_CONFIG[t.type] || { label: t.type, gold: false }
                  return (
                    <div key={t.id} style={{ display: 'grid', gridTemplateColumns: '32px 1fr', gap: 14, marginBottom: 10 }}>
                      <div style={{
                        width: 32, height: 32, borderRadius: 8,
                        background: cfg.gold ? 'var(--gold-soft)' : 'var(--surface-2)',
                        border: `1px solid ${cfg.gold ? 'var(--gold-line)' : 'var(--border-soft)'}`,
                        color: cfg.gold ? 'var(--gold)' : 'var(--text-2)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        flexShrink: 0, fontSize: 10, fontWeight: 600,
                      }}>{cfg.label[0]}</div>
                      <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border-soft)', borderRadius: 10, padding: 14 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: t.body ? 6 : 0 }}>
                          <div style={{ fontSize: 13, fontWeight: 500 }}>{t.title}</div>
                          <div className="mono" style={{ fontSize: 11, color: 'var(--text-3)' }}>
                            {new Date(t.created_at).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                        {t.body && <div style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.5 }}>{t.body}</div>}
                        {t.created_by_name && (
                          <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Avatar name={t.created_by_name} size={16} /> {t.created_by_name}
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT — Deals + meta */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ background: 'var(--surface-1)', border: '1px solid var(--border-soft)', borderRadius: 14, padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>Open deals</div>
              <button style={{ display: 'inline-flex', alignItems: 'center', height: 30, padding: '0 10px', borderRadius: 6, fontSize: 12, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)' }}>
                <Plus size={12} />
              </button>
            </div>
            {deals.length === 0 ? (
              <div style={{ color: 'var(--text-3)', fontSize: 13 }}>No deals linked.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {deals.map(d => {
                  const stage = STAGES.find(s => s.id === d.stage)
                  return (
                    <div key={d.id} style={{ padding: 12, borderRadius: 8, background: 'var(--surface-2)', border: '1px solid var(--border-soft)' }}>
                      <div style={{ fontSize: 12, fontWeight: 500 }}>{d.title}</div>
                      <div className="mono" style={{ fontSize: 16, fontWeight: 600, marginTop: 4 }}>{fmtMoney(Number(d.value))}</div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', height: 22, padding: '0 8px', borderRadius: 999, fontSize: 11, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text-2)' }}>{stage?.label}</span>
                        <span className="mono" style={{ fontSize: 11, color: 'var(--text-3)' }}>{d.probability}%</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          <div style={{ background: 'var(--surface-1)', border: '1px solid var(--border-soft)', borderRadius: 14, padding: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 14 }}>Engagement score</div>
            <div className="mono" style={{ fontSize: 32, fontWeight: 600, color: 'var(--gold)' }}>—</div>
            <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 4 }}>Based on activity history</div>
          </div>
        </div>
      </div>
    </div>
  )
}
