'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { X, ChevronLeft, ChevronRight, Check, ArrowUpRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { showToast } from '@/components/ui/toast'
import { fmtMoney, fmtMoneyExact, STAGES, SERVICES } from '@/lib/utils'
import type { DealStage } from '@/types/database'

interface Contact { id: string; name: string; company: string | null }
interface Props { userId: string; contacts: Contact[] }

function Step({ n, label, active, done }: { n: number; label: string; active: boolean; done: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}>
      <div style={{
        width: 26, height: 26, borderRadius: '50%',
        border: `1px solid ${active || done ? 'var(--gold)' : 'var(--border)'}`,
        background: done ? 'var(--gold)' : active ? 'var(--gold-soft)' : 'transparent',
        color: done ? '#0a0a0a' : active ? 'var(--gold)' : 'var(--text-3)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 12, fontWeight: 600, flexShrink: 0,
      }}>
        {done ? <Check size={12} /> : n}
      </div>
      <div>
        <div style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Step {n}</div>
        <div style={{ fontSize: 13, fontWeight: 500, color: active || done ? 'var(--text)' : 'var(--text-3)' }}>{label}</div>
      </div>
    </div>
  )
}

const EMPTY = { title: '', contactId: '', company: '', value: '', stage: 'lead' as DealStage, closeDate: '', service: '', probability: 25, notes: '' }

export function NewDealClient({ userId, contacts }: Props) {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  const set = (k: string, v: string | number) => {
    setForm(f => ({ ...f, [k]: v }))
    setErrors(e => ({ ...e, [k]: '' }))
  }

  useEffect(() => {
    if (form.contactId) {
      const c = contacts.find(x => x.id === form.contactId)
      if (c) set('company', c.company || '')
    }
  }, [form.contactId])

  const validateStep = (n: number) => {
    const e: Record<string, string> = {}
    if (n === 1) {
      if (!form.title.trim()) e.title = 'Required'
      if (!form.service) e.service = 'Required'
    }
    if (n === 2) {
      if (!form.value || isNaN(Number(form.value)) || Number(form.value) <= 0) e.value = 'Enter a positive number'
      if (!form.closeDate) e.closeDate = 'Required'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const next = () => { if (validateStep(step)) setStep(s => Math.min(3, s + 1)) }
  const prev = () => setStep(s => Math.max(1, s - 1))

  const submit = async () => {
    if (!validateStep(2)) { setStep(2); return }
    setLoading(true)
    const sb = createClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (sb.from('deals') as any).insert({
      title: form.title,
      contact_id: form.contactId || null,
      company: form.company || null,
      value: Number(form.value),
      stage: form.stage,
      close_date: form.closeDate || null,
      service: form.service || null,
      probability: form.probability,
      notes: form.notes || null,
      days_in_stage: 0,
      user_id: userId,
    })
    if (error) { showToast('Error: ' + error.message); setLoading(false); return }
    showToast(`Deal "${form.title}" created`)
    setSubmitted(true)
    setLoading(false)
  }

  const selectedContact = contacts.find(c => c.id === form.contactId)

  if (submitted) {
    return (
      <div className="fadein" style={{ padding: '28px 32px 64px', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 64px)' }}>
        <div style={{ background: 'var(--surface-1)', border: '1px solid var(--border-soft)', borderRadius: 14, padding: 56, textAlign: 'center', maxWidth: 480, width: '100%' }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--gold-soft)', border: '1px solid var(--gold-line)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: 'var(--gold)', marginBottom: 22 }}>
            <Check size={28} />
          </div>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 600 }}>Deal created</h2>
          <p style={{ color: 'var(--text-3)', fontSize: 13, marginTop: 8, marginBottom: 28 }}>
            {form.title} · {fmtMoney(Number(form.value))} · {form.company || '—'}
          </p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
            <button onClick={() => { setSubmitted(false); setStep(1); setForm(EMPTY) }} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 36, padding: '0 14px', borderRadius: 8, fontSize: 13, fontWeight: 500, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)' }}>
              Create another
            </button>
            <button onClick={() => router.push('/pipeline')} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 36, padding: '0 14px', borderRadius: 8, fontSize: 13, fontWeight: 600, background: 'var(--gold)', color: '#0a0a0a', border: 'none' }}>
              Open pipeline <ArrowUpRight size={12} />
            </button>
          </div>
        </div>
      </div>
    )
  }

  const inputStyle = (invalid?: boolean): React.CSSProperties => ({
    height: 40, padding: '0 12px',
    background: 'var(--surface-2)',
    border: `1px solid ${invalid ? 'var(--danger)' : 'var(--border)'}`,
    borderRadius: 8, color: 'var(--text)', fontSize: 13, outline: 'none', width: '100%',
  })

  const labelStyle: React.CSSProperties = {
    fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em',
    color: 'var(--text-3)', fontWeight: 500,
  }

  return (
    <div className="fadein" style={{ padding: '28px 32px 64px', display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 1480 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 24, borderBottom: '1px solid var(--border-soft)', paddingBottom: 20 }}>
        <div>
          <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 4 }}>
            Workspace / <span style={{ color: 'var(--gold)' }}>New deal</span>
          </div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 600, letterSpacing: '-0.02em' }}>New deal</h1>
          <div style={{ color: 'var(--text-3)', fontSize: 13, marginTop: 6 }}>Create an opportunity and link it to a contact</div>
        </div>
        <button onClick={() => router.push('/pipeline')} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 36, padding: '0 14px', borderRadius: 8, fontSize: 13, fontWeight: 500, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)' }}>
          <X size={14} /> Cancel
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 24, alignItems: 'start' }}>
        {/* Form panel */}
        <div style={{ background: 'var(--surface-1)', border: '1px solid var(--border-soft)', borderRadius: 14, overflow: 'hidden' }}>
          {/* Stepper */}
          <div style={{ padding: '24px 28px', borderBottom: '1px solid var(--border-soft)', display: 'flex', alignItems: 'center' }}>
            <Step n={1} label="Deal basics" active={step === 1} done={step > 1} />
            <div style={{ flex: 1, height: 1, background: step > 1 ? 'var(--gold)' : 'var(--border-soft)', margin: '0 12px' }} />
            <Step n={2} label="Value & timing" active={step === 2} done={step > 2} />
            <div style={{ flex: 1, height: 1, background: step > 2 ? 'var(--gold)' : 'var(--border-soft)', margin: '0 12px' }} />
            <Step n={3} label="Notes" active={step === 3} done={false} />
          </div>

          <div style={{ padding: 28 }}>
            {step === 1 && (
              <div className="fadein" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <label style={{ ...labelStyle }}>Deal title *</label>
                  <input value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g. RAG knowledge base — Phase 2" style={inputStyle(!!errors.title)} />
                  {errors.title && <span style={{ fontSize: 12, color: 'var(--danger)' }}>{errors.title}</span>}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={labelStyle}>Primary contact</label>
                    <select value={form.contactId} onChange={e => set('contactId', e.target.value)} style={inputStyle()}>
                      <option value="">Select a contact…</option>
                      {contacts.map(c => <option key={c.id} value={c.id}>{c.name} — {c.company}</option>)}
                    </select>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={labelStyle}>Company</label>
                    <input value={form.company} onChange={e => set('company', e.target.value)} placeholder="Auto-filled from contact" style={inputStyle()} />
                    <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{form.contactId ? 'Synced from contact' : 'Pick a contact first'}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <label style={labelStyle}>Service *</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {SERVICES.map(s => (
                      <button key={s} type="button" onClick={() => set('service', s)} style={{
                        padding: '8px 12px', borderRadius: 8, fontSize: 12, fontWeight: 500,
                        border: `1px solid ${form.service === s ? 'var(--gold-line)' : 'var(--border)'}`,
                        background: form.service === s ? 'var(--gold-soft)' : 'var(--surface-2)',
                        color: form.service === s ? 'var(--gold)' : 'var(--text-2)',
                        transition: 'all .12s',
                      }}>{s}</button>
                    ))}
                  </div>
                  {errors.service && <span style={{ fontSize: 12, color: 'var(--danger)' }}>{errors.service}</span>}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="fadein" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={labelStyle}>Deal value (USD) *</label>
                    <div style={{ position: 'relative' }}>
                      <span className="mono" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--gold)', fontWeight: 600 }}>$</span>
                      <input type="number" min="0" step="1000" value={form.value} onChange={e => set('value', e.target.value)} placeholder="0" style={{ ...inputStyle(!!errors.value), paddingLeft: 28 }} className="mono" />
                    </div>
                    {errors.value && <span style={{ fontSize: 12, color: 'var(--danger)' }}>{errors.value}</span>}
                    {form.value && !errors.value && <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{fmtMoneyExact(Number(form.value))}</span>}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={labelStyle}>Expected close date *</label>
                    <input type="date" value={form.closeDate} onChange={e => set('closeDate', e.target.value)} style={inputStyle(!!errors.closeDate)} className="mono" />
                    {errors.closeDate && <span style={{ fontSize: 12, color: 'var(--danger)' }}>{errors.closeDate}</span>}
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <label style={labelStyle}>Stage</label>
                  <select value={form.stage} onChange={e => set('stage', e.target.value)} style={inputStyle()}>
                    {STAGES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                  </select>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <label style={labelStyle}>Probability ({form.probability}%)</label>
                  <input type="range" min="0" max="100" step="5" value={form.probability} onChange={e => set('probability', Number(e.target.value))} style={{ width: '100%', accentColor: 'var(--gold)' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-3)' }}>
                    <span>0% · cold</span><span>100% · won</span>
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="fadein" style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <label style={labelStyle}>Notes</label>
                  <textarea value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Context, decision-makers, technical constraints, next steps…" style={{ ...inputStyle(), height: 'auto', minHeight: 160, padding: '10px 12px', resize: 'vertical', lineHeight: 1.5 }} />
                  <span style={{ fontSize: 12, color: 'var(--text-3)' }}>Markdown supported</span>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div style={{ padding: '18px 28px', borderTop: '1px solid var(--border-soft)', display: 'flex', justifyContent: 'space-between', background: 'var(--surface-1)' }}>
            <button onClick={prev} disabled={step === 1} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 36, padding: '0 14px', borderRadius: 8, fontSize: 13, fontWeight: 500, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', opacity: step === 1 ? 0.4 : 1, cursor: step === 1 ? 'not-allowed' : 'pointer' }}>
              <ChevronLeft size={13} /> Back
            </button>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => showToast('Saved as draft')} style={{ display: 'inline-flex', alignItems: 'center', height: 36, padding: '0 14px', borderRadius: 8, fontSize: 13, fontWeight: 500, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)' }}>
                Save draft
              </button>
              {step < 3 ? (
                <button onClick={next} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 36, padding: '0 14px', borderRadius: 8, fontSize: 13, fontWeight: 600, background: 'var(--gold)', color: '#0a0a0a', border: 'none' }}>
                  Continue <ChevronRight size={13} />
                </button>
              ) : (
                <button onClick={submit} disabled={loading} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 36, padding: '0 14px', borderRadius: 8, fontSize: 13, fontWeight: 600, background: 'var(--gold)', color: '#0a0a0a', border: 'none', opacity: loading ? 0.7 : 1 }}>
                  <Check size={13} /> {loading ? 'Creating…' : 'Create deal'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Live preview */}
        <div style={{ position: 'sticky', top: 88 }}>
          <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-3)', marginBottom: 10 }}>Preview</div>
          <div style={{
            background: 'var(--surface-2)',
            border: `1px solid ${form.value ? 'var(--gold-line)' : 'var(--border-soft)'}`,
            borderRadius: 12, padding: 18,
          }}>
            <div style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
              {STAGES.find(s => s.id === form.stage)?.label}
            </div>
            <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>{form.title || 'Deal title'}</div>
            <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 14 }}>{form.company || 'Company'}</div>
            <div className="mono" style={{ fontSize: 26, fontWeight: 600, color: form.value ? 'var(--gold)' : 'var(--text-3)' }}>
              {form.value ? fmtMoney(Number(form.value)) : '$0'}
            </div>

            <div style={{ borderTop: '1px solid var(--border-soft)', marginTop: 18, paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 10, fontSize: 12 }}>
              {[
                { k: 'Contact', v: selectedContact?.name || '—' },
                { k: 'Service', v: form.service || '—' },
                { k: 'Close', v: form.closeDate ? new Date(form.closeDate).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' }) : '—' },
                { k: 'Probability', v: `${form.probability}%` },
              ].map(row => (
                <div key={row.k} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <span style={{ color: 'var(--text-3)' }}>{row.k}</span>
                  <span className="mono" style={{ color: 'var(--text)', fontWeight: 500 }}>{row.v}</span>
                </div>
              ))}
            </div>

            {form.value && (
              <div style={{ marginTop: 14, padding: 12, background: 'var(--gold-soft)', border: '1px solid var(--gold-line)', borderRadius: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Weighted value</div>
                <div className="mono" style={{ fontSize: 18, fontWeight: 600, color: 'var(--gold)', marginTop: 4 }}>
                  {fmtMoney(Number(form.value) * form.probability / 100)}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
