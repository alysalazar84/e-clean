// src/pages/Avarias.jsx
import React, { useState, useEffect, useCallback } from 'react';
import Box               from '@mui/material/Box';
import Typography        from '@mui/material/Typography';
import Button            from '@mui/material/Button';
import Stack             from '@mui/material/Stack';
import TextField         from '@mui/material/TextField';
import MenuItem          from '@mui/material/MenuItem';
import IconButton        from '@mui/material/IconButton';
import Tooltip           from '@mui/material/Tooltip';
import Chip              from '@mui/material/Chip';
import CircularProgress  from '@mui/material/CircularProgress';
import Alert             from '@mui/material/Alert';
import Card              from '@mui/material/Card';
import CardContent       from '@mui/material/CardContent';
import CardActionArea    from '@mui/material/CardActionArea';
import Divider           from '@mui/material/Divider';
import Tabs              from '@mui/material/Tabs';
import Tab               from '@mui/material/Tab';

import AddIcon           from '@mui/icons-material/Add';
import RefreshIcon       from '@mui/icons-material/Refresh';
import FilterListIcon    from '@mui/icons-material/FilterList';
import FilterListOffIcon from '@mui/icons-material/FilterListOff';
import BuildIcon         from '@mui/icons-material/Build';
import InventoryIcon     from '@mui/icons-material/Inventory2';

import AvariasEstadoChip      from '../components/Avarias/AvariasEstadoChip';
import AvariasPrioridadeChip  from '../components/Avarias/AvariasPrioridadeChip';
import AvariasModalCriar      from '../components/Avarias/AvariasModalCriar';
import AvariasDrawerDetalhe   from '../components/Avarias/AvariasDrawerDetalhe';
import EquipamentosEstacao    from '../components/Avarias/EquipamentosEstacao';

import { useSnackbar }  from '../hooks/useSnackbar';
import SnackbarGlobal   from '../components/ui/SnackbarGlobal';

import { getAvarias } from '../services/avariasService';
import axios          from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const ESTADOS     = ['Pendente', 'Em Revisão', 'Planeado', 'Em Execução', 'Resolvido', 'Cancelado'];
const PRIORIDADES = ['Baixa', 'Média', 'Alta', 'Crítica'];

const FILTROS_VAZIOS = { estado: '', prioridade: '', id_estacao: '' };

// ── Card de avaria ────────────────────────────────────────────────────────────
const AvariaCard = ({ avaria, onClick }) => (
  <Card
    variant="outlined"
    sx={{
      borderRadius: 2,
      transition: 'box-shadow 0.2s',
      '&:hover': { boxShadow: 3 },
    }}
  >
    <CardActionArea onClick={() => onClick(avaria.id_avaria)} sx={{ p: 0 }}>
      <CardContent>
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
          <AvariasEstadoChip    estado={avaria.estado} />
          <AvariasPrioridadeChip prioridade={avaria.prioridade} />
          <Typography variant="caption" color="text.secondary" sx={{ ml: 'auto !important' }}>
            #{avaria.id_avaria}
          </Typography>
        </Stack>

        <Typography
          variant="body2"
          fontWeight={600}
          sx={{
            mb: 0.5,
            overflow: 'hidden',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
          }}
        >
          {avaria.descricao_problema}
        </Typography>

        <Divider sx={{ my: 1 }} />

        <Stack direction="row" spacing={2}>
          <Typography variant="caption" color="text.secondary">
            📍 {avaria.estacao_info?.nome_estacao || '—'}
          </Typography>
          {avaria.trabalhador_info && (
            <Typography variant="caption" color="text.secondary">
              👤 {avaria.trabalhador_info.nome_completo}
            </Typography>
          )}
          {(avaria.equipamento_detalhes?.nome || avaria.equipamento) && (
            <Typography variant="caption" color="text.secondary" sx={{ ml: 'auto !important' }}>
              🔧 {avaria.equipamento_detalhes?.nome || avaria.equipamento}
            </Typography>
          )}
        </Stack>

        <Typography variant="caption" color="text.disabled" display="block" sx={{ mt: 0.5 }}>
          {new Date(avaria.createdAt).toLocaleDateString('pt-PT', {
            day: '2-digit', month: 'short', year: 'numeric',
          })}
        </Typography>
      </CardContent>
    </CardActionArea>
  </Card>
);

// ── Página principal ──────────────────────────────────────────────────────────
const Avarias = () => {
  const [avarias,       setAvarias]       = useState([]);
  const [loading,       setLoading]       = useState(false);
  const [erro,          setErro]          = useState('');
  const [filtros,       setFiltros]       = useState(FILTROS_VAZIOS);
  const [estacoes,      setEstacoes]      = useState([]);
  const [trabalhadores, setTrabalhadores] = useState([]);
  const [modalCriar,    setModalCriar]    = useState(false);
  const [drawerAvaria,  setDrawerAvaria]  = useState(null);
  const [tabActiva,     setTabActiva]     = useState(0);

  const { snackbar, mostrar, cerrar } = useSnackbar();

  useEffect(() => {
    axios.get(`${BASE_URL}/estaciones`).then(r => setEstacoes(r.data)).catch(() => {});
    axios.get(`${BASE_URL}/trabalhadores`).then(r => setTrabalhadores(r.data)).catch(() => {});
  }, []);

  const carregarAvarias = useCallback(async () => {
    setLoading(true);
    setErro('');
    try {
      const data = await getAvarias(filtros);
      setAvarias(data);
    } catch {
      setErro('Erro ao carregar avarias.');
    } finally {
      setLoading(false);
    }
  }, [filtros]);

  useEffect(() => { carregarAvarias(); }, [carregarAvarias]);

  const handleFiltroChange = (e) => {
    const { name, value } = e.target;
    setFiltros(prev => ({ ...prev, [name]: value }));
  };

  const limparFiltros = () => setFiltros(FILTROS_VAZIOS);
  const temFiltros    = Object.values(filtros).some(v => v !== '');

  const contadores = ESTADOS.reduce((acc, est) => {
    acc[est] = avarias.filter(a => a.estado === est).length;
    return acc;
  }, {});

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, maxWidth: 1200, mx: 'auto' }}>

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ sm: 'center' }}
        justifyContent="space-between"
        spacing={2}
        sx={{ mb: 2 }}
      >
        <Box>
          <Stack direction="row" alignItems="center" spacing={1}>
            <BuildIcon color="primary" />
            <Typography variant="h5" fontWeight={700}>Avarias</Typography>
          </Stack>
          <Typography variant="body2" color="text.secondary">
            {avarias.length} avaria{avarias.length !== 1 ? 's' : ''} encontrada{avarias.length !== 1 ? 's' : ''}
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} alignItems="center">
          <Tooltip title={tabActiva === 0 ? 'Atualizar' : 'Disponível apenas no separador Avarias'}>
            <span>
              <IconButton onClick={carregarAvarias} disabled={loading || tabActiva !== 0}>
                <RefreshIcon />
              </IconButton>
            </span>
          </Tooltip>

          {tabActiva === 0 && (
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setModalCriar(true)}>
              Nova Avaria
            </Button>
          )}
        </Stack>
      </Stack>

      {/* ── Tabs ────────────────────────────────────────────────────────────── */}
      <Tabs
        value={tabActiva}
        onChange={(_, v) => setTabActiva(v)}
        sx={{ mb: 3, borderBottom: '1px solid', borderColor: 'divider' }}
      >
        <Tab
          label="Avarias"
          icon={<BuildIcon fontSize="small" />}
          iconPosition="start"
          sx={{ minHeight: 48, textTransform: 'none', fontWeight: 600 }}
        />
        <Tab
          label="Equipamentos"
          icon={<InventoryIcon fontSize="small" />}
          iconPosition="start"
          sx={{ minHeight: 48, textTransform: 'none', fontWeight: 600 }}
        />
      </Tabs>

      {/* ══════════════════════════════════════════════════════════════════════
          TAB 0 — AVARIAS
      ══════════════════════════════════════════════════════════════════════ */}
      {tabActiva === 0 && (
        <>
          <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ mb: 2 }}>
            {ESTADOS.map(est =>
              contadores[est] > 0 && (
                <Chip
                  key={est}
                  label={`${est} (${contadores[est]})`}
                  size="small"
                  variant={filtros.estado === est ? 'filled' : 'outlined'}
                  onClick={() => setFiltros(prev => ({
                    ...prev,
                    estado: prev.estado === est ? '' : est,
                  }))}
                  sx={{ cursor: 'pointer' }}
                />
              )
            )}
          </Stack>

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            alignItems="center"
            sx={{ mb: 3 }}
          >
            <FilterListIcon color="action" fontSize="small" />

            <TextField
              select size="small" label="Estado" name="estado"
              value={filtros.estado} onChange={handleFiltroChange}
              sx={{ minWidth: 140 }}
            >
              <MenuItem value="">Todos</MenuItem>
              {ESTADOS.map(e => <MenuItem key={e} value={e}>{e}</MenuItem>)}
            </TextField>

            <TextField
              select size="small" label="Prioridade" name="prioridade"
              value={filtros.prioridade} onChange={handleFiltroChange}
              sx={{ minWidth: 130 }}
            >
              <MenuItem value="">Todas</MenuItem>
              {PRIORIDADES.map(p => <MenuItem key={p} value={p}>{p}</MenuItem>)}
            </TextField>

            <TextField
              select size="small" label="Estação" name="id_estacao"
              value={filtros.id_estacao} onChange={handleFiltroChange}
              sx={{ minWidth: 180 }}
            >
              <MenuItem value="">Todas</MenuItem>
              {estacoes.map(e => (
                <MenuItem key={e.id_estacao} value={e.id_estacao}>{e.nome_estacao}</MenuItem>
              ))}
            </TextField>

            {temFiltros && (
              <Tooltip title="Limpar filtros">
                <IconButton size="small" onClick={limparFiltros}>
                  <FilterListOffIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </Stack>

          {erro && <Alert severity="error" sx={{ mb: 2 }}>{erro}</Alert>}

          {loading && (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
              <CircularProgress />
            </Box>
          )}

          {!loading && avarias.length === 0 && !erro && (
            <Box sx={{ textAlign: 'center', py: 8, color: 'text.secondary' }}>
              <BuildIcon sx={{ fontSize: 48, mb: 1, opacity: 0.3 }} />
              <Typography variant="body1">
                {temFiltros
                  ? 'Nenhuma avaria encontrada com esses filtros.'
                  : 'Ainda não há avarias registadas.'}
              </Typography>
              {!temFiltros && (
                <Button
                  variant="outlined" startIcon={<AddIcon />}
                  onClick={() => setModalCriar(true)}
                  sx={{ mt: 2 }}
                >
                  Registar primeira avaria
                </Button>
              )}
            </Box>
          )}

          {!loading && avarias.length > 0 && (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
                gap: 2,
              }}
            >
              {avarias.map(avaria => (
                <AvariaCard
                  key={avaria.id_avaria}
                  avaria={avaria}
                  onClick={setDrawerAvaria}
                />
              ))}
            </Box>
          )}
        </>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          TAB 1 — EQUIPAMENTOS
      ══════════════════════════════════════════════════════════════════════ */}
      {tabActiva === 1 && (
        <EquipamentosEstacao estacoes={estacoes} />
      )}

      {/* ── Modal crear ──────────────────────────────────────────────────────── */}
      <AvariasModalCriar
        open={modalCriar}
        onClose={() => setModalCriar(false)}
        onCriada={() => {
          setModalCriar(false);
          carregarAvarias();
          mostrar('Avaria registada com sucesso.', 'success');
        }}
        estacoes={estacoes}
        trabalhadores={trabalhadores}
      />

      {/* ── Drawer detalle ───────────────────────────────────────────────────── */}
      <AvariasDrawerDetalhe
        open={Boolean(drawerAvaria)}
        onClose={() => setDrawerAvaria(null)}
        idAvaria={drawerAvaria}
        onAtualizada={() => {
          carregarAvarias();
          mostrar('Avaria atualizada.', 'success');
        }}
      />

      {/* ── Snackbar ─────────────────────────────────────────────────────────── */}
      <SnackbarGlobal snackbar={snackbar} onClose={cerrar} />
    </Box>
  );
};

export default Avarias;