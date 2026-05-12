export interface FigmaFlow {
  nodeId: string
  name: string
}

export interface FigmaPage {
  id: string
  name: string
  flows: FigmaFlow[]
}

export interface FigmaFileData {
  fileKey: string
  fileName: string
  pages: FigmaPage[]
}

export interface PrototypeLinkInput {
  id: string
  url: string
  customName: string
}

export interface PrototypeSource {
  id: string
  originalUrl: string
  fileKey: string
  fileName: string
  displayName: string
  pages: FigmaPage[]
  hasFlows: boolean
}

export interface FigmaFileApiResponse {
  fileKey: string
  fileName: string
  pages: FigmaPage[]
}

export interface FigmaFileApiError {
  error: 'rate_limited' | 'figma_api_error' | 'invalid_file_key' | 'missing_pat'
  retryAfter?: number
  status?: number
}
