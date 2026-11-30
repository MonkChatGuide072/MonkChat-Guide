import { useState } from 'react'

function ReadingControl({ reading }: { reading: string }) {
  const [open, setOpen] = useState(false)
  return <div className="thai-reading-cue">
    <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}
      className="min-h-8 cursor-pointer rounded-lg border border-brand-border px-2.5 py-1 text-xs font-medium text-brand-maroon hover:bg-brand-gold-soft">
      {open ? 'ซ่อนคำอ่าน' : 'แสดงคำอ่าน'}
    </button>
    {open && <p data-reading lang="th" className="mt-1 text-xs leading-6 text-brand-terracotta">{reading}</p>}
  </div>
}

/** Switching to EN removes Thai cues; returning to TH starts with each cue closed. */
export function ThaiReadingCue({ reading, isEnglish }: { reading: string; isEnglish: boolean }) {
  return isEnglish ? null : <ReadingControl reading={reading} />
}
