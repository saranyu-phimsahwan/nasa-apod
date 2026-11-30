import { describe, expect, it } from 'vitest'
import { isDirectVideo, thumbnailOf, toEmbedUrl, youtubeId } from '../src/utils/media'
import type { Apod } from '../src/types/apod'

const base: Apod = {
  date: '2022-09-01', title: 't', explanation: 'e', url: '', media_type: 'image', service_version: 'v1',
}

describe('media helpers', () => {
  it('converts YouTube links to embed links', () => {
    expect(toEmbedUrl('https://www.youtube.com/watch?v=abc123XYZ')).toBe('https://www.youtube.com/embed/abc123XYZ')
    expect(toEmbedUrl('https://youtu.be/abc123XYZ')).toBe('https://www.youtube.com/embed/abc123XYZ')
    expect(toEmbedUrl('https://www.youtube.com/embed/abc123XYZ?rel=0')).toBe('https://www.youtube.com/embed/abc123XYZ?rel=0')
  })
  it('extracts YouTube ids', () => {
    expect(youtubeId('https://www.youtube.com/embed/abc123XYZ?rel=0')).toBe('abc123XYZ')
    expect(youtubeId('https://example.com/x.jpg')).toBeNull()
  })
  it('picks a thumbnail', () => {
    expect(thumbnailOf({ ...base, url: 'https://x/img.jpg' })).toBe('https://x/img.jpg')
    expect(thumbnailOf({ ...base, media_type: 'video', url: 'https://x', thumbnail_url: 'https://x/t.jpg' })).toBe('https://x/t.jpg')
    expect(thumbnailOf({ ...base, media_type: 'video', url: 'https://www.youtube.com/embed/abc123XYZ' }))
      .toBe('https://img.youtube.com/vi/abc123XYZ/hqdefault.jpg')
    expect(thumbnailOf({ ...base, media_type: 'other', url: 'https://x' })).toBeNull()
  })
  it('detects direct video files', () => {
    expect(isDirectVideo('https://apod.nasa.gov/a.mp4')).toBe(true)
    expect(isDirectVideo('https://youtube.com/embed/x')).toBe(false)
  })
})
