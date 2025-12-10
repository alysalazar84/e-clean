// src/components/planificacion/SemaforoIndicador.js
import React from 'react';
import { Box } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

function SemaforoIndicador({ requeridos = 0, presentes = 0, size = 'small' }) {
  const iconSize = size === 'small' ? 18 : 24;

  // Verde SOLO cuando requeridos == presentes y requeridos > 0
  const isOK =
    Number(requeridos) > 0 && Number(requeridos) === Number(presentes);

  const color = isOK ? '#4caf50' : '#f44336';
  const Icon = isOK ? CheckCircleIcon : ErrorOutlineIcon;

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        ml: 'auto',
      }}
    >
      <Icon sx={{ fontSize: iconSize, color }} />
    </Box>
  );
}

export default SemaforoIndicador;