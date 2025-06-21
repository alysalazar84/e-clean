// src/components/TrabalhadoresTable.js
import React, { useRef, useState, useCallback, useEffect } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
import 'ag-grid-community/styles/ag-theme-quartz.css'; // Tema AG Grid

import {
  Paper,
  IconButton,
  Typography,
  Box,
  CircularProgress,
  useTheme,
  Link // Importar Link do Material-UI para os links de email/telefone
} from '@mui/material';

import {
  Visibility as VisibilityIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Phone as PhoneIcon, // Icone para telefone
  Email as EmailIcon // Icone para email
} from '@mui/icons-material';

// --- Registrar os módulos de AG Grid ---
ModuleRegistry.registerModules([AllCommunityModule]);

// Traduções para os textos de AG Grid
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

function TrabalhadoresTable({ rows, loading, onView, onEdit, onDelete }) {
  const theme = useTheme();
  const gridApiRef = useRef(null);

  // Adicionado para depurar os dados recebidos (pode ser removido depois de confirmar o funcionamento)
  useEffect(() => {
    console.log("Dados recebidos em TrabalhadoresTable:", rows);
    if (rows && rows.length > 0) {
      console.log("Exemplo de um trabalhador:", rows[0]);
    }
  }, [rows]);

  const onGridReady = useCallback((params) => {
    gridApiRef.current = params.api;
  }, []);

  const [columnDefs] = useState([
    { field: 'id_trabalhador', headerName: 'ID', sortable: true, filter: true, width: 80, headerClass: 'ag-header-cell-centered', cellClass: 'ag-cell-centered' },
    { field: 'nome_completo', headerName: 'Nome', sortable: true, filter: true, flex: 1, minWidth: 150, headerClass: 'ag-header-cell-centered', cellClass: 'ag-cell-left-aligned' }, // Encabezado centrado, celda izquierda
    { field: 'distrito', headerName: 'Distrito', sortable: true, filter: true, width: 120, headerClass: 'ag-header-cell-centered', cellClass: 'ag-cell-left-aligned' }, // Encabezado centrado, celda izquierda
    {
      field: 'email',
      headerName: 'Email',
      sortable: true,
      filter: true,
      flex: 1,
      minWidth: 180,
      headerClass: 'ag-header-cell-centered', // Encabezado centrado
      cellRenderer: (params) => (
        params.value ? (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', height: '100%' }}> {/* Celda izquierda */}
            <EmailIcon sx={{ mr: 0.5, fontSize: 'small', color: theme.palette.text.secondary }} />
            <Link href={`mailto:${params.value}`} target="_blank" rel="noopener noreferrer" color="inherit" underline="hover">
              {params.value}
            </Link>
          </Box>
        ) : null
      ),
      cellClass: 'ag-cell-left-aligned', // Celda izquierda
    },
    {
      field: 'telefone',
      headerName: 'Telefone',
      sortable: true,
      filter: true,
      flex: 1,
      minWidth: 150,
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
      field: 'estado',
      headerName: 'Estado',
      sortable: true,
      filter: true,
      width: 100,
      headerClass: 'ag-header-cell-centered',
      cellClass: 'ag-cell-centered',
      valueFormatter: params => params.value ? 'Ativo' : 'Inativo',
      cellStyle: params => ({
        color: params.value ? theme.palette.success.main : theme.palette.error.main,
        fontWeight: 'bold'
      })
    },
    {
      headerName: 'Ações',
      width: 150,
      cellRenderer: (params) => (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', gap: 1 }}>
          <IconButton size="small" onClick={() => onView(params.data)} color="info">
            <VisibilityIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={() => onEdit(params.data)} color="primary">
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={() => onDelete(params.data.id_trabalhador)} color="error">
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

  const defaultColDef = useCallback(() => ({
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
        // Removido minHeight fijo aquí para que se ajuste al contenido del grid
      }}
    >
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
          <CircularProgress />
          <Typography variant="h6" color="text.secondary" sx={{ ml: 2 }}>A carregar trabalhadores...</Typography>
        </Box>
      ) : (
        <Box
          className={theme.palette.mode === 'dark' ? 'ag-theme-quartz-dark' : 'ag-theme-quartz'}
          sx={{
            width: '100%',
            height: 456, // Ajustado a la altura para 15 registros (36px header + 15 * 28px rows)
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
            '& .ag-header': { backgroundColor: theme.palette.grey[50] },
            '& .ag-row-odd': { backgroundColor: theme.palette.action.hover },
            '& .ag-row:hover': {
                backgroundColor: theme.palette.action.selected + ' !important',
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
  }

  export default TrabalhadoresTable;
