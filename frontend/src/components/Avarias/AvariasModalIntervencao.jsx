// src/components/Avarias/AvariasModalIntervencao.jsx
import React, { useState, useEffect } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Grid from '@mui/material/Grid';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import InputAdornment from '@mui/material/InputAdornment';

import { criarIntervencao } from '../../services/avariasService';
import { INTERVENCAO_TIPOS } from '../../constants/avariasConstants';

const VAZIO = {
  tipo_intervencao: 'Reparação',
  data_planeada: '',
  fornecedor: '',
  custo_previsto: '',
  equipamento_substituto: '',
  observacoes: '',
};

const AvariasModalIntervencao = ({ open, onClose, onCriada, idAvaria }) => {
  const [form,    setForm]    = useState(VAZIO);
  const [loading, setLoading] = useState(false);
  const [erro,    setErro]    = useState('');

  useEffect(() => {
    if (open) { setForm(VAZIO); setErro(''); }
  }, [open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    if (!form.tipo_intervencao) { setErro('Seleciona o tipo de intervenção.'); return; }

    setLoading(true);
    setErro('');
    try {
      const payload = {
        tipo_intervencao:       form.tipo_intervencao,
        data_planeada:          form.data_planeada          || null,
        fornecedor:             form.fornecedor             || null,
        custo_previsto:         form.custo_previsto ? Number(form.custo_previsto) : null,
        equipamento_substituto: form.equipamento_substituto || null,
        observacoes:            form.observacoes            || null,
        utilizador_nome:        'Utilizador',
      };
      const resultado = await criarIntervencao(idAvaria, payload);
      onCriada(resultado);
      onClose();
    } catch (err) {
      setErro(err.response?.data?.error || 'Erro ao planear intervenção.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Planear Intervenção</DialogTitle>

      <DialogContent dividers>
        {erro && <Alert severity="error" sx={{ mb: 2 }}>{erro}</Alert>}

        <Grid container spacing={2}>

          {/* Tipo */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              select fullWidth size="small" label="Tipo de intervenção *"
              name="tipo_intervencao" value={form.tipo_intervencao} onChange={handleChange}
            >
              {INTERVENCAO_TIPOS.map(t => (
                <MenuItem key={t} value={t}>{t}</MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* Data planeada */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth size="small" label="Data planeada"
              name="data_planeada" value={form.data_planeada} onChange={handleChange}
              type="date" InputLabelProps={{ shrink: true }}
            />
          </Grid>

          {/* Fornecedor */}
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth size="small" label="Fornecedor / Técnico"
              name="fornecedor" value={form.fornecedor} onChange={handleChange}
              placeholder="Nome do fornecedor ou técnico responsável"
            />
          </Grid>

          {/* Custo previsto */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth size="small" label="Custo previsto"
              name="custo_previsto" value={form.custo_previsto} onChange={handleChange}
              type="number" inputProps={{ min: 0, step: 0.01 }}
              InputProps={{ startAdornment: <InputAdornment position="start">€</InputAdornment> }}
            />
          </Grid>

          {/* Equipamento substituto */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth size="small" label="Equipamento substituto"
              name="equipamento_substituto" value={form.equipamento_substituto} onChange={handleChange}
              placeholder="Se aplicável"
            />
          </Grid>

          {/* Observações */}
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth size="small" label="Observações"
              name="observacoes" value={form.observacoes} onChange={handleChange}
              multiline rows={3} placeholder="Detalhes adicionais sobre a intervenção..."
            />
          </Grid>

        </Grid>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} disabled={loading}>Cancelar</Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={loading}
          startIcon={loading ? <CircularProgress size={16} color="inherit" /> : undefined}
        >
          {loading ? 'A planear...' : 'Planear Intervenção'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AvariasModalIntervencao;
