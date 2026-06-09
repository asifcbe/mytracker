// SVG circular progress ring.
export default function ProgressRing({
  value = 0,
  max = 100,
  size = 88,
  stroke = 8,
  color = '#14b8a6',
  label,
  sublabel,
}) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (pct / 100) * circumference

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#f1f5f9"
            strokeWidth={stroke}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-500"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-semibold text-gray-800">{value}</span>
          {sublabel && <span className="text-[10px] text-gray-400">{sublabel}</span>}
        </div>
      </div>
      {label && <span className="mt-2 text-xs font-medium text-gray-600">{label}</span>}
    </div>
  )
}
