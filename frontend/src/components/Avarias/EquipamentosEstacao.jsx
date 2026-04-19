// src/components/Avarias/EquipamentosEstacao.jsx
import React, { useState, useEffect, useCallback } from 'react';
import Box              from '@mui/material/Box';
import Typography       from '@mui/material/Typography';
import Stack            from '@mui/material/Stack';
import Button           from '@mui/material/Button';
import IconButton       from '@mui/material/IconButton';
import TextField        from '@mui/material/TextField';
import MenuItem         from '@mui/material/MenuItem';
import Chip             from '@mui/material/Chip';
import Tooltip          from '@mui/material/Tooltip';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog           from '@mui/material/Dialog';
import DialogTitle      from '@mui/material/DialogTitle';
import DialogContent    from '@mui/material/DialogContent';
import DialogActions    from '@mui/material/DialogActions';
import Alert            from '@mui/material/Alert';
import Switch           from '@mui/material/Switch';
import InputAdornment   from '@mui/material/InputAdornment';
import Grid             from '@mui/material/Grid';

import AddIcon       from '@mui/icons-material/Add';
import EditIcon      from '@mui/icons-material/Edit';
import SearchIcon    from '@mui/icons-material/Search';
import InventoryIcon from '@mui/icons-material/Inventory2';

import axios from 'axios';

import { useSnackbar } from '../../hooks/useSnackbar';
import SnackbarGlobal  from '../ui/SnackbarGlobal';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const TIPOS = ['Máquina', 'Ferramenta', 'Veículo', 'Electrodoméstico', 'Outro'];

const TIPO_COLOR = {
  'Máquina':          { bg: '#e3f2fd', text: '#1565c0' },
  'Ferramenta':       { bg: '#fce4ec', text: '#880e4f' },
  'Veículo':          { bg: '#e8f5e9', text: '#2e7d32' },
  'Electrodoméstico': { bg: '#fff3e0', text: '#e65100' },
  'Outro':            { bg: '#f3e5f5', text: '#6a1b9a' },
};

// ── Chip de tipo ──────────────────────────────────────────────────────────────
const TipoChip = ({ tipo }) => {
  const colors = TIPO_COLOR[tipo] || TIPO_COLOR['Outro'];
  return (
    <Chip
      label={tipo || 'Outro'}
      size="small"
      sx={{ bgcolor: colors.bg, color: colors.text, fontWeight: 600, fontSize: '0.7rem' }}
    />
  );
};

// ── Modal Criar / Editar ──────────────────────────────────────────────────────
const FORM_VAZIO = { nome: '', tipo: 'Outro', codigo_interno: '', id_estacao: '' };

const ModalEquipamento = ({ open, onClose, onSalvo, equipamento, estacoes }) => {
  const editando = Boolean(equipamento);
  const [form,    setForm]    = useState(FORM_VAZIO);
  const [loading, setLoading] = useState(false);
  const [erro,    setErro]    = useState('');

  useEffect(() => {
    if (open) {
      setErro('');
      setForm(equipamento
        ? {
            nome:           equipamento.nome           || '',
            tipo:           equipamento.tipo           || 'Outro',
            codigo_interno: equipamento.codigo_interno || '',
            id_estacao:     equipamento.id_estacao     || '',
          }
        : FORM_VAZIO
      );
    }
  }, [open, equipamento]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSalvar = async () => {
    if (!form.nome.trim()) { setErro('O nome é obrigatório.');  return; }
    if (!form.id_estacao)  { setErro('Seleciona uma estação.'); return; }

    setLoading(true);
    setErro('');
    try {
      if (editando) {
        await axios.patch(`${API}/avarias/equipamentos/${equipamento.id}/ativo`, { ativo: equipamento.ativo });
        await axios.post(`${API}/avarias/equipamentos`, {
          id_estacao:     form.id_estacao,
          nome:           form.nome.trim(),
          tipo:           form.tipo,
          codigo_interno: form.codigo_interno.trim() || null,
        });
      } else {
        await axios.post(`${API}/avarias/equipamentos`, {
          id_estacao:     form.id_estacao,
          nome:           form.nome.trim(),
          tipo:           form.tipo,
          codigo_interno: form.codigo_interno.trim() || null,
        });
      }
      onSalvo(editando ? 'Equipamento atualizado com sucesso.' : 'Equipamento criado com sucesso.');
      onClose();
    } catch (err) {
      setErro(err.response?.data?.error || 'Erro ao guardar equipamento.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{editando ? 'Editar Equipamento' : 'Novo Equipamento'}</DialogTitle>
      <DialogContent dividers>
        {erro && <Alert severity="error" sx={{ mb: 2 }}>{erro}</Alert>}
        <Grid container spacing={2}>

          <Grid size={{ xs: 12 }}>
            <TextField
              select fullWidth size="small" label="Estação *"
              name="id_estacao" value={form.id_estacao} onChange={handleChange}
              disabled={editando}
            >
              {estacoes.map(e => (
                <MenuItem key={e.id_estacao} value={e.id_estacao}>{e.nome_estacao}</MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth size="small" label="Nome do equipamento *"
              name="nome" value={form.nome} onChange={handleChange}
              placeholder="Ex: Máquina de pressão de água"
              autoFocus
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              select fullWidth size="small" label="Tipo"
              name="tipo" value={form.tipo} onChange={handleChange}
            >
              {TIPOS.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </TextField>
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth size="small" label="Código interno"
              name="codigo_interno" value={form.codigo_interno} onChange={handleChange}
              placeholder="Opcional"
            />
          </Grid>

        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>Cancelar</Button>
        <Button
          variant="contained"
          onClick={handleSalvar}
          disabled={loading}
          startIcon={loading ? <CircularProgress size={16} color="inherit" /> : undefined}
        >
          {loading ? 'A guardar...' : (editando ? 'Guardar alterações' : 'Criar equipamento')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// ── Linha de equipamento — adaptativa mobile/desktop ─────────────────────────
const LinhaEquipamento = ({ eq, onEditar, onToggleAtivo }) => (
  <Box
    sx={{
      px: 2, py: 1.25,
      borderBottom: '1px solid', borderColor: 'divider',
      opacity: eq.ativo ? 1 : 0.5,
      bgcolor: eq.ativo ? 'transparent' : 'action.hover',
      transition: 'opacity 0.2s, background 0.2s',
      '&:hover': { bgcolor: 'action.hover' },
    }}
  >
    {/* Fila superior: indicador + nome + acciones */}
    <Stack direction="row" alignItems="center" spacing={1}>

      <Box
        sx={{
          width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
          bgcolor: eq.ativo ? 'success.main' : 'text.disabled',
        }}
      />

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="body2" fontWeight={500} noWrap>{eq.nome}</Typography>
        {eq.codigo_interno && (
          <Typography variant="caption" color="text.secondary">{eq.codigo_interno}</Typography>
        )}
      </Box>

      {/* En desktop muestra también tipo y estação en la misma fila */}
      <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', gap: 1.5 }}>
        <TipoChip tipo={eq.tipo} />
        <Typography variant="caption" color="text.secondary" sx={{ minWidth: 90, textAlign: 'right' }} noWrap>
          {eq.estacao_info?.nome_estacao || '—'}
        </Typography>
      </Box>

      <Tooltip title={eq.ativo ? 'Desativar' : 'Ativar'} arrow>
        <Switch
          size="small"
          checked={Boolean(eq.ativo)}
          onChange={() => onToggleAtivo(eq)}
          color="success"
        />
      </Tooltip>

      <Tooltip title="Editar" arrow>
        <IconButton size="small" onClick={() => onEditar(eq)}>
          <EditIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    </Stack>

    {/* Fila inferior: tipo + estação — solo en mobile */}
    <Stack
      direction="row"
      spacing={1}
      alignItems="center"
      sx={{ mt: 0.5, ml: 2.5, display: { xs: 'flex', sm: 'none' } }}
    >
      <TipoChip tipo={eq.tipo} />
      <Typography variant="caption" color="text.secondary" noWrap>
        📍 {eq.estacao_info?.nome_estacao || '—'}
      </Typography>
    </Stack>
  </Box>
);

// ── Componente principal ──────────────────────────────────────────────────────
const EquipamentosEstacao = ({ estacoes = [] }) => {
  const [equipamentos,    setEquipamentos]    = useState([]);
  const [loading,         setLoading]         = useState(false);
  const [filtroEstacao,   setFiltroEstacao]   = useState('');
  const [filtroTexto,     setFiltroTexto]     = useState('');
  const [filtroAtivo,     setFiltroAtivo]     = useState('todos');
  const [modalOpen,       setModalOpen]       = useState(false);
  const [equipamentoEdit, setEquipamentoEdit] = useState(null);

  const { snackbar, mostrar, cerrar } = useSnackbar();

  const carregarEquipamentos = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${API}/avarias/equipamentos-todos`);
      setEquipamentos(data);
    } catch {
      mostrar('Erro ao carregar equipamentos.', 'error');
    } finally {
      setLoading(false);
    }
  }, [mostrar]);

  useEffect(() => { carregarEquipamentos(); }, [carregarEquipamentos]);

  const handleToggleAtivo = async (eq) => {
    try {
      await axios.patch(`${API}/avarias/equipamentos/${eq.id}/ativo`, { ativo: !eq.ativo });
      setEquipamentos(prev =>
        prev.map(e => e.id === eq.id ? { ...e, ativo: !eq.ativo } : e)
      );
      mostrar(eq.ativo ? 'Equipamento desativado.' : 'Equipamento ativado.', 'success');
    } catch {
      mostrar('Erro ao alterar estado do equipamento.', 'error');
    }
  };

  const handleEditar = (eq) => {
    setEquipamentoEdit(eq);
    setModalOpen(true);
  };

  const handleNovo = () => {
    setEquipamentoEdit(null);
    setModalOpen(true);
  };

  const handleSalvo = (mensagem) => {
    carregarEquipamentos();
    mostrar(mensagem || 'Equipamento guardado com sucesso.', 'success');
  };

  const listaFiltrada = equipamentos.filter(eq => {
    const textoOk   = !filtroTexto   || eq.nome.toLowerCase().includes(filtroTexto.toLowerCase())
                                     || (eq.codigo_interno || '').toLowerCase().includes(filtroTexto.toLowerCase());
    const estacaoOk = !filtroEstacao || String(eq.id_estacao) === String(filtroEstacao);
    const ativoOk   = filtroAtivo === 'todos'
                    || (filtroAtivo === 'ativos'   &&  eq.ativo)
                    || (filtroAtivo === 'inativos' && !eq.ativo);
    return textoOk && estacaoOk && ativoOk;
  });

  const totalAtivos   = equipamentos.filter(e => e.ativo).length;
  const totalInativos = equipamentos.filter(e => !e.ativo).length;

  return (
    <Box>

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ sm: 'center' }}
        sx={{ mb: 2 }}
        spacing={1}
      >
        <Box>
          <Typography variant="h6" fontWeight={600}>Equipamentos por Estação</Typography>
          <Typography variant="caption" color="text.secondary">
            {totalAtivos} ativo{totalAtivos !== 1 ? 's' : ''} · {totalInativos} inativo{totalInativos !== 1 ? 's' : ''}
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={handleNovo} size="small">
          Novo equipamento
        </Button>
      </Stack>

      {/* ── Toolbar de filtros ───────────────────────────────────────────────── */}
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2 }}>

        <TextField
          size="small"
          placeholder="Pesquisar nome ou código..."
          value={filtroTexto}
          onChange={e => setFiltroTexto(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" color="action" />
              </InputAdornment>
            ),
          }}
          sx={{ flex: 2, minWidth: 180 }}
        />

        <TextField
          select size="small" label="Estação"
          value={filtroEstacao}
          onChange={e => setFiltroEstacao(e.target.value)}
          sx={{ flex: 1.5, minWidth: 150 }}
        >
          <MenuItem value="">Todas as estações</MenuItem>
          {estacoes.map(e => (
            <MenuItem key={e.id_estacao} value={e.id_estacao}>{e.nome_estacao}</MenuItem>
          ))}
        </TextField>

        <TextField
          select size="small" label="Estado"
          value={filtroAtivo}
          onChange={e => setFiltroAtivo(e.target.value)}
          sx={{ flex: 1, minWidth: 130 }}
        >
          <MenuItem value="todos">Todos</MenuItem>
          <MenuItem value="ativos">Ativos</MenuItem>
          <MenuItem value="inativos">Inativos</MenuItem>
        </TextField>

      </Stack>

      {/* ── Lista ───────────────────────────────────────────────────────────── */}
      <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1, overflow: 'hidden' }}>

        {/* Cabeçalho — oculto en mobile */}
        <Box sx={{
          display: { xs: 'none', sm: 'flex' },
          alignItems: 'center',
          px: 2, py: 1,
          bgcolor: 'grey.50',
          borderBottom: '1px solid', borderColor: 'divider',
        }}>
          <Box sx={{ width: 8, mr: 1.5 }} />
          <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ flex: 1 }}>NOME</Typography>
          <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ mr: 1.5, width: 110 }}>TIPO</Typography>
          <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ mr: 1.5, width: 90, textAlign: 'right' }}>ESTAÇÃO</Typography>
          <Box sx={{ width: 82 }} />
        </Box>

        {/* Loading */}
        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress size={28} />
          </Box>
        )}

        {/* Empty state */}
        {!loading && listaFiltrada.length === 0 && (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 6, color: 'text.secondary' }}>
            <InventoryIcon sx={{ fontSize: 40, mb: 1, color: 'text.disabled' }} />
            <Typography variant="body2">
              {equipamentos.length === 0
                ? 'Ainda não existem equipamentos registados.'
                : 'Nenhum equipamento corresponde aos filtros.'}
            </Typography>
            {equipamentos.length === 0 && (
              <Button size="small" startIcon={<AddIcon />} onClick={handleNovo} sx={{ mt: 1.5 }}>
                Adicionar primeiro equipamento
              </Button>
            )}
          </Box>
        )}

        {/* Linhas */}
        {!loading && listaFiltrada.map(eq => (
          <LinhaEquipamento
            key={eq.id}
            eq={eq}
            onEditar={handleEditar}
            onToggleAtivo={handleToggleAtivo}
          />
        ))}

      </Box>

      {/* Contador resultados */}
      {!loading && listaFiltrada.length > 0 && (
        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
          A mostrar {listaFiltrada.length} de {equipamentos.length} equipamentos
        </Typography>
      )}

      {/* ── Modal criar / editar ─────────────────────────────────────────────── */}
      <ModalEquipamento
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSalvo={handleSalvo}
        equipamento={equipamentoEdit}
        estacoes={estacoes}
      />

      {/* ── Snackbar ─────────────────────────────────────────────────────────── */}
      <SnackbarGlobal snackbar={snackbar} onClose={cerrar} />

    </Box>
  );
};

export default EquipamentosEstacao;