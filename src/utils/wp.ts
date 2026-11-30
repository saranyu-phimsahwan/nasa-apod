import type { Apod, WpApod } from '../types/apod'

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }

/** แปลง HTML เป็นข้อความธรรมดา (ไม่ใช้ DOM เพื่อให้ทดสอบใน node ได้) */
export function htmlToText(html?: string | null): string {
  if (!html) return ''
  return html
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/p>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e: string) => {
      if (e[0] === '#') {
        const code = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)
        try {
          return String.fromCodePoint(code)
        } catch {
          return m
        }
      }
      return ENTITIES[e.toLowerCase()] ?? m
    })
    .replace(/\s+/g, ' ')
    .trim()
}

/** ต้นทางมีช่องว่างเกินรอบลิงก์ เช่น "Oregon , USA ." และ "( US 101 )" */
export function tidyPunctuation(text: string): string {
  return text.replace(/\s+([,.;:!?)])/g, '$1').replace(/\(\s+/g, '(')
}

/** 'YYYY-MM-DD' -> 'YYMMDD' (รหัสวันที่ที่ใช้ใน /apod-basic/{id}) */
export function dateToWpId(date: string): string {
  return date.slice(2).replace(/-/g, '')
}

/** จำนวนรายการสูงสุดต่อหน้าที่ /apod-basic รองรับ */
export const WP_MAX_PER_PAGE = 25

/**
 * เลือก per_page/page สำหรับช่วงที่เริ่มที่ลำดับ offset (นับจากวันล่าสุด=0) ยาว len รายการ
 * เลือก per_page น้อยที่สุด (>= len) ที่ทำให้ทั้งช่วงอยู่ในหน้าเดียว เพื่อไม่ดึงเกินจำเป็น
 * ถ้าไม่มีขนาดที่พอดี ใช้ขนาดสูงสุด (อาจต้องดึงหลายหน้า)
 */
export function pickWpPage(offset: number, len: number): { perPage: number; page: number } {
  const o = Math.max(0, offset)
  for (let k = len; k <= WP_MAX_PER_PAGE; k++) {
    if (Math.floor(o / k) === Math.floor((o + len - 1) / k)) return { perPage: k, page: Math.floor(o / k) + 1 }
  }
  return { perPage: WP_MAX_PER_PAGE, page: Math.floor(o / WP_MAX_PER_PAGE) + 1 }
}

/**
 * ย่อขนาดรูปจาก assets.science.nasa.gov (dynamicimage) ด้วยพารามิเตอร์ ?w=
 * ไม่ขยายใหญ่กว่ารูปเดิม และคืนค่าเดิมถ้าไม่ใช่ URL ของบริการนี้
 */
export function resizeAsset(url: string, width: number): string {
  try {
    const u = new URL(url)
    if (!u.pathname.includes('/dynamicimage/')) return url
    const original = Number(u.searchParams.get('w'))
    if (original && original <= width) return url
    u.searchParams.set('w', String(width))
    u.searchParams.delete('h')
    u.searchParams.set('fit', 'clip')
    return u.toString()
  } catch {
    return url
  }
}

/** ดึง URL วิดีโอ (<source src> หรือ <iframe src>) จาก basic_html */
export function extractVideoUrl(html?: string): string | undefined {
  if (!html) return undefined
  const src =
    html.match(/<(?:source|video)\b[^>]*\bsrc=["']([^"']+)["']/i)?.[1] ??
    html.match(/<iframe\b[^>]*\bsrc=["']([^"']+)["']/i)?.[1]
  if (!src) return undefined
  return src.startsWith('//') ? `https:${src}` : src
}

/** แปลงข้อมูลจาก apod-basic ให้อยู่ในรูปแบบ Apod เดิมที่ UI ใช้ */
export function normalizeWpItem(item: WpApod): Apod {
  const explanation = tidyPunctuation(htmlToText(item.explanation).replace(/^Explanation:\s*/i, ''))
  const base = {
    date: item.date,
    title: htmlToText(item.title),
    explanation,
    copyright: htmlToText(item.copyright) || undefined,
    alt: item.alt?.trim() || undefined,
    permalink: item.permalink || item.url || undefined,
    service_version: 'science.nasa.gov wp-json/apod-basic',
  }
  const page = base.permalink ?? ''
  const hd = item.hdurl || undefined

  if (item.media_type === 'image' && hd) {
    return {
      ...base,
      media_type: 'image',
      url: resizeAsset(hd, 1200),
      hdurl: hd,
      thumbnail_url: resizeAsset(hd, 600),
    }
  }

  if (item.media_type === 'video') {
    const video = extractVideoUrl(item.basic_html)
    return {
      ...base,
      media_type: video ? 'video' : 'other',
      url: video ?? page,
      thumbnail_url: hd ? resizeAsset(hd, 600) : undefined,
    }
  }

  return { ...base, media_type: item.media_type || 'other', url: page }
}

/** ข้อมูลดิบที่แสดงในหน้ารายละเอียด (ตัด basic_html ที่ยาวมากออก) */
export function wpRawForDisplay(item: WpApod): Omit<WpApod, 'basic_html'> {
  const { basic_html: _omit, ...rest } = item
  return rest
}
