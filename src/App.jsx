import { Routes, Route } from 'react-router-dom'
import AppShell from './components/Layout/AppShell'
import OverviewPage from './pages/OverviewPage'
import MapaPage from './pages/MapaPage'
import RankingPage from './pages/RankingPage'
import CorpoDocentePage from './pages/CorpoDocentePage'
import EvidenciasPage from './pages/EvidenciasPage'
import ImportPage from './pages/ImportPage'
import SchoolDetailPage from './components/School/SchoolDetailPage'
import { DataProvider } from './context/DataContext'
import { FiltersProvider } from './context/FiltersContext'
import { ThemeProvider } from './context/ThemeContext'

export default function App() {
  return (
    <ThemeProvider>
      <DataProvider>
        <FiltersProvider>
          <Routes>
            <Route element={<AppShell />}>
              <Route path="/" element={<OverviewPage />} />
              <Route path="/mapa" element={<MapaPage />} />
              <Route path="/ranking" element={<RankingPage />} />
              <Route path="/corpo-docente" element={<CorpoDocentePage />} />
              <Route path="/evidencias" element={<EvidenciasPage />} />
              <Route path="/importar" element={<ImportPage />} />
              <Route path="/escola/:id" element={<SchoolDetailPage />} />
              <Route path="*" element={<OverviewPage />} />
            </Route>
          </Routes>
        </FiltersProvider>
      </DataProvider>
    </ThemeProvider>
  )
}
