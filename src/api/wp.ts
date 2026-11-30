import type { WpApod } from '../types/apod'
import { toIsoDate } from '../utils/date'
import { dateToWpId, pickWpPage } from '../utils/wp'
import { ApodError } from './errors'

/**
 * แหล่งข้อมูลใหม่: science.nasa.gov/wp-json/wp/v2/apod-basic
 * - รายการ (/apod-basic) ไม่มีตัวกรองวันที่ แต่รองรับ per_page (≤25) + page เรียงใหม่→เก่า
 *   ช่วงวันที่ = คำนวณลำดับจากวันนี้แล้วดึงเป็นหน้า (ปกติ 1 request ต่อช่วง) แล้วกรองตามวันที่
 * - วันเดียว: /apod-basic/YYMMDD
 */
const DEFAULT_WP_URL = 'https://science.nasa.gov/wp-json/wp/v2/apod-basic'
const WP_URL = (import.meta.env.VITE_APOD_WP_URL || DEFAULT_WP_URL).replace(/\/+$/, '')
const FIELDS = 'date,title,media_type,explanation,credit,copyright,alt,url,permalink,hdurl,basic_html'

/** cache รายวัน: null = วันนั้นไม่มีข้อมูล (404) */
const cache = new Map<string, Promise<WpApod | null>>()
/** cache รายหน้า คีย์ `${perPage}:${page}` */
const pageCache = new Map<string, Promise<WpApod[]>>()

function fetchDay(date: string, signal?: AbortSignal): Promise<WpApod | null> {
  const cached = cache.get(date)
  if (cached) return cached

  const promise = (async () => {
    let res: Response
    try {
      res = await fetch(`${WP_URL}/${dateToWpId(date)}?_fields=${FIELDS}`, { signal })
    } catch (e) {
      if ((e as Error).name === 'AbortError') throw e
      throw new ApodError('ไม่สามารถเชื่อมต่อ science.nasa.gov ได้ กรุณาตรวจสอบอินเทอร์เน็ต', 0)
    }
    if (res.status === 404) return null
    if (!res.ok) throw new ApodError(`เกิดข้อผิดพลาดจาก science.nasa.gov (HTTP ${res.status})`, res.status)
    return (await res.json()) as WpApod
  })()

  cache.set(date, promise)
  promise.catch(() => cache.delete(date))
  return promise
}

function fetchPage(perPage: number, page: number, signal?: AbortSignal): Promise<WpApod[]> {
  const key = `${perPage}:${page}`
  const cached = pageCache.get(key)
  if (cached) return cached

  const promise = (async () => {
    let res: Response
    try {
      res = await fetch(`${WP_URL}?per_page=${perPage}&page=${page}&_fields=${FIELDS}`, { signal })
    } catch (e) {
      if ((e as Error).name === 'AbortError') throw e
      throw new ApodError('ไม่สามารถเชื่อมต่อ science.nasa.gov ได้ กรุณาตรวจสอบอินเทอร์เน็ต', 0)
    }
    // หน้าเกินจำนวนหน้าทั้งหมด WordPress ตอบ 400 = ไม่มีข้อมูลแล้ว
    if (res.status === 400 || res.status === 404) return []
    if (!res.ok) throw new ApodError(`เกิดข้อผิดพลาดจาก science.nasa.gov (HTTP ${res.status})`, res.status)
    const items = (await res.json()) as WpApod[]
    for (const item of items) if (!cache.has(item.date)) cache.set(item.date, Promise.resolve(item))
    return items
  })()

  pageCache.set(key, promise)
  promise.catch(() => pageCache.delete(key))
  return promise
}

const dayDiff = (a: string, b: string) => Math.round((Date.parse(a) - Date.parse(b)) / 86_400_000)

/**
 * ดึงรายการในช่วง start..end (รวมสองวัน) แบบเป็นหน้า
 * ประมาณลำดับจากวันนี้ → เลือก per_page/page ให้ครอบทั้งช่วงในหน้าเดียว แล้วตรวจขอบเขตจากวันที่จริง
 * (บางวันไม่มีข้อมูล ลำดับจึงคลาดได้เล็กน้อย) ถ้ายังไม่ครอบก็ดึงหน้าข้างเคียงเพิ่ม
 */
export async function fetchWpRange(start: string, end: string, signal?: AbortSignal): Promise<WpApod[]> {
  const len = dayDiff(end, start) + 1
  const { perPage, page } = pickWpPage(dayDiff(toIsoDate(new Date()), end), len)

  const pages = new Map<number, WpApod[]>([[page, await fetchPage(perPage, page, signal)]])
  let lo = page
  let hi = page
  // ขยายหน้าจนเห็นรายการที่ใหม่กว่า/เท่ากับ end และเก่ากว่า/เท่ากับ start (หรือชนขอบรายการ)
  for (let guard = 0; guard < 8; guard++) {
    const newest = pages.get(lo)![0]?.date
    const oldestPage = pages.get(hi)!
    const oldest = oldestPage[oldestPage.length - 1]?.date
    const needNewer = lo > 1 && (newest === undefined || newest < end)
    const needOlder = oldestPage.length === perPage && (oldest === undefined || oldest > start)
    if (!needNewer && !needOlder) break
    if (needNewer) pages.set(--lo, await fetchPage(perPage, lo, signal))
    if (needOlder) pages.set(++hi, await fetchPage(perPage, hi, signal))
  }

  return [...pages.values()].flat().filter((d) => d.date >= start && d.date <= end)
}

/** ดึงวันเดียว (ไม่มีข้อมูล = error 404) */
export async function fetchWpDate(date: string, signal?: AbortSignal): Promise<WpApod> {
  const item = await fetchDay(date, signal)
  if (!item) throw new ApodError('ไม่พบข้อมูล APOD ของวันที่นี้', 404)
  return item
}
