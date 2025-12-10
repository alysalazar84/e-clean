// src/components/planificacion/TrabalhadorDragItem.js
import React from 'react';
import { Paper, Typography, Chip, Stack, Box } from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';

function TrabalhadorDragItem({ trabalhador, isDragging = false }) {
  const {
    nome_completo,
    tipo_contrato,
    carta_conducao,
    estado_asignacion,
    nome_estacao_asignada,
  } = trabalhador;

  const isAsignado = estado_asignacion === 'asignado';

  return (
    <Paper
      elevation={isDragging ? 6 : 1}
      sx={{
        p: 1.5,
        cursor: 'grab',
        opacity: isDragging ? 0.5 : 1,
        border: isAsignado ? '2px solid' : '1px solid',
        borderColor: isAsignado ? 'primary.main' : 'grey.300',
        bgcolor: isAsignado ? 'primary.50' : 'background.paper',
        transition: 'all 0.2s',
        '&:hover': {
          boxShadow: 3,
          transform: 'translateY(-2px)',
        },
      }}
    >
      <Stack spacing={1}>
        <Box display="flex" alignItems="center" gap={1}>
          <PersonIcon fontSize="small" color="action" />
          <Typography variant="body2" fontWeight={500} noWrap>
            {nome_completo}
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} flexWrap="wrap">
          <Chip
            label={tipo_contrato}
            size="small"
            variant="outlined"
            sx={{ fontSize: '0.7rem' }}
          />
          {carta_conducao && (
            <Chip
              icon={<DirectionsCarIcon sx={{ fontSize: 14 }} />}
              label="Carta"
              size="small"
              color="success"
              sx={{ fontSize: '0.7rem' }}
            />
          )}
        </Stack>

        {isAsignado && (
          <Chip
            label={`Asignado: ${nome_estacao_asignada}`}
            size="small"
            color="primary"
            sx={{ fontSize: '0.7rem' }}
          />
        )}
      </Stack>
    </Paper>
  );
}

export default TrabalhadorDragItem;