import { afterEach, describe, expect, it, vi } from 'vitest'
import { registerAppUpdates } from './registerAppUpdates'
const mock = vi.hoisted(() => ({ register: vi.fn() }))
vi.mock('virtual:pwa-register', () => ({ registerSW: mock.register }))
afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); mock.register.mockReset() })
describe('app release updates', () => {
  it('checks on opening and returning online, tolerates failures, and does not repeatedly check offline', async () => {
    vi.useFakeTimers()
    let online = true
    vi.spyOn(navigator, 'onLine', 'get').mockImplementation(() => online)
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible')
    const listeners: Record<string, EventListener> = {}
    vi.spyOn(window, 'addEventListener').mockImplementation((name, listener) => { listeners[name] = listener as EventListener })
    vi.spyOn(document, 'addEventListener').mockImplementation((name, listener) => { listeners[name] = listener as EventListener })
    const update = vi.fn().mockResolvedValue(undefined)
    registerAppUpdates()
    const options = mock.register.mock.calls[0][0]
    expect(options.immediate).toBe(true)
    options.onRegisteredSW('/sw.js', { update })
    await vi.advanceTimersByTimeAsync(0)
    expect(update).toHaveBeenCalledTimes(1)
    online = false
    listeners.online(new Event('online'))
    await vi.advanceTimersByTimeAsync(60_000)
    expect(update).toHaveBeenCalledTimes(1)
    online = true
    update.mockRejectedValueOnce(new Error('network unavailable'))
    listeners.pageshow(new Event('pageshow'))
    await vi.advanceTimersByTimeAsync(0)
    listeners.visibilitychange(new Event('visibilitychange'))
    await vi.advanceTimersByTimeAsync(0)
    expect(update).toHaveBeenCalledTimes(3)
  })
})
