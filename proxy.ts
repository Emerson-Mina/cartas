import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'

/* Renueva la sesión de Supabase en cada petición y protege el panel.
   Es solo un chequeo rápido: el panel vuelve a revisar el usuario en el servidor. */
export async function proxy(request: NextRequest) {
  let respuesta = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (lista, encabezados) => {
          lista.forEach(({ name, value }) => request.cookies.set(name, value))
          respuesta = NextResponse.next({ request })
          lista.forEach(({ name, value, options }) => respuesta.cookies.set(name, value, options))
          Object.entries(encabezados ?? {}).forEach(([k, v]) => respuesta.headers.set(k, String(v)))
        },
      },
    },
  )

  const { data } = await supabase.auth.getClaims()
  const conSesion = !!data?.claims
  const ruta = request.nextUrl.pathname

  if (!conSesion && (ruta.startsWith('/panel') || ruta.startsWith('/admin'))) {
    const url = request.nextUrl.clone()
    url.pathname = '/ingresar'
    url.search = ''
    return NextResponse.redirect(url)
  }
  if (conSesion && (ruta === '/ingresar' || ruta === '/registro')) {
    const url = request.nextUrl.clone()
    url.pathname = '/panel'
    url.search = ''
    return NextResponse.redirect(url)
  }
  return respuesta
}

export const config = {
  matcher: ['/panel/:path*', '/admin/:path*', '/ingresar', '/registro'],
}
