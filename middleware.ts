import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient, type CookieOptions } from '@supabase/ssr';

// Mantém a sessão do Supabase renovada em todas as páginas.
export async function middleware(request: NextRequest) {
  // Se o Supabase devolveu o login pra página errada (ex.: "/?code=..."), manda pro callback terminar.
  const { pathname, searchParams } = request.nextUrl;
  if (pathname !== '/auth/callback' && (searchParams.has('code') || searchParams.has('error_description'))) {
    const to = request.nextUrl.clone();
    to.pathname = '/auth/callback';
    if (!to.searchParams.has('next')) to.searchParams.set('next', pathname === '/' ? '/lessons' : pathname);
    return NextResponse.redirect(to);
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(list: { name: string; value: string; options: CookieOptions }[]) {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  await supabase.auth.getUser();
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api/bot).*)'],
};
