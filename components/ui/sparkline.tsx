'use client'

interface SparklineProps {
  data: number[]
  w?: number
  h?: number
  color?: string
  area?: boolean
}

export function Sparkline({ data, w = 120, h = 36, color = '#FAC51C', area = true }: SparklineProps) {
  if (data.length < 2) return null
  const max = Math.max(...data), min = Math.min(...data)
  const range = (max - min) || 1
  const step = w / (data.length - 1)
  const pts = data.map((v, i) => [i * step, h - ((v - min) / range) * (h - 4) - 2] as [number, number])
  const path = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ')
  const areaPath = `${path} L ${w} ${h} L 0 ${h} Z`
  const gradId = `sg-${data.slice(0, 3).join('-')}`

  return (
    <svg width={w} height={h} style={{ display: 'block', overflow: 'visible' }}>
      {area && (
        <>
          <defs>
            <linearGradient id={gradId} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.28" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={areaPath} fill={`url(#${gradId})`} />
        </>
      )}
      <path d={path} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="2.5" fill={color} />
    </svg>
  )
}
