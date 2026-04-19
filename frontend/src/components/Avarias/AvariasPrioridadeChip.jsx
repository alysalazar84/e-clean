// src/components/Avarias/AvariasPrioridadeChip.jsx
import React from 'react';
import Chip from '@mui/material/Chip';
import { PRIORIDADE_COLOR, PRIORIDADE_HEX } from '../../constants/avariasConstants';

// Variante filled para Alta/Urgente, outlined para Baixa/Média
const AvariasPrioridadeChip = ({ prioridade, size = 'small', sx = {} }) => {
  if (!prioridade) return null;

  const isAlta = prioridade === 'Alta' || prioridade === 'Urgente';

  return (
    <Chip
      label={prioridade}
      color={PRIORIDADE_COLOR[prioridade] || 'default'}
      variant={isAlta ? 'filled' : 'outlined'}
      size={size}
      sx={{
        fontWeight: 600,
        letterSpacing: 0.3,
        ...(prioridade === 'Urgente' && {
          animation: 'pulse 1.8s ease-in-out infinite',
          '@keyframes pulse': {
            '0%':   { boxShadow: `0 0 0 0 ${PRIORIDADE_HEX['Urgente']}55` },
            '70%':  { boxShadow: `0 0 0 6px ${PRIORIDADE_HEX['Urgente']}00` },
            '100%': { boxShadow: `0 0 0 0 ${PRIORIDADE_HEX['Urgente']}00` },
          },
        }),
        ...sx,
      }}
    />
  );
};

export default AvariasPrioridadeChip;
