import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../supabase'
import { useAuth } from '../auth'
import Encabezado from '../components/Encabezado'
import Articulo from '../components/Articulo'
import EditorArticulo from '../components/EditorArticulo'

export default function Organizacion() {
  const { id } = useParams()
  const { user } = useAuth()
  const [org, setOrg] = useState(null)
  const [rol, setRol] = useState(undefined) // undefined = cargando, null = no es miembro
  const [articulos, setArticulos] = useState([])
  const [modoCliente, setModoCliente] = useState(false)
  const [editor, setEditor] = useState(null) // null = cerrado, {} = nuevo, objeto = editar
  const [aviso, setAviso] = useState('')

  const esAdmin = rol === 'administrador'

  async function cargar() {
    const { data: miembro } = await supabase
      .from('ORGANIZACION_USUARIOS')
      .select('ROLES(nombre)')
      .eq('idOrganizacion', id)
      .eq('idUsuario', user.id)
      .maybeSingle()
    setRol(miembro?.ROLES.nombre ?? null)
    if (!miembro) return

    const { data: o } = await supabase
      .from('ORGANIZACIONES')
      .select('idOrganizacion, nombre, tokenPublico')
      .eq('idOrganizacion', id)
      .single()
    setOrg(o)

    const { data: arts } = await supabase
      .from('ARTICULOS')
      .select('*, COMENTARIOS(idComentario, mensaje, creadoEn, USUARIOS(nombre, correo))')
      .eq('idOrganizacion', id)
      .order('creadoEn', { ascending: false })

    // Normalizamos al mismo formato que devuelve la vista pública
    setArticulos((arts ?? []).map((a) => ({
      ...a,
      comentarios: [...a.COMENTARIOS]
        .sort((x, y) => new Date(x.creadoEn) - new Date(y.creadoEn))
        .map((c) => ({
          idComentario: c.idComentario,
          mensaje: c.mensaje,
          creadoEn: c.creadoEn,
          autor: c.USUARIOS?.nombre || c.USUARIOS?.correo || 'Miembro',
        })),
    })))
  }

  useEffect(() => { cargar() }, [id])

  async function guardar(campos) {
    const { error } = editor.idArticulo
      ? await supabase.from('ARTICULOS').update(campos).eq('idArticulo', editor.idArticulo)
      : await supabase.from('ARTICULOS').insert({ ...campos, idOrganizacion: id, idUsuario: user.id })
    if (error) return alert(error.message)
    setEditor(null)
    cargar()
  }

  async function eliminar(a) {
    if (!window.confirm(`¿Eliminar "${a.titulo}"?`)) return
    await supabase.from('ARTICULOS').delete().eq('idArticulo', a.idArticulo)
    cargar()
  }

  async function comentar(idArticulo, mensaje) {
    const { error } = await supabase.from('COMENTARIOS').insert({
      mensaje, idArticulo, idOrganizacion: id, idUsuario: user.id,
    })
    if (error) return alert(error.message)
    cargar()
  }

  async function copiar(texto, mensaje) {
    await navigator.clipboard.writeText(texto)
    setAviso(mensaje)
    setTimeout(() => setAviso(''), 2000)
  }

  async function regenerarLink() {
    if (!window.confirm('El link anterior dejará de funcionar. ¿Continuar?')) return
    const { error } = await supabase.rpc('regenerarTokenPublico', { p_idOrganizacion: id })
    if (error) return alert(error.message)
    cargar()
  }

  if (rol === undefined) return <p className="centro">Cargando…</p>
  if (rol === null) {
    return (
      <>
        <Encabezado />
        <main className="pagina">
          <p className="vacio">No perteneces a este equipo.</p>
          <Link to="/">Volver</Link>
        </main>
      </>
    )
  }
  if (!org) return <p className="centro">Cargando…</p>

  const linkPublico = `${window.location.origin}/p/${org.tokenPublico}`

  // ---------- VISTA CLIENTE: exactamente lo que ve el cliente, sin ruido ----------
  if (modoCliente) {
    return (
      <main className="pagina publica">
        <div className="barra-cliente">
          Estás viendo lo que ve tu cliente
          <button className="btn-sec" onClick={() => setModoCliente(false)}>Salir de vista cliente</button>
        </div>
        <h1>{org.nombre}</h1>
        {articulos.filter((a) => a.status === 'publicado').map((a) => (
          <Articulo key={a.idArticulo} articulo={a} modoCliente />
        ))}
      </main>
    )
  }

  // ---------- VISTA DEL EQUIPO ----------
  return (
    <>
      <Encabezado />
      <main className="pagina">
        <Link to="/" className="volver">← Mis equipos</Link>

        <div className="barra-superior">
          <div>
            <h1>{org.nombre}</h1>
            <span className="etiqueta">{rol}</span>
          </div>
          <button
            onClick={() => setEditor({})}
            disabled={!esAdmin}
            title={esAdmin ? '' : 'Solo los administradores pueden publicar'}
          >
            + Publicar
          </button>
        </div>

        <div className="tarjeta compartir">
          <strong>Compartir con clientes</strong>
          <input readOnly value={linkPublico} onFocus={(e) => e.target.select()} />
          <div className="acciones">
            <button onClick={() => copiar(linkPublico, 'Link copiado')}>Copiar link</button>
            <button className="btn-sec" onClick={() => setModoCliente(true)}>Vista cliente</button>
            {esAdmin && <button className="btn-sec" onClick={regenerarLink}>Regenerar link</button>}
          </div>
          {esAdmin && (
            <small>
              Código para invitar miembros:{' '}
              <button className="enlace" onClick={() => copiar(org.idOrganizacion, 'Código copiado')}>
                {org.idOrganizacion}
              </button>
            </small>
          )}
          {aviso && <small className="info">{aviso}</small>}
        </div>

        {articulos.length === 0 && <p className="vacio">Todavía no hay publicaciones.</p>}
        {articulos.map((a) => (
          <Articulo
            key={a.idArticulo}
            articulo={a}
            modoCliente={false}
            puedeEditar={esAdmin}
            puedeComentar
            onEditar={setEditor}
            onEliminar={eliminar}
            onComentar={comentar}
          />
        ))}
      </main>

      {editor && (
        <EditorArticulo
          articulo={editor.idArticulo ? editor : null}
          onGuardar={guardar}
          onCerrar={() => setEditor(null)}
        />
      )}
    </>
  )
}
