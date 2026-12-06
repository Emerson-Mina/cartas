import 'server-only'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Carta, RolCombo } from './datos'

/* Lee una carta de Supabase y la convierte al mismo formato que usa la carta pública.
   Las reglas (RLS) deciden qué se ve: el público solo ve negocios publicados;
   el dueño ve el suyo y un admin ve todos. */

interface FilaPlato {
  id: string; nombre: string; descripcion: string; precio: number; foto: string
  etiqueta: string; activo: boolean; destacado: boolean; orden: number
}
interface FilaCategoria {
  id: string; nombre: string; icono: string; descripcion: string; combo: string; orden: number
  platos: FilaPlato[]
}

export interface CartaDB {
  id: string
  slug: string
  publicado: boolean
  carta: Carta
}

const porOrden = <T extends { orden: number }>(a: T, b: T) => a.orden - b.orden

export async function leerCartaDB(supabase: SupabaseClient, slug: string): Promise<CartaDB | null> {
  const { data, error } = await supabase
    .from('negocios')
    .select(`id, slug, publicado, nombre, tipo, logo, portada, titulo1, titulo2, texto, whatsapp, telefono,
             direccion, ciudad, mapa, dias, abre, cierra, domicilio, tiempo, pagos,
             combos ( activo, descuento ),
             categorias ( id, nombre, icono, descripcion, combo, orden,
                          platos ( id, nombre, descripcion, precio, foto, etiqueta, activo, destacado, orden ) )`)
    .eq('slug', slug)
    .maybeSingle()
  if (error || !data) return null

  const cats = ((data.categorias ?? []) as FilaCategoria[]).sort(porOrden)
  const platos = cats.flatMap((c) => c.platos ?? [])
  const combo = (Array.isArray(data.combos) ? data.combos[0] : data.combos) as { activo: boolean; descuento: number } | null

  return {
    id: data.id,
    slug: data.slug,
    publicado: data.publicado,
    carta: {
      version: 1,
      negocio: {
        nombre: data.nombre, tipo: data.tipo, logo: data.logo, portada: data.portada,
        titulo1: data.titulo1, titulo2: data.titulo2, texto: data.texto,
        whatsapp: data.whatsapp, telefono: data.telefono, direccion: data.direccion, ciudad: data.ciudad,
        mapa: data.mapa, dias: data.dias, abre: data.abre, cierra: data.cierra,
        domicilio: data.domicilio, tiempo: data.tiempo, pagos: data.pagos,
      },
      destacado: platos.find((p) => p.destacado)?.id ?? '',
      combo: { activo: combo?.activo ?? false, descuento: combo?.descuento ?? 15 },
      categorias: cats.map((c) => ({
        id: c.id,
        nombre: c.nombre,
        icono: c.icono,
        combo: c.combo as RolCombo,
        descripcion: c.descripcion,
        items: (c.platos ?? []).sort(porOrden).map((p) => ({
          id: p.id, nombre: p.nombre, desc: p.descripcion, precio: p.precio,
          img: p.foto, etiqueta: p.etiqueta, activo: p.activo,
        })),
      })),
    },
  }
}
