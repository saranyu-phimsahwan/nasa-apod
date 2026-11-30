import { describe, expect, it } from 'vitest'
import fixture from './fixtures/apod-2026-09-26.json'
import type { Apod } from '../src/types/apod'
import { apodPageUrl, cleanExplanation, isGenericTitle, isPlaceholderImage, normalizeApod } from '../src/utils/apod'

describe('normalizeApod with real API response (2026-09-26)', () => {
  const n = normalizeApod(fixture as Apod)

  it('removes the "Tomorrow\'s picture" trailer and trailing tabs', () => {
    expect(n.explanation.endsWith('known as a supermoon.')).toBe(true)
    expect(n.explanation).not.toMatch(/Tomorrow|\t/)
    expect(n.tomorrow).toBe('open space')
  })

  it('detects the NASA logo used instead of the real image', () => {
    expect(n.isPlaceholderImage).toBe(true)
    expect(n.isGenericTitle).toBe(true)
    expect(n.hasDataIssue).toBe(true)
  })

  it('keeps the raw data and builds the original page link', () => {
    expect(n.raw).toEqual(fixture)
    expect(n.pageUrl).toBe('https://apod.nasa.gov/apod/ap260926.html')
    expect(n.copyright).toBeUndefined()
  })
})

describe('apod helpers', () => {
  it('cleans spacing and missing spaces after periods', () => {
    expect(cleanExplanation('One.Two  three\t').text).toBe('One. Two three')
    expect(cleanExplanation('Value is 3.14 here.').text).toBe('Value is 3.14 here.')
  })
  it('does not flag normal images or titles', () => {
    expect(isPlaceholderImage('https://apod.nasa.gov/apod/image/2209/x.jpg')).toBe(false)
    expect(isGenericTitle('The Moon Visits the Pleiades')).toBe(false)
  })
  it('builds page urls', () => {
    expect(apodPageUrl('1995-06-16')).toBe('https://apod.nasa.gov/apod/ap950616.html')
  })
})
