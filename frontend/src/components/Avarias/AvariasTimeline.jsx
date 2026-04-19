// src/components/Avarias/AvariasTimeline.jsx
import React from 'react';
import Timeline from '@mui/lab/Timeline';
import TimelineItem from '@mui/lab/TimelineItem';
import TimelineSeparator from '@mui/lab/TimelineSeparator';
import TimelineConnector from '@mui/lab/TimelineConnector';
import TimelineContent from '@mui/lab/TimelineContent';
import TimelineDot from '@mui/lab/TimelineDot';
import TimelineOppositeContent from '@mui/lab/TimelineOppositeContent';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';

// Iconos MUI
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import SwapHorizIcon        from '@mui/icons-material/SwapHoriz';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import EventIcon            from '@mui/icons-material/Event';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import InfoOutlinedIcon     from '@mui/icons-material/InfoOutlined';

import { EVENTO_TIPO_COLOR, ESTADO_COLOR } from '../../constants/avariasConstants';

// Selección de icono por tipo de evento
const getIcone = (tipo) => {
  switch (tipo) {
    case 'Criada':            return <AddCircleOutlineIcon fontSize="small" />;
    case 'Mudança de estado': return <SwapHorizIcon        fontSize="small" />;
    case 'Comentário':        return <ChatBubbleOutlineIcon fontSize="small" />;
    case 'Planeamento':       return <EventIcon            fontSize="small" />;
    case 'Resolução':         return <CheckCircleOutlineIcon fontSize="small" />;
    default:                  return <InfoOutlinedIcon     fontSize="small" />;
  }
};

const formatarData = (iso) => {
  if (!iso) return '';
  return new Date(iso).toLocaleString('pt-PT', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
};

const AvariasTimeline = ({ eventos = [] }) => {
  if (!eventos.length) {
    return (
      <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: 'center' }}>
        Sem eventos registados.
      </Typography>
    );
  }

  return (
    <Timeline position="right" sx={{ px: 0, py: 1 }}>
      {eventos.map((evento, idx) => {
        const cor = EVENTO_TIPO_COLOR[evento.tipo_evento] || '#616161';
        const isUltimo = idx === eventos.length - 1;

        return (
          <TimelineItem key={evento.id || idx} sx={{ minHeight: 56 }}>
            {/* Fecha a la izquierda */}
            <TimelineOppositeContent
              sx={{ flex: 0.35, pt: '10px', pr: 1 }}
              variant="caption"
              color="text.secondary"
            >
              {formatarData(evento.created_at || evento.createdAt)}
            </TimelineOppositeContent>

            {/* Separador con icono */}
            <TimelineSeparator>
              <TimelineDot sx={{ bgcolor: cor, boxShadow: 'none', p: '5px' }}>
                {getIcone(evento.tipo_evento)}
              </TimelineDot>
              {!isUltimo && <TimelineConnector sx={{ bgcolor: 'divider' }} />}
            </TimelineSeparator>

            {/* Contenido */}
            <TimelineContent sx={{ pt: '6px', pb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 0.5 }}>
                <Typography variant="body2" fontWeight={600}>
                  {evento.tipo_evento}
                </Typography>
                {evento.utilizador_nome && (
                  <Typography variant="caption" color="text.secondary">
                    — {evento.utilizador_nome}
                  </Typography>
                )}
              </Box>

              {/* Cambio de estado: mostrar anterior → nuevo */}
              {evento.estado_anterior && evento.estado_novo && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                  <Chip
                    label={evento.estado_anterior}
                    color={ESTADO_COLOR[evento.estado_anterior] || 'default'}
                    size="small"
                    variant="outlined"
                    sx={{ fontSize: '0.7rem' }}
                  />
                  <SwapHorizIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                  <Chip
                    label={evento.estado_novo}
                    color={ESTADO_COLOR[evento.estado_novo] || 'default'}
                    size="small"
                    sx={{ fontSize: '0.7rem' }}
                  />
                </Box>
              )}

              {/* Comentario */}
              {evento.comentario && (
                <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                  "{evento.comentario}"
                </Typography>
              )}
            </TimelineContent>
          </TimelineItem>
        );
      })}
    </Timeline>
  );
};

export default AvariasTimeline;
