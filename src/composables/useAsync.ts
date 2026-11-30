import { ref, shallowRef, onBeforeUnmount } from 'vue'

/**
 * จัดการสถานะ loading / error / data ของงาน async
 * และยกเลิก request เก่าอัตโนมัติเมื่อเรียกใหม่ (กันข้อมูลเดือนเก่ามาทับเดือนใหม่)
 */
export function useAsync<T>() {
  const data = shallowRef<T | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  let controller: AbortController | null = null

  async function run(task: (signal: AbortSignal) => Promise<T>): Promise<void> {
    controller?.abort()
    const current = new AbortController()
    controller = current
    loading.value = true
    error.value = null
    try {
      const result = await task(current.signal)
      if (controller === current) data.value = result
    } catch (e) {
      if ((e as Error).name === 'AbortError' || controller !== current) return
      error.value = (e as Error).message || 'เกิดข้อผิดพลาด'
      data.value = null
    } finally {
      if (controller === current) loading.value = false
    }
  }

  onBeforeUnmount(() => controller?.abort())

  return { data, loading, error, run }
}
