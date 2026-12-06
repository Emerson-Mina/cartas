import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import PanelCliente from '@/components/panel/PanelCliente'
import { supabaseServidor } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Panel',
  description: 'Edita tu carta: platos, fotos, precios, horario, ubicación y WhatsApp.',
  robots: { index: false },
}

export default async function PaginaPanel() {
  const supabase = await supabaseServidor()
  const { data } = await supabase.auth.getClaims()
  if (!data?.claims) redirect('/ingresar')

  // El superadmin y el equipo entran a la vista de todos los negocios.
  const { data: esAdmin } = await supabase.rpc('es_admin')
  if (esAdmin) redirect('/admin')

  const { data: negocio } = await supabase
    .from('negocios')
    .select('slug, nombre, plan')
    .eq('owner', data.claims.sub)
    .maybeSingle()

  return (
    <PanelCliente
      planId={negocio?.plan ?? 'pro'}
      cuenta={{ correo: String(data.claims.email ?? ''), slug: negocio?.slug ?? '', nombre: negocio?.nombre ?? '' }}
    />
  )
}
