'use client'
import { useState } from 'react'
import { X } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { Contact, ContactStatus } from '@/types/database'

interface Props {
  userId: string
  onClose: () => void
  onCreated: (c: Contact) => void
}

export function ContactModal({ userId, onClose, onCreated }: Props) {
  const [form, setForm] = useState({
    name: '', title: '', company: '', email: '', phone: '',
    status: 'lead' as ContactStatus, value: '', industry: '', source: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) { setError('Name is required'); return }
    setLoading(true)
    setError('')
    const sb = createClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error: err } = await (sb.from('contacts') as any).insert({
      name: form.name,
      title: form.title || null,
      company: form.company || null,
      email: form.email || null,
      phone: form.phone || null,
      status: form.status,
      value: form.value ? Number(form.value) : 0,
      industry: form.industry || null,
      source: form.source || null,
      last_activity: new Date().toISOString().slice(0, 10),
      user_id: userId,
      tags: [],
    }).select().single()
    if (err) { setError(err.message); setLoading(false); return }
    onCreated(data)
    onClose()
  }

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'rgba(0,0,0,0.7)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 100,
    }}>
      <div style={{
        background: 'var(--surface-1)', border: '1px solid var(--border-soft)',
        borderRadius: 16, width: 560, maxHeight: '90vh', overflowY: 'auto',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 24px', borderBottom: '1px solid var(--border-soft)' }}>
          <div style={{ fontSize: 16, fontWeight: 600 }}>New contact</div>
          <button onClick={onClose} style={{ color: 'var(--text-3)' }}><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 18 }}>
          {[
            { label: 'Full name *', key: 'name', placeholder: 'Aaliyah Rashid' },
            { label: 'Title', key: 'title', placeholder: 'Chief Data Officer' },
            { label: 'Company', key: 'company', placeholder: 'Meridian Bank' },
            { label: 'Email', key: 'email', placeholder: 'a.rashid@meridian.bank', type: 'email' },
            { label: 'Phone', key: 'phone', placeholder: '+1 212 553 9912' },
            { label: 'Industry', key: 'industry', placeholder: 'Finance' },
            { label: 'Source', key: 'source', placeholder: 'Inbound' },
            { label: 'Pipeline value ($)', key: 'value', placeholder: '0', type: 'number' },
          ].map(f => (
            <div key={f.key} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-3)', fontWeight: 500 }}>
                {f.label}
              </label>
              <input
                type={f.type || 'text'}
                value={(form as any)[f.key]}
                onChange={e => set(f.key, e.target.value)}
                placeholder={f.placeholder}
                style={{
                  height: 40, padding: '0 12px',
                  background: 'var(--surface-2)', border: '1px solid var(--border)',
                  borderRadius: 8, color: 'var(--text)', fontSize: 13, outline: 'none',
                }}
              />
            </div>
          ))}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-3)', fontWeight: 500 }}>
              Status
            </label>
            <select
              value={form.status}
              onChange={e => set('status', e.target.value)}
              style={{
                height: 40, padding: '0 12px',
                background: 'var(--surface-2)', border: '1px solid var(--border)',
                borderRadius: 8, color: 'var(--text)', fontSize: 13, outline: 'none',
              }}>
              <option value="lead">Lead</option>
              <option value="prospect">Prospect</option>
              <option value="customer">Customer</option>
            </select>
          </div>

          {error && (
            <div style={{ fontSize: 12, color: 'var(--danger)', padding: '8px 12px', background: 'rgba(224,83,61,0.1)', borderRadius: 6 }}>
              {error}
            </div>
          )}

          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 4 }}>
            <button type="button" onClick={onClose} style={{
              height: 36, padding: '0 14px', borderRadius: 8, fontSize: 13, fontWeight: 500,
              border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)',
            }}>Cancel</button>
            <button type="submit" disabled={loading} style={{
              height: 36, padding: '0 14px', borderRadius: 8, fontSize: 13, fontWeight: 600,
              background: 'var(--gold)', color: '#0a0a0a', border: 'none',
              opacity: loading ? 0.7 : 1, cursor: loading ? 'not-allowed' : 'pointer',
            }}>
              {loading ? 'Saving…' : 'Create contact'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
