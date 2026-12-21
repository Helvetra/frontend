import { describe, expect, it } from 'vitest'
import { analyticsUrl } from '../app/utils/analyticsUrl'

const ORIGIN = 'https://helvetra.ch'

describe('analyticsUrl', () => {
  it('removes the verification token', () => {
    expect(analyticsUrl('/verify-email?token=abc123', ORIGIN)).toBe('https://helvetra.ch/verify-email')
  })

  it('keeps ordinary parameters and drops only the sensitive ones', () => {
    expect(analyticsUrl('/de/pricing?mtm_campaign=x&reset_token=y&lang=fr', ORIGIN))
      .toBe('https://helvetra.ch/de/pricing?mtm_campaign=x&lang=fr')
  })

  it('handles absolute addresses and removes the fragment', () => {
    expect(analyticsUrl('https://helvetra.ch/a?Code=1#access_token=2', ORIGIN)).toBe('https://helvetra.ch/a')
  })

  it('leaves a plain path unchanged', () => {
    expect(analyticsUrl('/news', ORIGIN)).toBe('https://helvetra.ch/news')
  })
})
