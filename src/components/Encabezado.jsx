import { Link } from 'react-router-dom'
import { supabase } from '../supabase'
import { useAuth } from '../auth'

export default function Encabezado() {
  const { user } = useAuth()
  return (
    <header className="encabezado">
      <Link to="/" className="logo">Portal de equipos</Link>
      <div className="encabezado-der">
        <span className="correo">{user?.email}</span>
        <button className="btn-sec" onClick={() => supabase.auth.signOut()}>Salir</button>
      </div>
    </header>
  )
}
