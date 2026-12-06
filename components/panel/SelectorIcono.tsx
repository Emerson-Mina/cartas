'use client'

import { useRef } from 'react'
import { CLAVES_ICONO, ICONOS, IconoCategoria, esIcono } from '@/lib/iconos'

/* Botón con el icono actual de la categoría; al tocarlo abre la lista de iconos. */
export default function SelectorIcono({ valor, onCambio }: { valor: string; onCambio: (clave: string) => void }) {
  const caja = useRef<HTMLDetailsElement>(null)
  const actual = esIcono(valor) ? valor : 'plato'

  return (
    <details className="p-icono" ref={caja}>
      <summary aria-label={`Icono de la categoría: ${ICONOS[actual].nombre}. Cambiar`} title="Cambiar icono">
        <IconoCategoria clave={actual} size={22} />
      </summary>
      <div className="p-icono-lista" role="listbox" aria-label="Iconos">
        {CLAVES_ICONO.map((k) => (
          <button
            key={k}
            type="button"
            role="option"
            aria-selected={k === actual}
            title={ICONOS[k].nombre}
            aria-label={ICONOS[k].nombre}
            className={k === actual ? 'is-on' : ''}
            onClick={() => { onCambio(k); caja.current?.removeAttribute('open') }}
          >
            <IconoCategoria clave={k} size={20} />
          </button>
        ))}
      </div>
    </details>
  )
}
