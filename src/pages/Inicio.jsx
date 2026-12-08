import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../supabase'
import { useAuth } from '../auth'
import Encabezado from '../components/Encabezado'

export default function Inicio() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [equipos, setEquipos] = useState(null)
  const [nombre, setNombre] = useState('')
  const [codigo, setCodigo] = useState('')
  const [error, setError] = useState('')

  async function cargar() {
    const { data, error } = await supabase
      .from('ORGANIZACION_USUARIOS')
      .select('idOrganizacion, ROLES(nombre), ORGANIZACIONES(nombre)')
      .eq('idUsuario', user.id)
    if (error) setError(error.message)
    else setEquipos(data)
  }

  useEffect(() => { cargar() }, [])

  async function crear(e) {
    e.preventDefault()
    setError('')
    // El trigger de la base de datos te agrega como administrador
    const { data, error } = await supabase
      .from('ORGANIZACIONES')
      .insert({ nombre: nombre.trim(), idCreador: user.id })
      .select('idOrganizacion')
      .single()
    if (error) return setError(error.message)
    navigate(`/equipo/${data.idOrganizacion}`)
  }

  async function unirse(e) {
    e.preventDefault()
    setError('')
    const id = codigo.trim()
    const { error } = await supabase.rpc('unirseAOrganizacion', { p_idOrganizacion: id })
    if (error) return setError('No se encontró un equipo con ese código')
    navigate(`/equipo/${id}`)
  }

  return (
    <>
      <Encabezado />
      <main className="pagina">
        <h1>Tus equipos</h1>
        {error && <p className="error">{error}</p>}

        {equipos === null ? <p>Cargando…</p> : equipos.length === 0 ? (
          <p className="vacio">Aún no perteneces a ningún equipo. Crea uno o únete con un código.</p>
        ) : (
          <div className="lista-equipos">
            {equipos.map((e) => (
              <Link key={e.idOrganizacion} to={`/equipo/${e.idOrganizacion}`} className="tarjeta equipo">
                <strong>{e.ORGANIZACIONES.nombre}</strong>
                <span className="etiqueta">{e.ROLES.nombre}</span>
              </Link>
            ))}
          </div>
        )}

        <div className="dos-columnas">
          <form className="tarjeta" onSubmit={crear}>
            <h2>Crear un equipo</h2>
            <input placeholder="Nombre del equipo" value={nombre}
                   onChange={(e) => setNombre(e.target.value)} required />
            <button>Crear</button>
          </form>

          <form className="tarjeta" onSubmit={unirse}>
            <h2>Unirme a un equipo</h2>
            <input placeholder="Código del equipo" value={codigo}
                   onChange={(e) => setCodigo(e.target.value)} required />
            <button>Unirme</button>
          </form>
        </div>
      </main>
    </>
  )
}
