import { useState } from 'react'

export default function EditorArticulo({ articulo, onGuardar, onCerrar }) {
  const [titulo, setTitulo] = useState(articulo?.titulo ?? '')
  const [contenido, setContenido] = useState(articulo?.contenido ?? '')
  const [status, setStatus] = useState(articulo?.status ?? 'publicado')
  const [guardando, setGuardando] = useState(false)

  async function enviar(e) {
    e.preventDefault()
    setGuardando(true)
    await onGuardar({ titulo: titulo.trim(), contenido: contenido.trim(), status })
    setGuardando(false)
  }

  return (
    <div className="modal-fondo" onClick={onCerrar}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={enviar}>
        <h2>{articulo ? 'Editar publicación' : 'Nueva publicación'}</h2>
        <label>Título
          <input value={titulo} onChange={(e) => setTitulo(e.target.value)} required />
        </label>
        <label>Contenido
          <textarea rows={8} value={contenido} onChange={(e) => setContenido(e.target.value)} required />
        </label>
        <label>Estado
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="publicado">Publicado (lo ven los clientes)</option>
            <option value="borrador">Borrador (solo el equipo)</option>
          </select>
        </label>
        <div className="acciones">
          <button type="button" className="btn-sec" onClick={onCerrar}>Cancelar</button>
          <button disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar'}</button>
        </div>
      </form>
    </div>
  )
}
