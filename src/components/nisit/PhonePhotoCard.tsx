import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { PostcardGarden } from './PostcardGarden'
import { postcardPalettes, type PostcardPaletteId } from '../../content/thankYouPostcard'
import './PhonePhotoCard.css'

interface Props { visitor: string; monk: string; date: string; message: string; palette: PostcardPaletteId; isEnglish: boolean }
/** A responsive landscape presentation for holding a phone in a group photograph. */
export function PhonePhotoCard({ visitor, monk, date, message, palette, isEnglish }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const display = useRef<HTMLDivElement>(null)
  const enteredFullscreen = useRef(false)
  const [open, setOpen] = useState(false)
  const [controls, setControls] = useState(true)
  const p = postcardPalettes.find(item => item.id === palette) ?? postcardPalettes[0]
  function close() {
    enteredFullscreen.current = false
    if (document.fullscreenElement === display.current) void document.exitFullscreen?.().catch(() => {})
    dialog.current?.close()
    setOpen(false)
    trigger.current?.focus()
  }
  function show() {
    dialog.current?.showModal()
    setOpen(true)
    setControls(true)
    // Request during the tap. Unsupported mobile browsers still get the full-page dialog.
    void display.current?.requestFullscreen?.().catch(() => {})
  }
  useEffect(() => {
    if (!open) return
    const before = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const timer = window.setTimeout(() => setControls(false), 2400)
    const fullscreen = () => {
      if (document.fullscreenElement === display.current) enteredFullscreen.current = true
      else if (enteredFullscreen.current) close()
    }
    document.addEventListener('fullscreenchange', fullscreen)
    return () => {
      window.clearTimeout(timer)
      document.body.style.overflow = before
      document.removeEventListener('fullscreenchange', fullscreen)
    }
  }, [open])
  return <>
    <button ref={trigger} type="button" className="photo-card-open" onClick={show}>
      <span aria-hidden="true">⛶</span> {isEnglish ? 'Show full-screen for a photo' : 'แสดงการ์ดเต็มจอเพื่อถ่ายภาพ'}
    </button>
    {createPortal(<dialog ref={dialog} className="photo-card-dialog" aria-label={isEnglish ? 'Thank-you card for a photograph' : 'การ์ดขอบคุณสำหรับถือถ่ายภาพ'} onCancel={event => { event.preventDefault(); close() }}>
      <div ref={display} className="photo-card-display"><div className="photo-card-stage" style={{ '--photo-paper': p.paper, '--photo-ink': p.dark, '--photo-accent': p.accent, '--photo-sky': p.sky } as React.CSSProperties} onPointerDown={() => setControls(value => !value)}>
        <section className="photo-card-copy">
          <p className="photo-card-brand">AYUTTHAYA MONK CHAT</p>
          <h2>Thank you.</h2>
          <p className="photo-card-visitor" data-long-name={visitor.length > 36}>{visitor}</p>
          <p className="photo-card-message">{message}</p>
          <footer data-long-name={monk.length > 36}>{monk.trim() && <span>Guided by {monk.trim()}</span>}<span>Wat Mahathat, Ayutthaya · {date}</span></footer>
        </section>
        <div className="photo-card-garden"><PostcardGarden palette={palette} /><p>A little moment of peace.</p></div>
        <button type="button" className="photo-card-close" data-visible={controls} aria-label={isEnglish ? 'Close full-screen card' : 'ปิดการ์ดเต็มจอ'} onPointerDown={event => event.stopPropagation()} onClick={close}>×</button>
      </div></div>
    </dialog>, document.body)}
  </>
}
