/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ExternalLink, LogOut, Store, Users } from 'lucide-react'
import { salir } from '@/app/(auth)/acciones'
import { LOGO_SELUPIN } from '@/lib/datos'
import { supabaseServidor } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Administración', robots: { index: false } }

const ROL: Record<string, string> = { superadmin: 'Superadmin', admin: 'Admin', dueno: 'Dueño' }
const PLAN: Record<string, string> = { basico: 'Básico', pro: 'Pro', negocio: 'Negocio' }
const fecha = (iso: string) => new Date(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' })

interface FilaNegocio {
  id: string; slug: string; nombre: string; plan: string; publicado: boolean; owner: string; creado_en: string
  categorias: { platos: { count: number }[] }[]
}

/* Vista del superadmin y del equipo: todos los usuarios y todos los negocios.
   Las reglas de Supabase (RLS) son las que dan el acceso; esta página solo lo muestra. */
export default async function PaginaAdmin() {
  const supabase = await supabaseServidor()
  const { data: sesion } = await supabase.auth.getClaims()
  if (!sesion?.claims) redirect('/ingresar')

  const { data: esAdmin } = await supabase.rpc('es_admin')
  if (!esAdmin) redirect('/panel')

  const [{ data: perfiles }, { data: negocios }] = await Promise.all([
    supabase.from('perfiles').select('id, correo, nombre, rol, activo, creado_en').order('creado_en'),
    supabase.from('negocios').select('id, slug, nombre, plan, publicado, owner, creado_en, categorias ( platos ( count ) )').order('creado_en'),
  ])

  const usuarios = perfiles ?? []
  const lista = (negocios ?? []) as FilaNegocio[]
  const correoDe = new Map(usuarios.map((u) => [u.id, u.correo]))
  const negociosDe = (id: string) => lista.filter((n) => n.owner === id).length
  const yo = usuarios.find((u) => u.id === sesion.claims.sub)

  return (
    <div className="adm">
      <header className="adm-top">
        <Link className="brand" href="/" aria-label="Selupin, inicio">
          <img src={LOGO_SELUPIN} alt="" width={389} height={274} />
          <span>Selupin<small>Administración</small></span>
        </Link>
        <div className="adm-yo">
          <span>{yo?.nombre || yo?.correo} · <b>{ROL[yo?.rol ?? ''] ?? ''}</b></span>
          <form action={salir}><button className="btn btn-sm btn-ghost" type="submit"><LogOut className="ico" aria-hidden="true" />Salir</button></form>
        </div>
      </header>

      <main className="adm-main">
        <section className="adm-sec" aria-labelledby="t-negocios">
          <h1 id="t-negocios"><Store className="ico" aria-hidden="true" />Negocios <small>{lista.length}</small></h1>
          <div className="adm-tabla" role="region" aria-label="Negocios" tabIndex={0}>
            <table>
              <thead><tr><th>Negocio</th><th>Dueño</th><th>Plan</th><th>Platos</th><th>Estado</th><th>Creado</th><th><span className="sr-only">Carta</span></th></tr></thead>
              <tbody>
                {lista.map((n) => (
                  <tr key={n.id}>
                    <td><b>{n.nombre}</b><small>/c/{n.slug}</small></td>
                    <td>{correoDe.get(n.owner) ?? '—'}</td>
                    <td>{PLAN[n.plan] ?? n.plan}</td>
                    <td>{n.categorias.reduce((s, c) => s + (c.platos[0]?.count ?? 0), 0)}</td>
                    <td><span className={'adm-estado' + (n.publicado ? ' on' : '')}>{n.publicado ? 'Publicada' : 'Borrador'}</span></td>
                    <td>{fecha(n.creado_en)}</td>
                    <td><Link className="adm-ver" href={`/c/${n.slug}`} target="_blank">Ver carta<ExternalLink className="ico" aria-hidden="true" /></Link></td>
                  </tr>
                ))}
                {!lista.length && <tr><td colSpan={7}>Aún no hay negocios.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>

        <section className="adm-sec" aria-labelledby="t-usuarios">
          <h2 id="t-usuarios"><Users className="ico" aria-hidden="true" />Usuarios <small>{usuarios.length}</small></h2>
          <div className="adm-tabla" role="region" aria-label="Usuarios" tabIndex={0}>
            <table>
              <thead><tr><th>Correo</th><th>Nombre</th><th>Rol</th><th>Negocios</th><th>Desde</th></tr></thead>
              <tbody>
                {usuarios.map((u) => (
                  <tr key={u.id}>
                    <td>{u.correo}</td>
                    <td>{u.nombre || '—'}</td>
                    <td><span className={'adm-rol r-' + u.rol}>{ROL[u.rol] ?? u.rol}</span>{!u.activo && <small>Inactivo</small>}</td>
                    <td>{negociosDe(u.id)}</td>
                    <td>{fecha(u.creado_en)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  )
}
