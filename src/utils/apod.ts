import type { Apod, ApodNormalized } from '../types/apod'

/**
 * ทำความสะอาดคำอธิบายจาก API
 * - ตัดส่วนท้าย "Tomorrow's picture: ..." ที่ติดมาจากหน้าเว็บ APOD
 * - ตัด tab / ช่องว่างเกิน และเติมช่องว่างหลังจุดที่ติดกับประโยคถัดไป
 */
export function cleanExplanation(text: string): { text: string; tomorrow?: string } {
  let s = text ?? ''
  let tomorrow: string | undefined
  const m = s.match(/Tomorrow['’]?s picture:\s*([\s\S]*)$/i)
  if (m && m.index !== undefined) {
    tomorrow = m[1].replace(/\s+/g, ' ').trim() || undefined
    s = s.slice(0, m.index)
  }
  s = s
    .replace(/\s+/g, ' ')
    .replace(/([a-z0-9)])\.([A-Z])/g, '$1. $2')
    .trim()
  return { text: s, tomorrow }
}

/**
 * ตรวจว่า URL เป็นรูปสำรอง/โลโก้ แทนรูปจริงหรือไม่
 * (บางวัน API ส่งโลโก้ NASA จาก science.nasa.gov มาแทนภาพของวันนั้น)
 */
export function isPlaceholderImage(url?: string): boolean {
  if (!url) return false
  return /nasa-logo|\/themes\/nasa-child\/assets\/images\//i.test(url)
}

/** หัวข้อทั่วไปที่ไม่ใช่ชื่อภาพจริง */
export function isGenericTitle(title?: string): boolean {
  return !title || /^(NASA Science|NASA|APOD)$/i.test(title.trim())
}

/** ลิงก์หน้าเว็บต้นฉบับของ APOD วันนั้น เช่น https://apod.nasa.gov/apod/ap260926.html */
export function apodPageUrl(date: string): string {
  const [y, m, d] = date.split('-')
  return `https://apod.nasa.gov/apod/ap${y.slice(2)}${m}${d}.html`
}

/** แปลงข้อมูลดิบจาก API เป็นข้อมูลที่พร้อมแสดงผล */
/** original: ข้อมูลดิบที่จะแสดงเป็น raw JSON (ค่าเริ่มต้นคือ raw เอง) */
export function normalizeApod(raw: Apod, original: unknown = raw): ApodNormalized {
  const { text, tomorrow } = cleanExplanation(raw.explanation)
  const placeholder = isPlaceholderImage(raw.url) || isPlaceholderImage(raw.hdurl)
  const genericTitle = isGenericTitle(raw.title)
  return {
    ...raw,
    title: raw.title?.trim() || 'ไม่มีชื่อเรื่อง',
    copyright: raw.copyright?.replace(/\s+/g, ' ').trim() || undefined,
    explanation: text,
    raw: original,
    tomorrow,
    pageUrl: raw.permalink || apodPageUrl(raw.date),
    isPlaceholderImage: placeholder,
    isGenericTitle: genericTitle,
    hasDataIssue: placeholder || genericTitle,
  }
}
