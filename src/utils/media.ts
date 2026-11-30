import type { Apod } from '../types/apod'

/** แปลงลิงก์ YouTube/Vimeo ให้เป็นลิงก์ embed ที่ใส่ใน iframe ได้ */
export function toEmbedUrl(url: string): string {
  try {
    const u = new URL(url)
    if (u.hostname.includes('youtube.com')) {
      if (u.pathname.startsWith('/embed/')) return url
      const id = u.searchParams.get('v')
      if (id) return `https://www.youtube.com/embed/${id}`
    }
    if (u.hostname === 'youtu.be') {
      return `https://www.youtube.com/embed${u.pathname}`
    }
    if (u.hostname === 'vimeo.com') {
      return `https://player.vimeo.com/video${u.pathname}`
    }
  } catch {
    /* ไม่ใช่ URL ที่ถูกต้อง: คืนค่าเดิม */
  }
  return url
}

/** ดึง YouTube video id (ถ้ามี) */
export function youtubeId(url: string): string | null {
  const m = url.match(/(?:youtube\.com\/(?:embed\/|watch\?v=)|youtu\.be\/)([\w-]{6,})/)
  return m ? m[1] : null
}

/** รูปย่อสำหรับแสดงในการ์ด (วิดีโอใช้ thumbnail) */
export function thumbnailOf(apod: Apod): string | null {
  if (apod.media_type === 'image') return apod.url
  if (apod.thumbnail_url) return apod.thumbnail_url
  const yt = youtubeId(apod.url)
  if (yt) return `https://img.youtube.com/vi/${yt}/hqdefault.jpg`
  return null
}

/** ลิงก์นี้เป็นไฟล์วิดีโอตรง (mp4/webm) หรือไม่ */
export function isDirectVideo(url: string): boolean {
  return /\.(mp4|webm|ogg)(\?.*)?$/i.test(url)
}
