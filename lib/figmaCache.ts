import { getSupabaseServer } from './supabase'
import type { FigmaFileData } from '../types/figma'

const CACHE_TTL_HOURS = 1

export async function getCache(fileKey: string): Promise<FigmaFileData | null> {
  const { data, error } = await getSupabaseServer()
    .from('figma_files_cache')
    .select('data')
    .eq('file_key', fileKey)
    .gt('expires_at', new Date().toISOString())
    .single()

  if (error || !data) return null
  return data.data as FigmaFileData
}

export async function setCache(fileKey: string, fileData: FigmaFileData): Promise<void> {
  const expiresAt = new Date(Date.now() + CACHE_TTL_HOURS * 60 * 60 * 1000).toISOString()

  const { error } = await getSupabaseServer()
    .from('figma_files_cache')
    .upsert(
      { file_key: fileKey, data: fileData, expires_at: expiresAt, cached_at: new Date().toISOString() },
      { onConflict: 'file_key' }
    )

  if (error) {
    // Log but don't throw: a cache write failure shouldn't break the API response
    console.error('[figmaCache] setCache error:', error.message)
  }
}
