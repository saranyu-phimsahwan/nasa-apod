/** วันแรกที่ APOD มีข้อมูล */
export const APOD_FIRST_DATE = '1995-06-16'
export const APOD_FIRST_YEAR = 1995
export const APOD_FIRST_MONTH = 6

export const MONTH_NAMES_TH = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม',
] as const

const pad = (n: number): string => String(n).padStart(2, '0')

/** แปลง Date เป็น YYYY-MM-DD ตามเวลาท้องถิ่น */
export function toIsoDate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** จำนวนวันในเดือน (month: 1-12) */
export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate()
}

/**
 * คำนวณ start_date / end_date ของเดือนที่เลือก
 * - เดือน มิ.ย. 1995 เริ่มที่ 16 (วันแรกของ APOD)
 * - เดือนปัจจุบัน end_date ไม่เกินวันนี้
 * คืนค่า null ถ้าเดือนนั้นอยู่นอกช่วงที่มีข้อมูล
 */
export function getMonthRange(
  year: number,
  month: number,
  today: Date = new Date(),
): { start: string; end: string } | null {
  if (!isMonthAvailable(year, month, today)) return null

  let start = `${year}-${pad(month)}-01`
  if (start < APOD_FIRST_DATE) start = APOD_FIRST_DATE

  let end = `${year}-${pad(month)}-${pad(daysInMonth(year, month))}`
  const todayIso = toIsoDate(today)
  if (end > todayIso) end = todayIso

  return { start, end }
}

/** เดือนนี้มีข้อมูล APOD หรือไม่ */
export function isMonthAvailable(year: number, month: number, today: Date = new Date()): boolean {
  if (month < 1 || month > 12) return false
  const key = year * 12 + month
  const min = APOD_FIRST_YEAR * 12 + APOD_FIRST_MONTH
  const max = today.getFullYear() * 12 + (today.getMonth() + 1)
  return key >= min && key <= max
}

/** รายการปีที่เลือกได้ (ล่าสุดก่อน) */
export function availableYears(today: Date = new Date()): number[] {
  const years: number[] = []
  for (let y = today.getFullYear(); y >= APOD_FIRST_YEAR; y--) years.push(y)
  return years
}

/** รายการเดือนที่เลือกได้ในปีนั้น */
export function availableMonths(year: number, today: Date = new Date()): number[] {
  return Array.from({ length: 12 }, (_, i) => i + 1).filter((m) => isMonthAvailable(year, m, today))
}

/** เลื่อนเดือน (+1 / -1) */
export function shiftMonth(year: number, month: number, delta: number): { year: number; month: number } {
  const idx = year * 12 + (month - 1) + delta
  return { year: Math.floor(idx / 12), month: (idx % 12) + 1 }
}

/** เลื่อนวัน YYYY-MM-DD */
export function shiftDate(iso: string, delta: number): string {
  const [y, m, d] = iso.split('-').map(Number)
  return toIsoDate(new Date(y, m - 1, d + delta))
}

/** ตรวจรูปแบบ YYYY-MM-DD ที่ถูกต้อง */
export function isValidIsoDate(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false
  const [y, m, d] = iso.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d
}

/** แสดงวันที่แบบไทย เช่น 1 กันยายน 2565 */
export function formatThaiDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  return `${d} ${MONTH_NAMES_TH[m - 1]} ${y + 543}`
}

/**
 * แบ่งช่วงวันที่เป็นช่วงย่อย ช่วงละ size วัน
 * ใช้สำหรับ lazy load: โหลดทีละช่วงเมื่อเลื่อนหน้าจอลงมา
 */
export function splitRange(start: string, end: string, size: number): { start: string; end: string }[] {
  if (size < 1) throw new Error('size must be >= 1')
  const chunks: { start: string; end: string }[] = []
  let cur = start
  while (cur <= end) {
    let chunkEnd = shiftDate(cur, size - 1)
    if (chunkEnd > end) chunkEnd = end
    chunks.push({ start: cur, end: chunkEnd })
    cur = shiftDate(chunkEnd, 1)
  }
  return chunks
}
