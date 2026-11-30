import { describe, expect, it } from 'vitest'
import image from './fixtures/wp-2026-11-30-image.json'
import video from './fixtures/wp-2026-10-28-video.json'
import type { WpApod } from '../src/types/apod'
import { normalizeApod } from '../src/utils/apod'
import { datesBetween } from '../src/utils/date'
import { dateToWpId, extractVideoUrl, htmlToText, normalizeWpItem, pickWpPage, resizeAsset, tidyPunctuation, wpRawForDisplay } from '../src/utils/wp'

describe('htmlToText', () => {
  it('strips tags and decodes entities', () => {
    expect(htmlToText('<a href="x">Zubuyer &amp; Kaolin</a>')).toBe('Zubuyer & Kaolin')
    expect(htmlToText('It&#8217;s <b>fine</b><br><br>ok&nbsp;now')).toBe('It’s fine ok now')
    expect(htmlToText(undefined)).toBe('')
    expect(htmlToText('bad &#99999999; entity')).toBe('bad &#99999999; entity')
  })
})

describe('wp helpers', () => {
  it('removes stray spaces around punctuation', () => {
    expect(tidyPunctuation('Beach in Oregon , USA . Highway ( US 101 ), while')).toBe('Beach in Oregon, USA. Highway (US 101), while')
  })
  it('builds the YYMMDD id', () => {
    expect(dateToWpId('2026-11-30')).toBe('261130')
    expect(dateToWpId('1995-06-16')).toBe('950616')
  })
  it('lists every day in a range', () => {
    expect(datesBetween('2026-02-27', '2026-03-02')).toEqual(['2026-02-27', '2026-02-28', '2026-03-01', '2026-03-02'])
  })
  it('resizes dynamicimage assets without upscaling', () => {
    const u = 'https://assets.science.nasa.gov/dynamicimage/assets/science/a.jpg?w=3200&h=4000&fit=clip'
    expect(resizeAsset(u, 600)).toBe('https://assets.science.nasa.gov/dynamicimage/assets/science/a.jpg?w=600&fit=clip')
    expect(resizeAsset(u.replace('w=3200&h=4000', 'w=400&h=500'), 600)).toContain('w=400')
    expect(resizeAsset('https://example.com/a.jpg', 600)).toBe('https://example.com/a.jpg')
  })
  it('extracts video urls', () => {
    expect(extractVideoUrl('<video><source src="https://x/a.mp4" type="video/mp4"></video>')).toBe('https://x/a.mp4')
    expect(extractVideoUrl('<iframe width="1" src="//www.youtube.com/embed/abc"></iframe>')).toBe(
      'https://www.youtube.com/embed/abc',
    )
    expect(extractVideoUrl('<p>nothing</p>')).toBeUndefined()
  })
})

describe('normalizeWpItem with real data', () => {
  it('maps an image day to the shape the UI uses', () => {
    const a = normalizeWpItem(image as WpApod)
    expect(a.media_type).toBe('image')
    expect(a.title).toBe('Supermoon Before Star Cluster')
    expect(a.hdurl).toBe(image.hdurl)
    expect(a.url).toMatch(/dynamicimage.*w=1200/)
    expect(a.thumbnail_url).toMatch(/w=600/)
    expect(a.copyright).toBe('Zubuyer Kaolin')
    expect(a.explanation).not.toMatch(/<|Explanation:/)
    expect(a.permalink).toMatch(/^https:\/\/science\.nasa\.gov\/image-article\//)
  })

  it('normalizeApod removes the Tomorrow trailer and links to the original page', () => {
    const n = normalizeApod(normalizeWpItem(image as WpApod), wpRawForDisplay(image as WpApod))
    expect(n.tomorrow).toBe('open space')
    expect(n.explanation).not.toMatch(/Tomorrow/)
    expect(n.hasDataIssue).toBe(false)
    expect(n.pageUrl).toBe(image.permalink)
    expect(n.raw).not.toHaveProperty('basic_html')
  })

  it('maps a video day: playable url from basic_html, poster as thumbnail', () => {
    const a = normalizeWpItem(video as WpApod)
    expect(a.media_type).toBe('video')
    expect(a.url).toMatch(/\.mp4$/)
    expect(a.thumbnail_url).toMatch(/dynamicimage/)
  })

  it('falls back to "other" when a video has no playable url', () => {
    const a = normalizeWpItem({ ...(video as WpApod), basic_html: '<html></html>' })
    expect(a.media_type).toBe('other')
    expect(a.url).toBe(video.permalink)
  })
})

describe('pickWpPage', () => {
  it('uses a single request of exactly len items when aligned', () => {
    expect(pickWpPage(0, 7)).toEqual({ perPage: 7, page: 1 })
    expect(pickWpPage(14, 7)).toEqual({ perPage: 7, page: 3 })
  })
  it('picks a per_page that keeps the whole window in one page', () => {
    for (const [offset, len] of [[3, 7], [20, 7], [100, 10], [4000, 10], [11, 8]]) {
      const { perPage, page } = pickWpPage(offset, len)
      expect(perPage).toBeGreaterThanOrEqual(len)
      expect(perPage).toBeLessThanOrEqual(25)
      expect(Math.floor(offset / perPage) + 1).toBe(page)
      expect(Math.floor((offset + len - 1) / perPage) + 1).toBe(page)
    }
  })
  it('clamps negative offsets (future dates) to the first page', () => {
    expect(pickWpPage(-3, 7).page).toBe(1)
  })
})
