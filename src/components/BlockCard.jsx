import { CATEGORY_CLASSES, CATEGORY, formatRange } from '../lib/schedule'

// A single schedule block. `current` highlights the block covering "now".
export default function BlockCard({ block, current = false, onToggle }) {
  const c = CATEGORY_CLASSES[block.category] || CATEGORY_CLASSES.rest
  const cat = CATEGORY[block.category]

  return (
    <div
      className={`flex items-start gap-3 rounded-xl border-l-4 ${c.border} ${c.bg} p-3 transition ${
        current ? 'ring-2 ring-offset-1 ring-teal-300 shadow-sm' : ''
      } ${block.done ? 'opacity-60' : ''}`}
    >
      {/* Done toggle */}
      <button
        onClick={() => onToggle && onToggle(block.id, !block.done)}
        aria-label={block.done ? 'Mark not done' : 'Mark done'}
        className={`mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-md border transition ${
          block.done
            ? 'border-teal-500 bg-teal-500 text-white'
            : 'border-gray-300 bg-white text-transparent hover:border-teal-400'
        }`}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12l4 4 10-10" />
        </svg>
      </button>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className={`truncate font-medium ${block.done ? 'line-through text-gray-400' : 'text-gray-800'}`}>
            {block.title}
          </p>
          {current && (
            <span className="flex-none rounded-full bg-teal-500 px-2 py-0.5 text-[10px] font-semibold text-white">
              NOW
            </span>
          )}
        </div>
        <p className="text-xs text-gray-500">{formatRange(block.start, block.end)}</p>
        {block.subtitle && <p className="mt-0.5 text-xs text-gray-400">{block.subtitle}</p>}
      </div>

      <span className={`mt-1 flex-none rounded-full px-2 py-0.5 text-[10px] font-medium ${c.text} ${c.bg} border ${c.border}`}>
        {cat?.label}
      </span>
    </div>
  )
}
