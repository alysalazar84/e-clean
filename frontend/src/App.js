import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Box } from '@mui/material';

import theme from './theme';

import Navbar      from './components/Navbar';
import Footer      from './components/Footer';

// ── Páginas existentes (não modificar) ────────────────────────────────────────
import Home          from './pages/Home';
import Trabalhadores from './pages/Trabalhadores';
import Materiais     from './pages/Materiais';
import Averias       from './pages/Averias';       // página antiga — mantida
import Calendario    from './pages/Calendario';

// ── Página nova ───────────────────────────────────────────────────────────────
import Avarias from './pages/Avarias';             // módulo avarias completo

// ── Páginas legais ────────────────────────────────────────────────────────────
import TermosDeUso            from './pages/Legal/TermosDeUso';
import PoliticaDePrivacidade  from './pages/Legal/PoliticaDePrivacidade';

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          <Navbar />

          {/* Conteúdo principal — cresce para empurrar o Footer */}
          <Box component="main" sx={{ flex: 1 }}>
            <Routes>
              {/* Rotas existentes */}
              <Route path="/"              element={<Home />} />
              <Route path="/trabalhadores" element={<Trabalhadores />} />
              <Route path="/materiais"     element={<Materiais />} />
              <Route path="/averias"       element={<Averias />} />
              <Route path="/calendario"   element={<Calendario />} />

              {/* Nova rota — Módulo Avarias */}
              <Route path="/avarias"       element={<Avarias />} />

              {/* Rotas legais */}
              <Route path="/termos-de-uso"           element={<TermosDeUso />} />
              <Route path="/politica-de-privacidade" element={<PoliticaDePrivacidade />} />
            </Routes>
          </Box>

          <Footer />
        </Box>
      </Router>
    </ThemeProvider>
  );
}

export default App;