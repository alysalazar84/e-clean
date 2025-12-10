// src/components/planificacion/PlanificarTrabalhadorModal.js
import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Box,
  Typography,
  Chip,
  Stack,
  Alert,
  CircularProgress,
  Autocomplete,
} from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import axios from 'axios';

function PlanificarTrabalhadorModal({
  open,
  onClose,
  estacao,
  fechaSeleccionada,
  onSuccess,
}) {
  const [trabalhadores, setTrabalhadores] = useState([]);
  const [loadingTrabalhadores, setLoadingTrabalhadores] = useState(false);
  const [trabalhadorSeleccionado, setTrabalhadorSeleccionado] = useState(null);
  const [tipoAsignacion, setTipoAsignacion] = useState('normal');
  const [horaEntrada, setHoraEntrada] = useState('');
  const [horaSalida, setHoraSalida] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (open && estacao) {
      cargarTrabalhadores();
    }
  }, [open, estacao, fechaSeleccionada]);

  const cargarTrabalhadores = async () => {
    setLoadingTrabalhadores(true);
    setError(null);
    try {
      const response = await axios.get(
        'http://localhost:5000/api/planificacion/trabalhadores',
        {
          params: {
            fecha: fechaSeleccionada,
            id_estacao: estacao?.id_estacao,
          },
        }
      );

      // Filtrar solo trabajadores disponibles o asignados a esta estación
      const trabajadoresDisponibles = response.data.filter(
        (t) =>
          t.estado_asignacion === 'disponible' ||
          t.id_estacao_asignada === estacao?.id_estacao
      );

      setTrabalhadores(trabajadoresDisponibles);
    } catch (err) {
      console.error('Erro ao carregar trabalhadores:', err);
      setError('Erro ao carregar trabalhadores. Tente novamente.');
    } finally {
      setLoadingTrabalhadores(false);
    }
  };

  const handleSubmit = async () => {
    if (!trabalhadorSeleccionado) {
      setError('Selecione um trabalhador.');
      return;
    }

    setProcesando(true);
    setError(null);

    try {
      // Si el trabajador ya está asignado a esta estación, no hacer nada
      if (
        trabalhadorSeleccionado.estado_asignacion === 'asignado' &&
        trabalhadorSeleccionado.id_estacao_asignada === estacao.id_estacao
      ) {
        setError('Este trabalhador já está asignado a esta estação.');
        setProcesando(false);
        return;
      }

      // Si el trabajador está asignado a otra estación, mover
      if (
        trabalhadorSeleccionado.estado_asignacion === 'asignado' &&
        trabalhadorSeleccionado.id_estacao_asignada !== estacao.id_estacao
      ) {
        await axios.put(
          `http://localhost:5000/api/planificacion/asignaciones/${trabalhadorSeleccionado.id_asignacion}`,
          {
            id_estacao: estacao.id_estacao,
            hora_entrada: horaEntrada || null,
            hora_salida: horaSalida || null,
            observaciones: observaciones || null,
          }
        );
      } else {
        // Trabajador disponible: crear nueva asignación
        await axios.post(
          'http://localhost:5000/api/planificacion/asignaciones',
          {
            id_trabalhador: trabalhadorSeleccionado.id_trabalhador,
            id_estacao: estacao.id_estacao,
            data_asignacion: fechaSeleccionada,
            tipo_asignacion: tipoAsignacion,
            hora_entrada: horaEntrada || null,
            hora_salida: horaSalida || null,
            observaciones: observaciones || null,
          }
        );
      }

      // Llamar callback de éxito
      if (onSuccess) {
        await onSuccess();
      }

      // Cerrar modal y resetear
      handleClose();
    } catch (err) {
      console.error('Erro ao planificar trabalhador:', err);
      setError(
        err.response?.data?.message ||
          'Erro ao planificar trabalhador. Tente novamente.'
      );
    } finally {
      setProcesando(false);
    }
  };

  const handleClose = () => {
    setTrabalhadorSeleccionado(null);
    setTipoAsignacion('normal');
    setHoraEntrada('');
    setHoraSalida('');
    setObservaciones('');
    setError(null);
    onClose();
  };

  const estacaoLlena =
    estacao &&
    estacao.trabalhadores_asignados >= estacao.trabalhadores_requeridos;

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box display="flex" alignItems="center" gap={1}>
          <PersonAddIcon color="primary" />
          <Box>
            <Typography variant="h6">Planificar Trabalhador</Typography>
            <Typography variant="caption" color="text.secondary">
              {estacao?.nome_estacao} • {fechaSeleccionada}
            </Typography>
          </Box>
        </Box>
      </DialogTitle>

      <DialogContent dividers>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {/* Info de la estación */}
        <Box mb={2}>
          <Stack direction="row" spacing={1} mb={1}>
            <Chip
              label={`Requeridos: ${estacao?.trabalhadores_requeridos || 0}`}
              size="small"
              variant="outlined"
            />
            <Chip
              label={`Asignados: ${estacao?.trabalhadores_asignados || 0}`}
              size="small"
              color="primary"
            />
            <Chip
              label={`Presentes: ${estacao?.trabalhadores_presentes || 0}`}
              size="small"
              color="success"
            />
          </Stack>

          {estacaoLlena && (
            <Alert severity="warning" sx={{ mt: 1 }}>
              Esta estação já tem o número requerido de trabalhadores. Se
              continuar, será considerado como <strong>reforço</strong>.
            </Alert>
          )}
        </Box>

        {/* Selector de trabajador */}
        <Autocomplete
          options={trabalhadores}
          getOptionLabel={(option) => option.nome_completo}
          value={trabalhadorSeleccionado}
          onChange={(event, newValue) => {
            setTrabalhadorSeleccionado(newValue);
            setError(null);
          }}
          loading={loadingTrabalhadores}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Trabalhador"
              required
              InputProps={{
                ...params.InputProps,
                endAdornment: (
                  <>
                    {loadingTrabalhadores ? (
                      <CircularProgress color="inherit" size={20} />
                    ) : null}
                    {params.InputProps.endAdornment}
                  </>
                ),
              }}
            />
          )}
          renderOption={(props, option) => (
            <li {...props}>
              <Box>
                <Typography variant="body2">{option.nome_completo}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {option.estado_asignacion === 'asignado'
                    ? `Asignado: ${option.nome_estacao_asignada}`
                    : 'Disponível'}
                </Typography>
              </Box>
            </li>
          )}
          disabled={loadingTrabalhadores || procesando}
          sx={{ mb: 2 }}
        />

        {/* Tipo de asignación (solo si estación llena) */}
        {estacaoLlena && trabalhadorSeleccionado && (
          <TextField
            select
            fullWidth
            label="Tipo de Asignação"
            value={tipoAsignacion}
            onChange={(e) => setTipoAsignacion(e.target.value)}
            disabled={procesando}
            sx={{ mb: 2 }}
          >
            <MenuItem value="refuerzo">Reforço</MenuItem>
            <MenuItem value="sustitucion">Substituição</MenuItem>
          </TextField>
        )}

        {/* Horarios */}
        <Stack direction="row" spacing={2} mb={2}>
          <TextField
            type="time"
            label="Hora de Entrada"
            value={horaEntrada}
            onChange={(e) => setHoraEntrada(e.target.value)}
            disabled={procesando}
            fullWidth
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            type="time"
            label="Hora de Saída"
            value={horaSalida}
            onChange={(e) => setHoraSalida(e.target.value)}
            disabled={procesando}
            fullWidth
            InputLabelProps={{ shrink: true }}
          />
        </Stack>

        {/* Observaciones */}
        <TextField
          fullWidth
          label="Observações"
          multiline
          rows={3}
          value={observaciones}
          onChange={(e) => setObservaciones(e.target.value)}
          disabled={procesando}
          placeholder="Observações adicionais (opcional)"
        />
      </DialogContent>

      <DialogActions>
        <Button onClick={handleClose} disabled={procesando}>
          Cancelar
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={procesando || !trabalhadorSeleccionado}
          startIcon={procesando ? <CircularProgress size={16} /> : null}
        >
          {procesando ? 'A planificar...' : 'Planificar'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default PlanificarTrabalhadorModal;