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
  /** คำอธิบายภาพสำหรับ alt (มีเฉพาะแหล่ง science.nasa.gov) */
  alt?: string
  /** ลิงก์หน้าเว็บต้นฉบับ (มีเฉพาะแหล่ง science.nasa.gov) */
  permalink?: string
}

/** 1 รายการจาก science.nasa.gov/wp-json/wp/v2/apod-basic (เฉพาะฟิลด์ที่ใช้) */
export interface WpApod {
  date: string
  title: string
  media_type: string
  /** HTML */
  explanation: string
  credit?: string
  /** HTML (มักเป็นลิงก์ <a>) */
  copyright?: string
  alt?: string
  /** ลิงก์หน้าเว็บ (ไม่ใช่ไฟล์ภาพ) */
  url?: string
  permalink?: string
  /** ไฟล์ภาพจริง (หรือภาพ poster ของวิดีโอ) */
  hdurl?: string
  /** HTML ทั้งหน้าแบบเก่า ใช้ดึง URL วิดีโอ */
  basic_html?: string
}

/**
 * ข้อมูลหลังผ่าน normalizeApod() ใช้แสดงผลในหน้าเว็บ
 * ตัวอย่างข้อมูลจริงที่มีปัญหา: tests/fixtures/apod-2026-09-26.json
 */
export interface ApodNormalized extends Apod {
  /** ข้อมูลดิบจาก API (ก่อนทำความสะอาด) */
  raw: unknown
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
