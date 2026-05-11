'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Search, Filter, ChevronDown, ChevronLeft, ChevronRight, ArrowUp, ArrowDown, File, Mail, Briefcase, X, Check, MoreHorizontal } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Avatar } from '@/components/ui/avatar'
import { StatusPill } from '@/components/ui/status-pill'
import { showToast } from '@/components/ui/toast'
import { fmtMoney, relativeDate } from '@/lib/utils'
import type { Contact, ContactStatus } from '@/types/database'
import { ContactModal } from './contact-modal'

type SortKey = keyof Pick<Contact, 'name' | 'company' | 'status' | 'value' | 'last_activity' | 'industry'>

const COLUMNS: { key: SortKey; label: string; width: string; align?: 'right' }[] = [
  { key: 'name',          label: 'Contact',        width: '260px' },
  { key: 'company',       label: 'Company',        width: '200px' },
  { key: 'status',        label: 'Status',         width: '120px' },
  { key: 'value',         label: 'Pipeline',       width: '120px', align: 'right' },
  { key: 'last_activity', label: 'Last activity',  width: '140px' },
  { key: 'industry',      label: 'Industry',       width: '140px' },
]

interface Props { userId: string; initialContacts: Contact[] }

function FilterChip({ label, count, active, onClick }: { label: string; count?: number; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} style={{
      display: 'inline-flex', alignItems: 'center', gap: 8,
      height: 30, padding: '0 12px', borderRadius: 999,
      border: `1px solid ${active ? 'var(--gold-line)' : 'var(--border)'}`,
      background: active ? 'var(--gold-soft)' : 'var(--surface-2)',
      color: active ? 'var(--gold)' : 'var(--text-2)',
      fontSize: 12, fontWeight: 500, transition: 'all .15s',
    }}>
      {label}
      {count != null && <span className="mono" style={{ fontSize: 11, color: active ? 'var(--gold)' : 'var(--text-3)' }}>{count}</span>}
    </button>
  )
}

export function ContactsClient({ userId, initialContacts }: Props) {
  const [contacts, setContacts] = useState<Contact[]>(initialContacts)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<ContactStatus | 'all'>('all')
  const [sortKey, setSortKey] = useState<SortKey>('value')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [showModal, setShowModal] = useState(false)
  const router = useRouter()

  const counts = {
    all:      contacts.length,
    lead:     contacts.filter(c => c.status === 'lead').length,
    prospect: contacts.filter(c => c.status === 'prospect').length,
    customer: contacts.filter(c => c.status === 'customer').length,
  }

  const filtered = contacts.filter(c => {
    if (filter !== 'all' && c.status !== filter) return false
    if (search) {
      const q = search.toLowerCase()
      return (c.name?.toLowerCase().includes(q) || c.company?.toLowerCase().includes(q) ||
              c.email?.toLowerCase().includes(q) || c.industry?.toLowerCase().includes(q))
    }
    return true
  })

  const sorted = [...filtered].sort((a, b) => {
    const va = a[sortKey], vb = b[sortKey]
    let cmp = 0
    if (typeof va === 'number' && typeof vb === 'number') cmp = va - vb
    else cmp = String(va ?? '').localeCompare(String(vb ?? ''))
    return sortDir === 'asc' ? cmp : -cmp
  })

  const setSort = (k: SortKey) => {
    if (k === sortKey) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(k); setSortDir('asc') }
  }

  const toggleAll = () => {
    if (selected.size === sorted.length) setSelected(new Set())
    else setSelected(new Set(sorted.map(c => c.id)))
  }

  const toggleOne = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id); else next.add(id)
      return next
    })
  }

  const handleCreated = (c: Contact) => {
    setContacts(prev => [c, ...prev])
    showToast(`Contact "${c.name}" created`)
  }

  const handleDelete = async (id: string) => {
    const sb = createClient()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (sb.from('contacts') as any).delete().eq('id', id)
    setContacts(prev => prev.filter(c => c.id !== id))
    showToast('Contact deleted')
  }

  const gridCols = `48px ${COLUMNS.map(c => c.width).join(' ')} 60px`

  return (
    <div className="fadein" style={{ padding: '28px 32px 64px', display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 1480 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 24, borderBottom: '1px solid var(--border-soft)', paddingBottom: 20 }}>
        <div>
          <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 4 }}>
            Workspace / <span style={{ color: 'var(--gold)' }}>Contacts</span>
          </div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 600, letterSpacing: '-0.02em' }}>Contacts</h1>
          <div style={{ color: 'var(--text-3)', fontSize: 13, marginTop: 6 }}>
            {contacts.length} contacts across {new Set(contacts.map(c => c.company)).size} companies
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button style={{
            display: 'inline-flex', alignItems: 'center', gap: 8, height: 36, padding: '0 14px',
            borderRadius: 8, fontSize: 13, fontWeight: 500,
            border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)',
          }}><File size={14} /> Export</button>
          <button
            onClick={() => setShowModal(true)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8, height: 36, padding: '0 14px',
              borderRadius: 8, fontSize: 13, fontWeight: 600,
              background: 'var(--gold)', color: '#0a0a0a', border: 'none',
            }}>
            <Plus size={14} /> New contact
          </button>
        </div>
      </div>

      {/* Filter bar */}
      <div style={{
        background: 'var(--surface-1)', border: '1px solid var(--border-soft)', borderRadius: 14,
        padding: 16, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap',
      }}>
        <div style={{ flex: 1, minWidth: 280, position: 'relative' }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, company, email…"
            style={{
              width: '100%', height: 38, padding: '0 12px 0 36px',
              background: 'var(--surface-2)', border: '1px solid var(--border-soft)',
              borderRadius: 8, color: 'var(--text)', fontSize: 13, outline: 'none',
            }}
          />
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <FilterChip label="All"       count={counts.all}      active={filter === 'all'}      onClick={() => setFilter('all')} />
          <FilterChip label="Leads"     count={counts.lead}     active={filter === 'lead'}     onClick={() => setFilter('lead')} />
          <FilterChip label="Prospects" count={counts.prospect} active={filter === 'prospect'} onClick={() => setFilter('prospect')} />
          <FilterChip label="Customers" count={counts.customer} active={filter === 'customer'} onClick={() => setFilter('customer')} />
        </div>
        <div style={{ width: 1, height: 22, background: 'var(--border)' }} />
        <button style={{
          display: 'inline-flex', alignItems: 'center', gap: 8, height: 30, padding: '0 10px',
          borderRadius: 6, fontSize: 12, fontWeight: 500,
          border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)',
        }}><Filter size={13} /> Industry <ChevronDown size={12} /></button>
      </div>

      {/* Table */}
      <div style={{ background: 'var(--surface-1)', border: '1px solid var(--border-soft)', borderRadius: 14, overflow: 'hidden' }}>
        {/* Selection bar */}
        {selected.size > 0 && (
          <div style={{
            background: 'var(--gold-soft)', borderBottom: '1px solid var(--gold-line)',
            padding: '10px 20px', display: 'flex', alignItems: 'center', gap: 14,
          }}>
            <span className="mono" style={{ color: 'var(--gold)', fontSize: 12 }}>{selected.size} selected</span>
            <div style={{ width: 1, height: 16, background: 'var(--gold-line)' }} />
            <button style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 30, padding: '0 10px', borderRadius: 6, fontSize: 12, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)' }}>
              <Mail size={12} /> Email
            </button>
            <button
              onClick={() => setSelected(new Set())}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 30, padding: '0 10px', borderRadius: 6, fontSize: 12, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', marginLeft: 'auto' }}>
              <X size={12} /> Clear
            </button>
          </div>
        )}

        {/* Header */}
        <div style={{
          display: 'grid', gridTemplateColumns: gridCols,
          padding: '0 16px',
          borderBottom: '1px solid var(--border-soft)',
          background: '#0e0e0e',
          height: 44, alignItems: 'center',
          fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-3)', fontWeight: 500,
        }}>
          <button onClick={toggleAll} style={{
            width: 16, height: 16, border: `1px solid var(--border)`,
            background: selected.size === sorted.length && sorted.length > 0 ? 'var(--gold)' : 'transparent',
            borderRadius: 4, padding: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {selected.size === sorted.length && sorted.length > 0 && <Check size={10} style={{ color: '#0a0a0a' }} />}
          </button>
          {COLUMNS.map(col => (
            <button key={col.key} onClick={() => setSort(col.key)} style={{
              display: 'flex', alignItems: 'center', gap: 6,
              color: sortKey === col.key ? 'var(--text)' : 'var(--text-3)',
              cursor: 'pointer',
              justifyContent: col.align === 'right' ? 'flex-end' : 'flex-start',
              paddingRight: col.align === 'right' ? 12 : 0,
              fontSize: 'inherit', textTransform: 'inherit', letterSpacing: 'inherit', fontWeight: 'inherit',
            }}>
              <span>{col.label}</span>
              {sortKey === col.key && (sortDir === 'asc' ? <ArrowUp size={11} /> : <ArrowDown size={11} />)}
            </button>
          ))}
          <span />
        </div>

        {/* Rows */}
        {sorted.length === 0 && (
          <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-3)' }}>
            {search || filter !== 'all' ? 'No contacts match your filters.' : 'No contacts yet. Create your first one!'}
          </div>
        )}
        {sorted.map((c, i) => {
          const isSel = selected.has(c.id)
          return (
            <div key={c.id}
              onClick={() => router.push(`/contacts/${c.id}`)}
              style={{
                display: 'grid', gridTemplateColumns: gridCols,
                padding: '0 16px',
                borderBottom: i === sorted.length - 1 ? 'none' : '1px solid var(--border-soft)',
                height: 64, alignItems: 'center',
                background: isSel ? 'rgba(250,197,28,0.04)' : 'transparent',
                cursor: 'pointer', transition: 'background .12s',
              }}
              onMouseEnter={e => { if (!isSel) e.currentTarget.style.background = '#161616' }}
              onMouseLeave={e => { if (!isSel) e.currentTarget.style.background = 'transparent' }}
            >
              <button onClick={e => { e.stopPropagation(); toggleOne(c.id) }} style={{
                width: 16, height: 16, borderRadius: 4, padding: 0,
                border: `1px solid ${isSel ? 'var(--gold)' : 'var(--border)'}`,
                background: isSel ? 'var(--gold)' : 'transparent',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {isSel && <Check size={10} style={{ color: '#0a0a0a' }} />}
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                <Avatar name={c.name} size={34} gold={c.status === 'customer'} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>{c.title}</div>
                </div>
              </div>

              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.company}</div>
                <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>{c.source}</div>
              </div>

              <div><StatusPill status={c.status} /></div>

              <div className="mono" style={{ textAlign: 'right', paddingRight: 12, fontWeight: 600, fontSize: 13 }}>
                {fmtMoney(Number(c.value))}
              </div>

              <div style={{ fontSize: 12, color: 'var(--text-2)' }}>
                {c.last_activity ? relativeDate(c.last_activity) : '—'}
              </div>

              <div style={{ fontSize: 12, color: 'var(--text-2)' }}>{c.industry}</div>

              <button
                onClick={e => { e.stopPropagation(); handleDelete(c.id) }}
                style={{ color: 'var(--text-3)' }}
                title="Delete"
              >
                <MoreHorizontal size={14} />
              </button>
            </div>
          )
        })}
      </div>

      {/* Pagination */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--text-3)', fontSize: 12 }}>
        <div>Showing {sorted.length} of {contacts.length}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button style={{ display: 'inline-flex', alignItems: 'center', height: 30, padding: '0 10px', borderRadius: 6, fontSize: 12, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', opacity: 0.5 }} disabled>
            <ChevronLeft size={12} />
          </button>
          <span className="mono">1 / 1</span>
          <button style={{ display: 'inline-flex', alignItems: 'center', height: 30, padding: '0 10px', borderRadius: 6, fontSize: 12, border: '1px solid var(--border)', background: 'var(--surface-2)', color: 'var(--text)', opacity: 0.5 }} disabled>
            <ChevronRight size={12} />
          </button>
        </div>
      </div>

      {showModal && (
        <ContactModal
          userId={userId}
          onClose={() => setShowModal(false)}
          onCreated={handleCreated}
        />
      )}
    </div>
  )
}
