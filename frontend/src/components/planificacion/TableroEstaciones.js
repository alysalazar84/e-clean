// src/components/planificacion/TableroEstaciones.js
import React from 'react';
import {
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Typography,
  Chip,
  IconButton,
  Tooltip,
  Box,
  Stack,
} from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import SemaforoIndicador from './SemaforoIndicador';

function TableroEstaciones({ estacoes, onGestionarEstacao }) {
  const getDiferenciaChip = (diferencia) => {
    if (diferencia === 0) {
      return <Chip label="Completo" color="success" size="small" />;
    }
    if (diferencia > 0) {
      return <Chip label={`+${diferencia}`} color="info" size="small" />;
    }
    return <Chip label={`${diferencia}`} color="error" size="small" />;
  };

  return (
    <Paper sx={{ p: 2 }}>
      <Box mb={2} display="flex" justifyContent="space-between" alignItems="center">
        <Typography variant="h6">Estações ({estacoes.length})</Typography>
        <Stack direction="row" spacing={2}>
          <Stack direction="row" spacing={1} alignItems="center">
            <Box
              sx={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                bgcolor: 'success.main',
              }}
            />
            <Typography variant="caption">Cumplido</Typography>
          </Stack>
          <Stack direction="row" spacing={1} alignItems="center">
            <Box
              sx={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                bgcolor: 'error.main',
              }}
            />
            <Typography variant="caption">Déficit</Typography>
          </Stack>
        </Stack>
      </Box>

      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Estado</TableCell>
            <TableCell>Estação</TableCell>
            <TableCell>Distrito</TableCell>
            <TableCell>Município</TableCell>
            <TableCell align="center">Requeridos</TableCell>
            <TableCell align="center">Asignados</TableCell>
            <TableCell align="center">Presentes</TableCell> {/* NUEVA */}
            <TableCell align="center">Diferença</TableCell>
            <TableCell align="center">Ações</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {estacoes.map((estacao) => (
            <TableRow
              key={estacao.id_estacao}
              hover
              sx={{
                borderLeft: 4,
                borderLeftColor:
                  estacao.estado_cumplimiento === 'cumplido'
                    ? 'success.main'
                    : 'error.main',
              }}
            >
              <TableCell>
                <SemaforoIndicador
                  estado={estacao.estado_cumplimiento}
                  diferencia={estacao.diferencia}
                  size="small"
                />
              </TableCell>
              <TableCell>
                <Typography variant="body2" fontWeight={500}>
                  {estacao.nome_estacao}
                </Typography>
              </TableCell>
              <TableCell>{estacao.distrito}</TableCell>
              <TableCell>{estacao.municipio}</TableCell>
              <TableCell align="center">
                <Chip
                  label={estacao.trabalhadores_requeridos}
                  size="small"
                  color="default"
                  variant="outlined"
                />
              </TableCell>
              <TableCell align="center">
                <Chip
                  label={estacao.trabalhadores_asignados}
                  size="small"
                  color="primary"
                />
              </TableCell>
              <TableCell align="center"> {/* NUEVA */}
                <Chip
                  label={estacao.trabalhadores_presentes ?? 0}
                  size="small"
                  color="success"
                />
              </TableCell>
              <TableCell align="center">
                {getDiferenciaChip(estacao.diferencia)}
              </TableCell>
              <TableCell align="center">
                <Tooltip title="Gestionar asignaciones">
                  <IconButton
                    size="small"
                    color="primary"
                    onClick={() => onGestionarEstacao(estacao)}
                  >
                    <PeopleIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Paper>
  );
}

export default TableroEstaciones;