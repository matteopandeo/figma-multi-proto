'use client'

import { useState } from 'react'
import SetupForm from '@/components/SetupForm'
import Sidebar from '@/components/Sidebar'
import PrototypeViewer from '@/components/PrototypeViewer'
import { parseFigmaUrl, buildEmbedUrl } from '@/lib/parseFigmaUrl'
import type { PrototypeLinkInput, PrototypeSource, FigmaFileApiResponse } from '@/types/figma'

type AppView = 'setup' | 'loading' | 'viewer'

interface AppError {
  message: string
  partial?: PrototypeSource[]
}

export default function Home() {
  const [view, setView] = useState<AppView>('setup')
  const [sources, setSources] = useState<PrototypeSource[]>([])
  const [activeEmbedUrl, setActiveEmbedUrl] = useState<string | null>(null)
  const [loadingDone, setLoadingDone] = useState(0)
  const [loadingTotal, setLoadingTotal] = useState(0)
  const [error, setError] = useState<AppError | null>(null)

  async function handleSetupSubmit(inputs: PrototypeLinkInput[]) {
    setView('loading')
    setLoadingDone(0)
    setLoadingTotal(inputs.length)
    setError(null)

    const results: PrototypeSource[] = []
    const errors: string[] = []

    for (const input of inputs) {
      const parsed = parseFigmaUrl(input.url)
      if (!parsed) {
        errors.push(`URL non valido: ${input.url}`)
        continue
      }

      try {
        const res = await fetch('/api/figma/file', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fileKey: parsed.fileKey }),
        })

        if (res.status === 429) {
          const data = await res.json()
          errors.push(`Rate limit Figma API. Riprova tra ${data.retryAfter ?? 60} secondi.`)
        } else if (!res.ok) {
          const data = await res.json().catch(() => ({}))
          errors.push(`Errore Figma API per ${parsed.fileKey}: ${data.error ?? res.status}`)
        } else {
          const data: FigmaFileApiResponse = await res.json()
          const hasFlows = data.pages.some((p) => p.flows.length > 0)
          const displayName = input.customName.trim() || data.fileName

          results.push({
            id: input.id,
            originalUrl: input.url,
            fileKey: parsed.fileKey,
            fileName: data.fileName,
            displayName,
            pages: data.pages,
            hasFlows,
          })
        }
      } catch (e) {
        errors.push(
          `Errore di rete per ${parsed.fileKey}: ${e instanceof Error ? e.message : 'unknown'}`
        )
      }

      setLoadingDone((n) => n + 1)
    }

    if (results.length === 0) {
      setError({ message: errors.join('\n') })
      setView('setup')
      return
    }

    if (errors.length > 0) {
      setError({ message: errors.join('\n'), partial: results })
    }

    // Auto-select the first item
    let firstEmbedUrl: string | null = null
    const first = results[0]
    if (first.hasFlows) {
      const firstFlow = first.pages.flatMap((p) => p.flows)[0]
      if (firstFlow) {
        firstEmbedUrl = buildEmbedUrl(first.originalUrl, firstFlow.nodeId)
      }
    } else {
      firstEmbedUrl = buildEmbedUrl(first.originalUrl)
    }

    setSources(results)
    setActiveEmbedUrl(firstEmbedUrl)
    setView('viewer')
  }

  function handleBack() {
    setView('setup')
    setError(null)
  }

  if (view === 'setup' || view === 'loading') {
    return (
      <>
        {error && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-red-50 border border-red-200 rounded-lg px-4 py-3 max-w-md w-full shadow-sm">
            <p className="text-sm text-red-700 font-medium mb-1">
              {error.partial ? 'Alcuni prototipi non si sono caricati:' : 'Errore:'}
            </p>
            <pre className="text-xs text-red-600 whitespace-pre-wrap">{error.message}</pre>
          </div>
        )}
        <SetupForm
          onSubmit={handleSetupSubmit}
          isLoading={view === 'loading'}
          loadingDone={loadingDone}
          loadingTotal={loadingTotal}
        />
      </>
    )
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        sources={sources}
        activeEmbedUrl={activeEmbedUrl}
        onFlowClick={setActiveEmbedUrl}
        onBack={handleBack}
      />
      <PrototypeViewer embedUrl={activeEmbedUrl} />
    </div>
  )
}
