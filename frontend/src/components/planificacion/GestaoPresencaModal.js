// src/components/planificacion/GestaoPresencaModal.js
import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Divider,
  CircularProgress,
  Stack,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import GroupAddIcon from '@mui/icons-material/GroupAdd';
import GroupRemoveIcon from '@mui/icons-material/GroupRemove';

function GestaoPresencaModal({
  open,
  onClose,
  estacao,
  trabalhadoresAsignados = [],
  onTogglePresencia,
  onMarcarTodosPresentes,
  onMarcarTodosAusentes,
  loading = false,
}) {
  const [procesando, setProcesando] = useState(false);

  const handleToggleIndividual = async (trab) => {
    if (onTogglePresencia) {
      setProcesando(true);
      await onTogglePresencia(trab);
      setProcesando(false);
    }
  };

  const handleMarcarTodos = async (estado) => {
    setProcesando(true);
    if (estado === 'presente' && onMarcarTodosPresentes) {
      await onMarcarTodosPresentes(trabalhadoresAsignados);
    } else if (estado === 'ausente' && onMarcarTodosAusentes) {
      await onMarcarTodosAusentes(trabalhadoresAsignados);
    }
    setProcesando(false);
  };

  const totalAsignados = trabalhadoresAsignados.length;
  const totalPresentes = trabalhadoresAsignados.filter(
    (t) => t.estado_asistencia === 'presente'
  ).length;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box>
          <Typography variant="h6" fontWeight={600}>
            Gestão de Presença
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {estacao?.nome_estacao || 'Estação'}
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent dividers>
        {/* Resumen */}
        <Box
          sx={{
            mb: 2,
            p: 1.5,
            backgroundColor: 'action.hover',
            borderRadius: 1,
          }}
        >
          <Typography variant="body2" fontWeight={600}>
            Resumo
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Presentes: <strong>{totalPresentes}</strong> / {totalAsignados}
          </Typography>
        </Box>

        {/* Botones masivos */}
        <Stack direction="row" spacing={1} mb={2}>
          <Button
            variant="outlined"
            size="small"
            color="success"
            startIcon={<GroupAddIcon />}
            onClick={() => handleMarcarTodos('presente')}
            disabled={procesando || totalAsignados === 0}
            fullWidth
          >
            Marcar Todos Presentes
          </Button>
          <Button
            variant="outlined"
            size="small"
            color="error"
            startIcon={<GroupRemoveIcon />}
            onClick={() => handleMarcarTodos('ausente')}
            disabled={procesando || totalAsignados === 0}
            fullWidth
          >
            Marcar Todos Ausentes
          </Button>
        </Stack>

        <Divider sx={{ mb: 1 }} />

        {/* Lista de trabajadores */}
        {totalAsignados === 0 ? (
          <Box py={3}>
            <Typography variant="body2" color="text.secondary" align="center">
              Nenhum trabalhador asignado a esta estação.
            </Typography>
          </Box>
        ) : (
          <List disablePadding>
            {trabalhadoresAsignados.map((trab, index) => {
              const presente = trab.estado_asistencia === 'presente';

              return (
                <React.Fragment key={trab.id_trabalhador}>
                  <ListItem
                    disablePadding
                    sx={{
                      py: 1,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                    }}
                  >
                    <ListItemText
                      primary={trab.nome_completo}
                      secondary={presente ? 'Presente' : 'Ausente'}
                      primaryTypographyProps={{
                        variant: 'body2',
                        fontWeight: presente ? 600 : 400,
                      }}
                      secondaryTypographyProps={{
                        variant: 'caption',
                        color: presente ? 'success.main' : 'text.secondary',
                      }}
                    />

                    <IconButton
                      size="small"
                      onClick={() => handleToggleIndividual(trab)}
                      disabled={procesando}
                    >
                      {presente ? (
                        <CheckCircleIcon
                          sx={{ color: 'success.main', fontSize: 24 }}
                        />
                      ) : (
                        <RadioButtonUncheckedIcon
                          sx={{ color: 'text.disabled', fontSize: 24 }}
                        />
                      )}
                    </IconButton>
                  </ListItem>
                  {index < trabalhadoresAsignados.length - 1 && <Divider />}
                </React.Fragment>
              );
            })}
          </List>
        )}

        {(loading || procesando) && (
          <Box display="flex" justifyContent="center" mt={2}>
            <CircularProgress size={24} />
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} disabled={procesando}>
          Fechar
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default GestaoPresencaModal;