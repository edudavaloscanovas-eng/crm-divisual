'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { DndContext, DragEndEvent, DragOverEvent, DragStartEvent, PointerSensor, useSensor, useSensors, DragOverlay, closestCorners } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Plus, Users, Calendar, ChevronDown, Clock, Check, Sparkles } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Avatar } from '@/components/ui/avatar'
import { showToast } from '@/components/ui/toast'
import { fmtMoney, STAGES } from '@/lib/utils'
import type { Deal, DealStage } from '@/types/database'

interface Props { userId: string; initialDeals: Deal[] }

function DealCard({ deal, isDragging = false }: { deal: Deal; isDragging?: boolean }) {
  const isWon = deal.stage === 'won'
  return (
    <div style={{
      background: 'var(--surface-2)',
      border: `1px solid ${isWon ? 'var(--gold-line)' : 'var(--border-soft)'}`,
      borderRadius: 10, padding: 14,
      cursor: isDragging ? 'grabbing' : 'grab',
      opacity: isDragging ? 0.45 : 1,
      transition: 'border-color .12s',
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10, gap: 8 }}>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.3, marginBottom: 3 }}>{deal.title}</div>
          <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{deal.company}</div>
        </div>
        {isWon && <Check size={14} style={{ color: 'var(--gold)', flexShrink: 0 }} />}
      </div>

      <div className="mono" style={{
        fontSize: 18, fontWeight: 600, letterSpacing: '-0.01em',
        color: isWon ? 'var(--gold)' : 'var(--text)', marginBottom: 10,
      }}>
        {fmtMoney(Number(deal.value))}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-3)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 20, height: 20, borderRadius: '50%', background: '#181818', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 8, color: 'var(--text-2)' }}>
            {(deal.company || '?')[0].toUpperCase()}
          </div>
        </div>
        {deal.close_date && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <Calendar size={11} />
            <span>{new Date(deal.close_date).toLocaleDateString('en', { month: 'short', day: 'numeric' })}</span>
          </div>
        )}
      </div>

      {!isWon && (
        <div style={{ marginTop: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span style={{ fontSize: 10, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Probability</span>
            <span className="mono" style={{ fontSize: 10, color: 'var(--text-2)' }}>{deal.probability}%</span>
          </div>
          <div style={{ height: 3, background: '#0d0d0d', borderRadius: 2, overflow: 'hidden' }}>
            <div style={{ width: `${deal.probability}%`, height: '100%', background: 'var(--gold)' }} />
          </div>
        </div>
      )}

      <div style={{
        marginTop: 10, display: 'flex', alignItems: 'center', gap: 6,
        fontSize: 10, color: deal.days_in_stage > 10 ? 'var(--danger)' : 'var(--text-3)',
      }}>
        <Clock size={10} /> {deal.days_in_stage}d in stage
      </div>
    </div>
  )
}

function SortableDealCard({ deal }: { deal: Deal }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: deal.id })
  return (
    <div ref={setNodeRef} {...attributes} {...listeners} style={{ transform: CSS.Transform.toString(transform), transition }}>
      <DealCard deal={deal} isDragging={isDragging} />
    </div>
  )
}

export function PipelineClient({ userId, initialDeals }: Props) {
  const [deals, setDeals] = useState<Deal[]>(initialDeals)
  const [activeId, setActiveId] = useState<string | null>(null)
  const router = useRouter()

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }))

  // Realtime
  useEffect(() => {
    const sb = createClient()
    const ch = sb.channel('pipeline')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'deals', filter: `user_id=eq.${userId}` },
        () => sb.from('deals').select('*').eq('user_id', userId).order('created_at', { ascending: false }).then(({ data }) => { if (data) setDeals(data) })
      ).subscribe()
    return () => { sb.removeChannel(ch) }
  }, [userId])

  const handleDragStart = (e: DragStartEvent) => setActiveId(String(e.active.id))
  const handleDragEnd = async (e: DragEndEvent) => {
    setActiveId(null)
    const { active, over } = e
    if (!over) return
    const dealId = String(active.id)
    const newStage = String(over.id) as DealStage
    const valid = STAGES.map(s => s.id)
    if (!valid.includes(newStage)) return
    const deal = deals.find(d => d.id === dealId)
    if (!deal || deal.stage === newStage) return
    setDeals(prev => prev.map(d => d.id === dealId ? { ...d, stage: newStage, days_in_stage: 0 } : d))
    const sb = createClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (sb.from('deals') as any).update({ stage: newStage, days_in_stage: 0 }).eq('id', dealId)
    if (error) {
      setDeals(prev => prev.map(d => d.id === dealId ? { ...d, stage: deal.stage } : d))
      showToast('Failed to update stage')
    } else {
      const stageLabel = STAGES.find(s => s.id === newStage)?.label
      showToast(`${deal.title} → ${stageLabel}`)
    }
  }

  const activeDeals = deals.filter(d => d.stage !== 'won')
  const totalValue = activeDeals.reduce((s, d) => s + Number(d.value), 0)
  const weightedValue = activeDeals.reduce((s, d) => s + Number(d.value) * d.probability / 100, 0)
  const activeDeal = activeId ? deals.find(d => d.id === activeId) : null

  return (
    <div className="fadein" style={{ padding: '28px 24px 64px 32px', display: 'flex', flexDirection: 'column', gap: 24, minWidth: 0 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 24, borderBottom: '1px solid var(--border-soft)', paddingBottom: 20 }}>
        <div>
          <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 4 }}>
            Workspace / <span style={{ color: 'var(--gold)' }}>Pipeline</span>
          </div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 600, letterSpacing: '-0.02em' }}>Pipeline</h1>
          <div style={{ color: 'var(--text-3)', fontSize: 13, marginTop: 6 }}>
            {activeDeals.length} active · {fmtMoney(totalValue)} total · {fmtMoney(weightedValue)} weighted
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 36, padding: '0 14px', borderRadius: 8, fontSize: 13, fontWeight: 500, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)' }}>
            <Users size={14} /> All owners <ChevronDown size={12} />
          </button>
          <button style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 36, padding: '0 14px', borderRadius: 8, fontSize: 13, fontWeight: 500, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)' }}>
            <Calendar size={14} /> This quarter <ChevronDown size={12} />
          </button>
          <button
            onClick={() => router.push('/deals/new')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 36, padding: '0 14px', borderRadius: 8, fontSize: 13, fontWeight: 600, background: 'var(--gold)', color: '#0a0a0a', border: 'none' }}>
            <Plus size={14} /> New deal
          </button>
        </div>
      </div>

      {/* Hint */}
      <div style={{
        display: 'inline-flex', alignSelf: 'flex-start', alignItems: 'center', gap: 8,
        padding: '8px 12px', borderRadius: 8,
        background: 'var(--surface-2)', border: '1px solid var(--border-soft)',
        fontSize: 12, color: 'var(--text-3)',
      }}>
        <Sparkles size={12} style={{ color: 'var(--gold)' }} />
        Drag deals between columns to advance their stage
      </div>

      {/* Kanban */}
      <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(240px, 1fr))', gap: 12, minHeight: 600 }}>
          {STAGES.map(stage => {
            const stageDeals = deals.filter(d => d.stage === stage.id)
            const stageValue = stageDeals.reduce((s, d) => s + Number(d.value), 0)
            const isWonCol = stage.id === 'won'

            return (
              <SortableContext key={stage.id} id={stage.id} items={stageDeals.map(d => d.id)} strategy={verticalListSortingStrategy}>
                <div
                  id={stage.id}
                  style={{
                    background: 'var(--surface-1)', border: '1px solid var(--border-soft)',
                    borderRadius: 12, padding: 14,
                    display: 'flex', flexDirection: 'column', gap: 12,
                    minHeight: 600,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 8, height: 8, borderRadius: 2, background: isWonCol ? 'var(--gold)' : '#2a2a2a' }} />
                      <span style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: isWonCol ? 'var(--gold)' : 'var(--text)' }}>
                        {stage.label}
                      </span>
                      <span className="mono" style={{ fontSize: 11, color: 'var(--text-3)' }}>{stageDeals.length}</span>
                    </div>
                    <button onClick={() => router.push('/deals/new')} style={{ color: 'var(--text-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 22, height: 22 }}>
                      <Plus size={12} />
                    </button>
                  </div>

                  <div style={{ paddingBottom: 10, borderBottom: '1px solid var(--border-soft)' }}>
                    <div className="mono" style={{ fontSize: 14, fontWeight: 600, color: isWonCol ? 'var(--gold)' : 'var(--text)' }}>
                      {fmtMoney(stageValue)}
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                    {stageDeals.map(d => <SortableDealCard key={d.id} deal={d} />)}
                    {stageDeals.length === 0 && (
                      <div style={{ border: '1px dashed var(--border)', borderRadius: 10, padding: 20, textAlign: 'center', color: 'var(--text-3)', fontSize: 12 }}>
                        Drop a deal here
                      </div>
                    )}
                  </div>
                </div>
              </SortableContext>
            )
          })}
        </div>
        <DragOverlay>
          {activeDeal && <DealCard deal={activeDeal} />}
        </DragOverlay>
      </DndContext>
    </div>
  )
}
