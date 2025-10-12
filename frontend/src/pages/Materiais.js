// src/pages/Materiais.js
import React, { useEffect, useState, useCallback } from 'react';
import MateriaisTable from '../components/MateriaisTable';
import MaterialRequestDetailsModal from '../components/MaterialRequestDetailsModal';
import AdicionarMaterialModal from '../components/AdicionarMaterialModal';
import {
  Button, Box, Typography, CircularProgress, Backdrop, Snackbar, Alert, Container,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';

const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:5000';

const Materiais = () => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);

  // modales
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  // alertas
  const [alertInfo, setAlertInfo] = useState({ open: false, message: '', severity: 'success' });

  // estaciones
  const [estacoes, setEstacoes] = useState([]);

  const handleCloseAlert = (event, reason) => {
    if (reason === 'clickaway') return;
    setAlertInfo(prev => ({ ...prev, open: false }));
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/materiais`);
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`HTTP ${res.status} /api/materiais: ${text.slice(0, 200)}`);
      }
      const data = await res.json();
      setRows(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Erro ao carregar materiais:', err);
      setAlertInfo({ open: true, message: `Erro ao carregar materiais: ${err.message}`, severity: 'error' });
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchEstacoes = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/estaciones`); // backend monta /api/estaciones
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`HTTP ${res.status} /api/estaciones: ${text.slice(0, 200)}`);
      }
      const data = await res.json();
      setEstacoes(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Erro ao carregar estações:', err);
      setEstacoes([]);
    }
  }, []);

  useEffect(() => {
    fetchData();
    fetchEstacoes();
  }, [fetchData, fetchEstacoes]);

  const estacionesOptions = (estacoes || []).map(e => ({
    value: String(e.id || e.id_estacao),
    label: e.nome || e.nome_estacao,
    distrito: e.distrito ?? e.Distrito ?? '',
    responsavel: e.funcionario_responsavel ?? e.responsavel ?? '',
  }));

  // acciones
  const handleView = (data) => {
    setSelected(data);
    setDetailsOpen(true);
  };
  const handleEdit = (data) => {
    setSelected(data);
    setEditOpen(true);
  };
  const handleDelete = async (data) => {
    if (!window.confirm(`Deseja excluir solicitação #${data.id_solicitacao}?`)) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/materiais/${data.id_solicitacao}`, { method: 'DELETE' });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`HTTP ${res.status} /api/materiais/${data.id_solicitacao}: ${text.slice(0, 200)}`);
      }
      setAlertInfo({ open: true, message: 'Solicitação excluída com sucesso!', severity: 'success' });
      fetchData();
    } catch (err) {
      console.error('Erro ao excluir:', err);
      setAlertInfo({ open: true, message: `Erro ao excluir: ${err.message}`, severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 8, mb: 4 }}>
      <Backdrop
        sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1, flexDirection: 'column' }}
        open={loading}
      >
        <CircularProgress color="inherit" size={60} thickness={4} />
        <Typography sx={{ mt: 2, color: 'white' }}>Carregando dados...</Typography>
      </Backdrop>

      <Box
        sx={{
          maxWidth: 1200,
          mx: 'auto',
          px: { xs: 2, sm: 0 },
        }}
      >
        {/* Título + Botón alineado igual que Trabalhadores */}
        <Box sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3,
          flexWrap: 'wrap',
          gap: 2,
        }}>
          <Typography variant="h4" component="h1" gutterBottom sx={{ mb: { xs: 2, sm: 0 } }}>
            Gestão de Solicitações de Materiais
          </Typography>
          <Button
            variant="contained"
            color="secondary"
            startIcon={<AddIcon />}
            onClick={() => setEditOpen(true)}
            sx={{ width: { xs: '100%', sm: 'auto' } }}
          >
            Adicionar Solicitação
          </Button>
        </Box>

        <MateriaisTable
          rows={rows}
          loading={loading}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </Box>

      {/* modal de detalhes */}
      <MaterialRequestDetailsModal
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        request={selected}
      />

      {/* modal criar/editar */}
      <AdicionarMaterialModal
        open={editOpen}
        onClose={() => { setEditOpen(false); setSelected(null); fetchData(); }}
        requestData={selected}
        onSave={async (payload) => {
          const isEdit = !!payload.id_solicitacao;
          const url = isEdit
            ? `${API_BASE}/api/materiais/${payload.id_solicitacao}`
            : `${API_BASE}/api/materiais`;
          const method = isEdit ? 'PUT' : 'POST';

          setLoading(true);
          try {
            const res = await fetch(url, {
              method,
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload),
            });
            if (!res.ok) {
              const text = await res.text();
              throw new Error(`HTTP ${res.status} ${url}: ${text.slice(0, 200)}`);
            }
            setAlertInfo({ open: true, message: 'Solicitação guardada com sucesso!', severity: 'success' });
            await fetchData();
            setEditOpen(false);
            setSelected(null);
          } catch (err) {
            console.error('Erro ao guardar solicitação:', err);
            setAlertInfo({ open: true, message: `Erro ao guardar: ${err.message}`, severity: 'error' });
            throw err;
          } finally {
            setLoading(false);
          }
        }}
        estacionesOptions={estacionesOptions}
      />

      <Snackbar open={alertInfo.open} autoHideDuration={6000} onClose={handleCloseAlert} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert onClose={handleCloseAlert} severity={alertInfo.severity} sx={{ width: '100%' }}>
          {alertInfo.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default Materiais;