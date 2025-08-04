
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { auth } from '@/lib/auth';

import { i18n } from './i18n.config'

import { match as matchLocale } from '@formatjs/intl-localematcher'
import Negotiator from 'negotiator'

function getLocale(request: NextRequest): string | undefined {
  const negotiatorHeaders: Record<string, string> = {}
  request.headers.forEach((value, key) => (negotiatorHeaders[key] = value))

  // @ts-ignore locales are readonly
  const locales: string[] = i18n.locales
  const languages = new Negotiator({ headers: negotiatorHeaders }).languages()

  try {
    return matchLocale(languages, locales, i18n.defaultLocale)
  } catch (e) {
    // If an error occurs, fallback to the default locale
    return i18n.defaultLocale
  }
}

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  const session = await auth();

  // Debug logging
  console.log('Middleware:', { pathname, hasSession: !!session?.user, userId: session?.user?.id });

  // Check if the request is for an API route. If so, do nothing.
  if (pathname.startsWith('/api')) {
    return NextResponse.next()
  }

  // Redirect authenticated users from login/signup pages
  if (session?.user) {
    if (pathname.endsWith('/login') || pathname.endsWith('/signup')) {
      const locale = pathname.split('/')[1] || i18n.defaultLocale;
      console.log('Redirecting authenticated user to profile');
      return NextResponse.redirect(new URL(`/${locale}/profile`, request.url));
    }
  }

  // Check if there is any supported locale in the pathname
  const pathnameIsMissingLocale = i18n.locales.every(
    locale => !pathname.startsWith(`/${locale}/`) && pathname !== `/${locale}`
  )

  // Redirect if there is no locale
  if (pathnameIsMissingLocale) {
    const locale = getLocale(request)

    // e.g. incoming request is /products
    // The new URL is now /en-US/products
    return NextResponse.redirect(
      new URL(
        `/${locale}${pathname.startsWith('/') ? '' : '/'}${pathname}`,
        request.url
      )
    )
  }

  return NextResponse.next()
}

export const config = {
  // Matcher ignoring `/_next/` and other static files.
  // API routes are handled explicitly above.
  matcher: [
    '/((?!_next/static|_next/image|images|uploads|favicon.ico|sw.js|api/.*).*)',
  ],
}
