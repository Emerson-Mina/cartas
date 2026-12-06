import type { Metadata } from 'next'
import MarcoAuth from '../MarcoAuth'
import { FormIngresar } from '../FormAuth'

export const metadata: Metadata = { title: 'Ingresar', robots: { index: false } }

export default async function PaginaIngresar({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { error } = await searchParams
  return (
    <MarcoAuth titulo="Ingresa a tu panel" texto="Cambia tus platos, precios, fotos y horario.">
      <FormIngresar errorEnlace={error === 'enlace'} />
    </MarcoAuth>
  )
}
