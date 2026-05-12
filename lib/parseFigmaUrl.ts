export interface ParsedFigmaUrl {
  fileKey: string
  nodeId: string | null
  slug: string
  originalUrl: string
}

// Accepts figma.com/proto/FILE_KEY/... URLs only.
// Returns null for design/file URLs so the form can show a helpful error.
export function parseFigmaUrl(url: string): ParsedFigmaUrl | null {
  let parsed: URL
  try {
    parsed = new URL(url.trim())
  } catch {
    return null
  }

  if (!parsed.hostname.endsWith('figma.com')) return null

  const match = parsed.pathname.match(/^\/proto\/([a-zA-Z0-9_-]+)\/(.*)$/)
  if (!match) return null

  const fileKey = match[1]
  const slug = match[2] || 'prototype'
  const nodeId = parsed.searchParams.get('node-id')

  return { fileKey, nodeId, slug, originalUrl: url.trim() }
}

// "123:456" (API format) -> "123-456" (URL format)
export function figmaNodeIdToUrl(nodeId: string): string {
  return nodeId.replace(':', '-')
}

// "123-456" (URL format) -> "123:456" (API format)
export function urlNodeIdToFigma(nodeId: string): string {
  return nodeId.replace('-', ':')
}

// Builds the Figma embed URL.
// If startingNodeId is provided, overrides starting-point-node-id and node-id in the URL.
export function buildEmbedUrl(originalProtoUrl: string, startingNodeId?: string): string {
  let targetUrl = originalProtoUrl

  if (startingNodeId) {
    const u = new URL(originalProtoUrl)
    const urlNodeId = figmaNodeIdToUrl(startingNodeId)
    u.searchParams.set('node-id', urlNodeId)
    u.searchParams.set('starting-point-node-id', urlNodeId)
    targetUrl = u.toString()
  }

  return `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(targetUrl)}`
}
