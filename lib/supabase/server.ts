import 'server-only'
import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'

/* Cliente de Supabase para componentes de servidor, acciones y rutas.
   Lee y escribe la sesión en las cookies de la petición. */
export async function supabaseServidor() {
  const almacen = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => almacen.getAll(),
        setAll: (lista) => {
          try {
            lista.forEach(({ name, value, options }) => almacen.set(name, value, options))
          } catch {
            /* Desde un componente de servidor no se pueden escribir cookies; el proxy renueva la sesión. */
          }
        },
      },
    },
  )
}
