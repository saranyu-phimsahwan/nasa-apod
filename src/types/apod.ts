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

/** รูปแบบ error ที่ API ตอบกลับ */
export interface ApodErrorBody {
  code?: number
  msg?: string
  error?: { code?: string; message?: string }
}
