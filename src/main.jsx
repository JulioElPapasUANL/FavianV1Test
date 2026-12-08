import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, RutaProtegida } from './auth'
import Login from './pages/Login'
import Inicio from './pages/Inicio'
import Organizacion from './pages/Organizacion'
import Publico from './pages/Publico'
import './styles.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          {/* Link para clientes: no requiere cuenta */}
          <Route path="/p/:token" element={<Publico />} />
          <Route path="/" element={<RutaProtegida><Inicio /></RutaProtegida>} />
          <Route path="/equipo/:id" element={<RutaProtegida><Organizacion /></RutaProtegida>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
)
