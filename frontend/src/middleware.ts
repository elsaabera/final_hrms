import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  const { pathname } = request.nextUrl;

  // Define public paths that don't require authentication
  const publicPaths = ['/login', '/forgot-password'];

  // If the user is logged in and tries to access a public path, redirect to dashboard
  if (token && publicPaths.some((path) => pathname.startsWith(path))) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // If the user is not logged in and tries to access a protected path, redirect to login
  if (!token && !publicPaths.some((path) => pathname.startsWith(path))) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Otherwise, allow the request to proceed
  return NextResponse.next();
}

// This config specifies which paths the middleware should run on.
export const config = {
  /*
   * Match all request paths except for the ones starting with:
   * Match all request paths, including the root (`/`), except for the ones starting with:
   * - api (API routes)
   * - _next/static (static files)
   * - _next/image (image optimization files)
   * - favicon.ico (favicon file)
   * - login (the login page itself)
   * The middleware logic itself will handle whether to allow access to public paths like /login.
   */
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|login).*)'],
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};