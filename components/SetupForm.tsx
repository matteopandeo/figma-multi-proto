'use client'

import { useId, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { parseFigmaUrl } from '@/lib/parseFigmaUrl'
import type { PrototypeLinkInput } from '@/types/figma'

interface SetupFormProps {
  onSubmit: (inputs: PrototypeLinkInput[]) => void
  isLoading: boolean
  loadingDone: number
  loadingTotal: number
}

export default function SetupForm({ onSubmit, isLoading, loadingDone, loadingTotal }: SetupFormProps) {
  // Stable ID base shared between SSR and client (no hydration mismatch)
  const baseId = useId()
  const nextRowSeq = useRef(1)

  const makeRow = (): PrototypeLinkInput => ({
    id: `${baseId}-${nextRowSeq.current++}`,
    url: '',
    customName: '',
  })

  const [rows, setRows] = useState<PrototypeLinkInput[]>(() => [
    { id: `${baseId}-0`, url: '', customName: '' },
  ])
  const [errors, setErrors] = useState<Record<string, string>>({})

  function updateRow(id: string, field: 'url' | 'customName', value: string) {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)))
    if (field === 'url' && errors[id]) {
      setErrors((prev) => { const next = { ...prev }; delete next[id]; return next })
    }
  }

  function addRow() {
    setRows((prev) => [...prev, makeRow()])
  }

  function removeRow(id: string) {
    setRows((prev) => prev.filter((r) => r.id !== id))
    setErrors((prev) => { const next = { ...prev }; delete next[id]; return next })
  }

  function validate(): boolean {
    const newErrors: Record<string, string> = {}
    for (const row of rows) {
      if (!row.url.trim()) {
        newErrors[row.id] = 'Incolla un link Figma'
        continue
      }
      const parsed = parseFigmaUrl(row.url)
      if (!parsed) {
        newErrors[row.id] = 'Usa un link prototipo: figma.com/proto/...'
      }
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    onSubmit(rows)
  }

  return (
    <div className="min-h-screen bg-zinc-50 flex items-start justify-center pt-20 px-4">
      <div className="w-full max-w-xl">
        <h1 className="text-2xl font-semibold text-zinc-900 mb-1">Nuovo viewer</h1>
        <p className="text-sm text-zinc-500 mb-8">
          Incolla uno o piu link prototipo Figma. Il viewer aggreghera i flussi in una sidebar condivisibile.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-3">
            {rows.map((row, idx) => (
              <div key={row.id} className="rounded-lg border border-zinc-200 bg-white p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-zinc-400 font-medium">Prototipo {idx + 1}</span>
                  {rows.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeRow(row.id)}
                      className="text-xs text-zinc-400 hover:text-red-500 transition-colors"
                    >
                      Rimuovi
                    </button>
                  )}
                </div>

                <div className="space-y-1">
                  <Label htmlFor={`url-${row.id}`} className="text-xs text-zinc-600">
                    Link prototipo Figma *
                  </Label>
                  <Input
                    id={`url-${row.id}`}
                    type="url"
                    placeholder="https://www.figma.com/proto/..."
                    value={row.url}
                    onChange={(e) => updateRow(row.id, 'url', e.target.value)}
                    className={errors[row.id] ? 'border-red-400 focus-visible:ring-red-300' : ''}
                  />
                  {errors[row.id] && (
                    <p className="text-xs text-red-500">{errors[row.id]}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <Label htmlFor={`name-${row.id}`} className="text-xs text-zinc-600">
                    Nome visualizzato (opzionale)
                  </Label>
                  <Input
                    id={`name-${row.id}`}
                    type="text"
                    placeholder="es. Desktop, Mobile, Flusso checkout..."
                    value={row.customName}
                    onChange={(e) => updateRow(row.id, 'customName', e.target.value)}
                  />
                  <p className="text-xs text-zinc-400">
                    Se vuoto, si usa il nome del file Figma
                  </p>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={addRow}
            className="text-sm text-violet-600 hover:text-violet-800 font-medium transition-colors"
          >
            + Aggiungi prototipo
          </button>

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full bg-violet-600 hover:bg-violet-700 text-white"
          >
            {isLoading
              ? `Caricamento ${loadingDone}/${loadingTotal}...`
              : 'Crea viewer'}
          </Button>
        </form>
      </div>
    </div>
  )
}
