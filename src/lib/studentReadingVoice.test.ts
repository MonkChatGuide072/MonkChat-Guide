import { describe, expect, it, vi } from 'vitest'
import { applyStudentReadingVoice, selectStudentReadingVoice } from './studentReadingVoice'

const voice = (name: string, lang = 'en-US', isDefault = false) =>
  ({ name, lang, default: isDefault, voiceURI: name, localService: true }) as SpeechSynthesisVoice

describe('student reading voice preference', () => {
  it('chooses a named male voice ahead of a female system default', () => {
    const david = voice('Microsoft David - English (United States)')
    expect(selectStudentReadingVoice([voice('Samantha', 'en-US', true), david])).toBe(david)
  })
  it('keeps a male English voice even when its accent differs from en-US', () => {
    const male = voice('Google UK English Male', 'en-GB')
    expect(selectStudentReadingVoice([voice('Google UK English Female', 'en-GB', true), male])).toBe(male)
  })
  it('does not interpret female as male, or select a voice in another language', () => {
    const fallback = voice('Samantha', 'en-US', true)
    expect(selectStudentReadingVoice([voice('Female voice', 'en-GB'), voice('David', 'de-DE'), fallback])).toBe(fallback)
  })
  it('uses natural male speech when available and leaves the input order intact', () => {
    const voices = [voice('Microsoft David'), voice('Microsoft Guy Online (Natural)')]
    expect(selectStudentReadingVoice(voices)).toBe(voices[1])
    expect(voices[0].name).toBe('Microsoft David')
  })
  it('reads the current voice list on every request and preserves rate and pitch', () => {
    const david = voice('Daniel', 'en-GB')
    const previous = Object.getOwnPropertyDescriptor(window, 'speechSynthesis')
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { getVoices: vi.fn().mockReturnValueOnce([]).mockReturnValueOnce([david]) } })
    try {
      const utterance = { lang: 'en-US', rate: 0.9, pitch: 1 } as SpeechSynthesisUtterance
      applyStudentReadingVoice(utterance)
      expect(utterance.voice).toBeUndefined()
      applyStudentReadingVoice(utterance)
      expect(utterance.voice).toBe(david)
      expect(utterance.lang).toBe('en-GB')
      expect(utterance.rate).toBe(0.9)
      expect(utterance.pitch).toBe(1)
    } finally {
      if (previous) Object.defineProperty(window, 'speechSynthesis', previous)
      else Reflect.deleteProperty(window, 'speechSynthesis')
    }
  })
  it('allows the browser fallback when English voices are not available', () => {
    expect(selectStudentReadingVoice([])).toBeUndefined()
    expect(selectStudentReadingVoice([voice('Thai voice', 'th-TH')])).toBeUndefined()
  })
})
