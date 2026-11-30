import type { ApodNormalized, WpApod } from '../types/apod'
import { normalizeApod } from '../utils/apod'
import { normalizeWpItem, wpRawForDisplay } from '../utils/wp'
import { ApodError } from './errors'
import { fetchLegacyDate, fetchLegacyRange, isDemoKey } from './legacy'
import { fetchWpDate, fetchWpRange } from './wp'

export { ApodError }

/**
 * แหล่งข้อมูล (VITE_APOD_SOURCE):
 * - auto (ค่าเริ่มต้น): ใช้ science.nasa.gov ก่อน ถ้าล้มเหลวถอยกลับไป api.nasa.gov
 * - wp: ใช้เฉพาะ science.nasa.gov
 * - legacy: ใช้เฉพาะ api.nasa.gov (ต้องมี API key)
 */
type Source = 'auto' | 'wp' | 'legacy'
const sourceEnv = String(import.meta.env.VITE_APOD_SOURCE || 'auto').toLowerCase()
const SOURCE: Source = sourceEnv === 'wp' || sourceEnv === 'legacy' ? sourceEnv : 'auto'

/** แสดงคำเตือน DEMO_KEY เฉพาะเมื่อใช้ api.nasa.gov อย่างเดียว */
export const isUsingDemoKey = SOURCE === 'legacy' && isDemoKey

/** รายการที่เคยโหลดแล้ว แยกตามวันที่ ใช้ในหน้ารายละเอียดได้ทันที */
const byDate = new Map<string, ApodNormalized>()

async function withFallback<T>(primary: () => Promise<T>, fallback: () => Promise<T>): Promise<T> {
  if (SOURCE === 'legacy') return fallback()
  if (SOURCE === 'wp') return primary()
  try {
    return await primary()
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e
    console.warn('[apod] science.nasa.gov ล้มเหลว ถอยกลับไปใช้ api.nasa.gov', e)
    return fallback()
  }
}

const fromWp = (item: WpApod) => normalizeApod(normalizeWpItem(item), wpRawForDisplay(item))

/** ดึงรายการ APOD ช่วงวันที่ (เรียงจากวันที่เก่าไปใหม่) */
export async function fetchApodRange(start: string, end: string, signal?: AbortSignal): Promise<ApodNormalized[]> {
  const items = await withFallback(
    async () => (await fetchWpRange(start, end, signal)).map(fromWp),
    async () => (await fetchLegacyRange(start, end, signal)).map((a) => normalizeApod(a)),
  )
  items.sort((a, b) => a.date.localeCompare(b.date))
  items.forEach((item) => byDate.set(item.date, item))
  return items
}

/** ดึง APOD วันเดียว */
export async function fetchApodByDate(date: string, signal?: AbortSignal): Promise<ApodNormalized> {
  const hit = byDate.get(date)
  if (hit) return hit
  const item = await withFallback(
    async () => fromWp(await fetchWpDate(date, signal)),
    async () => normalizeApod(await fetchLegacyDate(date, signal)),
  )
  byDate.set(date, item)
  return item
}
