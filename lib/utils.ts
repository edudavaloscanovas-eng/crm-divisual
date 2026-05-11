import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function fmtMoney(n: number): string {
  if (n >= 1_000_000) return '$' + (n / 1_000_000).toFixed(2) + 'M'
  if (n >= 1_000) return '$' + Math.round(n / 1_000) + 'k'
  return '$' + n
}

export function fmtMoneyExact(n: number): string {
  return '$' + n.toLocaleString('en-US')
}

export function initialsFrom(name: string): string {
  return name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
}

export function relativeDate(dateStr: string): string {
  const d = new Date(dateStr)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const diff = Math.round((today.getTime() - d.getTime()) / (1000 * 60 * 60 * 24))
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  if (diff < 7) return diff + 'd ago'
  return d.toLocaleDateString('en', { month: 'short', day: 'numeric' })
}

export const STAGES = [
  { id: 'lead' as const,        label: 'Lead' },
  { id: 'qualified' as const,   label: 'Qualified' },
  { id: 'discovery' as const,   label: 'Discovery' },
  { id: 'proposal' as const,    label: 'Proposal' },
  { id: 'negotiation' as const, label: 'Negotiation' },
  { id: 'won' as const,         label: 'Won' },
]

export const SERVICES = [
  'RAG implementation',
  'Custom GPT agent',
  'AI strategy consulting',
  'Voice agent (telephony)',
  'Internal copilot',
  'Fine-tuning + eval',
  'AI audit',
  'Workflow automation',
]
