'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { supabaseServidor } from '@/lib/supabase/server'
import { slug as aSlug } from '@/lib/formato'

export interface EstadoForm {
  error?: string
  ok?: string
  campos?: Record<string, string>
}

const texto = (f: FormData, k: string) => String(f.get(k) ?? '').trim()

export async function ingresar(_: EstadoForm | undefined, f: FormData): Promise<EstadoForm> {
  const correo = texto(f, 'correo').toLowerCase()
  const clave = String(f.get('clave') ?? '')
  if (!correo || !clave) return { error: 'Escribe tu correo y tu contraseña.', campos: { correo } }

  const supabase = await supabaseServidor()
  const { error } = await supabase.auth.signInWithPassword({ email: correo, password: clave })
  if (error) {
    const msg = /confirm/i.test(error.message)
      ? 'Primero confirma tu correo: te enviamos un enlace al registrarte.'
      : 'Correo o contraseña incorrectos.'
    return { error: msg, campos: { correo } }
  }
  redirect('/panel')
}

export async function registrar(_: EstadoForm | undefined, f: FormData): Promise<EstadoForm> {
  const negocio = texto(f, 'negocio').slice(0, 80)
  const correo = texto(f, 'correo').toLowerCase()
  const clave = String(f.get('clave') ?? '')
  const enlace = aSlug(texto(f, 'slug') || negocio).slice(0, 54)
  const plan = ['basico', 'pro', 'negocio'].includes(texto(f, 'plan')) ? texto(f, 'plan') : 'pro'
  const campos = { negocio, correo, slug: enlace, plan }

  if (negocio.length < 2) return { error: 'Escribe el nombre de tu negocio.', campos }
  if (!/^\S+@\S+\.\S+$/.test(correo)) return { error: 'Revisa el correo.', campos }
  if (clave.length < 8) return { error: 'La contraseña debe tener al menos 8 caracteres.', campos }
  if (enlace.length < 3) return { error: 'El enlace de tu carta debe tener al menos 3 letras.', campos }

  const supabase = await supabaseServidor()
  const { data: libre, error: errSlug } = await supabase.rpc('slug_disponible', { p_slug: enlace })
  if (errSlug) return { error: 'No pudimos revisar el enlace. Intenta de nuevo.', campos }
  if (!libre) return { error: `El enlace "${enlace}" ya lo tiene otro negocio. Prueba con otro.`, campos }

  const h = await headers()
  const origen = h.get('origin') ?? `${h.get('x-forwarded-proto') ?? 'http'}://${h.get('host')}`
  const { data, error } = await supabase.auth.signUp({
    email: correo,
    password: clave,
    options: {
      data: { negocio, slug: enlace, plan },
      emailRedirectTo: `${origen}/auth/confirmar`,
    },
  })
  if (error) {
    const msg = /registered|exists/i.test(error.message)
      ? 'Ese correo ya tiene una cuenta. Ingresa con él.'
      : /password/i.test(error.message)
        ? 'Esa contraseña es muy débil. Usa una más larga o con números.'
        : 'No pudimos crear tu cuenta. Intenta de nuevo.'
    return { error: msg, campos }
  }

  /* Si Supabase pide confirmar el correo no hay sesión todavía */
  if (!data.session) return { ok: `Listo. Te enviamos un correo a ${correo}: abre el enlace para entrar a tu panel.` }
  redirect('/panel')
}

export async function salir() {
  const supabase = await supabaseServidor()
  await supabase.auth.signOut()
  redirect('/ingresar')
}
