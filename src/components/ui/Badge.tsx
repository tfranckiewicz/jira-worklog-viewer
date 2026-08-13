interface BadgeProps {
  children: React.ReactNode
  tone?: 'green' | 'gray' | 'blue' | 'red'
}

const tones = {
  green: 'bg-emerald-100 text-emerald-700 ring-emerald-200',
  gray: 'bg-slate-100 text-slate-600 ring-slate-200',
  blue: 'bg-blue-100 text-blue-700 ring-blue-200',
  red: 'bg-red-100 text-red-700 ring-red-200',
}

export function Badge({ children, tone = 'gray' }: BadgeProps) {
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${tones[tone]}`}>
      {children}
    </span>
  )
}
