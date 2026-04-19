// src/components/Avarias/AvariasDrawerDetalhe.jsx
import React, { useState, useEffect, useCallback } from 'react';
import Drawer           from '@mui/material/Drawer';
import Box              from '@mui/material/Box';
import Typography       from '@mui/material/Typography';
import Divider          from '@mui/material/Divider';
import IconButton       from '@mui/material/IconButton';
import Button           from '@mui/material/Button';
import TextField        from '@mui/material/TextField';
import Stack            from '@mui/material/Stack';
import Chip             from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Alert            from '@mui/material/Alert';
import Dialog           from '@mui/material/Dialog';
import DialogContent    from '@mui/material/DialogContent';

import CloseIcon             from '@mui/icons-material/Close';
import EventIcon             from '@mui/icons-material/Event';
import PlayCircleIcon        from '@mui/icons-material/PlayCircle';
import ZoomInIcon            from '@mui/icons-material/ZoomIn';
import ImageNotSupportedIcon from '@mui/icons-material/ImageNotSupported';
import BuildIcon             from '@mui/icons-material/Build';

import AvariasEstadoChip       from './AvariasEstadoChip';
import AvariasPrioridadeChip   from './AvariasPrioridadeChip';
import AvariasTimeline         from './AvariasTimeline';
import AvariasModalIntervencao from './AvariasModalIntervencao';

import {
  getAvariaById,
  mudarEstado,
  adicionarComentario,
} from '../../services/avariasService';
import { TRANSICOES_ESTADO, ESTADO_COLOR } from '../../constants/avariasConstants';

// ── Constantes ────────────────────────────────────────────────────────────────
const DRAWER_WIDTH = 480;
const BASE_URL = (process.env.REACT_APP_API_URL || 'http://localhost:5000/api').replace('/api', '');

// ── Helpers ───────────────────────────────────────────────────────────────────
const isImagem    = (ev) => ev?.tipo === 'Foto';
const isVideo     = (ev) => ev?.tipo === 'Vídeo';
const urlCompleta = (path) => (path ? `${BASE_URL}${path}` : '');
const formatData  = (d) => d
  ? new Date(d).toLocaleDateString('pt-PT', { day: '2-digit', month: 'long', year: 'numeric' })
  : '—';

// ── Campo de detalhe ──────────────────────────────────────────────────────────
const Campo = ({ label, valor }) => (
  <Box sx={{ mb: 1 }}>
    <Typography variant="caption" color="text.secondary" display="block">{label}</Typography>
    <Typography variant="body2">{valor || '—'}</Typography>
  </Box>
);

// ── Miniatura de evidência ────────────────────────────────────────────────────
const EvidenciaThumbnail = ({ ev, onClick }) => {
  const [imgErro, setImgErro] = useState(false);
  const src = urlCompleta(ev.url_arquivo);

  if (isImagem(ev) && !imgErro) {
    return (
      <Box
        onClick={() => onClick(ev)}
        sx={{
          position: 'relative', width: 80, height: 80,
          borderRadius: 1, overflow: 'hidden', cursor: 'pointer',
          border: '1px solid', borderColor: 'divider', bgcolor: 'action.hover',
          '&:hover .zoom-icon': { opacity: 1 },
        }}
      >
        <Box
          component="img" src={src} alt={ev.legenda || 'evidência'}
          onError={() => setImgErro(true)}
          sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
        <Box
          className="zoom-icon"
          sx={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            bgcolor: 'rgba(0,0,0,0.35)', opacity: 0, transition: 'opacity 0.2s',
          }}
        >
          <ZoomInIcon sx={{ color: '#fff' }} />
        </Box>
      </Box>
    );
  }

  if (isVideo(ev)) {
    return (
      <Box
        onClick={() => onClick(ev)}
        sx={{
          width: 80, height: 80, borderRadius: 1, overflow: 'hidden', cursor: 'pointer',
          border: '1px solid', borderColor: 'divider', bgcolor: 'grey.100',
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', gap: 0.25,
          '&:hover': { bgcolor: 'grey.200' },
        }}
      >
        <PlayCircleIcon color="action" />
        <Typography variant="caption" noWrap sx={{ maxWidth: 72, fontSize: 9, px: 0.5, textAlign: 'center' }}>
          {ev.legenda}
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{
      width: 80, height: 80, borderRadius: 1,
      border: '1px solid', borderColor: 'divider', bgcolor: 'grey.50',
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', gap: 0.5,
    }}>
      <ImageNotSupportedIcon color="disabled" fontSize="small" />
      <Typography variant="caption" noWrap sx={{ maxWidth: 72, fontSize: 9, px: 0.5, textAlign: 'center' }}>
        {ev.legenda}
      </Typography>
    </Box>
  );
};

// ── Lightbox ──────────────────────────────────────────────────────────────────
const Lightbox = ({ ev, onClose }) => {
  if (!ev) return null;
  const src = urlCompleta(ev.url_arquivo);
  return (
    <Dialog open={Boolean(ev)} onClose={onClose} maxWidth="lg">
      <DialogContent sx={{ p: 1, bgcolor: '#000' }}>
        {isImagem(ev) && (
          <Box component="img" src={src} alt={ev.legenda || ''} sx={{ maxHeight: '80vh', maxWidth: '90vw', display: 'block' }} />
        )}
        {isVideo(ev) && (
          <Box component="video" src={src} controls autoPlay sx={{ maxHeight: '80vh', maxWidth: '90vw', display: 'block' }} />
        )}
        {ev.legenda && (
          <Typography variant="caption" sx={{ display: 'block', color: '#ccc', mt: 1, px: 1 }}>
            {ev.legenda}
          </Typography>
        )}
      </DialogContent>
    </Dialog>
  );
};

// ── Bloco de intervenção planeada ─────────────────────────────────────────────
const BlocoIntervencao = ({ intervencoes }) => {
  if (!intervencoes?.length) return null;
  const ultima = intervencoes[intervencoes.length - 1];
  return (
    <>
      <Divider sx={{ my: 2 }} />
      <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mb: 1 }}>
        <BuildIcon fontSize="small" color="primary" />
        <Typography variant="subtitle2">Intervenção Planeada</Typography>
      </Stack>
      <Campo label="Tipo"                valor={ultima.tipo_intervencao} />
      <Campo label="Data planeada"       valor={formatData(ultima.data_planeada)} />
      <Campo label="Fornecedor / Técnico" valor={ultima.fornecedor} />
      {ultima.custo_previsto != null && (
        <Campo label="Custo previsto" valor={`€ ${Number(ultima.custo_previsto).toFixed(2)}`} />
      )}
      {ultima.equipamento_substituto && (
        <Campo label="Equipamento substituto" valor={ultima.equipamento_substituto} />
      )}
      {ultima.observacoes && (
        <Campo label="Observações da intervenção" valor={ultima.observacoes} />
      )}
    </>
  );
};

// ── Drawer principal ──────────────────────────────────────────────────────────
const AvariasDrawerDetalhe = ({ open, onClose, idAvaria, onAtualizada }) => {
  const [avaria,          setAvaria]          = useState(null);
  const [loading,         setLoading]         = useState(false);
  const [erro,            setErro]            = useState('');
  const [comentario,      setComentario]      = useState('');
  const [enviando,        setEnviando]        = useState(false);
  const [openIntervencao, setOpenIntervencao] = useState(false);
  const [evidenciaAtiva,  setEvidenciaAtiva]  = useState(null);

  const carregarAvaria = useCallback(async () => {
    if (!idAvaria) return;
    setLoading(true);
    setErro('');
    try {
      const data = await getAvariaById(idAvaria);
      setAvaria(data);
    } catch {
      setErro('Erro ao carregar avaria.');
    } finally {
      setLoading(false);
    }
  }, [idAvaria]);

  useEffect(() => {
    if (open && idAvaria) carregarAvaria();
  }, [open, idAvaria, carregarAvaria]);

  const handleMudarEstado = async (estado_novo) => {
    try {
      await mudarEstado(idAvaria, estado_novo, '', 'Utilizador');
      await carregarAvaria();
      onAtualizada?.();
    } catch {
      setErro('Erro ao mudar estado.');
    }
  };

  const handleComentario = async () => {
    if (!comentario.trim()) return;
    setEnviando(true);
    try {
      await adicionarComentario(idAvaria, comentario, 'Utilizador');
      setComentario('');
      await carregarAvaria();
    } catch {
      setErro('Erro ao adicionar comentário.');
    } finally {
      setEnviando(false);
    }
  };

  const handleIntervencaoCriada = async () => {
    await carregarAvaria();
    onAtualizada?.();
  };

  const proximosEstados = avaria ? (TRANSICOES_ESTADO[avaria.estado] || []) : [];
  const evidencias      = avaria?.evidencias || [];

  return (
    <>
      <Drawer
        anchor="right"
        open={open}
        onClose={onClose}
        PaperProps={{ sx: { width: { xs: '100%', sm: DRAWER_WIDTH } } }}
      >
        {/* ── Header ──────────────────────────────────────────────────────── */}
        <Box sx={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          px: 2, py: 1.5, borderBottom: '1px solid', borderColor: 'divider',
          position: 'sticky', top: 0, bgcolor: 'background.paper', zIndex: 1,
        }}>
          <Typography variant="h6" fontWeight={600}>
            {avaria ? `Avaria #${avaria.id_avaria}` : 'Detalhe'}
          </Typography>
          <IconButton onClick={onClose} size="small"><CloseIcon /></IconButton>
        </Box>

        {/* ── Conteúdo ────────────────────────────────────────────────────── */}
        <Box sx={{ p: 2, overflowY: 'auto', flex: 1 }}>

          {loading && (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
              <CircularProgress />
            </Box>
          )}

          {erro && <Alert severity="error" sx={{ mb: 2 }}>{erro}</Alert>}

          {avaria && !loading && (
            <>
              {/* Estado + Prioridade */}
              <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
                <AvariasEstadoChip     estado={avaria.estado} />
                <AvariasPrioridadeChip prioridade={avaria.prioridade} />
              </Stack>

              {/* Descrição */}
              <Typography variant="body1" sx={{ mb: 2, fontWeight: 500 }}>
                {avaria.descricao_problema}
              </Typography>

              <Divider sx={{ mb: 2 }} />

              {/* Campos de detalhe */}
              <Campo label="Estação"      valor={avaria.estacao_info?.nome_estacao} />
              <Campo label="Responsável"  valor={avaria.trabalhador_info?.nome_completo} />
              <Campo label="Equipamento"  valor={avaria.equipamento_detalhes?.nome || avaria.equipamento} />
              <Campo label="Registado em" valor={formatData(avaria.createdAt)} />

              {/* ✅ Data de planeamento — visível após criar intervenção */}
              {avaria.data_planeamento && (
                <Campo
                  label="Data de planeamento"
                  valor={
                    <Stack direction="row" alignItems="center" spacing={0.5} component="span">
                      <EventIcon fontSize="inherit" sx={{ verticalAlign: 'middle' }} />
                      <span>{formatData(avaria.data_planeamento)}</span>
                    </Stack>
                  }
                />
              )}

              {avaria.data_resolucao && (
                <Campo label="Data de resolução" valor={formatData(avaria.data_resolucao)} />
              )}

              {avaria.observacoes && (
                <Box sx={{ mb: 1 }}>
                  <Typography variant="caption" color="text.secondary" display="block">Observações</Typography>
                  <Typography variant="body2">{avaria.observacoes}</Typography>
                </Box>
              )}

              {/* ✅ Bloco intervenção — dados completos da última intervenção */}
              <BlocoIntervencao intervencoes={avaria.intervencoes} />

              <Divider sx={{ my: 2 }} />

              {/* ── Evidências ─────────────────────────────────────────────── */}
              {evidencias.length > 0 && (
                <>
                  <Typography variant="subtitle2" sx={{ mb: 1 }}>
                    Evidências ({evidencias.length})
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                    {evidencias.map(ev => (
                      <EvidenciaThumbnail key={ev.id_evidencia} ev={ev} onClick={setEvidenciaAtiva} />
                    ))}
                  </Box>
                  <Typography variant="caption" color="text.disabled" display="block" sx={{ mb: 2 }}>
                    Clica numa imagem ou vídeo para ver em tamanho completo
                  </Typography>
                </>
              )}

              {/* ── Mudar estado ───────────────────────────────────────────── */}
              {proximosEstados.length > 0 && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>
                    Mudar estado para:
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap">
                    {proximosEstados.map(est => (
                      <Chip
                        key={est}
                        label={est}
                        onClick={() => handleMudarEstado(est)}
                        clickable size="small"
                        sx={{
                          fontWeight: 600,
                          bgcolor: ESTADO_COLOR[est]?.bg   || 'grey.100',
                          color:   ESTADO_COLOR[est]?.text || 'text.primary',
                        }}
                      />
                    ))}
                  </Stack>
                </Box>
              )}

              {/* ── Planear / Rever Intervenção ────────────────────────────── */}
              {['Pendente', 'Em Revisão', 'Planeado'].includes(avaria.estado) && (
                <>
                  <Divider sx={{ mb: 2 }} />
                  <Button
                    variant="outlined" fullWidth
                    onClick={() => setOpenIntervencao(true)}
                    startIcon={<EventIcon />}
                    sx={{ mb: 2 }}
                  >
                    {avaria.intervencoes?.length > 0 ? 'Rever Planeamento' : 'Planear Intervenção'}
                  </Button>
                </>
              )}

              {/* ── Comentário ─────────────────────────────────────────────── */}
              <Divider sx={{ mb: 2 }} />
              <TextField
                fullWidth size="small" label="Adicionar comentário"
                value={comentario}
                onChange={e => setComentario(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleComentario()}
                multiline maxRows={3} sx={{ mb: 1 }}
              />
              <Button
                variant="contained" fullWidth
                onClick={handleComentario}
                disabled={enviando || !comentario.trim()}
                startIcon={enviando ? <CircularProgress size={16} color="inherit" /> : undefined}
                sx={{ mb: 2 }}
              >
                {enviando ? 'A enviar...' : 'Enviar'}
              </Button>

              {/* ── Timeline ───────────────────────────────────────────────── */}
              <Divider sx={{ mb: 2 }} />
              <Typography variant="subtitle2" sx={{ mb: 1 }}>Histórico</Typography>
              <AvariasTimeline eventos={avaria.eventos || []} />
            </>
          )}
        </Box>
      </Drawer>

      <Lightbox ev={evidenciaAtiva} onClose={() => setEvidenciaAtiva(null)} />

      <AvariasModalIntervencao
        open={openIntervencao}
        onClose={() => setOpenIntervencao(false)}
        idAvaria={idAvaria}
        onCriada={handleIntervencaoCriada}
      />
    </>
  );
};

export default AvariasDrawerDetalhe;