import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { describe, expect, it, vi } from 'vitest'
const code = readFileSync('public/app-release-refresh.js', 'utf8')
describe('legacy PWA migration', () => {
  it('reopens same-origin old tabs after claiming them, without waiting on navigation', async () => {
    let activate
    const navigate = vi.fn(() => new Promise(() => {}))
    const external = vi.fn()
    const claim = vi.fn(async () => {})
    const clients = { claim, matchAll: vi.fn(async () => [
      { url: 'https://monkchat-guide.pages.dev/nisit?tab=cards', navigate },
      { url: 'https://example.com/', navigate: external },
    ]) }
    runInNewContext(code, { URL, self: { location: { origin: 'https://monkchat-guide.pages.dev' }, clients, addEventListener: (_name, handler) => { activate = handler } } })
    let finished
    activate({ waitUntil: (promise) => { finished = promise } })
    await finished
    expect(claim).toHaveBeenCalledTimes(1)
    expect(clients.matchAll).toHaveBeenCalledWith({ type: 'window' })
    expect(navigate).toHaveBeenCalledWith('https://monkchat-guide.pages.dev/nisit?tab=cards')
    expect(external).not.toHaveBeenCalled()
  })
  it('tolerates a tab closing before its navigation completes', async () => {
    let activate
    runInNewContext(code, { URL, self: { location: { origin: 'https://monkchat-guide.pages.dev' }, clients: {
      claim: async () => {}, matchAll: async () => [{ url: 'https://monkchat-guide.pages.dev/', navigate: async () => { throw new Error('closed') } }],
    }, addEventListener: (_name, handler) => { activate = handler } } })
    let finished
    activate({ waitUntil: promise => { finished = promise } })
    await finished
  })
})
