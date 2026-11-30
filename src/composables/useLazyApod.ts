import { computed, ref, shallowRef, onBeforeUnmount } from 'vue'
import { fetchApodRange } from '../api/apod'
import type { ApodNormalized } from '../types/apod'
import { splitRangeInto } from '../utils/date'

/** แบ่งแต่ละเดือนเป็นกี่ก้อน (= เรียก API สูงสุดกี่รอบต่อเดือน) */
export const MONTH_CHUNKS = 3

/**
 * Lazy load รายการ APOD ทีละช่วง (แบ่งเดือนเป็น MONTH_CHUNKS ก้อนเท่า ๆ กัน = เรียก API ไม่เกิน 3 รอบต่อเดือน)
 * - reset(range): เริ่มเดือนใหม่และโหลดช่วงแรก
 * - loadMore(): โหลดช่วงถัดไป (เรียกเมื่อผู้ใช้เลื่อนถึงท้ายรายการ)
 * ยกเลิก request ของเดือนเก่าอัตโนมัติเมื่อเปลี่ยนเดือน
 */
export function useLazyApod() {
  const items = shallowRef<ApodNormalized[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const chunks = shallowRef<{ start: string; end: string }[]>([])
  const nextIndex = ref(0)
  const totalDays = ref(0)
  let controller: AbortController | null = null

  const done = computed(() => nextIndex.value >= chunks.value.length)

  function reset(range: { start: string; end: string } | null) {
    controller?.abort()
    controller = null
    items.value = []
    error.value = null
    loading.value = false
    nextIndex.value = 0
    chunks.value = range ? splitRangeInto(range.start, range.end, MONTH_CHUNKS) : []
    totalDays.value = chunks.value.reduce(
      (n, c) => n + (Date.parse(c.end) - Date.parse(c.start)) / 86_400_000 + 1,
      0,
    )
    return loadMore()
  }

  async function loadMore(): Promise<void> {
    if (loading.value || done.value || error.value) return
    const chunk = chunks.value[nextIndex.value]
    const current = new AbortController()
    controller = current
    loading.value = true
    try {
      const data = await fetchApodRange(chunk.start, chunk.end, current.signal)
      if (controller !== current) return
      items.value = [...items.value, ...data]
      nextIndex.value++
    } catch (e) {
      if ((e as Error).name === 'AbortError' || controller !== current) return
      error.value = (e as Error).message || 'เกิดข้อผิดพลาด'
    } finally {
      if (controller === current) loading.value = false
    }
  }

  /** ลองโหลดช่วงที่ล้มเหลวใหม่ */
  function retry() {
    error.value = null
    return loadMore()
  }

  onBeforeUnmount(() => controller?.abort())

  return { items, loading, error, done, totalDays, reset, loadMore, retry }
}
