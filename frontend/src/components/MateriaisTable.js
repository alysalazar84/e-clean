// src/components/MateriaisTable.js
import React, { useRef, useState, useCallback, useEffect } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
// No importes CSS legacy. Usaremos el Theming API quartz vía className.
import {
  Paper,
  IconButton,
  Typography,
  Box,
  CircularProgress,
  useTheme,
  Tooltip,
} from '@mui/material';
import {
  Visibility as VisibilityIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';

// Registrar módulos
ModuleRegistry.registerModules([AllCommunityModule]);

// Locale PT (igual estilo al de Trabalhadores)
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

const MateriaisTable = ({ rows = [], loading = false, onView, onEdit, onDelete }) => {
  const theme = useTheme();
  const gridApiRef = useRef(null);

  const onGridReady = useCallback((params) => {
    gridApiRef.current = params.api;
  }, []);

  const [columnDefs] = useState([
    { field: 'id_solicitacao', headerName: 'ID', width: 90, sortable: true, filter: true, headerClass: 'ag-header-cell-centered', cellClass: 'ag-cell-centered' },
    { field: 'data_solicitacao', headerName: 'Data da Solicitação', width: 170, sortable: true, filter: true, headerClass: 'ag-header-cell-centered', cellClass: 'ag-cell-centered' },
    { field: 'nome_estacao', headerName: 'Estação', flex: 1, minWidth: 160, sortable: true, filter: true, headerClass: 'ag-header-cell-centered', cellClass: 'ag-cell-left-aligned' },
    { field: 'responsavel', headerName: 'Responsável', flex: 1, minWidth: 160, sortable: true, filter: true, headerClass: 'ag-header-cell-centered', cellClass: 'ag-cell-left-aligned' },
    {
      field: 'estado',
      headerName: 'Estado',
      width: 120,
      sortable: true,
      filter: true,
      headerClass: 'ag-header-cell-centered',
      cellClass: 'ag-cell-centered',
      cellStyle: (params) => {
        switch (params.value) {
          case 'Pendente': return { color: '#ff9800', fontWeight: 'bold' };
          case 'Aprovado': return { color: '#2e7d32', fontWeight: 'bold' };
          case 'Entregue': return { color: '#1565c0', fontWeight: 'bold' };
          case 'Cancelado': return { color: '#c62828', fontWeight: 'bold' };
          default: return {};
        }
      },
    },
    {
      headerName: 'Ações',
      width: 150,
      sortable: false,
      filter: false,
      resizable: false,
      headerClass: 'ag-header-cell-centered',
      cellClass: 'ag-cell-centered',
      cellRenderer: (params) => (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', gap: 1 }}>
          <Tooltip title="Ver detalhes">
            <IconButton size="small" onClick={() => onView?.(params.data)} color="info">
              <VisibilityIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Editar">
            <IconButton size="small" onClick={() => onEdit?.(params.data)} color="primary">
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Excluir">
            <IconButton size="small" color="error" onClick={() => onDelete?.(params.data)}>
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ]);

  const defaultColDef = useCallback(() => ({
    resizable: true,
    minWidth: 100,
  }), []);

  // Opcional: log para depurar datos
  useEffect(() => {
    // console.log('Materiais rows', rows);
  }, [rows]);

  return (
    <Paper
      elevation={3}
      sx={{
        p: { xs: 1, sm: 2 },
        borderRadius: 2,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 456 }}>
          <CircularProgress />
          <Typography variant="h6" color="text.secondary" sx={{ ml: 2 }}>A carregar solicitações...</Typography>
        </Box>
      ) : (
        <Box
          className={theme.palette.mode === 'dark' ? 'ag-theme-quartz-dark' : 'ag-theme-quartz'}
          sx={{
            width: '100%',
            height: 456,
            '& .ag-header-cell-label': { justifyContent: 'center', width: '100%' },
            '& .ag-header-cell-text': { textAlign: 'center', width: '100%' },
            '& .ag-cell': { display: 'flex', alignItems: 'center', justifyContent: 'center' },
            '& .ag-cell-left-aligned': { justifyContent: 'flex-start' },
            '& .ag-header': { backgroundColor: theme.palette.grey[50] },
            '& .ag-row-odd': { backgroundColor: theme.palette.action.hover },
            '& .ag-row:hover': { backgroundColor: theme.palette.action.selected + ' !important' },
          }}
        >
          <AgGridReact
            ref={gridApiRef}
            rowData={rows}
            columnDefs={columnDefs}
            defaultColDef={defaultColDef}
            onGridReady={onGridReady}
            localeText={AG_GRID_LOCALE_PT}
            domLayout="normal"
          />
        </Box>
      )}
      <Box sx={{ p: 1, borderTop: `1px solid ${theme.palette.divider}`, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', backgroundColor: theme.palette.grey[100] }}>
        <Typography variant="body2" color="text.secondary">
          {`Registos: ${rows.length}`}
        </Typography>
      </Box>
    </Paper>
  );
};

export default MateriaisTable;