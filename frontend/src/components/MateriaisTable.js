// src/components/MateriaisTable.js
import React, { useRef, useState, useCallback, useEffect } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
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

ModuleRegistry.registerModules([AllCommunityModule]);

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
    { 
      field: 'id_solicitacao', 
      headerName: 'ID', 
      width: 90, 
      sortable: true, 
      filter: true, 
      headerClass: 'ag-header-cell-centered', 
      cellClass: 'ag-cell-centered' 
    },
    { 
      field: 'data_solicitacao', 
      headerName: 'Data da Solicitação', 
      width: 170, 
      sortable: true, 
      filter: true, 
      headerClass: 'ag-header-cell-centered', 
      cellClass: 'ag-cell-centered' 
    },
    { 
      field: 'nome_estacao', 
      headerName: 'Estação', 
      flex: 1, 
      minWidth: 160, 
      sortable: true, 
      filter: true, 
      headerClass: 'ag-header-cell-centered', 
      cellClass: 'ag-cell-left-aligned' 
    },
    { 
      field: 'responsavel', 
      headerName: 'Responsável', 
      flex: 1, 
      minWidth: 160, 
      sortable: true, 
      filter: true, 
      headerClass: 'ag-header-cell-centered', 
      cellClass: 'ag-cell-left-aligned' 
    },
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
          case 'Pendente': 
            return { 
              color: '#ff9800', 
              fontWeight: 'bold',
              backgroundColor: '#fff3e0',
              padding: '4px 8px',
              borderRadius: '4px'
            };
          case 'Planejado': // ✅ CON J - coincide con la base de datos
            return { 
              color: '#1976d2', 
              fontWeight: 'bold',
              backgroundColor: '#e3f2fd',
              padding: '4px 8px',
              borderRadius: '4px'
            };
          case 'Aprovado': 
            return { 
              color: '#2e7d32', 
              fontWeight: 'bold',
              backgroundColor: '#e8f5e9',
              padding: '4px 8px',
              borderRadius: '4px'
            };
          case 'Entregue': 
            return { 
              color: '#1565c0', 
              fontWeight: 'bold',
              backgroundColor: '#e1f5fe',
              padding: '4px 8px',
              borderRadius: '4px'
            };
          case 'Cancelado': 
            return { 
              color: '#c62828', 
              fontWeight: 'bold',
              backgroundColor: '#ffebee',
              padding: '4px 8px',
              borderRadius: '4px'
            };
          default: 
            return {};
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
      cellRenderer: (params) => {
        const handleView = (e) => {
          e.stopPropagation();
          if (onView) onView(params.data);
        };
        const handleEdit = (e) => {
          e.stopPropagation();
          if (onEdit) onEdit(params.data);
        };
        const handleDelete = (e) => {
          e.stopPropagation();
          if (onDelete) onDelete(params.data);
        };

        return (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', gap: 1 }}>
            <Tooltip title="Ver detalhes">
              <IconButton size="small" onClick={handleView} color="info">
                <VisibilityIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Editar">
              <IconButton size="small" onClick={handleEdit} color="primary">
                <EditIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Excluir">
              <IconButton size="small" onClick={handleDelete} color="error">
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        );
      },
    },
  ]);

  const defaultColDef = useCallback(() => ({
    resizable: true,
    minWidth: 100,
  }), []);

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