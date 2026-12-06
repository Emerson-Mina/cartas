/* Iconos de las categorías de la carta (lucide). En la base de datos se guarda
   solo la clave (por ejemplo «hamburguesa»), nunca un emoji. */

import {
  Banana, Beef, Beer, Cake, Coffee, CupSoda, Drumstick, EggFried, Fish, Ham, Hamburger,
  IceCreamCone, Pizza, Popcorn, Salad, Sandwich, Soup, Utensils, Wheat, Wine,
  type LucideIcon, type LucideProps,
} from 'lucide-react'

export const ICONOS = {
  plato:       { nombre: 'Plato',             Icono: Utensils },
  hamburguesa: { nombre: 'Hamburguesa',       Icono: Hamburger },
  perro:       { nombre: 'Perro caliente',    Icono: Sandwich },
  papas:       { nombre: 'Papas y salchipapas', Icono: Popcorn },
  mazorca:     { nombre: 'Maíz y mazorcadas', Icono: Wheat },
  platano:     { nombre: 'Plátano y patacón', Icono: Banana },
  carne:       { nombre: 'Carnes',            Icono: Beef },
  cerdo:       { nombre: 'Cerdo',             Icono: Ham },
  pollo:       { nombre: 'Pollo y alitas',    Icono: Drumstick },
  pescado:     { nombre: 'Pescado y mariscos', Icono: Fish },
  pizza:       { nombre: 'Pizza',             Icono: Pizza },
  sopa:        { nombre: 'Sopas y caldos',    Icono: Soup },
  ensalada:    { nombre: 'Ensaladas',         Icono: Salad },
  desayuno:    { nombre: 'Desayunos',         Icono: EggFried },
  bebida:      { nombre: 'Bebidas',           Icono: CupSoda },
  cafe:        { nombre: 'Café y calientes',  Icono: Coffee },
  cerveza:     { nombre: 'Cervezas',          Icono: Beer },
  vino:        { nombre: 'Vinos y cócteles',  Icono: Wine },
  helado:      { nombre: 'Helados',           Icono: IceCreamCone },
  postre:      { nombre: 'Postres',           Icono: Cake },
} satisfies Record<string, { nombre: string; Icono: LucideIcon }>

export type ClaveIcono = keyof typeof ICONOS

export const CLAVES_ICONO = Object.keys(ICONOS) as ClaveIcono[]

export const esIcono = (k: unknown): k is ClaveIcono => typeof k === 'string' && k in ICONOS

/** Icono de una categoría. Si la clave no existe (por ejemplo, datos viejos con emoji), usa el plato. */
export function IconoCategoria({ clave, ...props }: { clave?: string } & LucideProps) {
  const { Icono } = ICONOS[esIcono(clave) ? clave : 'plato']
  return <Icono aria-hidden="true" focusable="false" strokeWidth={1.9} {...props} />
}
