import { registerSW } from 'virtual:pwa-register'

/** Keep the installed PWA current when opening a QR link or returning to a tab. */
export function registerAppUpdates() {
  registerSW({
    immediate: true,
    onRegisteredSW(_url, registration) {
      if (!registration) return
      let pending = false
      const check = async () => {
        if (pending || !navigator.onLine || document.visibilityState === 'hidden') return
        pending = true
        try { await registration.update() } catch { /* Offline use keeps its existing cached pages. */ }
        finally { pending = false }
      }
      void check()
      window.addEventListener('pageshow', check)
      window.addEventListener('online', check)
      document.addEventListener('visibilitychange', check)
      window.setInterval(check, 60_000)
    },
  })
}
