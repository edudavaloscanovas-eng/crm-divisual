import type { ContactStatus } from '@/types/database'

const config: Record<ContactStatus, { color: string; border: string; bg: string }> = {
  lead:     { color: '#B5B5B5', border: 'var(--border)', bg: 'var(--surface-2)' },
  prospect: { color: '#F5F5F5', border: '#303030',       bg: 'var(--surface-2)' },
  customer: { color: 'var(--gold)', border: 'var(--gold-line)', bg: 'var(--gold-soft)' },
}

export function StatusPill({ status }: { status: ContactStatus }) {
  const c = config[status]
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      height: 22, padding: '0 8px',
      borderRadius: 999,
      fontSize: 11, fontWeight: 500,
      border: `1px solid ${c.border}`,
      background: c.bg,
      color: c.color,
      textTransform: 'capitalize',
    }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor' }} />
      {status}
    </span>
  )
}
