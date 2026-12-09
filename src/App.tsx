import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { AgendaProvider } from './context/AgendaContext'
import { AnnouncementsPage } from './pages/AnnouncementsPage'
import { CreateTaskPage } from './pages/CreateTaskPage'
import { HistoryPage } from './pages/HistoryPage'
import { HomePage } from './pages/HomePage'
import { PropertiesPage } from './pages/PropertiesPage'

export function App() {
  return (
    <AgendaProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/crear-tarea" element={<CreateTaskPage />} />
            <Route path="/anuncios" element={<AnnouncementsPage />} />
            <Route path="/propiedades" element={<PropertiesPage />} />
            <Route path="/historial" element={<HistoryPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AgendaProvider>
  )
}

export default App
