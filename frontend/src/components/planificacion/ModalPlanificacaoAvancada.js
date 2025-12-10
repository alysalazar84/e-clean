import React, { useState, useEffect, useMemo } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  TextField,
  MenuItem,
  RadioGroup,
  FormControlLabel,
  Radio,
  Checkbox,
  FormGroup,
  Alert,
  CircularProgress,
  Divider,
  Chip,
  Stack,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { ptBR } from 'date-fns/locale';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import SearchIcon from '@mui/icons-material/Search';
import InputAdornment from '@mui/material/InputAdornment';
import axios from 'axios';

function ModalPlanificacaoAvancada({
  open,
  onClose,
  estacaoPreselecionada = null,
  estacoes = [],
  trabalhadores = [],
  onPlanificacionRealizada,
}) {
  // --- ESTADO PRINCIPAL ---
  const [modo, setModo] = useState('asignar'); // "asignar" | "desasignar"
  const [idEstacao, setIdEstacao] = useState('');
  const [tipoPeriodo, setTipoPeriodo] = useState('intervalo'); // "unico" | "intervalo" | "indefinido"
  const [dataUnica, setDataUnica] = useState(null);
  const [dataInicio, setDataInicio] = useState(null);
  const [dataFim, setDataFim] = useState(null);
  const [apenasDiasUteis, setApenasDiasUteis] = useState(true);
  const [turno, setTurno] = useState('dia_inteiro'); // "dia_inteiro" | "manha" | "tarde"
  const [idsTrabalhadoresSelecionados, setIdsTrabalhadoresSelecionados] =
    useState([]);

  // UI
  const [filtroNome, setFiltroNome] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [resumen, setResumen] = useState(null);

  // Inicializar estação si viene preselecionada
  useEffect(() => {
    if (estacaoPreselecionada) {
      setIdEstacao(estacaoPreselecionada.id_estacao);
    } else {
      setIdEstacao('');
    }
  }, [estacaoPreselecionada, open]);

  // Reset al cerrar
  const handleClose = () => {
    setModo('asignar');
    setTipoPeriodo('intervalo');
    setDataUnica(null);
    setDataInicio(null);
    setDataFim(null);
    setApenasDiasUteis(true);
    setTurno('dia_inteiro');
    setIdsTrabalhadoresSelecionados([]);
    setFiltroNome('');
    setErrorMsg(null);
    setResumen(null);
    onClose();
  };

  // Filtrado de trabalhadores
  const trabalhadoresFiltrados = useMemo(() => {
    const texto = filtroNome.trim().toLowerCase();
    if (!Array.isArray(trabalhadores)) return [];
    if (!texto) return trabalhadores;
    return trabalhadores.filter((t) =>
      t.nome_completo.toLowerCase().includes(texto)
    );
  }, [trabalhadores, filtroNome]);

  const allSelected =
    trabalhadoresFiltrados.length > 0 &&
    trabalhadoresFiltrados.every((t) =>
      idsTrabalhadoresSelecionados.includes(t.id_trabalhador)
    );

  const toggleSelectAll = () => {
    if (allSelected) {
      // quitar todos los filtrados de la selección
      const idsFiltrados = new Set(
        trabalhadoresFiltrados.map((t) => t.id_trabalhador)
      );
      setIdsTrabalhadoresSelecionados((prev) =>
        prev.filter((id) => !idsFiltrados.has(id))
      );
    } else {
      // añadir todos los filtrados
      const ids = new Set(idsTrabalhadoresSelecionados);
      trabalhadoresFiltrados.forEach((t) => ids.add(t.id_trabalhador));
      setIdsTrabalhadoresSelecionados(Array.from(ids));
    }
  };

  const toggleTrabalhador = (id) => {
    setIdsTrabalhadoresSelecionados((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // Cálculo aproximado de nº de dias (para mostrar resumen)
  const calcularTotalDias = () => {
    if (tipoPeriodo === 'unico' && dataUnica) return 1;
    if (!dataInicio) return 0;

    const start = new Date(dataInicio);
    let end;

    if (tipoPeriodo === 'intervalo') {
      if (!dataFim) return 0;
      end = new Date(dataFim);
    } else {
      // indefinido: até +6 meses (solo para preview)
      end = new Date(start);
      end.setMonth(end.getMonth() + 6);
    }

    let total = 0;
    const current = new Date(start);
    while (current <= end) {
      if (apenasDiasUteis) {
        const day = current.getDay();
        if (day === 0 || day === 6) {
          current.setDate(current.getDate() + 1);
          continue;
        }
      }
      total++;
      current.setDate(current.getDate() + 1);
    }
    return total;
  };

  const formularioValido = () => {
    if (!idEstacao) return false;
    if (idsTrabalhadoresSelecionados.length === 0) return false;

    if (tipoPeriodo === 'unico') {
      if (!dataUnica) return false;
    } else if (tipoPeriodo === 'intervalo') {
      if (!dataInicio || !dataFim) return false;
      if (dataInicio > dataFim) return false;
    } else if (tipoPeriodo === 'indefinido') {
      if (!dataInicio) return false;
    }

    return true;
  };

  const handleConfirmar = async () => {
    if (!formularioValido()) return;

    setLoading(true);
    setErrorMsg(null);
    setResumen(null);

    try {
      let payload = {
        modo,
        id_estacao: idEstacao,
        ids_trabalhadores: idsTrabalhadoresSelecionados,
        tipo_periodo: tipoPeriodo,
        apenas_dias_uteis: apenasDiasUteis,
        turno,
      };

      const formatDate = (d) =>
        typeof d === 'string' ? d : d.toISOString().slice(0, 10);

      if (tipoPeriodo === 'unico') {
        payload.data_unica = formatDate(dataUnica);
      } else if (tipoPeriodo === 'intervalo') {
        payload.data_inicio = formatDate(dataInicio);
        payload.data_fim = formatDate(dataFim);
      } else if (tipoPeriodo === 'indefinido') {
        payload.data_inicio = formatDate(dataInicio);
      }

      const resp = await axios.post(
        'http://localhost:5000/api/planificacion/plan-avanzada',
        payload
      );

      setResumen(resp.data?.resumen || null);

      if (onPlanificacionRealizada) {
        await onPlanificacionRealizada();
      }

      // Cerrar directamente tras éxito
      handleClose();
    } catch (err) {
      console.error('Erro em plan-avanzada:', err);
      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        'Erro ao processar planificação.';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  // Estação seleccionada (para mostrar nombre)
  const estacaoActual = estacoes.find((e) => e.id_estacao === idEstacao);

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={ptBR}>
      <Dialog open={open} onClose={handleClose} maxWidth="lg" fullWidth>
        <DialogTitle>Planificação avançada</DialogTitle>

        <DialogContent dividers>
          {errorMsg && (
            <Box mb={2}>
              <Alert severity="error">{errorMsg}</Alert>
            </Box>
          )}

          {/* MODO (asignar / desasignar) */}
          <Box mb={2}>
            <Typography variant="subtitle2" gutterBottom>
              Modo
            </Typography>
            <RadioGroup
              row
              value={modo}
              onChange={(e) => setModo(e.target.value)}
            >
              <FormControlLabel
                value="asignar"
                control={<Radio />}
                label="Planificar (atribuir)"
              />
              <FormControlLabel
                value="desasignar"
                control={<Radio />}
                label="Desplanificar (remover)"
              />
            </RadioGroup>
          </Box>

          <Divider sx={{ my: 1.5 }} />

          {/* ESTAÇÃO */}
          <Box mb={2}>
            <Typography variant="subtitle2" gutterBottom>
              Estação
            </Typography>

            {estacaoPreselecionada ? (
              <TextField
                fullWidth
                size="small"
                value={estacaoPreselecionada.nome_estacao}
                label="Estação"
                InputProps={{ readOnly: true }}
              />
            ) : (
              <TextField
                select
                fullWidth
                size="small"
                label="Selecionar estação"
                value={idEstacao || ''}
                onChange={(e) => setIdEstacao(Number(e.target.value))}
              >
                {estacoes.map((e) => (
                  <MenuItem key={e.id_estacao} value={e.id_estacao}>
                    {e.nome_estacao} ({e.distrito} • {e.municipio})
                  </MenuItem>
                ))}
              </TextField>
            )}

            {estacaoActual && (
              <Box mt={0.5}>
                <Chip
                  label={`Req: ${estacaoActual.trabalhadores_requeridos} • Asig: ${estacaoActual.trabalhadores_asignados}`}
                  size="small"
                  color="primary"
                  variant="outlined"
                />
              </Box>
            )}
          </Box>

          <Divider sx={{ my: 1.5 }} />

          {/* PERÍODO */}
          <Box mb={2}>
            <Typography variant="subtitle2" gutterBottom>
              Período
            </Typography>

            <RadioGroup
              row
              value={tipoPeriodo}
              onChange={(e) => setTipoPeriodo(e.target.value)}
            >
              <FormControlLabel
                value="unico"
                control={<Radio />}
                label="Dia único"
              />
              <FormControlLabel
                value="intervalo"
                control={<Radio />}
                label="Intervalo de datas"
              />
              <FormControlLabel
                value="indefinido"
                control={<Radio />}
                label="Indefinido (a partir de)"
              />
            </RadioGroup>

            <Box mt={1} display="flex" gap={2} flexWrap="wrap">
              {tipoPeriodo === 'unico' && (
                <DatePicker
                  label="Data"
                  value={dataUnica}
                  onChange={(novo) => setDataUnica(novo)}
                  slotProps={{ textField: { size: 'small' } }}
                />
              )}

              {tipoPeriodo === 'intervalo' && (
                <>
                  <DatePicker
                    label="Data início"
                    value={dataInicio}
                    onChange={(novo) => setDataInicio(novo)}
                    slotProps={{ textField: { size: 'small' } }}
                  />
                  <DatePicker
                    label="Data fim"
                    value={dataFim}
                    onChange={(novo) => setDataFim(novo)}
                    slotProps={{ textField: { size: 'small' } }}
                  />
                </>
              )}

              {tipoPeriodo === 'indefinido' && (
                <DatePicker
                  label="Data início"
                  value={dataInicio}
                  onChange={(novo) => setDataInicio(novo)}
                  slotProps={{ textField: { size: 'small' } }}
                />
              )}

              <FormGroup sx={{ alignItems: 'flex-start' }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={apenasDiasUteis}
                      onChange={(e) => setApenasDiasUteis(e.target.checked)}
                    />
                  }
                  label="Apenas dias úteis"
                />
                <Typography variant="caption" color="text.secondary">
                  Sábados e domingos serão ignorados quando esta opção estiver
                  ativa.
                </Typography>
              </FormGroup>
            </Box>

            <Box mt={1}>
              <Typography variant="caption" color="text.secondary">
                Dias estimados (após filtro de dias úteis):{' '}
                <strong>{calcularTotalDias()}</strong>
              </Typography>
            </Box>
          </Box>

          <Divider sx={{ my: 1.5 }} />

          {/* TURNO */}
          <Box mb={2}>
            <Typography variant="subtitle2" gutterBottom>
              Turno
            </Typography>
            <RadioGroup
              row
              value={turno}
              onChange={(e) => setTurno(e.target.value)}
            >
              <FormControlLabel
                value="dia_inteiro"
                control={<Radio />}
                label="Dia inteiro"
              />
              <FormControlLabel
                value="manha"
                control={<Radio />}
                label="Manhã"
              />
              <FormControlLabel
                value="tarde"
                control={<Radio />}
                label="Tarde"
              />
            </RadioGroup>
          </Box>

          <Divider sx={{ my: 1.5 }} />

          {/* TRABALHADORES */}
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Trabalhadores ({trabalhadores.length})
            </Typography>

            <Box
              sx={{
                display: 'flex',
                gap: 2,
                flexDirection: { xs: 'column', md: 'row' },
              }}
            >
              <Box sx={{ flex: 1 }}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Pesquisar trabalhador"
                  value={filtroNome}
                  onChange={(e) => setFiltroNome(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                />

                <Box
                  mt={1}
                  sx={{
                    maxHeight: 250,
                    overflowY: 'auto',
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 1,
                  }}
                >
                  <List dense disablePadding>
                    <ListItem
                      button
                      onClick={toggleSelectAll}
                      sx={{ borderBottom: '1px solid', borderColor: 'divider' }}
                    >
                      <ListItemIcon sx={{ minWidth: 32 }}>
                        {allSelected ? (
                          <CheckBoxIcon fontSize="small" />
                        ) : (
                          <CheckBoxOutlineBlankIcon fontSize="small" />
                        )}
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          allSelected
                            ? 'Desselecionar todos (filtrados)'
                            : 'Selecionar todos (filtrados)'
                        }
                        secondary={`${trabalhadoresFiltrados.length} encontrados`}
                      />
                    </ListItem>

                    {trabalhadoresFiltrados.map((t) => {
                      const selected = idsTrabalhadoresSelecionados.includes(
                        t.id_trabalhador
                      );
                      return (
                        <ListItem
                          key={t.id_trabalhador}
                          button
                          onClick={() => toggleTrabalhador(t.id_trabalhador)}
                        >
                          <ListItemIcon sx={{ minWidth: 32 }}>
                            {selected ? (
                              <CheckBoxIcon fontSize="small" />
                            ) : (
                              <CheckBoxOutlineBlankIcon fontSize="small" />
                            )}
                          </ListItemIcon>
                          <ListItemText
                            primary={t.nome_completo}
                            secondary={
                              t.estado_asignacion === 'asignado'
                                ? `Asignado em ${t.nome_estacao_asignada || ''}`
                                : 'Disponível'
                            }
                          />
                        </ListItem>
                      );
                    })}

                    {trabalhadoresFiltrados.length === 0 && (
                      <ListItem>
                        <ListItemText
                          primaryTypographyProps={{ variant: 'caption' }}
                          primary="Nenhum trabalhador encontrado."
                        />
                      </ListItem>
                    )}
                  </List>
                </Box>
              </Box>

              <Box
                sx={{
                  width: { xs: '100%', md: 220 },
                  borderLeft: { md: '1px solid rgba(0,0,0,0.12)' },
                  pl: { md: 2 },
                  pt: { xs: 2, md: 0 },
                }}
              >
                <Typography variant="subtitle2" gutterBottom>
                  Resumo
                </Typography>

                <Stack spacing={1} mb={1}>
                  <Chip
                    label={`Selecionados: ${idsTrabalhadoresSelecionados.length}`}
                    size="small"
                  />
                  {estacaoActual && (
                    <Chip
                      label={`Estação: ${estacaoActual.nome_estacao}`}
                      size="small"
                    />
                  )}
                  <Chip
                    label={`Modo: ${modo === 'asignar' ? 'Planificar' : 'Desplanificar'}`}
                    size="small"
                  />
                  <Chip label={`Turno: ${turno}`} size="small" />
                  <Chip
                    label={`Dias estimados: ${calcularTotalDias()}`}
                    size="small"
                  />
                </Stack>

                {resumen && (
                  <Alert severity="success" sx={{ mt: 1 }}>
                    <Typography variant="caption">
                      {resumen.total_asignaciones_creadas || 0} criadas,{' '}
                      {resumen.total_asignaciones_ignoradas || 0} ignoradas,{' '}
                      {resumen.total_asignaciones_eliminadas || 0} removidas.
                    </Typography>
                  </Alert>
                )}
              </Box>
            </Box>
          </Box>
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose}>Cancelar</Button>
          <Button
            variant="contained"
            onClick={handleConfirmar}
            disabled={!formularioValido() || loading}
          >
            {loading ? <CircularProgress size={20} color="inherit" /> : 'Confirmar'}
          </Button>
        </DialogActions>
      </Dialog>
    </LocalizationProvider>
  );
}

export default ModalPlanificacaoAvancada;