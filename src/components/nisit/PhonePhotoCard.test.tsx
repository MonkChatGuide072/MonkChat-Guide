import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PhonePhotoCard } from './PhonePhotoCard'
const props = { visitor: 'Alexandra', monk: 'Phra Ananda', date: '2026-11-30', message: 'Thank you for sharing a peaceful moment.', palette: 'garden' as const, isEnglish: false }
const originalShow = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'showModal')
const originalClose = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, 'close')
beforeEach(() => {
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', { configurable:true, value:vi.fn(function (this: HTMLDialogElement) { this.setAttribute('open', '') }) })
  Object.defineProperty(HTMLDialogElement.prototype, 'close', { configurable:true, value:vi.fn(function (this: HTMLDialogElement) { this.removeAttribute('open') }) })
})
afterEach(() => {
  cleanup(); vi.restoreAllMocks()
  for (const [key, descriptor] of [['showModal', originalShow], ['close', originalClose]] as const) {
    if (descriptor) Object.defineProperty(HTMLDialogElement.prototype, key, descriptor)
    else Reflect.deleteProperty(HTMLDialogElement.prototype, key)
  }
  document.body.style.overflow = ''
})
describe('phone photo presentation', () => {
  it('opens without Fullscreen API support, presents the personalized card and returns focus on closing', () => {
    document.body.style.overflow = 'auto'
    render(<PhonePhotoCard {...props} />)
    const trigger = screen.getByRole('button', {name:'แสดงการ์ดเต็มจอเพื่อถ่ายภาพ'})
    fireEvent.click(trigger)
    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveTextContent('Alexandra')
    expect(dialog).toHaveTextContent('Guided by Phra Ananda')
    expect(dialog).toHaveTextContent(props.message)
    expect(document.body.style.overflow).toBe('hidden')
    fireEvent.click(screen.getByRole('button',{name:'ปิดการ์ดเต็มจอ'}))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(document.body.style.overflow).toBe('auto')
    expect(trigger).toHaveFocus()
    document.body.style.overflow = ''
  })
  it('handles Escape/cancel and displays untrusted names as text', () => {
    const {container} = render(<PhonePhotoCard {...props} visitor="<script>test</script>" isEnglish />)
    fireEvent.click(screen.getByRole('button',{name:'Show full-screen for a photo'}))
    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveTextContent('<script>test</script>')
    expect(dialog.querySelector('script')).toBeNull()
    expect(container.querySelector('dialog')).toBeNull()
    fireEvent(dialog, new Event('cancel', {cancelable:true}))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
