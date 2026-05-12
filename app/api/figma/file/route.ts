import { NextRequest, NextResponse } from 'next/server'
import { getCache, setCache } from '@/lib/figmaCache'
import type { FigmaFileData, FigmaPage } from '@/types/figma'

const FILE_KEY_RE = /^[a-zA-Z0-9_-]{10,50}$/

export async function POST(req: NextRequest) {
  const pat = process.env.FIGMA_PAT
  if (!pat) {
    return NextResponse.json({ error: 'missing_pat' }, { status: 500 })
  }

  let body: { fileKey?: unknown }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 })
  }

  const fileKey = body.fileKey
  if (typeof fileKey !== 'string' || !FILE_KEY_RE.test(fileKey)) {
    return NextResponse.json({ error: 'invalid_file_key' }, { status: 400 })
  }

  // Check cache first
  const cached = await getCache(fileKey)
  if (cached) {
    return NextResponse.json(cached)
  }

  // Fetch from Figma API
  const figmaRes = await fetch(
    `https://api.figma.com/v1/files/${fileKey}?depth=2`,
    { headers: { 'X-Figma-Token': pat } }
  )

  if (figmaRes.status === 429) {
    const retryAfter = parseInt(figmaRes.headers.get('Retry-After') ?? '60', 10)
    console.warn(`[figma/file] Rate limited for key=${fileKey}. Retry-After=${retryAfter}s`)
    return NextResponse.json({ error: 'rate_limited', retryAfter }, { status: 429 })
  }

  if (!figmaRes.ok) {
    console.error(`[figma/file] Figma API error: status=${figmaRes.status} key=${fileKey}`)
    return NextResponse.json({ error: 'figma_api_error', status: figmaRes.status }, { status: 502 })
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const raw: any = await figmaRes.json()

  const pages: FigmaPage[] = (raw.document?.children ?? [])
    .filter((c: { type: string }) => c.type === 'CANVAS')
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .map((page: any) => ({
      id: page.id as string,
      name: page.name as string,
      flows: (page.flowStartingPoints ?? []).map((fp: { nodeId: string; name: string }) => ({
        nodeId: fp.nodeId,
        name: fp.name,
      })),
    }))

  const fileData: FigmaFileData = {
    fileKey,
    fileName: raw.name ?? fileKey,
    pages,
  }

  // Store parsed data in cache (non-blocking on error)
  await setCache(fileKey, fileData)

  return NextResponse.json(fileData)
}
