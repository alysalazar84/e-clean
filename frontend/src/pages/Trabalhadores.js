// src/pages/Trabalhadores.js
import React, { useState, useEffect, useCallback } from 'react';
import { Button, Box, Typography, CircularProgress, Backdrop, Snackbar, Alert, Container } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';

import AdicionarTrabalhadorModal from '../components/AdicionarTrabalhadorModal';
import TrabalhadoresTable from '../components/TrabalhadoresTable'; // Importa o componente da tabela

// URL base da sua API de backend para os trabalhadores
const API_BASE_URL = 'http://localhost:5000/api/trabalhadores'; // AJUSTE ISTO SE SEU BACKEND CORRE EM OUTRO PORTO OU DOMÍNIO!

function Trabalhadores() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [workers, setWorkers] = useState([]); // Estado para os dados dos trabalhadores (do backend)
  const [loading, setLoading] = useState(false);
  const [selectedWorker, setSelectedWorker] = useState(null); // Para edição ou visualização
  const [isReadOnlyModal, setIsReadOnlyModal] = useState(false); // Nuevo estado para controlar el modo de solo lectura
  const [alertInfo, setAlertInfo] = useState({ open: false, message: '', severity: 'success' });

  // Função para obter os dados dos trabalhadores do backend
  const fetchWorkers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(API_BASE_URL);
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Erro HTTP! Estado: ${response.status}`);
      }
      const data = await response.json();
      console.log("Trabalhadores carregados:", data); // DEBUG
      setWorkers(data);
    } catch (error) {
      console.error("Erro ao carregar trabalhadores:", error);
      setAlertInfo({ open: true, message: `Erro ao carregar trabalhadores: ${error.message}`, severity: 'error' });
    } finally {
      setLoading(false);
    }
  }, []);

  // Efeito para carregar os dados quando o componente se monta
  useEffect(() => {
    fetchWorkers();
  }, [fetchWorkers]);

  // Função para salvar (adicionar ou editar) um trabalhador no backend
  // Esta função é passada para AdicionarTrabalhadorModal
  const handleSaveWorker = async (workerData) => {
    setLoading(true);
    try {
      const method = workerData.id_trabalhador ? 'PUT' : 'POST';
      const url = workerData.id_trabalhador ? `${API_BASE_URL}/${workerData.id_trabalhador}` : API_BASE_URL;

      const dataToSend = { ...workerData };
      if (method === 'POST') {
          delete dataToSend.id_trabalhador;
      }
      
      console.log("Enviando dados do trabalhador:", dataToSend); // DEBUG

      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dataToSend),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Erro HTTP! Estado: ${response.status}`);
      }

      setAlertInfo({ open: true, message: 'Trabalhador salvo com sucesso!', severity: 'success' });
      fetchWorkers(); // Recarregar dados após salvar/atualizar
      handleCloseModal(); // Fechar o modal após sucesso
    } catch (error) {
      console.error("Erro ao guardar o trabalhador:", error);
      setAlertInfo({ open: true, message: `Erro ao guardar trabalhador: ${error.message}`, severity: 'error' });
      throw error; // Propagar o erro para o modal saber que falhou
    } finally {
      setLoading(false);
    }
  };

  // Função para eliminar um trabalhador
  const handleDeleteWorker = async (id) => {
    // Reemplaza window.confirm con un modal de confirmación si no estás en el entorno de desarrollo con popups
    // Por ahora, mantendremos window.confirm para simplicidad, pero considera cambiarlo en producción.
    const userConfirmed = window.confirm(`Tem certeza que deseja eliminar o trabalhador com ID ${id}?`);

    if (userConfirmed) {
      setLoading(true);
      try {
        const response = await fetch(`${API_BASE_URL}/${id}`, {
          method: 'DELETE',
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || `Erro HTTP! Estado: ${response.status}`);
        }

        setAlertInfo({ open: true, message: 'Trabalhador eliminado com sucesso!', severity: 'success' });
        fetchWorkers(); // Recarregar dados após eliminar
      } catch (error) {
        console.error("Erro ao eliminar trabalhador:", error);
        setAlertInfo({ open: true, message: `Erro ao eliminar trabalhador: ${error.message}`, severity: 'error' });
      } finally {
        setLoading(false);
      }
    }
  };


  // Função para abrir o modal (pode receber dados para edição e um flag de readOnly)
  const handleOpenModal = useCallback((workerData = null, readOnly = false) => {
    setSelectedWorker(workerData);
    setIsReadOnlyModal(readOnly); // Establece el modo de solo lectura
    setIsModalOpen(true);
  }, []);

  // Função para fechar o modal
  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedWorker(null);
    setIsReadOnlyModal(false); // Resetear el modo de solo lectura al cerrar
  }, []);

  // Funções de ação para passar para TrabalhadoresTable
  const handleViewWorker = useCallback((workerData) => { 
    console.log(`Ver detalhes do trabalhador:`, workerData);
    handleOpenModal(workerData, true); // Abrir en modo solo lectura
  }, [handleOpenModal]); 

  const handleEditWorker = useCallback((workerData) => { 
    console.log(`Editar trabalhador:`, workerData);
    handleOpenModal(workerData, false); // Abrir en modo edición
  }, [handleOpenModal]);

  // handleDeleteWorker já está definido acima, basta passá-lo

  const handleCloseAlert = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setAlertInfo({ ...alertInfo, open: false });
  };


  return (
    <Container maxWidth="xl" sx={{ mt: 8, mb: 4 }}> {/* Ajustado marginTop, marginBottom y sin 'styles.container' */}
      <Backdrop
        sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1, flexDirection: 'column' }}
        open={loading}
      >
        <CircularProgress color="inherit" size={60} thickness={4} />
        <Typography sx={{ mt: 2, color: 'white' }}>Carregando dados...</Typography>
      </Backdrop>

      {/* Nuevo Box interno para aplicar el maxWidth, similar a Home.js */}
      <Box
        sx={{
          maxWidth: 1200, // <-- Limita el ancho del contenido principal
          mx: 'auto',     // <-- Centra el contenido
          px: { xs: 2, sm: 0 }, // Padding horizontal para móviles
        }}
      >
        {/* Box do título e botão - sem estilos de fundo, sombra e padding para parecer com a Home */}
        <Box sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3,
          flexWrap: 'wrap',
          gap: 2,
        }}>
          <Typography variant="h4" component="h1" gutterBottom sx={{ mb: { xs: 2, sm: 0 } }}>
            Gestão de Trabalhadores
          </Typography>
          <Button
            variant="contained"
            color="secondary"
            onClick={() => handleOpenModal(null, false)} // Asegúrate de que agregar siempre abre en modo edición
            startIcon={<AddIcon />}
            sx={{ width: { xs: '100%', sm: 'auto' } }}
          >
            Adicionar Trabalhador
          </Button>
        </Box>

        {/* Renderiza o componente TrabalhadoresTable */}
        <TrabalhadoresTable
          rows={workers}
          loading={loading}
          onView={handleViewWorker}
          onEdit={handleEditWorker}
          onDelete={handleDeleteWorker}
        />
      </Box> {/* Fin del nuevo Box interno */}

      {/* O modal AdicionarTrabalhadorModal */}
      <AdicionarTrabalhadorModal
        open={isModalOpen}
        onClose={handleCloseModal}
        workerData={selectedWorker}
        onSave={handleSaveWorker} // Passa a função de salvar para o modal
        readOnly={isReadOnlyModal} // Pasa el nuevo estado de solo lectura al modal
      />

      <Snackbar open={alertInfo.open} autoHideDuration={6000} onClose={handleCloseAlert} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert onClose={handleCloseAlert} severity={alertInfo.severity} sx={{ width: '100%' }}>
          {alertInfo.message}
        </Alert>
      </Snackbar>
    </Container>
  );
}

export default Trabalhadores;
