import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Box } from '@mui/material'; // Importa Box para usarlo como contenedor Flex

import theme from './theme';

import Navbar from './components/Navbar';
import Home from './pages/Home';
import Trabalhadores from './pages/Trabalhadores';
import Materiais from './pages/Materiais';
import Averias from './pages/Averias';
import Calendario from './pages/Calendario';
import Footer from './components/Footer';

import TermosDeUso from './pages/Legal/TermosDeUso';
import PoliticaDePrivacidade from './pages/Legal/PoliticaDePrivacidade';

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        {/* Contenedor principal con Flexbox para el layout de sticky footer */}
        <Box sx={{
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100vh', // Asegura que el contenedor ocupe al menos el 100% de la altura de la ventana
        }}>
          <Navbar />
          {/* El contenedor que envuelve las Routes crecerá para empujar el Footer hacia abajo */}
          <Box component="main" sx={{
            flexGrow: 1, // Esto hace que el contenido principal ocupe todo el espacio disponible
            display: 'flex', // Asegura que el contenido dentro de las rutas también use flex si es necesario
            flexDirection: 'column',
          }}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/trabalhadores" element={<Trabalhadores />} />
              <Route path="/materiais" element={<Materiais />} />
              <Route path="/averias" element={<Averias />} />
              <Route path="/calendario" element={<Calendario />} />
              <Route path="/termos-de-uso" element={<TermosDeUso />} />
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
