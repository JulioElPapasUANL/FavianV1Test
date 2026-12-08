import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../supabase'
import Articulo from '../components/Articulo'

// Página que abren los clientes con el link. No requiere cuenta ni instalar nada.
export default function Publico() {
  const { token } = useParams()
  const [datos, setDatos] = useState(undefined) // undefined = cargando, null = no existe

  useEffect(() => {
    supabase.rpc('verPublicacionesPublicas', { p_token: token }).then(({ data, error }) => {
      setDatos(error ? null : data)
    })
  }, [token])

  if (datos === undefined) return <p className="centro">Cargando…</p>
  if (datos === null) return <p className="centro">Este link no existe o ya no está disponible.</p>

  return (
    <main className="pagina publica">
      <h1>{datos.organizacion}</h1>
      {datos.articulos.length === 0 && <p className="vacio">Aún no hay publicaciones.</p>}
      {datos.articulos.map((a) => (
        <Articulo key={a.idArticulo} articulo={a} modoCliente />
      ))}
    </main>
  )
}
