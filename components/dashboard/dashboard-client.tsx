'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowUpRight, Plus, Calendar, ChevronDown, Phone, Mail, FileText, Clock, MoreHorizontal, Check } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Sparkline } from '@/components/ui/sparkline'
import { Avatar } from '@/components/ui/avatar'
import { showToast } from '@/components/ui/toast'
import { fmtMoney, STAGES } from '@/lib/utils'
import type { Deal, Contact, Activity, Profile } from '@/types/database'

const REVENUE_SPARK = [12, 14, 11, 17, 16, 22, 19, 24, 21, 28, 26, 31]
const PIPELINE_SPARK = [310, 340, 322, 360, 358, 395, 412, 430, 444, 471, 488, 510]

interface Props {
  userId: string
  initialDeals: Deal[]
  initialContacts: Contact[]
  initialActivities: Activity[]
  profile: Profile | null
}

function KpiCard({ label, value, delta, deltaUp = true, sub, spark, sparkColor = '#FAC51C' }: {
  label: string; value: string | number; delta?: string; deltaUp?: boolean
  sub: string; spark?: number[]; sparkColor?: string
}) {
  return (
    <div style={{
      background: 'var(--surface-2)', border: '1px solid var(--border-soft)',
      borderRadius: 12, padding: 22,
      display: 'flex', flexDirection: 'column', gap: 14, minHeight: 152,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-3)', fontWeight: 500 }}>
          {label}
        </div>
        {delta && (
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: 4,
            fontSize: 11, fontWeight: 500,
            color: deltaUp ? 'var(--good)' : 'var(--danger)',
          }}>
            {delta}
          </span>
        )}
      </div>
      <div className="mono" style={{ fontSize: 30, fontWeight: 600, letterSpacing: '-0.02em', lineHeight: 1 }}>{value}</div>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 'auto' }}>
        <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{sub}</div>
        {spark && <Sparkline data={spark} w={108} h={32} color={sparkColor} />}
      </div>
    </div>
  )
}

const ACTIVITY_ICONS: Record<string, React.ElementType> = {
  call: Phone, meet: Calendar, email: Mail, email_in: Mail, email_out: Mail, note: FileText,
}

export function DashboardClient({ userId, initialDeals, initialContacts, initialActivities, profile }: Props) {
  const [deals, setDeals] = useState<Deal[]>(initialDeals)
  const [activities, setActivities] = useState<Activity[]>(initialActivities)
  const router = useRouter()

  // Realtime subscription
  useEffect(() => {
    const sb = createClient()
    const channel = sb.channel('dashboard')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'deals', filter: `user_id=eq.${userId}` },
        () => { sb.from('deals').select('*').eq('user_id', userId).order('created_at', { ascending: false }).then(({ data }) => { if (data) setDeals(data) }) }
      )
      .subscribe()
    return () => { sb.removeChannel(channel) }
  }, [userId])

  const wonDeals = deals.filter(d => d.stage === 'won')
  const activeDeals = deals.filter(d => d.stage !== 'won')
  const totalRevenue = wonDeals.reduce((s, d) => s + Number(d.value), 0)
  const closeRate = deals.length > 0 ? Math.round(wonDeals.length / deals.length * 100) : 0
  const topDeals = [...activeDeals].sort((a, b) => Number(b.value) - Number(a.value)).slice(0, 5)

  const stageStats = STAGES.map(s => ({
    stage: s,
    total: activeDeals.filter(d => d.stage === s.id).reduce((sum, d) => sum + Number(d.value), 0),
    count: activeDeals.filter(d => d.stage === s.id).length,
  }))
  const grandTotal = stageStats.reduce((s, t) => s + t.total, 0)

  const today = new Date()
  const greeting = today.getHours() < 12 ? 'Good morning' : today.getHours() < 18 ? 'Good afternoon' : 'Good evening'
  const dateStr = today.toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' })

  const toggleActivity = async (id: string) => {
    const act = activities.find(a => a.id === id)
    if (!act) return
    const sb = createClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (sb.from('activities') as any).update({ done: !act.done }).eq('id', id)
    setActivities(prev => prev.map(a => a.id === id ? { ...a, done: !a.done } : a))
    showToast('Activity updated')
  }

  return (
    <div className="fadein" style={{ padding: '28px 32px 64px', display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 1480 }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 24,
        borderBottom: '1px solid var(--border-soft)', paddingBottom: 20,
      }}>
        <div>
          <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 4 }}>
            Workspace / <span style={{ color: 'var(--gold)' }}>Dashboard</span>
          </div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 600, letterSpacing: '-0.02em' }}>
            {greeting}, {profile?.name?.split(' ')[0] || 'there'}
          </h1>
          <div style={{ color: 'var(--text-3)', fontSize: 13, marginTop: 6 }}>{dateStr}</div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button style={{
            display: 'inline-flex', alignItems: 'center', gap: 8, height: 36, padding: '0 14px',
            borderRadius: 8, fontSize: 13, fontWeight: 500,
            border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)',
          }}>
            <Calendar size={14} /> This week <ChevronDown size={12} />
          </button>
          <button
            onClick={() => router.push('/deals/new')}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8, height: 36, padding: '0 14px',
              borderRadius: 8, fontSize: 13, fontWeight: 600,
              background: 'var(--gold)', color: '#0a0a0a', border: 'none',
            }}>
            <Plus size={14} /> New deal
          </button>
        </div>
      </div>

      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        <KpiCard label="Revenue (closed)" value={fmtMoney(totalRevenue)} delta="+18.4%" sub="vs. previous quarter" spark={REVENUE_SPARK} />
        <KpiCard label="Active deals" value={activeDeals.length} delta={`+${Math.max(0, activeDeals.length - 8)}`} sub={`${fmtMoney(activeDeals.reduce((s, d) => s + Number(d.value), 0))} total`} spark={PIPELINE_SPARK.map(v => v / 12)} sparkColor="#F5F5F5" />
        <KpiCard label="Close rate" value={closeRate + '%'} delta="+4.1pt" sub={`last 90 days · ${wonDeals.length} closed`} spark={[28, 30, 27, 32, 35, 33, 38, 40, 39, 42, 44, closeRate]} />
        <KpiCard label="Upcoming activities" value={activities.filter(a => !a.done).length} sub="next 7 days" spark={[2, 4, 3, 5, 4, 6, 5, 7, 6, 8, 7, activities.filter(a => !a.done).length]} sparkColor="#F5F5F5" />
      </div>

      {/* Pipeline by stage */}
      <div style={{ background: 'var(--surface-1)', border: '1px solid var(--border-soft)', borderRadius: 14, padding: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600 }}>Pipeline by stage</div>
            <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 4 }}>
              {activeDeals.length} active deals · {fmtMoney(grandTotal)} total value
            </div>
          </div>
          <button
            onClick={() => router.push('/pipeline')}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8, height: 30, padding: '0 10px',
              borderRadius: 6, fontSize: 12, fontWeight: 500,
              border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)',
            }}>
            View pipeline <ArrowUpRight size={12} />
          </button>
        </div>
        {/* Stage bar */}
        <div style={{ display: 'flex', gap: 4, height: 8, marginBottom: 16, borderRadius: 4, overflow: 'hidden', background: '#0d0d0d' }}>
          {stageStats.map((t, i) => (
            <div key={t.stage.id} style={{
              flex: t.total || 0.4,
              background: i === STAGES.length - 1 ? 'var(--gold)' : `rgba(250,197,28,${0.18 + i * 0.10})`,
            }} />
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 16 }}>
          {stageStats.map(t => (
            <div key={t.stage.id}>
              <div style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{t.stage.label}</div>
              <div className="mono" style={{ fontSize: 16, fontWeight: 600, marginTop: 6 }}>{fmtMoney(t.total)}</div>
              <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>{t.count} deal{t.count === 1 ? '' : 's'}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 16 }}>
        {/* Top deals */}
        <div style={{ background: 'var(--surface-1)', border: '1px solid var(--border-soft)', borderRadius: 14, padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>Top open deals</div>
              <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 4 }}>By value</div>
            </div>
            <button
              onClick={() => router.push('/pipeline')}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 8, height: 30, padding: '0 10px',
                borderRadius: 6, fontSize: 12, fontWeight: 500,
                border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)',
              }}>
              Open pipeline <ArrowUpRight size={12} />
            </button>
          </div>
          {topDeals.length === 0 ? (
            <div style={{ color: 'var(--text-3)', fontSize: 13, padding: '20px 0' }}>
              No active deals yet.{' '}
              <button onClick={() => router.push('/deals/new')} style={{ color: 'var(--gold)', textDecoration: 'underline' }}>
                Create one
              </button>
            </div>
          ) : (
            <div>
              {topDeals.map((d, i) => {
                const stage = STAGES.find(s => s.id === d.stage)
                return (
                  <div key={d.id} style={{
                    display: 'grid', gridTemplateColumns: '24px 1fr auto auto', alignItems: 'center', gap: 14,
                    padding: '14px 0',
                    borderBottom: i === topDeals.length - 1 ? 'none' : '1px solid var(--border-soft)',
                  }}>
                    <div className="mono" style={{ color: 'var(--text-3)', fontSize: 12 }}>0{i + 1}</div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{d.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>{d.company}</div>
                    </div>
                    <span style={{
                      display: 'inline-flex', alignItems: 'center', gap: 6,
                      height: 22, padding: '0 8px', borderRadius: 999,
                      fontSize: 11, fontWeight: 500,
                      border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text-2)',
                    }}>{stage?.label}</span>
                    <div className="mono" style={{ width: 72, textAlign: 'right', fontWeight: 600 }}>{fmtMoney(Number(d.value))}</div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Today's activities */}
        <div style={{ background: 'var(--surface-1)', border: '1px solid var(--border-soft)', borderRadius: 14, padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>Today</div>
              <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 4 }}>
                {activities.filter(a => !a.done).length} pending · {activities.filter(a => a.done).length} done
              </div>
            </div>
            <button style={{
              display: 'inline-flex', alignItems: 'center', gap: 8, height: 30, padding: '0 10px',
              borderRadius: 6, fontSize: 12, fontWeight: 500,
              border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)',
            }}>
              <Plus size={12} /> Add
            </button>
          </div>
          {activities.length === 0 ? (
            <div style={{ color: 'var(--text-3)', fontSize: 13, padding: '20px 0' }}>No activities scheduled for today.</div>
          ) : (
            activities.map(a => {
              const I = ACTIVITY_ICONS[a.type] || Clock
              return (
                <div key={a.id} style={{
                  display: 'flex', alignItems: 'center', gap: 14,
                  padding: '14px 4px', borderBottom: '1px solid var(--border-soft)',
                }}>
                  <button
                    onClick={() => toggleActivity(a.id)}
                    style={{
                      width: 18, height: 18, borderRadius: 5,
                      border: `1px solid ${a.done ? 'var(--gold)' : 'var(--border)'}`,
                      background: a.done ? 'var(--gold)' : 'transparent',
                      display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    }}>
                    {a.done && <Check size={11} style={{ color: '#0a0a0a' }} />}
                  </button>
                  <div className="mono" style={{ fontSize: 12, color: 'var(--text-3)', width: 44, flexShrink: 0 }} suppressHydrationWarning>
                    {a.scheduled_at ? new Date(a.scheduled_at).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' }) : '—'}
                  </div>
                  <div style={{
                    width: 28, height: 28, borderRadius: 7,
                    background: 'var(--surface-2)', border: '1px solid var(--border-soft)',
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'var(--gold)',
                    flexShrink: 0,
                  }}>
                    <I size={13} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontSize: 13, fontWeight: 500,
                      textDecoration: a.done ? 'line-through' : 'none',
                      color: a.done ? 'var(--text-3)' : 'var(--text)',
                    }}>{a.title}</div>
                    {a.created_by_name && (
                      <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>{a.created_by_name}</div>
                    )}
                  </div>
                  <button style={{ color: 'var(--text-3)' }}><MoreHorizontal size={14} /></button>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
