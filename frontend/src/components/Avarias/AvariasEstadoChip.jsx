// src/components/Avarias/AvariasEstadoChip.jsx
import React from 'react';
import Chip from '@mui/material/Chip';
import { ESTADO_COLOR } from '../../constants/avariasConstants';

const AvariasEstadoChip = ({ estado, size = 'small', sx = {} }) => {
  if (!estado) return null;

  return (
    <Chip
      label={estado}
      color={ESTADO_COLOR[estado] || 'default'}
      size={size}
      sx={{ fontWeight: 600, letterSpacing: 0.3, ...sx }}
    />
  );
};

export default AvariasEstadoChip;
