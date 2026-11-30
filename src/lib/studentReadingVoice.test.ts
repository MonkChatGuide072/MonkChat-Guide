import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { applyStudentReadingVoice, selectStudentReadingVoice, studentReadingSentences, speakStudentEnglish, cancelStudentReading } from './studentReadingVoice'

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


describe('gentle sentence reading', () => {
  const synth = { speak: vi.fn(), cancel: vi.fn(), getVoices: vi.fn() }
  let previous: PropertyDescriptor | undefined
  beforeEach(() => {
    previous = Object.getOwnPropertyDescriptor(window, 'speechSynthesis')
    Object.defineProperty(window, 'speechSynthesis', { configurable:true, value:synth })
    synth.speak.mockReset(); synth.cancel.mockReset(); synth.getVoices.mockReturnValue([voice('Microsoft Guy Online (Natural)')])
    vi.stubGlobal('SpeechSynthesisUtterance', class { text: string; constructor(text: string) { this.text = text } })
  })
  afterEach(() => {
    cancelStudentReading(); vi.unstubAllGlobals()
    if (previous) Object.defineProperty(window, 'speechSynthesis', previous)
    else Reflect.deleteProperty(window, 'speechSynthesis')
  })
  it('preserves clause punctuation and honorifics instead of chopping words or commas', () => {
    expect(studentReadingSentences('Dr. Smith, please sit comfortably. Close your eyes gently.')).toEqual([
      'Dr. Smith, please sit comfortably.', 'Close your eyes gently.',
    ])
    expect(studentReadingSentences('Take 2.5 minutes.\n\nThen relax.')).toEqual(['Take 2.5 minutes.', 'Then relax.'])
  })
  it('queues a stable male voice at a calm rate, and finishes only after the last sentence', () => {
    const end = vi.fn()
    expect(speakStudentEnglish('Please sit comfortably with your back straight. Close your eyes gently.', {onEnd:end})).toBe(true)
    expect(synth.speak).toHaveBeenCalledTimes(2)
    const first = synth.speak.mock.calls[0][0], last = synth.speak.mock.calls[1][0]
    expect(first.voice.name).toBe('Microsoft Guy Online (Natural)')
    expect(first.rate).toBe(.88); expect(first.pitch).toBe(1)
    expect(first.voice).toBe(last.voice)
    first.onend(); expect(end).not.toHaveBeenCalled()
    last.onend(); expect(end).toHaveBeenCalledTimes(1)
  })
  it('ignores completion from a replaced reading and cancels remaining speech on error', () => {
    const oldEnd = vi.fn(), error = vi.fn(), newEnd = vi.fn()
    speakStudentEnglish('First sentence. Another sentence.', {onEnd:oldEnd})
    const stale = synth.speak.mock.calls[1][0]
    speakStudentEnglish('New reading.', {onError:error,onEnd:newEnd})
    stale.onend(); expect(oldEnd).not.toHaveBeenCalled()
    const current = synth.speak.mock.calls.at(-1)![0]
    current.onerror(); expect(error).toHaveBeenCalledTimes(1)
    current.onend(); expect(newEnd).not.toHaveBeenCalled()
  })
  it('keeps short vocabulary slightly quicker, and queues nothing for empty text', () => {
    expect(speakStudentEnglish('  ')).toBe(false)
    expect(synth.speak).not.toHaveBeenCalled()
    speakStudentEnglish('inner peace')
    expect(synth.speak.mock.calls[0][0].rate).toBe(.9)
  })
})
