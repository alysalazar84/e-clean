// src/components/Avarias/AvariasModalCriar.jsx
import React, { useState, useEffect, useRef } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Typography, MenuItem,
  CircularProgress, Alert, Snackbar, Box, Chip,
  IconButton, Tooltip, useTheme,
} from '@mui/material';
import Grid from '@mui/material/Grid';

import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CloseIcon       from '@mui/icons-material/Close';
import PlayCircleIcon  from '@mui/icons-material/PlayCircle';

import { criarAvaria, uploadEvidencias, getEquipamentosByEstacao } from '../../services/avariasService';
import { AVARIA_PRIORIDADES } from '../../constants/avariasConstants';

// ── Helpers ───────────────────────────────────────────────────────────────────
const isImagem   = (file) => file.type.startsWith('image/');
const isVideo    = (file) => file.type.startsWith('video/');
const formatBytes = (bytes) => {
  if (bytes < 1024)    return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
};

const MAX_FICHEIROS = 10;
const MAX_TAMANHO   = 100 * 1024 * 1024; // 100 MB

// ✅ Tipos aceptados — sincronizado con upload.js del backend
const ACCEPT = 'image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime';

const VAZIO = {
  id_estacao: '', id_trabalhador: '', id_equipamento: '', equipamento: '',
  descricao_problema: '', prioridade: 'Média', data_planeamento: '', observacoes: '',
};

// ─────────────────────────────────────────────────────────────────────────────
const AvariasModalCriar = ({ open, onClose, onCriada, estacoes = [], trabalhadores = [] }) => {
  const theme = useTheme();

  const [form,       setForm]       = useState(VAZIO);
  const [equipamentos, setEquipamentos] = useState([]);
  const [loadingEq,  setLoadingEq]  = useState(false);
  const [ficheiros,  setFicheiros]  = useState([]);
  const [loading,    setLoading]    = useState(false);
  const [alertInfo,  setAlertInfo]  = useState({ open: false, message: '', severity: 'success' });
  const inputRef = useRef(null);

  const styles = {
    modalSaveButton: {
      backgroundColor: theme.palette.secondary.main,
      color: theme.palette.secondary.contrastText,
      '&:hover': { backgroundColor: theme.palette.secondary.dark },
    },
    sectionTitle: {
      mt: 2, mb: 2,
      color: theme.palette.primary.main,
      fontWeight: 'bold',
    },
    col3: {
      width: { xs: '100%', sm: 'calc(33.33% - 11px)' },
      minWidth: { xs: 'auto', sm: '180px' },
    },
    col6:  { width: { xs: '100%', sm: 'calc(66.66% - 5px)' } },
    col12: { width: '100%' },
    truncateText: {
      '& .MuiSelect-select':    { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
      '& .MuiInputBase-input':  { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
    },
  };

  // ── Reset al abrir ──────────────────────────────────────────────────────
  useEffect(() => {
    if (open) {
      setForm(VAZIO);
      setEquipamentos([]);
      setAlertInfo({ open: false, message: '', severity: 'success' });
      setLoading(false);
      ficheiros.forEach(f => { if (f.preview) URL.revokeObjectURL(f.preview); });
      setFicheiros([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // ── Cargar equipamentos al elegir estação ───────────────────────────────
  useEffect(() => {
    if (!form.id_estacao) { setEquipamentos([]); return; }
    setLoadingEq(true);
    getEquipamentosByEstacao(form.id_estacao)
      .then(setEquipamentos)
      .catch(() => setEquipamentos([]))
      .finally(() => setLoadingEq(false));
  }, [form.id_estacao]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'id_estacao') {
      setForm(prev => ({ ...prev, id_estacao: value, id_equipamento: '', equipamento: '' }));
    } else if (name === 'id_equipamento') {
      setForm(prev => ({ ...prev, id_equipamento: value, equipamento: '' }));
    } else {
      setForm(prev => ({ ...prev, [name]: value }));
    }
  };

  // ── Ficheiros ───────────────────────────────────────────────────────────
  const handleFicheiros = (novos) => {
    const lista = Array.from(novos);
    const erros  = [];
    const validos = lista.filter(f => {
      if (!isImagem(f) && !isVideo(f)) { erros.push(`"${f.name}" — tipo não suportado.`); return false; }
      if (f.size > MAX_TAMANHO)        { erros.push(`"${f.name}" — supera 100 MB.`);       return false; }
      return true;
    });

    if (erros.length) {
      setAlertInfo({ open: true, message: erros.join(' '), severity: 'warning' });
      return;
    }
    if (ficheiros.length + validos.length > MAX_FICHEIROS) {
      setAlertInfo({ open: true, message: `Máximo ${MAX_FICHEIROS} ficheiros.`, severity: 'warning' });
      return;
    }

    setFicheiros(prev => [
      ...prev,
      ...validos.map(f => ({ file: f, preview: isImagem(f) ? URL.createObjectURL(f) : null })),
    ]);
  };

  const removerFicheiro = (idx) => {
    setFicheiros(prev => {
      if (prev[idx].preview) URL.revokeObjectURL(prev[idx].preview);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const handleDrop = (e) => { e.preventDefault(); handleFicheiros(e.dataTransfer.files); };

  // ── Submit ──────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!form.id_estacao) {
      setAlertInfo({ open: true, message: 'A estação é obrigatória.', severity: 'warning' });
      return;
    }
    if (!form.descricao_problema.trim()) {
      setAlertInfo({ open: true, message: 'A descrição do problema é obrigatória.', severity: 'warning' });
      return;
    }

    setLoading(true);
    setAlertInfo({ open: false, message: '', severity: 'success' });

    try {
      // 1️⃣ Crear la avaria
      const nova = await criarAvaria({
        id_estacao:         form.id_estacao,
        descricao_problema: form.descricao_problema,
        prioridade:         form.prioridade,
        id_trabalhador:     form.id_trabalhador  || null,
        id_equipamento:     form.id_equipamento  || null,
        equipamento:        form.equipamento     || null,
        data_planeamento:   form.data_planeamento || null,
        observacoes:        form.observacoes     || null,
        utilizador_nome:    'Utilizador',
      });

      // 2️⃣ Subir evidencias si las hay
      if (ficheiros.length > 0) {
        await uploadEvidencias(nova.id_avaria, ficheiros.map(f => f.file));
      }

      onCriada(nova);
      onClose();
    } catch (err) {
      setAlertInfo({
        open: true,
        message: err.response?.data?.error || 'Erro ao criar avaria.',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCloseAlert = (_, reason) => {
    if (reason === 'clickaway') return;
    setAlertInfo(prev => ({ ...prev, open: false }));
  };

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Adicionar Nova Avaria</DialogTitle>

      <DialogContent dividers>
        <Box component="form" onSubmit={e => e.preventDefault()}>

          {/* ══ Localização e Responsável ══════════════════════════════════ */}
          <Typography variant="subtitle2" sx={styles.sectionTitle}>
            Localização e Responsável
          </Typography>

          <Grid container spacing={2}>
            <Box sx={styles.col3}>
              <TextField
                select fullWidth size="small" label="Estação *"
                name="id_estacao" value={form.id_estacao} onChange={handleChange}
                sx={styles.truncateText}
              >
                {estacoes.length === 0
                  ? <MenuItem disabled>A carregar...</MenuItem>
                  : estacoes.map(e => (
                    <MenuItem key={e.id_estacao} value={e.id_estacao}>{e.nome_estacao}</MenuItem>
                  ))
                }
              </TextField>
            </Box>

            <Box sx={styles.col6}>
              <TextField
                select fullWidth size="small" label="Responsável"
                name="id_trabalhador" value={form.id_trabalhador} onChange={handleChange}
                sx={styles.truncateText}
              >
                <MenuItem value="">Nenhum</MenuItem>
                {trabalhadores.map(t => (
                  <MenuItem key={t.id_trabalhador} value={t.id_trabalhador}>{t.nome_completo}</MenuItem>
                ))}
              </TextField>
            </Box>
          </Grid>

          {/* ══ Equipamento ════════════════════════════════════════════════ */}
          <Typography variant="subtitle2" sx={styles.sectionTitle}>Equipamento</Typography>

          <Grid container spacing={2}>
            <Box sx={styles.col6}>
              <Tooltip title={!form.id_estacao ? 'Seleciona primeiro uma estação' : ''}>
                <span style={{ display: 'block' }}>
                  <TextField
                    select fullWidth size="small" label="Equipamento registado"
                    name="id_equipamento" value={form.id_equipamento} onChange={handleChange}
                    disabled={!form.id_estacao || loadingEq}
                    sx={styles.truncateText}
                  >
                    <MenuItem value="">Nenhum / Outro</MenuItem>
                    {equipamentos.map(eq => (
                      <MenuItem key={eq.id} value={eq.id}>{eq.nome}</MenuItem>
                    ))}
                  </TextField>
                </span>
              </Tooltip>
            </Box>

            {!form.id_equipamento && (
              <Box sx={styles.col6}>
                <TextField
                  fullWidth size="small" label="Equipamento (texto livre)"
                  name="equipamento" value={form.equipamento} onChange={handleChange}
                  placeholder="Ex: Tornador, Aspirador industrial..."
                />
              </Box>
            )}
          </Grid>

          {/* ══ Detalhes da Avaria ════════════════════════════════════════ */}
          <Typography variant="subtitle2" sx={styles.sectionTitle}>Detalhes da Avaria</Typography>

          <Box sx={{ ...styles.col12, mb: 2 }}>
            <TextField
              fullWidth size="small" label="Descrição do problema *"
              name="descricao_problema" value={form.descricao_problema} onChange={handleChange}
              multiline rows={3} placeholder="Descreve o problema observado..."
            />
          </Box>

          {/* ══ Prioridade e Planeamento ══════════════════════════════════ */}
          <Typography variant="subtitle2" sx={styles.sectionTitle}>Prioridade e Planeamento</Typography>

          <Grid container spacing={2}>
            <Box sx={styles.col3}>
              <TextField
                select fullWidth size="small" label="Prioridade"
                name="prioridade" value={form.prioridade} onChange={handleChange}
              >
                {AVARIA_PRIORIDADES.map(p => (
                  <MenuItem key={p} value={p}>{p}</MenuItem>
                ))}
              </TextField>
            </Box>

            <Box sx={styles.col3}>
              <TextField
                fullWidth size="small" label="Data planeada"
                name="data_planeamento" value={form.data_planeamento} onChange={handleChange}
                type="date" InputLabelProps={{ shrink: true }}
              />
            </Box>
          </Grid>

          <Box sx={{ ...styles.col12, mt: 2, mb: 2 }}>
            <TextField
              fullWidth size="small" label="Observações"
              name="observacoes" value={form.observacoes} onChange={handleChange}
              multiline rows={2} placeholder="Observações adicionais..."
            />
          </Box>

          {/* ══ Evidências ════════════════════════════════════════════════ */}
          <Typography variant="subtitle2" sx={styles.sectionTitle}>
            Evidências (Fotos / Vídeos)
          </Typography>

          {/* Zona de drop */}
          <Box
            onDragOver={e => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            sx={{
              border: '1px dashed', borderColor: 'grey.400', borderRadius: 1,
              py: 3, px: 2, display: 'flex', flexDirection: 'column',
              alignItems: 'center', gap: 0.5, cursor: 'pointer', bgcolor: 'grey.50',
              '&:hover': { borderColor: 'primary.main', bgcolor: 'action.hover' },
            }}
          >
            <CloudUploadIcon color="action" />
            <Typography variant="body2" color="text.secondary">
              Arrasta ficheiros aqui ou clica para selecionar
            </Typography>
            <Typography variant="caption" color="text.disabled">
              Imagens e vídeos · Máx. {MAX_FICHEIROS} ficheiros · 100 MB cada
            </Typography>

            {/* ✅ accept con imágenes Y vídeos */}
            <input
              ref={inputRef}
              type="file"
              multiple
              hidden
              accept={ACCEPT}
              onChange={e => { handleFicheiros(e.target.files); e.target.value = ''; }}
            />
          </Box>

          {/* Lista de archivos seleccionados */}
          {ficheiros.length > 0 && (
            <Box sx={{ mt: 1.5 }}>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {ficheiros.map(({ file, preview }, idx) => (
                  <Box
                    key={idx}
                    sx={{
                      position: 'relative',
                      width: 72, height: 72,
                      borderRadius: 1, overflow: 'hidden',
                      border: '1px solid', borderColor: 'divider',
                      bgcolor: 'grey.100',
                      display: 'flex', flexDirection: 'column',
                      alignItems: 'center', justifyContent: 'center',
                    }}
                  >
                    {/* Imagen preview */}
                    {preview && (
                      <Box
                        component="img"
                        src={preview}
                        alt={file.name}
                        sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                      />
                    )}

                    {/* Video preview */}
                    {isVideo(file) && (
                      <>
                        <PlayCircleIcon color="action" sx={{ fontSize: 28 }} />
                        <Typography variant="caption" noWrap sx={{ maxWidth: 64, fontSize: 9, px: 0.5, textAlign: 'center' }}>
                          {file.name}
                        </Typography>
                      </>
                    )}

                    {/* Botón eliminar */}
                    <Tooltip title={`${file.name} (${formatBytes(file.size)})`}>
                      <IconButton
                        size="small"
                        onClick={e => { e.stopPropagation(); removerFicheiro(idx); }}
                        sx={{
                          position: 'absolute', top: 1, right: 1,
                          bgcolor: 'rgba(0,0,0,0.55)', color: '#fff', p: '2px',
                          '&:hover': { bgcolor: 'error.main' },
                        }}
                      >
                        <CloseIcon sx={{ fontSize: 12 }} />
                      </IconButton>
                    </Tooltip>
                  </Box>
                ))}
              </Box>

              <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                {ficheiros.length} / {MAX_FICHEIROS} ficheiros selecionados
              </Typography>
            </Box>
          )}

        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} disabled={loading}>Cancelar</Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={loading}
          sx={styles.modalSaveButton}
        >
          {loading ? <CircularProgress size={20} color="inherit" /> : 'Guardar Avaria'}
        </Button>
      </DialogActions>

      <Snackbar
        open={alertInfo.open}
        autoHideDuration={5000}
        onClose={handleCloseAlert}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseAlert} severity={alertInfo.severity} variant="filled">
          {alertInfo.message}
        </Alert>
      </Snackbar>
    </Dialog>
  );
};

export default AvariasModalCriar;