// Page HTML may be personalized by social-preview functions; always revalidate it.
// Hashed JS/CSS and API response policies keep their existing caching behavior.
export const onRequest = async (context) => {
  const response = await context.next()
  if (!response.headers.get('content-type')?.includes('text/html')) return response
  const freshPage = new Response(response.body, response)
  freshPage.headers.set('Cache-Control', 'no-cache, must-revalidate')
  return freshPage
}
