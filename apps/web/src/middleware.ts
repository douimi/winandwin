import { NextRequest, NextResponse } from 'next/server'

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Check for session cookie existence first (fast check)
  const sessionToken =
    request.cookies.get('better-auth.session_token') ||
    request.cookies.get('better-auth.session_data') ||
    request.cookies.get('__Secure-better-auth.session_token')

  if (!sessionToken) {
    const signInUrl = new URL('/sign-in', request.url)
    signInUrl.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(signInUrl)
  }

  // Validate session by checking the session_data cookie which contains expiry
  // (its own top-level expiresAt is only the 5-minute life of that cached copy)
  const sessionData = request.cookies.get('better-auth.session_data')
  if (sessionData?.value) {
    try {
      const decoded = JSON.parse(atob(sessionData.value.split('.')[0] || '{}'))
      const expiresAt = decoded?.session?.session?.expiresAt
      if (expiresAt && new Date(expiresAt) < new Date()) {
        // Session expired — clear cookies and redirect
        const signInUrl = new URL('/sign-in', request.url)
        signInUrl.searchParams.set('callbackUrl', pathname)
        const response = NextResponse.redirect(signInUrl)
        response.cookies.delete('better-auth.session_token')
        response.cookies.delete('better-auth.session_data')
        return response
      }
    } catch {
      // Can't parse — let the server-side auth handle validation
    }
  }

  return NextResponse.next()
}

// Only the authenticated surfaces need a session. Everything else — the
// landing page, city-specific landings, legal pages (privacy, terms,
// confidentiality), auth pages, validate, API routes, static assets — is public
// or checks access itself: the middleware doesn't even run there. Listing what
// is protected (rather than an ever-growing allowlist) means new marketing
// pages ship without ever having to touch this file again.
export const config = {
  matcher: ['/dashboard/:path*', '/admin/:path*', '/onboarding/:path*'],
}
