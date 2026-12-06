'use client'

import dynamic from 'next/dynamic'
import type { Cuenta } from './Panel'

/* El panel vive en el navegador (lee y guarda en localStorage), así que no se pinta en el servidor */
const Panel = dynamic(() => import('./Panel'), {
  ssr: false,
  loading: () => <p className="p-cargando">Abriendo tu panel…</p>,
})

export default function PanelCliente({ planId, cuenta }: { planId: string; cuenta: Cuenta }) {
  return <Panel planId={planId} cuenta={cuenta} />
}
