// src/components/planificacion/ListaTrabalhadores.js
import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  InputAdornment,
  IconButton,
  Chip,
  Stack,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import { DraggableTrabalhador } from './DragDropHelpers';

function ListaTrabalhadores({
  trabalhadores = [],
  onSelectTrabalhador,
  onTogglePresencia,
}) {
  const [filtroTexto, setFiltroTexto] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('todos');
  // 'todos' | 'asignados' | 'nao_asignados' | 'presentes'

  // 1) Filtrado por estado (asignados / no / presentes)
  let lista = Array.isArray(trabalhadores) ? [...trabalhadores] : [];

  if (filtroEstado === 'asignados') {
    lista = lista.filter((t) => t.estado_asignacion === 'asignado');
  } else if (filtroEstado === 'nao_asignados') {
    lista = lista.filter((t) => t.estado_asignacion !== 'asignado');
  } else if (filtroEstado === 'presentes') {
    lista = lista.filter((t) => t.estado_asistencia === 'presente');
  }

  // 2) Filtrado por texto (nombre)
  const listaFiltrada = lista.filter((t) =>
    t.nome_completo.toLowerCase().includes(filtroTexto.toLowerCase())
  );

  const totalAsignados = trabalhadores.filter(
    (t) => t.estado_asignacion === 'asignado'
  ).length;
  const totalNoAsignados = trabalhadores.length - totalAsignados;
  const totalPresentes = trabalhadores.filter(
    (t) => t.estado_asistencia === 'presente'
  ).length;

  return (
    <Paper
      sx={{
        p: 1.5,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Título */}
      <Typography variant="subtitle1" fontWeight={600} gutterBottom>
        Trabalhadores ({trabalhadores.length || 0})
      </Typography>

      {/* Filtros de estado en 2 filas de 2 */}
      <Stack spacing={0.5} mb={1}>
        <Stack direction="row" spacing={0.5}>
          <Chip
            label={`Todos (${trabalhadores.length})`}
            size="small"
            variant={filtroEstado === 'todos' ? 'filled' : 'outlined'}
            color={filtroEstado === 'todos' ? 'primary' : 'default'}
            onClick={() => setFiltroEstado('todos')}
            sx={{ flex: 1 }}
          />
          <Chip
            label={`Asignados (${totalAsignados})`}
            size="small"
            variant={filtroEstado === 'asignados' ? 'filled' : 'outlined'}
            color={filtroEstado === 'asignados' ? 'primary' : 'default'}
            onClick={() => setFiltroEstado('asignados')}
            sx={{ flex: 1 }}
          />
        </Stack>

        <Stack direction="row" spacing={0.5}>
          <Chip
            label={`Não asignados (${totalNoAsignados})`}
            size="small"
            variant={filtroEstado === 'nao_asignados' ? 'filled' : 'outlined'}
            color={filtroEstado === 'nao_asignados' ? 'primary' : 'default'}
            onClick={() => setFiltroEstado('nao_asignados')}
            sx={{ flex: 1 }}
          />
          <Chip
            label={`Presentes (${totalPresentes})`}
            size="small"
            variant={filtroEstado === 'presentes' ? 'filled' : 'outlined'}
            color={filtroEstado === 'presentes' ? 'primary' : 'default'}
            onClick={() => setFiltroEstado('presentes')}
            sx={{ flex: 1 }}
          />
        </Stack>
      </Stack>

      {/* Buscador */}
      <TextField
        size="small"
        placeholder="Pesquisar trabalhador"
        value={filtroTexto}
        onChange={(e) => setFiltroTexto(e.target.value)}
        fullWidth
        sx={{ mb: 1.5 }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon fontSize="small" />
            </InputAdornment>
          ),
        }}
      />

      {/* Lista */}
      <Box sx={{ flexGrow: 1, overflowY: 'auto' }}>
        {listaFiltrada.length === 0 ? (
          <Typography
            variant="caption"
            color="text.secondary"
            align="center"
            display="block"
            sx={{ mt: 2 }}
          >
            Nenhum trabalhador encontrado.
          </Typography>
        ) : (
          <Stack spacing={0.5}>
            {listaFiltrada.map((trab) => {
              const asignado = trab.estado_asignacion === 'asignado';
              const presente = trab.estado_asistencia === 'presente';

              return (
                // FIX: se añadió la prop `trabalhador={trab}` para que
                // useDraggable lo pase en data.current y DragOverlay
                // pueda renderizar el visual correcto alineado con el cursor.
                <DraggableTrabalhador
                  key={trab.id_trabalhador}
                  id={`trab-${trab.id_trabalhador}`}
                  trabalhador={trab}
                >
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 0.6,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.5,
                      cursor: 'grab',
                      backgroundColor: asignado ? 'action.hover' : 'background.paper',
                    }}
                    onClick={() =>
                      onSelectTrabalhador && onSelectTrabalhador(trab)
                    }
                  >
                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                      <Typography
                        variant="caption"
                        noWrap
                        sx={{
                          fontSize: '0.8rem',
                          fontWeight: asignado ? 600 : 400,
                        }}
                      >
                        {trab.nome_completo}
                      </Typography>

                      <Box sx={{ display: 'flex', gap: 0.5, mt: 0.2 }}>
                        {asignado && (
                          <Chip
                            label={trab.nome_estacao_asignada || 'Asignado'}
                            size="small"
                            color="primary"
                            sx={{ height: 18, fontSize: '0.65rem' }}
                          />
                        )}
                        {!asignado && (
                          <Chip
                            label="Disponível"
                            size="small"
                            variant="outlined"
                            sx={{ height: 18, fontSize: '0.65rem' }}
                          />
                        )}
                      </Box>
                    </Box>

                    {/* Botón de presencia */}
                    {asignado && (
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          onTogglePresencia && onTogglePresencia(trab);
                        }}
                      >
                        {presente ? (
                          <CheckCircleIcon
                            sx={{ color: 'success.main', fontSize: 20 }}
                          />
                        ) : (
                          <RadioButtonUncheckedIcon
                            sx={{ color: 'text.disabled', fontSize: 20 }}
                          />
                        )}
                      </IconButton>
                    )}
                  </Paper>
                </DraggableTrabalhador>
              );
            })}
          </Stack>
        )}
      </Box>
    </Paper>
  );
}

export default ListaTrabalhadores;