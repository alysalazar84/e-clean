// src/components/planificacion/ConfirmacionReasignacion.js
import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Alert,
  Box,
} from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';

function ConfirmacionReasignacion({
  open,
  onClose,
  onConfirm,
  trabalhador,
  estacaoOrigen,
  estacaoDestino,
  loading = false,
}) {
  if (!trabalhador) return null;

  const nomeOrigen = estacaoOrigen?.nome_estacao ?? 'N/A';
  const nomeDestino = estacaoDestino?.nome_estacao ?? 'N/A';

  const mensaje =
    estacaoDestino
      ? 'Este trabalhador será movido de uma estação para outra. A asignação anterior será atualizada.'
      : 'Este trabalhador será removido da estação selecionada. A asignação será cancelada.';

  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onClose}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>Confirmar Reasignación</DialogTitle>

      <DialogContent dividers>
        <Typography variant="subtitle1" gutterBottom>
          <strong>Trabalhador:</strong> {trabalhador.nome_completo}
        </Typography>

        <Typography variant="body2">
          <strong>De:</strong> {nomeOrigen}
        </Typography>
        <Typography variant="body2" gutterBottom>
          <strong>Para:</strong> {nomeDestino}
        </Typography>

        <Box mt={2}>
          <Alert
            icon={<WarningAmberIcon fontSize="inherit" />}
            severity="warning"
            variant="outlined"
          >
            {mensaje}
          </Alert>
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          Cancelar
        </Button>
        <Button
          onClick={onConfirm}
          color="primary"
          variant="contained"
          disabled={loading}
        >
          Confirmar
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default ConfirmacionReasignacion;