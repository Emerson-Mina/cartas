import type { Metadata } from 'next'
import MarcoAuth from '../MarcoAuth'
import { FormRegistro } from '../FormAuth'

export const metadata: Metadata = { title: 'Crea tu carta', description: 'Registra tu negocio y arma tu carta digital con pedidos por WhatsApp.' }

export default async function PaginaRegistro({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { plan } = await searchParams
  return (
    <MarcoAuth titulo="Crea tu carta" texto="14 días gratis. Sin tarjeta.">
      <FormRegistro planInicial={typeof plan === 'string' ? plan : 'pro'} />
    </MarcoAuth>
  )
}
