'use client'

import { useActionState, useState } from 'react'
import Link from 'next/link'
import { PLANES } from '@/lib/datos'
import { slug as aSlug } from '@/lib/formato'
import { ingresar, registrar, type EstadoForm } from './acciones'

export function FormIngresar({ errorEnlace = false }: { errorEnlace?: boolean }) {
  const [estado, accion, enviando] = useActionState<EstadoForm | undefined, FormData>(ingresar, undefined)
  const error = estado?.error ?? (errorEnlace ? 'El enlace no sirve o ya venció. Ingresa con tu correo y contraseña.' : '')
  return (
    <form className="a-form" action={accion} noValidate>
      <label className="campo"><span>Correo</span>
        <input name="correo" type="email" autoComplete="email" required defaultValue={estado?.campos?.correo} />
      </label>
      <label className="campo"><span>Contraseña</span>
        <input name="clave" type="password" autoComplete="current-password" required />
      </label>
      {error && <p className="a-msg is-mal" role="alert">{error}</p>}
      <button className="btn btn-block" type="submit" disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar a mi panel'}</button>
      <p className="a-alt">¿Aún no tienes cuenta? <Link href="/registro">Crea tu carta</Link></p>
    </form>
  )
}

export function FormRegistro({ planInicial = 'pro' }: { planInicial?: string }) {
  const [estado, accion, enviando] = useActionState<EstadoForm | undefined, FormData>(registrar, undefined)
  const c = estado?.campos
  const [negocio, setNegocio] = useState(c?.negocio ?? '')
  const [enlace, setEnlace] = useState(c?.slug ?? '')
  const [tocado, setTocado] = useState(false)
  const enlaceVisto = tocado ? enlace : negocio ? aSlug(negocio) : ''

  if (estado?.ok) {
    return (
      <div className="a-form">
        <p className="a-msg" role="status">{estado.ok}</p>
        <p className="a-alt">¿Ya lo confirmaste? <Link href="/ingresar">Ingresa aquí</Link></p>
      </div>
    )
  }

  return (
    <form className="a-form" action={accion} noValidate>
      <label className="campo"><span>Nombre del negocio</span>
        <input name="negocio" required maxLength={80} autoComplete="organization" value={negocio} onChange={(e) => setNegocio(e.target.value)} />
      </label>
      <label className="campo"><span>Enlace de tu carta</span>
        <div className="a-slug">
          <small>selupin.co/c/</small>
          <input name="slug" required maxLength={54} value={enlaceVisto}
            onChange={(e) => { setTocado(true); setEnlace(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '')) }} />
        </div>
      </label>
      <label className="campo"><span>Plan</span>
        <select name="plan" defaultValue={c?.plan ?? planInicial}>
          {PLANES.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
        </select>
      </label>
      <label className="campo"><span>Correo</span>
        <input name="correo" type="email" autoComplete="email" required defaultValue={c?.correo} />
      </label>
      <label className="campo"><span>Contraseña (mínimo 8 caracteres)</span>
        <input name="clave" type="password" autoComplete="new-password" minLength={8} required />
      </label>
      {estado?.error && <p className="a-msg is-mal" role="alert">{estado.error}</p>}
      <button className="btn btn-block" type="submit" disabled={enviando}>{enviando ? 'Creando tu cuenta…' : 'Crear mi carta'}</button>
      <p className="a-alt">¿Ya tienes cuenta? <Link href="/ingresar">Ingresa</Link></p>
    </form>
  )
}
