import { describe, expect, it } from 'vitest'
import { onRequest } from '../functions/_middleware.js'
describe('page freshness headers', () => {
  it('revalidates page HTML while preserving its social preview, status and headers', async () => {
    const response = new Response('<title>Monk Chat</title>', { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Test': 'preserved' } })
    const result = await onRequest({ next: async () => response })
    expect(result.headers.get('Cache-Control')).toBe('no-cache, must-revalidate')
    expect(result.headers.get('X-Test')).toBe('preserved')
    expect(await result.text()).toBe('<title>Monk Chat</title>')
  })
  it('keeps API security and asset caching policies intact', async () => {
    const response = new Response('{}', { status: 401, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })
    const result = await onRequest({ next: async () => response })
    expect(result).toBe(response)
    expect(result.status).toBe(401)
    expect(result.headers.get('Cache-Control')).toBe('no-store')
  })
})
