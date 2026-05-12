'use client'

import { Separator } from '@/components/ui/separator'
import { buildEmbedUrl } from '@/lib/parseFigmaUrl'
import type { PrototypeSource } from '@/types/figma'

interface SidebarProps {
  sources: PrototypeSource[]
  activeEmbedUrl: string | null
  onFlowClick: (embedUrl: string) => void
  onBack: () => void
}

export default function Sidebar({ sources, activeEmbedUrl, onFlowClick, onBack }: SidebarProps) {
  return (
    <aside className="w-70 min-w-[280px] max-w-[280px] h-full flex flex-col bg-zinc-50 border-r border-zinc-200">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 flex items-center justify-between">
        <span className="text-xs text-zinc-400 font-medium uppercase tracking-wide">
          Pagine del prototipo
        </span>
        <button
          onClick={onBack}
          className="text-xs text-zinc-400 hover:text-zinc-700 transition-colors"
        >
          Modifica
        </button>
      </div>

      <Separator />

      {/* Flussi section label (non-clickable, as per mockup) */}
      <div className="px-4 pt-3 pb-1 flex items-center gap-2 text-zinc-500">
        <BookmarkIcon />
        <span className="text-sm font-medium">Flussi</span>
      </div>

      {/* Sources list */}
      <nav className="flex-1 overflow-y-auto px-2 pb-4">
        {sources.map((source) => (
          <SourceGroup
            key={source.id}
            source={source}
            activeEmbedUrl={activeEmbedUrl}
            onFlowClick={onFlowClick}
          />
        ))}
      </nav>
    </aside>
  )
}

function SourceGroup({
  source,
  activeEmbedUrl,
  onFlowClick,
}: {
  source: PrototypeSource
  activeEmbedUrl: string | null
  onFlowClick: (embedUrl: string) => void
}) {
  if (!source.hasFlows) {
    // Case A: no flowStartingPoints -> one clickable item = the file itself
    const embedUrl = buildEmbedUrl(source.originalUrl)
    const isActive = activeEmbedUrl === embedUrl
    return (
      <FlowItem
        label={source.displayName}
        isActive={isActive}
        onClick={() => onFlowClick(embedUrl)}
        indent={false}
      />
    )
  }

  // Case B: has flows -> non-clickable header + flat list of flows
  const allFlows = source.pages.flatMap((page) =>
    page.flows.map((flow) => ({ ...flow, pageId: page.id }))
  )

  return (
    <div className="mt-1">
      {/* File header - non-clickable */}
      <div className="flex items-center gap-2 px-2 py-1.5 text-sm text-zinc-700 font-medium">
        <MonitorIcon />
        <span className="truncate">{source.displayName}</span>
      </div>
      {allFlows.map((flow) => {
        const embedUrl = buildEmbedUrl(source.originalUrl, flow.nodeId)
        const isActive = activeEmbedUrl === embedUrl
        return (
          <FlowItem
            key={`${source.id}-${flow.nodeId}`}
            label={flow.name}
            isActive={isActive}
            onClick={() => onFlowClick(embedUrl)}
            indent
          />
        )
      })}
    </div>
  )
}

function FlowItem({
  label,
  isActive,
  onClick,
  indent,
}: {
  label: string
  isActive: boolean
  onClick: () => void
  indent: boolean
}) {
  return (
    <button
      onClick={onClick}
      className={[
        'w-full text-left px-2 py-1.5 rounded text-sm transition-colors',
        indent ? 'pl-8' : '',
        isActive
          ? 'bg-violet-50 text-violet-700 border-l-2 border-violet-500 rounded-l-none'
          : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-800',
      ].join(' ')}
    >
      <span className="truncate block">{label}</span>
    </button>
  )
}

function BookmarkIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    </svg>
  )
}

function MonitorIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
      <line x1="8" y1="21" x2="16" y2="21" />
      <line x1="12" y1="17" x2="12" y2="21" />
    </svg>
  )
}
