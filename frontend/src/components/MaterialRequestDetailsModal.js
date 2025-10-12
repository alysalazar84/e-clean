// src/components/MaterialRequestDetailsModal.js
import React from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Typography, Grid, Chip, Button, Divider, Box
} from '@mui/material';

const Field = ({ label, value }) => (
  <Grid container spacing={1} sx={{ mb: 1 }}>
    <Grid item xs={4}>
      <Typography variant="body2" color="textSecondary">{label}</Typography>
    </Grid>
    <Grid item xs={8}>
      <Typography variant="body1">{value || '—'}</Typography>
    </Grid>
  </Grid>
);

const MaterialRequestDetailsModal = ({ open, onClose, request }) => {
  if (!request) return null;

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>
        <Typography variant="h6" component="div">
          Solicitação #{request.id_solicitacao}
        </Typography>
      </DialogTitle>

      <DialogContent dividers>
        <Box sx={{ mb: 2 }}>
          <Grid container spacing={2}>
            <Grid item xs={6}><Field label="Data" value={request.data_solicitacao} /></Grid>
            <Grid item xs={6}><Field label="Estação" value={request.nome_estacao} /></Grid>
            <Grid item xs={6}><Field label="Distrito" value={request.distrito} /></Grid>
            <Grid item xs={6}><Field label="Responsável" value={request.responsavel} /></Grid>
            <Grid item xs={6}>
              <Typography variant="body2">Estado</Typography>
              <Chip label={request.estado} size="small" />
            </Grid>
            <Grid item xs={12}><Field label="Observações" value={request.observacoes} /></Grid>
          </Grid>
        </Box>

        <Divider sx={{ my: 2 }} />
        <Typography variant="subtitle1" sx={{ mb: 1 }}>Materiais solicitados</Typography>
        {(!request.materiais_solicitados || request.materiais_solicitados.length === 0) ? (
          <Typography>Nenhum material listado.</Typography>
        ) : (
          <Box sx={{ border: '1px solid #eee', borderRadius: 1 }}>
            {request.materiais_solicitados.map((m, idx) => (
              <Grid container key={idx} sx={{ px: 2, py: 1, borderBottom: '1px solid #eee' }}>
                <Grid item xs={4}><Typography>{m.item_key}</Typography></Grid>
                <Grid item xs={2}><Typography>{m.quantidade}</Typography></Grid>
                <Grid item xs={2}><Typography>{m.unidade}</Typography></Grid>
                <Grid item xs={2}><Typography>{m.talla || '—'}</Typography></Grid>
              </Grid>
            ))}
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} variant="contained">Fechar</Button>
      </DialogActions>
    </Dialog>
  );
};

export default MaterialRequestDetailsModal;