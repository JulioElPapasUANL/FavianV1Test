import { useState } from 'react'

const fecha = (f) =>
  new Date(f).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })

/**
 * Tarjeta de una publicación con sus comentarios.
 * modoCliente = true  -> solo lectura, sin botones ni formularios
 */
export default function Articulo({
  articulo, modoCliente, puedeEditar, puedeComentar, onEditar, onEliminar, onComentar,
}) {
  const [mensaje, setMensaje] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function enviar(e) {
    e.preventDefault()
    if (!mensaje.trim()) return
    setEnviando(true)
    await onComentar(articulo.idArticulo, mensaje.trim())
    setMensaje('')
    setEnviando(false)
  }

  return (
    <article className="tarjeta">
      <header className="tarjeta-cab">
        <div>
          <h2>{articulo.titulo}</h2>
          <small>
            {fecha(articulo.creadoEn)}
            {!modoCliente && articulo.status === 'borrador' && <span className="etiqueta">Borrador</span>}
          </small>
        </div>
        {!modoCliente && puedeEditar && (
          <div className="acciones">
            <button className="btn-sec" onClick={() => onEditar(articulo)}>Editar</button>
            <button className="btn-peligro" onClick={() => onEliminar(articulo)}>Eliminar</button>
          </div>
        )}
      </header>

      <p className="contenido">{articulo.contenido}</p>

      <section className="comentarios">
        <h3>Comentarios ({articulo.comentarios.length})</h3>
        {articulo.comentarios.map((c) => (
          <div key={c.idComentario} className="comentario">
            <strong>{c.autor}</strong> <small>{fecha(c.creadoEn)}</small>
            <p>{c.mensaje}</p>
          </div>
        ))}

        {!modoCliente && puedeComentar && (
          <form onSubmit={enviar} className="form-comentario">
            <input
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
              placeholder="Escribe un comentario…"
            />
            <button disabled={enviando || !mensaje.trim()}>Comentar</button>
          </form>
        )}
      </section>
    </article>
  )
}
