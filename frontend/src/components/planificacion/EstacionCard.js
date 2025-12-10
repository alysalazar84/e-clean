// src/components/planificacion/EstacionCard.js
import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  IconButton,
  Divider,
  Stack,
  Tooltip,
} from '@mui/material';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import PeopleIcon from '@mui/icons-material/People';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import { useDraggable } from '@dnd-kit/core';
import SemaforoIndicador from './SemaforoIndicador';
import { DroppableEstacao } from './DragDropHelpers';

// Componente interno para hacer cada trabajador draggable
function TrabalhadorDraggableItem({ trab, estacao, onDesasignar, getEstadoChip }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `trab-${trab.id_trabalhador}`,
    data: { trabalhador: trab },
  });

  return (
    <Box
      ref={setNodeRef}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 0.5,
        p: 0.5,
        bgcolor: 'action.hover',
        borderRadius: 0.5,
        opacity: isDragging ? 0.5 : 1,
        transition: 'opacity 0.2s',
        '&:hover': {
          bgcolor: 'action.selected',
        },
      }}
    >
      {/* Zona draggable (solo el icono) */}
      <Box
        {...listeners}
        {...attributes}
        sx={{
          display: 'flex',
          alignItems: 'center',
          cursor: isDragging ? 'grabbing' : 'grab',
          color: 'text.secondary',
          '&:hover': {
            color: 'primary.main',
          },
        }}
      >
        <DragIndicatorIcon sx={{ fontSize: 16 }} />
      </Box>

      {/* Contenido del trabajador */}
      <Box flexGrow={1} minWidth={0}>
        <Typography
          variant="caption"
          noWrap
          sx={{ fontSize: '0.7rem', display: 'block' }}
        >
          {trab.nome_completo}
        </Typography>
        {getEstadoChip(trab)}
      </Box>

      {/* Botón de desasignar (fuera del drag) */}
      <Tooltip title="Desasignar">
        <IconButton
          size="small"
          onClick={() => {
            console.log('CLICK DESASIGNAR ->', { trab, estacao });
            onDesasignar(trab, estacao);
          }}
          sx={{ p: 0.3 }}
        >
          <RemoveCircleOutlineIcon sx={{ fontSize: 16 }} />
        </IconButton>
      </Tooltip>
    </Box>
  );
}

function EstacionCard({
  estacao,
  trabalhadoresAsignados = [],
  onAsignar,
  onDesasignar,
  onGestionarPresenca,
  onPlanificarTrabalhador, // NUEVO
}) {
  const {
    id_estacao,
    nome_estacao,
    distrito,
    municipio,
    trabalhadores_requeridos,
    trabalhadores_asignados,
    trabalhadores_presentes,
  } = estacao;

  const getEstadoChip = (trab) => {
    // 1) Refuerzo
    if (trab.tipo_asignacion === 'refuerzo') {
      return (
        <Tooltip title="Reforço adicional">
          <Chip
            icon={<AddCircleIcon sx={{ fontSize: 14 }} />}
            label="Reforço"
            size="small"
            sx={{
              height: 18,
              fontSize: '0.65rem',
              bgcolor: '#2196F3',
              color: 'white',
              '& .MuiChip-icon': { color: 'white' },
            }}
          />
        </Tooltip>
      );
    }

    // 2) Ausente
    if (trab.estado_asistencia !== 'presente') {
      return (
        <Tooltip title="Ausente">
          <Chip
            icon={
              <CancelIcon
                sx={{ fontSize: 14, color: '#E53935 !important' }}
              />
            }
            label="Ausente"
            size="small"
            sx={{
              height: 18,
              fontSize: '0.65rem',
              bgcolor: '#FFEBEE',
              color: '#C62828',
              '& .MuiChip-icon': { color: '#E53935' },
            }}
          />
        </Tooltip>
      );
    }

    // 3) Presente
    return (
      <Tooltip title="Presente">
        <Chip
          icon={
            <CheckCircleIcon
              sx={{ fontSize: 14, color: '#6BBE45 !important' }}
            />
          }
          label="Presente"
          size="small"
          sx={{
            height: 18,
            fontSize: '0.65rem',
            bgcolor: '#E8F5E9',
            color: '#2E7D32',
            '& .MuiChip-icon': { color: '#6BBE45' },
          }}
        />
      </Tooltip>
    );
  };

  return (
    <DroppableEstacao id={`estacao-${id_estacao}`}>
      <Card
        sx={{
          height: 280,
          width: 200,
          display: 'flex',
          flexDirection: 'column',
          border: '1px solid',
          borderColor: 'divider',
          transition: 'all 0.2s',
          '&:hover': {
            boxShadow: 3,
            borderColor: 'primary.main',
          },
        }}
      >
        <CardContent
          sx={{
            p: 1.5,
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
          }}
        >
          {/* HEADER + CHIPS + DIVIDER */}
          <Box>
            {/* Header */}
            <Box display="flex" alignItems="flex-start" gap={0.5} mb={1}>
              <Box flexGrow={1} minWidth={0}>
                <Typography
                  variant="subtitle2"
                  sx={{
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    lineHeight: 1.2,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                  }}
                >
                  {nome_estacao}
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontSize: '0.7rem' }}
                  noWrap
                >
                  {distrito} • {municipio}
                </Typography>
              </Box>

              {/* Semáforo a la derecha */}
              <SemaforoIndicador
                requeridos={trabalhadores_requeridos}
                presentes={trabalhadores_presentes ?? 0}
                size="small"
              />
            </Box>

            {/* Chips de números */}
            <Stack direction="row" spacing={0.5} mb={1} flexWrap="wrap">
              <Chip
                label={`Req: ${trabalhadores_requeridos}`}
                size="small"
                variant="outlined"
                sx={{ height: 20, fontSize: '0.7rem' }}
              />
              <Chip
                label={`Asig: ${trabalhadores_asignados}`}
                size="small"
                color="primary"
                sx={{ height: 20, fontSize: '0.7rem' }}
              />
              <Chip
                label={`Pres: ${trabalhadores_presentes ?? 0}`}
                size="small"
                color="success"
                sx={{ height: 20, fontSize: '0.7rem' }}
              />
            </Stack>

            <Divider sx={{ my: 0.5 }} />
          </Box>

          {/* ZONA SCROLLABLE DE TRABAJADORES */}
          <Box
            sx={{
              mt: 0.5,
              maxHeight: 140,
              overflowY: 'auto',
              flexShrink: 0,
              '&::-webkit-scrollbar': { width: 4 },
              '&::-webkit-scrollbar-thumb': {
                backgroundColor: 'rgba(0,0,0,0.2)',
                borderRadius: 2,
              },
            }}
          >
            {trabalhadoresAsignados.length === 0 ? (
              <Typography
                variant="caption"
                color="text.secondary"
                align="center"
                display="block"
                sx={{ mt: 1, fontSize: '0.7rem' }}
              >
                Nenhum trabalhador
              </Typography>
            ) : (
              <Stack spacing={0.5}>
                {trabalhadoresAsignados.map((trab) => (
                  <TrabalhadorDraggableItem
                    key={trab.id_trabalhador}
                    trab={trab}
                    estacao={estacao}
                    onDesasignar={onDesasignar}
                    getEstadoChip={getEstadoChip}
                  />
                ))}
              </Stack>
            )}
          </Box>

          {/* BOTONES FIJOS ABAJO (ahora 3 botones) */}
          <Box
            sx={{
              mt: 1,
              display: 'flex',
              gap: 0.5,
              marginTop: 'auto',
            }}
          >
            <Tooltip title="Asignar trabalhador">
              <IconButton
                size="small"
                color="primary"
                onClick={() => onAsignar(estacao)}
                sx={{ flex: 1 }}
              >
                <AddCircleOutlineIcon fontSize="small" />
              </IconButton>
            </Tooltip>

            <Tooltip title="Gestionar presença">
              <IconButton
                size="small"
                color="secondary"
                onClick={() => onGestionarPresenca(estacao)}
                sx={{ flex: 1 }}
              >
                <PeopleIcon fontSize="small" />
              </IconButton>
            </Tooltip>

            {/* NUEVO: Botón para planificar trabalhador */}
            <Tooltip title="Planificar trabalhador">
              <IconButton
                size="small"
                color="info"
                onClick={() => onPlanificarTrabalhador(estacao)}
                sx={{ flex: 1 }}
              >
                <CalendarTodayIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </CardContent>
      </Card>
    </DroppableEstacao>
  );
}

export default EstacionCard;