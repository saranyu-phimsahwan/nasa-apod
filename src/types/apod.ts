/** โครงสร้างข้อมูลที่ NASA APOD API ตอบกลับมา (1 รายการ) */
export interface Apod {
  date: string
  title: string
  explanation: string
  url: string
  hdurl?: string
  media_type: 'image' | 'video' | 'other' | string
  service_version: string
  copyright?: string
  thumbnail_url?: string
}

/**
 * ข้อมูลหลังผ่าน normalizeApod() ใช้แสดงผลในหน้าเว็บ
 * ตัวอย่างข้อมูลจริงที่มีปัญหา: tests/fixtures/apod-2026-09-26.json
 */
export interface ApodNormalized extends Apod {
  /** ข้อมูลดิบจาก API (ก่อนทำความสะอาด) */
  raw: Apod
  /** ข้อความ "Tomorrow's picture: ..." ที่ตัดออกจาก explanation */
  tomorrow?: string
  /** ลิงก์หน้าเว็บต้นฉบับบน apod.nasa.gov */
  pageUrl: string
  /** url/hdurl เป็นโลโก้ NASA แทนรูปจริง */
  isPlaceholderImage: boolean
  /** title เป็นชื่อทั่วไป เช่น "NASA Science" แทนชื่อภาพ */
  isGenericTitle: boolean
  /** มีปัญหาข้อมูลอย่างใดอย่างหนึ่ง */
  hasDataIssue: boolean
}

/** รูปแบบ error ที่ API ตอบกลับ */
export interface ApodErrorBody {
  code?: number
  msg?: string
  error?: { code?: string; message?: string }
}
