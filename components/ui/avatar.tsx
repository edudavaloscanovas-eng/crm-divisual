'use client'
import { initialsFrom } from '@/lib/utils'

interface AvatarProps {
  name: string
  size?: number
  gold?: boolean
  className?: string
}

export function Avatar({ name, size = 32, gold = false, className }: AvatarProps) {
  const ini = initialsFrom(name)
  return (
    <span
      className={className}
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: gold ? 'var(--gold-soft)' : '#181818',
        border: `1px solid ${gold ? 'var(--gold-line)' : 'var(--border)'}`,
        fontSize: Math.round(size * 0.38),
        fontWeight: 600,
        color: gold ? 'var(--gold)' : 'var(--text-2)',
        flexShrink: 0,
        userSelect: 'none',
      }}
    >
      {ini}
    </span>
  )
}
