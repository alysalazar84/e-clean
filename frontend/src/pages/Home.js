// src/pages/Home.js Esta Pagina esta armonizada con la pagina trabalhadores para que se vean practicamente igual.
import React, { useState, useEffect, useCallback } from 'react';
import { Button, Box, Typography, Container, CssBaseline, CircularProgress, Backdrop, Snackbar, Alert } from '@mui/material';
import { ThemeProvider, useTheme } from '@mui/material/styles'; // Importar useTheme
import AddIcon from '@mui/icons-material/Add';

// Componentes importados
import EstacionesTable from '../components/EstacionesTable';
import AdicionarEstacionModal from '../components/AdicionarEstacionModal';
import theme from '../theme';

// URL base de tu API de backend para las estaciones
const API_BASE_URL = 'http://localhost:5000/api/estaciones';

function Home() {
  const [openModal, setOpenModal] = useState(false);
  const [estaciones, setEstaciones] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedStation, setSelectedStation] = useState(null);
  const [isReadOnlyMode, setIsReadOnlyMode] = useState(false);
  const [alertInfo, setAlertInfo] = useState({ open: false, message: '', severity: 'success' });
  const muiTheme = useTheme(); // Para usar en Backdrop

  // Función para obtener los datos de las estaciones desde el backend
  const fetchEstaciones = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(API_BASE_URL);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Erro HTTP! Estado: ${response.status}`);
      }
      const data = await response.json();
      setEstaciones(data);
      console.log("Estaciones cargadas:", data);
    } catch (error) {
      console.error('Erro ao buscar estações:', error);
      setAlertInfo({ open: true, message: `Erro ao carregar estações: ${error.message}`, severity: 'error' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEstaciones();
  }, [fetchEstaciones]);

  /**
   * Abre el modal para añadir, ver o editar una estación.
   * @param {Object|null} station - Los datos de la estación si es para ver/editar, o null para añadir.
   * @param {boolean} readOnly - True si el modal debe abrirse en modo de solo lectura.
   */
  const handleOpenModal = useCallback((station = null, readOnly = false) => {
    setSelectedStation(station);
    setIsReadOnlyMode(readOnly); // Establece el modo de solo lectura
    setOpenModal(true);
  }, []);

  /**
   * Cierra el modal y opcionalmente recarga los datos de las estaciones.
   * @param {boolean} shouldRefresh - True si los datos deben recargarse después de cerrar el modal.
   */
  const handleCloseModal = useCallback((shouldRefresh = false) => {
    setOpenModal(false);
    setSelectedStation(null); // Limpiar estación seleccionada al cerrar el modal
    setIsReadOnlyMode(false); // Resetear el modo de solo lectura al cerrar
    if (shouldRefresh) {
      fetchEstaciones(); // Recargar datos si fueron guardados cambios
    }
  }, [fetchEstaciones]);

  /**
   * Guarda una nueva estación o actualiza una existente.
   * Esta función es pasada a AdicionarEstacionModal.
   * @param {Object} stationData - Los datos de la estación a guardar.
   */
  const handleSaveStation = async (stationData) => {
    setLoading(true); // Iniciar carga
    try {
      const method = stationData.id_estacao ? 'PUT' : 'POST';
      const url = stationData.id_estacao ? `${API_BASE_URL}/${stationData.id_estacao}` : API_BASE_URL;

      const dataToSend = { ...stationData };
      if (method === 'POST') {
          // Si es un POST, eliminamos el id_estacao para que el backend lo genere
          delete dataToSend.id_estacao;
      }

      console.log("Enviando dados da estação:", dataToSend); // DEBUG

      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dataToSend),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Erro HTTP! Status: ${response.status}`);
      }

      setAlertInfo({
        open: true,
        message: stationData.id_estacao ? 'Estação atualizada com sucesso!' : 'Estação adicionada com sucesso!',
        severity: 'success'
      });
      // No cerramos el modal aquí, el modal lo cerrará con onClose(true) si la operación fue exitosa
    } catch (error) {
      console.error('Erro ao guardar estação:', error);
      setAlertInfo({ open: true, message: `Erro ao guardar estação: ${error.message}`, severity: 'error' });
      throw error; // Propagar el error para que el modal sepa que falló si es necesario
    } finally {
      setLoading(false); // Detener carga
    }
  };

  /**
   * Elimina una estación por su ID.
   * @param {string} id_estacao - El ID de la estación a eliminar.
   */
  const handleDelete = async (id_estacao) => {
    if (!window.confirm('Tem certeza que deseja eliminar esta estação?')) { // Considerar un modal personalizado
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/${id_estacao}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Erro HTTP! Status: ${response.status}`);
      }

      setAlertInfo({ open: true, message: 'Estação eliminada com sucesso!', severity: 'success' });
      fetchEstaciones(); // Refrescar la tabla después de eliminar
    } catch (error) {
      console.error('Erro ao eliminar estação:', error);
      setAlertInfo({ open: true, message: `Erro ao eliminar estação: ${error.message}`, severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  /**
   * Abre el modal para ver los detalles de una estación en modo de solo lectura.
   * @param {Object} stationData - Los datos de la estación a ver.
   */
  const handleView = useCallback((stationData) => {
    console.log("Ver detalhes da estação:", stationData);
    handleOpenModal(stationData, true); // Abrir en modo solo lectura
  }, [handleOpenModal]);

  /**
   * Abre el modal para editar una estación existente.
   * @param {Object} stationData - Los datos de la estación a editar.
   */
  const handleEdit = useCallback((stationData) => {
    console.log("Editar estação:", stationData);
    handleOpenModal(stationData, false); // Abrir en modo edición
  }, [handleOpenModal]);

  /**
   * Cierra el snackbar de alerta.
   */
  const handleCloseAlert = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setAlertInfo({ ...alertInfo, open: false });
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="xl" sx={{ mt: 8, mb: 4 }}> {/* Ajustado marginTop, marginBottom */}
        <Backdrop
          sx={{ color: '#fff', zIndex: muiTheme.zIndex.drawer + 1, flexDirection: 'column' }} // <-- CAMBIA ESTA LÍNEA
          open={loading}
        >
          <CircularProgress color="inherit" />
          <Typography sx={{ mt: 2, color: 'white' }}>Carregando dados...</Typography>
        </Backdrop>

        {/* Nuevo Box interno para aplicar el maxWidth y centrar el contenido principal */}
        <Box
          sx={{
            maxWidth: 1200, // <--- Limita el ancho del contenido principal
            mx: 'auto',     // <--- Centra el contenido
            px: { xs: 2, sm: 0 }, // Padding horizontal para móviles
          }}
        >
          {/* Box que contiene el título y el botón "Adicionar Estação" */}
          <Box sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 3,
            flexWrap: 'wrap',
            gap: 2,
          }}>
            <Typography variant="h4" component="h1" gutterBottom sx={{ mb: { xs: 2, sm: 0 } }}>
              Gestão de Estações
            </Typography>
            <Button
              variant="contained"
              color="secondary"
              onClick={() => handleOpenModal(null, false)} // Adicionar siempre abre en modo edición
              startIcon={<AddIcon />}
              sx={{ width: { xs: '100%', sm: 'auto' } }}
            >
              Adicionar Estação
            </Button>
          </Box>

          {/* Renderiza el componente EstacionesTable */}
          <EstacionesTable
            rows={estaciones}
            loading={loading}
            onView={handleView}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </Box> {/* Fin del nuevo Box interno */}
      </Container>

      <AdicionarEstacionModal
        open={openModal}
        onClose={handleCloseModal}
        stationData={selectedStation}
        onSave={handleSaveStation}
        readOnly={isReadOnlyMode} // Pasa el estado de lectura al modal
      />

      <Snackbar open={alertInfo.open} autoHideDuration={6000} onClose={handleCloseAlert} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert onClose={handleCloseAlert} severity={alertInfo.severity} sx={{ width: '100%' }}>
          {alertInfo.message}
        </Alert>
      </Snackbar>
    </ThemeProvider>
  );
}

export default Home;
