// src/components/planificacion/SelectorFecha.js
import React from 'react';
import { Box, TextField, ToggleButton, ToggleButtonGroup, Stack } from '@mui/material';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import ViewWeekIcon from '@mui/icons-material/ViewWeek';
import ViewModuleIcon from '@mui/icons-material/ViewModule';

function SelectorFecha({ fechaSeleccionada, onFechaChange, vistaActual, onVistaChange }) {
  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
      <Box display="flex" alignItems="center" gap={1}>
        <CalendarTodayIcon color="action" />
        <TextField
          type="date"
          size="small"
          value={fechaSeleccionada}
          onChange={(e) => onFechaChange(e.target.value)}
          InputLabelProps={{ shrink: true }}
          sx={{ minWidth: 160 }}
        />
      </Box>

      <ToggleButtonGroup
        value={vistaActual}
        exclusive
        onChange={(e, newVista) => {
          if (newVista !== null) {
            onVistaChange(newVista);
          }
        }}
        size="small"
      >
        <ToggleButton value="dia">
          <CalendarTodayIcon fontSize="small" sx={{ mr: 0.5 }} />
          Día
        </ToggleButton>
        <ToggleButton value="semana">
          <ViewWeekIcon fontSize="small" sx={{ mr: 0.5 }} />
          Semana
        </ToggleButton>
        <ToggleButton value="mes">
          <ViewModuleIcon fontSize="small" sx={{ mr: 0.5 }} />
          Mes
        </ToggleButton>
      </ToggleButtonGroup>
    </Stack>
  );
}

export default SelectorFecha;