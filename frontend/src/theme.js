import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#003366', // Azul principal de Esteticlean (mantenido)
      // Opcional: Puedes añadir light y dark para este azul si lo usas en otros lugares
      // light: '#004d99', // Ejemplo de tono más claro
      // dark: '#001a33',  // Ejemplo de tono más oscuro
      contrastText: '#FFFFFF', // El texto sobre este azul será blanco
    },
    secondary: {
      // Nuevo color secundario: un gris azulado profesional
      main: '#607D8B', // Material-UI Blue Grey 500 (un gris azulado muy versátil)
      light: '#90A4AE', // Tono más claro para hover o variantes
      dark: '#455A64',   // Tono más oscuro para profundidad
      contrastText: '#FFFFFF', // Texto blanco para contraste sobre este gris azulado
    },
    background: {
      default: '#F5F5F5', // Gris claro para el fondo (mantenido)
      paper: '#FFFFFF',    // Blanco para superficies de componentes como tarjetas/modales
    },
    text: {
      primary: 'rgba(0, 0, 0, 0.87)', // Color de texto primario estándar (mantenido)
      secondary: 'rgba(0, 0, 0, 0.6)', // Color de texto secundario estándar (mantenido)
      disabled: 'rgba(0, 0, 0, 0.38)',
    },
    // Puedes añadir otros colores de estado (error, warning, info, success)
    error: { main: '#D32F2F' },
    warning: { main: '#FBC02D' }, // Manteniendo un amarillo/naranja sutil para warnings si es necesario
    info: { main: '#0288D1' },
    success: { main: '#388E3C' },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif', // Fuente por defecto, puedes personalizarla
    // Puedes añadir más estilos de tipografía aquí si lo deseas
    // Por ejemplo:
    // h6: {
    //   fontSize: '1.25rem',
    //   fontWeight: 500,
    // },
    button: {
      textTransform: 'none', // Opcional: para que los botones no estén en mayúsculas por defecto (profesional)
      fontWeight: 600, // Hacer el texto del botón un poco más audaz
    },
  },
  components: {
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: '#003366', // Aplicar el azul principal a la AppBar (mantenido)
          color: '#FFFFFF', // Asegura que el texto en la AppBar sea blanco por defecto (mantenido)
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          // Este 'root' override afectaría a todos los botones.
          // Lo he limpiado un poco para que los overrides específicos de variantes funcionen mejor.
          // Si los botones de tu Navbar no usan 'color="inherit"', esto podría ser relevante.
          // Generalmente es mejor dejar el 'root' más genérico o vacío para evitar conflictos.
          // color: '#FFFFFF', // Removido para que textInherit tenga más control
          // '&:hover': { // Removido por la misma razón
          //   backgroundColor: 'rgba(255, 204, 0, 0.2)',
          // },
        },
        // Estilo específico para los botones de la AppBar que usan color="inherit"
        textInherit: {
          color: 'inherit', // Esto asegura que el color de texto inicial sea el de la AppBar (blanco)
          '&:hover': {
            // El overlay blanco muy sutil que solicitaste para la navegación (mantenido)
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
          },
        },
        // Estilos para botones contained Primary
        containedPrimary: {
          backgroundColor: '#003366', // Usa tu azul principal
          color: '#FFFFFF',
          '&:hover': {
            backgroundColor: '#002952', // Un tono más oscuro del azul al pasar el ratón
          },
          borderRadius: '4px', // Opcional: para bordes ligeramente redondeados
          padding: '8px 22px', // Opcional: para un espaciado consistente
        },
        // Estilos para botones contained Secondary (AHORA USA EL GRIS AZULADO)
        containedSecondary: {
          backgroundColor: '#607D8B', // Nuevo gris azulado
          color: '#FFFFFF', // Texto blanco para contraste sobre el gris azulado
          '&:hover': {
            backgroundColor: '#455A64', // Tono más oscuro del gris azulado al pasar el ratón
          },
          borderRadius: '4px',
          padding: '8px 22px',
        },
        // Estilos para botones Outlined Primary (si los usas)
        outlinedPrimary: {
          borderColor: '#003366',
          color: '#003366',
          '&:hover': {
            backgroundColor: 'rgba(0, 51, 102, 0.08)', // Overlay sutil con el azul primario
          },
          borderRadius: '4px',
          padding: '8px 22px',
        },
        // Estilos para botones Outlined Secondary (AHORA USA EL GRIS AZULADO)
        outlinedSecondary: {
          borderColor: '#607D8B',
          color: '#607D8B',
          '&:hover': {
            backgroundColor: 'rgba(96, 125, 139, 0.08)', // Overlay sutil con el gris azulado
          },
          borderRadius: '4px',
          padding: '8px 22px',
        },
        // Estilos para botones Text Primary (si los usas)
        textPrimary: {
          color: '#003366',
          '&:hover': {
            backgroundColor: 'rgba(0, 51, 102, 0.04)',
          },
        },
        // Estilos para botones Text Secondary (AHORA USA EL GRIS AZULADO)
        textSecondary: {
          color: '#607D8B',
          '&:hover': {
            backgroundColor: 'rgba(96, 125, 139, 0.04)',
          },
        },
      },
    },
    // Puedes añadir más personalizaciones de componentes aquí si es necesario
    // Por ejemplo, estilos para DataGrid si los usas:
    // MuiDataGrid: {
    //   styleOverrides: {
    //     root: {
    //       border: '1px solid #E0E0E0',
    //       borderRadius: '8px',
    //     },
    //     columnHeaders: {
    //       backgroundColor: '#F0F4F8', // Un gris azulado muy suave
    //       color: 'rgba(0, 0, 0, 0.75)',
    //     },
    //     row: {
    //       '&:hover': {
    //         backgroundColor: 'rgba(0, 51, 102, 0.04)', // Hover sutil con el azul primario
    //       },
    //     },
    //   },
    // },
  },
});

export default theme;