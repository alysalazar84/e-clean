// src/components/planificacion/ConfirmacionAsignacionEspecial.js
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

function ConfirmacionAsignacionEspecial({
  open,
  onClose,
  onConfirm,
  trabalhador,
  estacao,
  loading = false,
}) {
  if (!trabalhador || !estacao) return null;

  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onClose}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>Asignación especial</DialogTitle>

      <DialogContent dividers>
        <Typography variant="subtitle1" gutterBottom>
          <strong>Trabalhador:</strong> {trabalhador.nome_completo}
        </Typography>
        <Typography variant="body2" gutterBottom>
          <strong>Estação:</strong> {estacao.nome_estacao}
        </Typography>

        <Box mt={2}>
          <Alert
            icon={<WarningAmberIcon fontSize="inherit" />}
            severity="warning"
            variant="outlined"
          >
            A estação já tem o número de trabalhadores requerido para este dia.
            Escolha se este trabalhador será um <strong>reforço adicional</strong>{' '}
            (aumenta o requerido) ou se vem <strong>substituir uma ausência</strong>.
          </Alert>
        </Box>
      </DialogContent>

      <DialogActions sx={{ justifyContent: 'space-between', px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={loading}>
          Cancelar
        </Button>

        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            color="warning"
            disabled={loading}
            onClick={() => onConfirm('sustitucion')}
          >
            Substituir ausência
          </Button>

          <Button
            variant="contained"
            color="primary"
            disabled={loading}
            onClick={() => onConfirm('refuerzo')}
          >
            Refuerzo adicional
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
}

export default ConfirmacionAsignacionEspecial;