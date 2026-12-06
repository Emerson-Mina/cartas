/* eslint-disable @next/next/no-img-element */
import Link from 'next/link'
import { LOGO_SELUPIN } from '@/lib/datos'

/* Marco común de /ingresar y /registro */
export default function MarcoAuth({ titulo, texto, children }: { titulo: string; texto: string; children: React.ReactNode }) {
  return (
    <div className="auth">
      <div className="glow" aria-hidden="true" />
      <header className="top">
        <Link className="brand" href="/" aria-label="Selupin, inicio">
          <img src={LOGO_SELUPIN} alt="" width={389} height={274} />
          <span>Selupin<small>Cartas digitales</small></span>
        </Link>
      </header>
      <main className="a-caja">
        <h1>{titulo}</h1>
        <p className="a-texto">{texto}</p>
        {children}
      </main>
    </div>
  )
}
