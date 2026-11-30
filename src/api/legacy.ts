import type { Apod, ApodErrorBody } from '../types/apod'
import { ApodError } from './errors'

/**
 * แหล่งข้อมูลเดิม: api.nasa.gov/planetary/apod (NASA กำลังจะปิดบริการนี้)
 * ใช้เป็นตัวสำรองเมื่อแหล่งใหม่ (science.nasa.gov) ใช้ไม่ได้
 */
const DEFAULT_BASE_URL = 'https://api.nasa.gov/planetary/apod'
/** ปลายทาง API: ตั้งค่าได้ผ่าน .env (เช่น ชี้ไปที่ backend proxy ในอนาคต) */
const BASE_URL = import.meta.env.VITE_APOD_BASE_URL || DEFAULT_BASE_URL
const API_KEY = import.meta.env.VITE_NASA_API_KEY || 'DEMO_KEY'

export const isDemoKey = API_KEY === 'DEMO_KEY'

/** cache ในหน่วยความจำ: ไม่ต้องเรียก API ซ้ำเมื่อกลับมาช่วงวันเดิม */
const cache = new Map<string, Promise<unknown>>()

async function request<T>(params: Record<string, string>, signal?: AbortSignal): Promise<T> {
  const qs = new URLSearchParams({ api_key: API_KEY, thumbs: 'true', ...params })
  const url = `${BASE_URL}?${qs.toString()}`

  const cached = cache.get(url)
  if (cached) return cached as Promise<T>

  const promise = (async () => {
    let res: Response
    try {
      res = await fetch(url, { signal })
    } catch (e) {
      if ((e as Error).name === 'AbortError') throw e
      throw new ApodError('ไม่สามารถเชื่อมต่อ NASA API ได้ กรุณาตรวจสอบอินเทอร์เน็ต', 0)
    }
    if (!res.ok) {
      let body: ApodErrorBody = {}
      try {
        body = (await res.json()) as ApodErrorBody
      } catch {
        /* ignore */
      }
      if (res.status === 429) {
        throw new ApodError('เรียก API เกินโควตา (rate limit) กรุณารอสักครู่หรือใช้ API key ของตัวเอง', 429)
      }
      if (res.status === 403) {
        throw new ApodError('API key ไม่ถูกต้อง', 403)
      }
      const msg = body.msg ?? body.error?.message ?? `เกิดข้อผิดพลาด (HTTP ${res.status})`
      throw new ApodError(msg, res.status)
    }
    return (await res.json()) as T
  })()

  cache.set(url, promise)
  // ถ้าล้มเหลว ลบออกจาก cache เพื่อให้ลองใหม่ได้
  promise.catch(() => cache.delete(url))
  return promise
}

export function fetchLegacyRange(start: string, end: string, signal?: AbortSignal): Promise<Apod[]> {
  return request<Apod[]>({ start_date: start, end_date: end }, signal)
}

export function fetchLegacyDate(date: string, signal?: AbortSignal): Promise<Apod> {
  return request<Apod>({ date }, signal)
}
