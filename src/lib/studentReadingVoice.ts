/** Web Speech exposes no gender field. Prefer known male English voices by name;
 * keep a language-appropriate system fallback when the device has none. */
const maleEnglishName = /\b(male|david|mark|george|daniel|alex|fred|aaron|arthur|gordon|rishi|guy|ryan|christopher|andrew|brian)\b/i

export function selectStudentReadingVoice(voices: readonly SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  const english = voices.filter(voice => /^en(?:[-_]|$)/i.test(voice.lang))
  const male = english.filter(voice => maleEnglishName.test(voice.name))
  const candidates = male.length ? male : english
  const score = (voice: SpeechSynthesisVoice) =>
    (/natural|neural/i.test(voice.name) ? 20 : 0) +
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
