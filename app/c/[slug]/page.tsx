import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import CartaApp from '@/components/carta/CartaApp'
import { leerCartaDB } from '@/lib/cartas-db'
import { supabaseServidor } from '@/lib/supabase/server'

/* Carta pública de cada negocio. Si no está publicada, solo la ven su dueño y los admin. */

const cargar = cache(async (slug: string) => leerCartaDB(await supabaseServidor(), slug))

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const datos = await cargar((await params).slug)
  if (!datos) return { title: 'Carta no encontrada' }
  const n = datos.carta.negocio
  return {
    title: `Carta ${n.nombre}`,
    description: n.texto || `${n.tipo || 'Carta'} de ${n.nombre}. Arma tu pedido y envíalo por WhatsApp.`,
    robots: datos.publicado ? undefined : { index: false },
  }
}

export default async function PaginaCartaNegocio({ params }: { params: Promise<{ slug: string }> }) {
  const datos = await cargar((await params).slug)
  if (!datos) notFound()
  return (
    <>
      {!datos.publicado && <p className="aviso-borrador">Borrador: esta carta aún no está publicada. Solo la ves tú.</p>}
      <CartaApp carta={datos.carta} />
    </>
  )
}
