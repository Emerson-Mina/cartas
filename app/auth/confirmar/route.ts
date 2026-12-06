import { NextResponse, type NextRequest } from 'next/server'
import type { EmailOtpType } from '@supabase/supabase-js'
import { supabaseServidor } from '@/lib/supabase/server'

/* Enlace del correo de confirmación: abre la sesión y lleva al panel. */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const supabase = await supabaseServidor()

  const code = searchParams.get('code')
  const tokenHash = searchParams.get('token_hash')
  const tipo = searchParams.get('type') as EmailOtpType | null

  const { error } = code
    ? await supabase.auth.exchangeCodeForSession(code)
    : tokenHash && tipo
      ? await supabase.auth.verifyOtp({ token_hash: tokenHash, type: tipo })
      : { error: new Error('Enlace incompleto') }

  return NextResponse.redirect(new URL(error ? '/ingresar?error=enlace' : '/panel', origin))
}
