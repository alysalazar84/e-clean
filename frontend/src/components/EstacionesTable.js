// src/components/EstacionesTable.js
import React, { useRef, useState, useCallback, useEffect, useMemo } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
import 'ag-grid-community/styles/ag-theme-quartz.css';

import {
  Paper,
  IconButton,
  Typography,
  Box,
  CircularProgress,
  useTheme,
  Link
} from '@mui/material';

import {
  Visibility as VisibilityIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Phone as PhoneIcon,
  Schedule as ScheduleIcon,
  Person as PersonIcon
} from '@mui/icons-material';

// --- Register AG Grid modules ---
ModuleRegistry.registerModules([AllCommunityModule]);

// AG Grid translations (in Portuguese)
const AG_GRID_LOCALE_PT = {
  page: 'Página', more: 'Mais', to: 'a', of: 'de', next: 'Próxima', last: 'Última', first: 'Primeira', previous: 'Anterior',
  loadingOoo: 'A carregar...', noRowsToShow: 'Não há linhas para mostrar', filterOoo: 'Filtrar...',
  contains: 'Contém', notContains: 'Não contém', startsWith: 'Começa com', endsWith: 'Termina com', equals: 'Igual a',
  notEquals: 'Diferente de', lessThan: 'Menor que', lessThanOrEqual: 'Menor ou igual a', greaterThan: 'Maior que',
  greaterThanOrEqual: 'Maior ou igual a', inRange: 'No intervalo', inRangeStart: 'Início do intervalo', inRangeEnd: 'Fim do intervalo',
  applyFilter: 'Aplicar Filtro', resetFilter: 'Reiniciar Filtro', clearFilter: 'Limpar Filtro',
  sum: 'Soma', min: 'Mínimo', max: 'Máximo', avg: 'Média', count: 'Contagem', noAggregation: 'Nenhuma Agregação',
  dateFormat: 'dd/mm/yyyy',
  selectAll: 'Selecionar Tudo', searchOoo: 'Pesquisar...', blanks: 'Em Branco',
  totalRows: 'Total de Registos',
  pinColumn: 'Fixar Coluna', value: 'Valor', noValue: 'Sem Valor',
  invalidDate: 'Data Inválida',
};

function EstacionesTable({ rows, loading, onView, onEdit, onDelete }) {
  const theme = useTheme();
  const gridApiRef = useRef(null);

  const [agGridTheme, setAgGridTheme] = useState('ag-theme-quartz');

  useEffect(() => {
    // Ajusta el tema de AG Grid según el modo de tema de Material-UI (claro/oscuro)
    if (theme.palette.mode === 'dark') {
      setAgGridTheme('ag-theme-quartz-dark');
    } else {
      setAgGridTheme('ag-theme-quartz');
    }
  }, [theme.palette.mode]);


  const onGridReady = useCallback((params) => {
    gridApiRef.current = params.api;
    // No se llama sizeColumnsToFit() aquí inicialmente para que se ajuste naturalmente
  }, []);

  const [columnDefs] = useState([
    {
      field: 'id_estacao',
      headerName: 'ID',
      sortable: true,
      filter: true,
      width: 80,
      headerClass: 'ag-header-cell-centered',
      cellClass: 'ag-cell-centered'
    },
    {
      field: 'nome_estacao',
      headerName: 'Nome da Estação',
      sortable: true,
      filter: true,
      flex: 1,
      minWidth: 180,
      headerClass: 'ag-header-cell-centered',
      cellClass: 'ag-cell-left-aligned'
    },
    {
      field: 'distrito',
      headerName: 'Distrito',
      sortable: true,
      filter: true,
      width: 140,
      headerClass: 'ag-header-cell-centered',
      cellClass: 'ag-cell-left-aligned'
    },
    {
      field: 'horario_inicio',
      headerName: 'Horário de Entrada',
      sortable: true,
      filter: true,
      minWidth: 160,
      headerClass: 'ag-header-cell-centered',
      cellClass: 'ag-cell-centered',
      cellRenderer: (params) => (
        params.value ? (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
            <ScheduleIcon sx={{ mr: 0.5, fontSize: 'small', color: theme.palette.text.secondary }} />
            {params.value}
          </Box>
        ) : null
      ),
    },
    {
      field: 'horario_fim',
      headerName: 'Horário de Saída',
      sortable: true,
      filter: true,
      minWidth: 160,
      headerClass: 'ag-header-cell-centered',
      cellClass: 'ag-cell-centered',
      cellRenderer: (params) => (
        params.value ? (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
            <ScheduleIcon sx={{ mr: 0.5, fontSize: 'small', color: theme.palette.text.secondary }} />
            {params.value}
          </Box>
        ) : null
      ),
    },
    {
      field: 'telefone_juridico',
      headerName: 'Telefone de Contacto',
      sortable: true,
      filter: true,
      flex: 1,
      minWidth: 180,
      headerClass: 'ag-header-cell-centered',
      cellClass: 'ag-cell-centered',
      cellRenderer: (params) => (
        params.value ? (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
            <PhoneIcon sx={{ mr: 0.5, fontSize: 'small', color: theme.palette.text.secondary }} />
            <Link href={`tel:${params.value}`} target="_blank" rel="noopener noreferrer" color="inherit" underline="hover">
              {params.value}
            </Link>
          </Box>
        ) : null
      ),
    },
    {
      field: 'funcionario_responsavel',
      headerName: 'Funcionário Responsável',
      sortable: true,
      filter: true,
      flex: 1,
      minWidth: 200,
      headerClass: 'ag-header-cell-centered',
      cellClass: 'ag-cell-left-aligned',
      cellRenderer: (params) => (
        params.value ? (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', height: '100%' }}>
            <PersonIcon sx={{ mr: 0.5, fontSize: 'small', color: theme.palette.text.secondary }} />
            {params.value}
          </Box>
        ) : null
      ),
    },
    {
      headerName: 'Ações',
      width: 150,
      cellRenderer: (params) => (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', gap: 1 }}>
          <IconButton
            size="small"
            onClick={() => onView(params.data)}
            color="info"
            aria-label="Ver detalhes"
          >
            <VisibilityIcon fontSize="small" />
          </IconButton>
          <IconButton
            size="small"
            onClick={() => onEdit(params.data)}
            color="primary"
            aria-label="Editar"
          >
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton
            size="small"
            onClick={() => onDelete(params.data.id_estacao)}
            color="error"
            aria-label="Eliminar"
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Box>
      ),
      sortable: false,
      filter: false,
      resizable: false,
      cellClass: 'ag-cell-centered',
      headerClass: 'ag-header-cell-centered',
    },
  ]);

  const defaultColDef = useMemo(() => ({
    resizable: true,
    minWidth: 100,
  }), []);

  return (
    <Paper
      elevation={3}
      sx={{
        p: { xs: 1, sm: 2 },
        borderRadius: 2,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        // Removido minHeight aquí para que se ajuste al contenido del grid
        // Removido maxWidth y mx: 'auto' ya que el componente padre (Home.js) se encargará de esto
        flex: 1, // Esto permite que el Paper ocupe el espacio disponible
        backgroundColor: '#fff', // Asegura el fondo blanco explícitamente
      }}
    >
      {loading ? (
        <Box sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          flex: 1,
          minHeight: 400
        }}>
          <CircularProgress />
          <Typography variant="h6" color="text.secondary" sx={{ ml: 2 }}>A carregar estações...</Typography>
        </Box>
      ) : (
        <Box
          className={agGridTheme} // Aplica el tema de AG Grid (claro u oscuro)
          sx={{
            width: '100%',
            height: 456, // <--- Altura fija para 15 registros (36px header + 15 * 28px rows)
            // Estilos generales para centrar todo el contenido de la celda y el header
            '& .ag-header-cell-label': {
                justifyContent: 'center',
                width: '100%',
            },
            '& .ag-header-cell-text': {
                textAlign: 'center',
                width: '100%',
            },
            '& .ag-cell': {
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
            },
            // Sobreescribir para alinear a la izquierda donde sea necesario para las celdas (registros)
            '& .ag-cell-left-aligned': {
                justifyContent: 'flex-start',
            },
            '& .ag-header': {
              backgroundColor: theme.palette.grey[50]
            },
            '& .ag-row-odd': {
              backgroundColor: theme.palette.action.hover
            },
            '& .ag-row:hover': {
                backgroundColor: theme.palette.action.selected + ' !important',
            },
            '& .ag-root-wrapper': {
              border: 'none',
            },
            }}
          >
            <AgGridReact
              ref={gridApiRef}
              rowData={rows}
              columnDefs={columnDefs}
              defaultColDef={defaultColDef}
              onGridReady={onGridReady}
              localeText={AG_GRID_LOCALE_PT}
              domLayout='normal' // 'normal' permite el desplazamiento
              suppressCellFocus={true}
              // Quitado pagination y paginationPageSize
              // Quitado onFirstDataRendered y onGridSizeChanged para dejarlo como TrabalhadoresTable
            />
          </Box>
        )}
        <Box sx={{
          p: 1,
          borderTop: `1px solid ${theme.palette.divider}`,
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          backgroundColor: theme.palette.grey[100]
        }}>
          <Typography variant="body2" color="text.secondary">
            {`Registos: ${rows?.length || 0}`}
          </Typography>
        </Box>
      </Paper>
    );
  }

  export default EstacionesTable;
