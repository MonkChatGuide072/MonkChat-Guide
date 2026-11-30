/** Web Speech exposes no gender field. Prefer known male English voices by name;
 * keep a language-appropriate system fallback when the device has none. */
const maleEnglishName = /\b(male|david|mark|george|daniel|alex|fred|aaron|arthur|gordon|rishi|guy|ryan|christopher|andrew|brian|oliver|thomas|nathan|evan|reed|eddy)\b/i

export function selectStudentReadingVoice(voices: readonly SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  const english = voices.filter(voice => /^en(?:[-_]|$)/i.test(voice.lang))
  const male = english.filter(voice => maleEnglishName.test(voice.name))
  const candidates = male.length ? male : english
  const score = (voice: SpeechSynthesisVoice) =>
    (/natural|neural|enhanced|premium/i.test(voice.name) ? 20 : 0) +
    (/^en[-_]US$/i.test(voice.lang) ? 10 : 0) +
    (voice.default ? 5 : 0) + (voice.localService ? 1 : 0)
  return [...candidates].sort((a, b) => score(b) - score(a))[0]
}

export function applyStudentReadingVoice(utterance: SpeechSynthesisUtterance): void {
  const voice = selectStudentReadingVoice(window.speechSynthesis.getVoices?.() ?? [])
  if (voice) {
    utterance.voice = voice
    utterance.lang = voice.lang
  }
}


/** Keep complete sentences and their punctuation together; let the voice phrase commas naturally. */
export function studentReadingSentences(text: string): string[] {
  const paragraphs = text.trim().split(/\n\s*\n/).filter(Boolean)
  if (typeof Intl.Segmenter !== 'function') return paragraphs.map(part => part.replace(/\s+/g, ' ').trim())
  const segmenter = new Intl.Segmenter('en', { granularity: 'sentence' })
  const result: string[] = []
  for (const paragraph of paragraphs) {
    const parts = Array.from(segmenter.segment(paragraph.replace(/\s+/g, ' ')), item => item.segment.trim()).filter(Boolean)
    for (const part of parts) {
      const previous = result.at(-1)
      if (previous && /\b(?:Mr|Mrs|Ms|Dr|Prof|Ven|St|e\.g|i\.e)\.$/i.test(previous)) result[result.length - 1] += ' ' + part
      else result.push(part)
    }
  }
  return result
}

let generation = 0
// Retain queued utterances until completion (some mobile engines otherwise lose event callbacks).
let currentReading: SpeechSynthesisUtterance[] = []
export function cancelStudentReading() {
  generation++
  currentReading = []
  window.speechSynthesis?.cancel()
}

export function speakStudentEnglish(text: string, callbacks: { onEnd?: () => void; onError?: () => void } = {}): boolean {
  if (typeof window === 'undefined' || !window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') return false
  const sentences = studentReadingSentences(text)
  if (!sentences.length) return false
  cancelStudentReading()
  const token = generation
  const selectedVoice = selectStudentReadingVoice(window.speechSynthesis.getVoices?.() ?? [])
  try {
    currentReading = sentences.map((sentence, index) => {
      const utterance = new SpeechSynthesisUtterance(sentence)
      utterance.lang = selectedVoice?.lang ?? 'en-US'
      if (selectedVoice) utterance.voice = selectedVoice
      utterance.rate = sentence.split(/\s+/).length <= 5 ? 0.9 : 0.88
      utterance.pitch = 1
      utterance.volume = 1
      utterance.onend = () => {
        if (token !== generation || index !== sentences.length - 1) return
        currentReading = []
        callbacks.onEnd?.()
      }
      utterance.onerror = () => {
        if (token !== generation) return
        cancelStudentReading()
        callbacks.onError?.()
      }
      return utterance
    })
    // Queue during the user's tap; no delayed speak calls that can lose mobile user activation.
    for (const utterance of currentReading) window.speechSynthesis.speak(utterance)
    return true
  } catch {
    cancelStudentReading()
    callbacks.onError?.()
    return false
  }
}
