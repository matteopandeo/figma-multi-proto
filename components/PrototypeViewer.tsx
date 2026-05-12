'use client'

interface PrototypeViewerProps {
  embedUrl: string | null
}

export default function PrototypeViewer({ embedUrl }: PrototypeViewerProps) {
  if (!embedUrl) {
    return (
      <div className="flex-1 flex items-center justify-center bg-zinc-950">
        <p className="text-zinc-500 text-sm">Seleziona un flusso dalla sidebar</p>
      </div>
    )
  }

  return (
    <div className="flex-1 relative bg-zinc-950">
      <iframe
        src={embedUrl}
        className="absolute inset-0 w-full h-full border-0"
        allowFullScreen
      />
    </div>
  )
}
