// src/pages/Materiais.js
import React, { useEffect, useState, useCallback, useRef } from 'react';
import MateriaisTable from '../components/MateriaisTable';
import DetalhesSolicitacaoModal from '../components/DetalhesSolicitacaoModal';
import AdicionarMaterialModal from '../components/AdicionarMaterialModal';
import PlanearViagemModal from '../components/PlanearViagemModal';
import {
  Button,
  Box,
  Typography,
  CircularProgress,
  Backdrop,
  Snackbar,
  Alert,
  Container,
  ButtonGroup,
  ClickAwayListener,
  Grow,
  Paper,
  Popper,
  MenuItem,
  MenuList,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';

const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:5000';

const Materiais = () => {
  const [rows, setRows] = useState([]);
  const [filteredRows, setFilteredRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);

  // modales
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [viagemOpen, setViagemOpen] = useState(false);

  // alertas
  const [alertInfo, setAlertInfo] = useState({ open: false, message: '', severity: 'success' });

  // estaciones
  const [estacoes, setEstacoes] = useState([]);

  // Split Button
  const [openSplitButton, setOpenSplitButton] = useState(false);
  const anchorRef = useRef(null);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const options = ['Adicionar Solicitação', 'Planear Viagem'];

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
      const dataArray = Array.isArray(data) ? data : [];
      setRows(dataArray);
      setFilteredRows(dataArray);
    } catch (err) {
      console.error('Erro ao carregar materiais:', err);
      setAlertInfo({ open: true, message: `Erro ao carregar materiais: ${err.message}`, severity: 'error' });
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchEstacoes = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/estaciones`);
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

  const fetchSolicitacaoDetalhes = useCallback(async (idSolicitacao) => {
    try {
      const res = await fetch(`${API_BASE}/api/materiais/${idSolicitacao}`);
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`HTTP ${res.status} /api/materiais/${idSolicitacao}: ${text.slice(0, 200)}`);
      }
      const data = await res.json();
      return data;
    } catch (err) {
      console.error('Erro ao carregar detalhes da solicitação:', err);
      setAlertInfo({ open: true, message: `Erro ao carregar detalhes: ${err.message}`, severity: 'error' });
      return null;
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

  const handleView = useCallback(async (data) => {
    if (!data || !data.id_solicitacao) {
      console.error('Dados inválidos para ver detalhes:', data);
      return;
    }

    setLoading(true);
    try {
      const detalhes = await fetchSolicitacaoDetalhes(data.id_solicitacao);
      if (detalhes) {
        setSelected(detalhes);
        setDetailsOpen(true);
      }
    } catch (err) {
      console.error('Error en handleView:', err);
      setAlertInfo({
        open: true,
        message: `Erro ao carregar detalhes: ${err.message}`,
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [fetchSolicitacaoDetalhes]);

  const handleEdit = useCallback((data) => {
    setSelected(data);
    setEditOpen(true);
  }, []);

  const handleDelete = useCallback(async (data) => {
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
  }, [fetchData]);

  const handleRefreshAfterDelivery = useCallback(() => {
    fetchData();
  }, [fetchData]);

  // Handlers del Split Button
  const handleClickSplitButton = () => {
    if (selectedIndex === 0) {
      // Adicionar Solicitação
      setEditOpen(true);
    } else if (selectedIndex === 1) {
      // Planear Viagem
      const pendentes = rows.filter(r => r.estado === 'Pendente');
      setFilteredRows(pendentes);
      setViagemOpen(true);
    }
  };

  const handleMenuItemClick = (event, index) => {
    setSelectedIndex(index);
    setOpenSplitButton(false);
  };

  const handleToggleSplitButton = () => {
    setOpenSplitButton(prevOpen => !prevOpen);
  };

  const handleCloseSplitButton = (event) => {
    if (anchorRef.current && anchorRef.current.contains(event.target)) {
      return;
    }
    setOpenSplitButton(false);
  };

  // ✅ SOLUCIÓN: Actualización optimista + recarga con delay
  const handleViagemCreated = useCallback((result) => {
    console.log('✅ Viagem creada:', result);

    // 1️⃣ ACTUALIZACIÓN OPTIMISTA (inmediata en el frontend)
    if (result && result.solicitudes_ids && Array.isArray(result.solicitudes_ids)) {
      console.log('🔄 Actualizando estados optimísticamente:', result.solicitudes_ids);
      
      setRows(prevRows =>
        prevRows.map(sol =>
          result.solicitudes_ids.includes(sol.id_solicitacao)
            ? { ...sol, estado: 'Planejado' } // ✅ Cambio inmediato
            : sol
        )
      );

      setFilteredRows(prevFiltered =>
        prevFiltered.map(sol =>
          result.solicitudes_ids.includes(sol.id_solicitacao)
            ? { ...sol, estado: 'Planejado' } // ✅ Cambio inmediato
            : sol
        )
      );
    }

    // 2️⃣ CERRAR MODAL
    setViagemOpen(false);

    // 3️⃣ RECARGA DESDE EL BACKEND (con delay para asegurar sincronización)
    setTimeout(() => {
      console.log('🔄 Recargando datos desde el backend...');
      fetchData();
    }, 2500); // ✅ 2.5 segundos para asegurar que el backend terminó

  }, [fetchData]);

  // Calcular solicitudes pendientes
  const solicitacoesPendentes = rows.filter(r => r.estado === 'Pendente');

  return (
    <Container maxWidth="xl" sx={{ mt: 8, mb: 4 }}>
      <Backdrop
        sx={{ color: '#fff', zIndex: theme => theme.zIndex.drawer + 1, flexDirection: 'column' }}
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
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 3,
            flexWrap: 'wrap',
            gap: 2,
          }}
        >
          <Typography variant="h4" component="h1" gutterBottom sx={{ mb: { xs: 2, sm: 0 } }}>
            Materiais
          </Typography>

          {/* Split Button */}
          <ButtonGroup
            variant="contained"
            color="secondary"
            ref={anchorRef}
            aria-label="split button"
            sx={{ width: { xs: '100%', sm: 'auto' } }}
          >
            <Button
              startIcon={selectedIndex === 0 ? <AddIcon /> : <LocalShippingIcon />}
              onClick={handleClickSplitButton}
              sx={{ flex: 1 }}
            >
              {options[selectedIndex]}
            </Button>
            <Button
              size="small"
              aria-controls={openSplitButton ? 'split-button-menu' : undefined}
              aria-expanded={openSplitButton ? 'true' : undefined}
              aria-label="select merge strategy"
              aria-haspopup="menu"
              onClick={handleToggleSplitButton}
            >
              <ArrowDropDownIcon />
            </Button>
          </ButtonGroup>
          <Popper
            open={openSplitButton}
            anchorEl={anchorRef.current}
            role={undefined}
            transition
            disablePortal
            sx={{ zIndex: 1300 }}
          >
            {({ TransitionProps, placement }) => (
              <Grow
                {...TransitionProps}
                style={{
                  transformOrigin: placement === 'bottom' ? 'center top' : 'center bottom',
                }}
              >
                <Paper>
                  <ClickAwayListener onClickAway={handleCloseSplitButton}>
                    <MenuList id="split-button-menu" autoFocusItem>
                      {options.map((option, index) => (
                        <MenuItem
                          key={option}
                          selected={index === selectedIndex}
                          onClick={event => handleMenuItemClick(event, index)}
                        >
                          {index === 0 ? <AddIcon sx={{ mr: 1 }} /> : <LocalShippingIcon sx={{ mr: 1 }} />}
                          {option}
                        </MenuItem>
                      ))}
                    </MenuList>
                  </ClickAwayListener>
                </Paper>
              </Grow>
            )}
          </Popper>
        </Box>

        <MateriaisTable
          rows={filteredRows}
          loading={loading}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </Box>

      <DetalhesSolicitacaoModal
        open={detailsOpen}
        onClose={() => {
          setDetailsOpen(false);
          setSelected(null);
        }}
        solicitacao={selected}
        onEntregaRegistrada={handleRefreshAfterDelivery}
      />

      <AdicionarMaterialModal
        open={editOpen}
        onClose={() => {
          setEditOpen(false);
          setSelected(null);
          fetchData();
        }}
        requestData={selected}
        onSave={async payload => {
          const isEdit = !!payload.id_solicitacao;
          const url = isEdit ? `${API_BASE}/api/materiais/${payload.id_solicitacao}` : `${API_BASE}/api/materiais`;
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

      {/* Modal de Planear Viagem */}
      <PlanearViagemModal
        open={viagemOpen}
        onClose={() => {
          setViagemOpen(false);
          setFilteredRows(rows);
        }}
        solicitacoesPendentes={solicitacoesPendentes}
        onViagemCreated={handleViagemCreated}
      />

      <Snackbar
        open={alertInfo.open}
        autoHideDuration={6000}
        onClose={handleCloseAlert}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseAlert} severity={alertInfo.severity} sx={{ width: '100%' }}>
          {alertInfo.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default Materiais;