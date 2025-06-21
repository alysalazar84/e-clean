import React from 'react';
import { Typography, Box, Link, useMediaQuery, useTheme } from '@mui/material';

function Footer() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Box
      component="footer"
      sx={{
        backgroundColor: (theme) => theme.palette.primary.main,
        color: 'white',
        py: 3,
        textAlign: 'center',
        mt: 4,
        display: 'flex',
        flexDirection: isMobile ? 'column' : 'row', // Apilar en móvil, fila en escritorio
        alignItems: 'center',
        justifyContent: 'center',
        gap: isMobile ? 1 : 2, // Espacio entre elementos
      }}
    >
      <Typography variant="body2" color="inherit" align="center">
        {'Copyright © '}
        <Link color="inherit" href="https://www.esteticlean.com/" target="_blank" rel="noopener">
          Esteticlean
        </Link>{' '}
        {new Date().getFullYear()}
        {'.'}
      </Typography>
      <Box sx={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', alignItems: 'center', gap: 1 }}>
        <Link color="inherit" href="/politica-de-privacidade" target="_blank" rel="noopener">
          Política de Privacidade
        </Link>
        <Typography variant="body2" color="inherit" sx={{ display: isMobile ? 'none' : 'inline' }}>|</Typography> {/* Separador en escritorio */}
        <Link color="inherit" href="/termos-de-uso" target="_blank" rel="noopener">
          Termos de Uso
        </Link>
      </Box>
    </Box>
  );
}

export default Footer;