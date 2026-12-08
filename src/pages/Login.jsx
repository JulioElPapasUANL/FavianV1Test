import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '../supabase'
import { useAuth } from '../auth'

export default function Login() {
  const { session } = useAuth()
  const [modo, setModo] = useState('entrar') // 'entrar' | 'crear'
  const [nombre, setNombre] = useState('')
  const [correo, setCorreo] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [cargando, setCargando] = useState(false)

  if (session) return <Navigate to="/" replace />

  async function enviar(e) {
    e.preventDefault()
    setError(''); setInfo(''); setCargando(true)

    if (modo === 'entrar') {
      const { error } = await supabase.auth.signInWithPassword({ email: correo, password })
      if (error) setError('Correo o contraseña incorrectos')
    } else {
      const { data, error } = await supabase.auth.signUp({
        email: correo,
        password,
        options: { data: { nombre: nombre.trim() } },
      })
      if (error) setError(error.message)
      else if (!data.session) setInfo('Cuenta creada. Revisa tu correo para confirmarla.')
    }
    setCargando(false)
  }

  return (
    <main className="auth">
      <form className="tarjeta" onSubmit={enviar}>
        <h1>{modo === 'entrar' ? 'Iniciar sesión' : 'Crear cuenta'}</h1>

        {modo === 'crear' && (
          <label>Nombre
            <input value={nombre} onChange={(e) => setNombre(e.target.value)} required />
          </label>
        )}
        <label>Correo
          <input type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} required />
        </label>
        <label>Contraseña
          <input type="password" minLength={6} value={password}
                 onChange={(e) => setPassword(e.target.value)} required />
        </label>

        {error && <p className="error">{error}</p>}
        {info && <p className="info">{info}</p>}

        <button disabled={cargando}>
          {cargando ? 'Un momento…' : modo === 'entrar' ? 'Entrar' : 'Crear cuenta'}
        </button>
        <button type="button" className="enlace"
                onClick={() => { setModo(modo === 'entrar' ? 'crear' : 'entrar'); setError(''); setInfo('') }}>
          {modo === 'entrar' ? '¿No tienes cuenta? Regístrate' : '¿Ya tienes cuenta? Inicia sesión'}
        </button>
      </form>
    </main>
  )
}
