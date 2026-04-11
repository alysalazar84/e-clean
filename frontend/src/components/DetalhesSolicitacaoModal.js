// src/components/DetalhesSolicitacaoModal.js
import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Grid,
  IconButton,
  useTheme,
  useMediaQuery,
  TextField,
  Checkbox,
  Alert as MuiAlert,
} from '@mui/material';
import {
  Close as CloseIcon,
  CalendarToday as CalendarIcon,
  Person as PersonIcon,
  LocationOn as LocationIcon,
  Inventory as InventoryIcon,
  Print as PrintIcon,
} from '@mui/icons-material';

const DetalhesSolicitacaoModal = ({ open, onClose, solicitacao, onEntregaRegistrada }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:5000';

  // Estados para el modo entrega
  const [entregaMode, setEntregaMode] = React.useState(false);
  const [recebidos, setRecebidos] = React.useState({}); // { index: quantidadeRecebida }
  const [checked, setChecked] = React.useState({});     // { index: boolean }
  const [saving, setSaving] = React.useState(false);
  const [alert, setAlert] = React.useState({ open: false, severity: 'success', message: '' });

  // ✅ NUEVO: Estado para almacenar el catálogo de materiales
  const [catalogoMateriais, setCatalogoMateriais] = React.useState([]);

  // ✅ NUEVO: Cargar catálogo de materiales al abrir el modal
  React.useEffect(() => {
    const loadCatalogo = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/materiais-catalogo`);
        if (res.ok) {
          const data = await res.json();
          setCatalogoMateriais(data);
        }
      } catch (error) {
        console.error('Erro ao carregar catálogo:', error);
      }
    };

    if (open) {
      loadCatalogo();
    }
  }, [open, API_BASE]);

  // Reset al abrir/cerrar o cambiar de solicitud
  React.useEffect(() => {
    if (open && solicitacao) {
      const materiais = solicitacao.materiais_solicitados || solicitacao.materiais || [];
      const initRec = {};
      const initChk = {};
      materiais.forEach((m, idx) => {
        initRec[idx] = Number(m.quantidade) || 0; // default = cantidad solicitada
        initChk[idx] = false;                     // checklist desmarcado
      });
      setRecebidos(initRec);
      setChecked(initChk);
      setEntregaMode(false);
      setAlert({ open: false, severity: 'success', message: '' });
    } else {
      setEntregaMode(false);
      setRecebidos({});
      setChecked({});
      setAlert({ open: false, severity: 'success', message: '' });
    }
  }, [open, solicitacao]);

  const handleToggleEntrega = () => setEntregaMode(true);

  const handleChangeRecebido = (idx, value) => {
    // Permite vacío, 0, enteros o decimales positivos
    const v = value === '' ? '' : Number(value);
    if (value === '' || (!Number.isNaN(v) && v >= 0)) {
      setRecebidos(prev => ({ ...prev, [idx]: value === '' ? '' : v }));
    }
  };

  const handleCheck = (idx, v) => {
    setChecked(prev => ({ ...prev, [idx]: Boolean(v) }));
  };

  const handleCloseAlert = () => setAlert(a => ({ ...a, open: false }));

  // ✅ FUNCIÓN AUXILIAR: Buscar ID del material en el catálogo
  const getMaterialIdFromCatalogo = (itemKey) => {
    const material = catalogoMateriais.find(m => m.id === itemKey || m.nome === itemKey);
    return material ? material.id : itemKey; // Si no se encuentra, devolver el itemKey original
  };

  const handleRegistrarEntrega = async () => {
    try {
      setSaving(true);
      const materiais = solicitacao.materiais_solicitados || solicitacao.materiais || [];

      // ✅ Prepara payload con IDs correctos del catálogo
      const itens = materiais.map((m, idx) => {
        const itemKey = m.item_key || m.nome_material || m.id;
        const materialId = getMaterialIdFromCatalogo(itemKey);

        return {
          id_material: materialId, // ✅ ID del catálogo (puede ser string o número)
          nome_material: itemKey,
          solicitado: Number(m.quantidade) || 0,
          recebido: recebidos[idx] === '' ? 0 : Number(recebidos[idx]) || 0,
          check: Boolean(checked[idx]),
          unidade: m.unidade || null,
          talla: m.talla || null,
        };
      });

      console.log('📦 Enviando al backend:', { id_solicitacao: solicitacao.id_solicitacao, itens });

      const payload = {
        id_solicitacao: solicitacao.id_solicitacao,
        itens,
      };

      // Enviar al backend
      const res = await fetch(`${API_BASE}/api/materiais/${solicitacao.id_solicitacao}/registrar-entrega`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || errorData.error || 'Erro ao registrar entrega');
      }

      setAlert({ open: true, severity: 'success', message: 'Entrega registrada com sucesso!' });

      // ✅ Llamar al callback para actualizar la tabla
      if (onEntregaRegistrada) {
        onEntregaRegistrada();
      }

      // Esperar 1.5s y cerrar el modal
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err) {
      console.error('❌ Erro ao registrar entrega:', err);
      setAlert({ open: true, severity: 'error', message: 'Erro ao registrar entrega: ' + err.message });
    } finally {
      setSaving(false);
    }
  };

  // ✅ FUNCIÓN: Imprimir PDF
  const handlePrint = () => {
    const materiais = solicitacao.materiais_solicitados || solicitacao.materiais || [];

    // Crear ventana de impresión
    const printWindow = window.open('', '_blank');

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Solicitação #${solicitacao.id_solicitacao}</title>
        <style>
          @page {
            size: A4;
            margin: 15mm;
          }
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            font-size: 11pt;
            line-height: 1.4;
            color: #333;
          }
          .header {
            text-align: center;
            margin-bottom: 20px;
            padding-bottom: 15px;
            border-bottom: 3px solid #1976d2;
          }
          .header h1 {
            color: #1976d2;
            font-size: 22pt;
            margin-bottom: 5px;
          }
          .header p {
            color: #666;
            font-size: 10pt;
          }
          .info-section {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
            margin-bottom: 20px;
            padding: 15px;
            background-color: #f5f5f5;
            border-radius: 8px;
          }
          .info-item {
            display: flex;
            flex-direction: column;
          }
          .info-label {
            font-weight: 600;
            color: #1976d2;
            font-size: 9pt;
            text-transform: uppercase;
            margin-bottom: 3px;
          }
          .info-value {
            font-size: 11pt;
            color: #333;
          }
          .estado-badge {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 12px;
            font-weight: 600;
            font-size: 10pt;
          }
          .estado-pendente { background-color: #fff3e0; color: #e65100; }
          .estado-aprovado { background-color: #e8f5e9; color: #2e7d32; }
          .estado-entregue { background-color: #e3f2fd; color: #1565c0; }
          .estado-cancelado { background-color: #ffebee; color: #c62828; }

          .materiais-section {
            margin-top: 25px;
          }
          .materiais-section h2 {
            color: #1976d2;
            font-size: 14pt;
            margin-bottom: 12px;
            padding-bottom: 8px;
            border-bottom: 2px solid #1976d2;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
          }
          thead {
            background-color: #1976d2;
            color: white;
          }
          th {
            padding: 10px 8px;
            text-align: left;
            font-weight: 600;
            font-size: 10pt;
            text-transform: uppercase;
          }
          td {
            padding: 10px 8px;
            border-bottom: 1px solid #e0e0e0;
            font-size: 10pt;
          }
          tbody tr:nth-child(even) {
            background-color: #f9f9f9;
          }
          tbody tr:hover {
            background-color: #f0f0f0;
          }
          .text-center {
            text-align: center;
          }
          .footer {
            margin-top: 30px;
            padding-top: 15px;
            border-top: 2px solid #e0e0e0;
            text-align: center;
            font-size: 9pt;
            color: #666;
          }
          .total-box {
            margin-top: 15px;
            padding: 12px;
            background-color: #1976d2;
            color: white;
            border-radius: 8px;
            text-align: right;
            font-weight: 600;
            font-size: 11pt;
          }
          .observacoes {
            margin-top: 20px;
            padding: 12px;
            background-color: #f5f5f5;
            border-left: 4px solid #1976d2;
            border-radius: 4px;
          }
          .observacoes-title {
            font-weight: 600;
            color: #1976d2;
            margin-bottom: 5px;
            font-size: 10pt;
          }
          @media print {
            body { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>📋 Solicitação de Materiais</h1>
          <p>Documento gerado em ${new Date().toLocaleDateString('pt-PT')} às ${new Date().toLocaleTimeString('pt-PT')}</p>
        </div>

        <div class="info-section">
          <div class="info-item">
            <span class="info-label">Nº Solicitação</span>
            <span class="info-value">#${solicitacao.id_solicitacao}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Estado</span>
            <span class="info-value">
              <span class="estado-badge estado-${(solicitacao.estado || '').toLowerCase()}">
                ${solicitacao.estado || 'N/A'}
              </span>
            </span>
          </div>
          <div class="info-item">
            <span class="info-label">Data da Solicitação</span>
            <span class="info-value">${formatDate(solicitacao.data_solicitacao)}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Estação</span>
            <span class="info-value">${solicitacao.nome_estacao || solicitacao.estacao || 'N/A'}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Distrito</span>
            <span class="info-value">${solicitacao.distrito || 'N/A'}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Responsável</span>
            <span class="info-value">${solicitacao.nome_trabalhador || solicitacao.responsavel || 'N/A'}</span>
          </div>
        </div>

        ${solicitacao.observacoes ? `
          <div class="observacoes">
            <div class="observacoes-title">Observações:</div>
            <div>${solicitacao.observacoes}</div>
          </div>
        ` : ''}

        <div class="materiais-section">
          <h2>Materiais Solicitados</h2>
          <table>
            <thead>
              <tr>
                <th>Material</th>
                <th class="text-center">Quantidade</th>
                <th class="text-center">Unidade</th>
                ${materiais.some(m => m.talla) ? '<th class="text-center">Tamanho</th>' : ''}
              </tr>
            </thead>
            <tbody>
              ${materiais.map(m => `
                <tr>
                  <td>${m.nome_material || m.item_key || 'N/A'}</td>
                  <td class="text-center"><strong>${m.quantidade || 0}</strong></td>
                  <td class="text-center">${m.unidade || 'N/A'}</td>
                  ${materiais.some(mat => mat.talla) ? `<td class="text-center">${m.talla || '-'}</td>` : ''}
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="total-box">
            Total de Materiais: ${materiais.length}
          </div>
        </div>

        <div class="footer">
          <p>Este documento foi gerado automaticamente pelo sistema E-Clean</p>
          <p>© ${new Date().getFullYear()} - Todos os direitos reservados</p>
        </div>

        <script>
          window.onload = function() {
            window.print();
            window.onafterprint = function() {
              window.close();
            };
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  if (!solicitacao) return null;

  // Formatear fecha
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-PT', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  // ✅ Obtener los materiales correctamente
  const materiais = solicitacao.materiais_solicitados || solicitacao.materiais || [];

  // ✅ Verificar si el estado es "Entregue"
  const isEntregue = solicitacao.estado === 'Entregue';

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      fullScreen={isMobile}
      PaperProps={{
        sx: {
          borderRadius: isMobile ? 0 : 2,
          maxHeight: '90vh',
        },
      }}
    >
      {/* Header */}
      <DialogTitle
        sx={{
          background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
          color: 'white',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          py: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <InventoryIcon />
          <Typography variant="h6" component="div">
            Detalhes da Solicitação #{solicitacao.id_solicitacao}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {/* ✅ Botón "Entregar" - solo si NO está entregue y no está en modo entrega */}
          {!isEntregue && !entregaMode && (
            <Button
              size="small"
              variant="contained"
              color="success"
              onClick={handleToggleEntrega}
              sx={{
                mr: 1,
                backgroundColor: 'white',
                color: theme.palette.primary.main,
                '&:hover': { backgroundColor: 'rgba(255,255,255,0.9)' }
              }}
            >
              Entregar
            </Button>
          )}

          <IconButton
            onClick={onClose}
            sx={{
              color: 'white',
              '&:hover': { backgroundColor: 'rgba(255,255,255,0.1)' },
            }}
          >
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ p: 3, backgroundColor: theme.palette.grey[50] }}>
        {/* Información General */}
        <Paper elevation={2} sx={{ p: 2.5, mb: 3, borderRadius: 2 }}>
          <Typography
            variant="h6"
            gutterBottom
            sx={{
              color: theme.palette.primary.main,
              fontWeight: 600,
              mb: 2,
            }}
          >
            Informação Geral
          </Typography>
          <Divider sx={{ mb: 2 }} />

          <Grid container spacing={2}>
            {/* Estado */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                  Estado:
                </Typography>
                <Box
                  component="span"
                  sx={{
                    px: 1.5,
                    py: 0.5,
                    borderRadius: '16px',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    backgroundColor:
                      solicitacao.estado === 'Pendente' ? '#fff3e0' :
                      solicitacao.estado === 'Aprovado' ? '#e8f5e9' :
                      solicitacao.estado === 'Entregue' ? '#e3f2fd' :
                      solicitacao.estado === 'Cancelado' ? '#ffebee' : '#f5f5f5',
                    color:
                      solicitacao.estado === 'Pendente' ? '#e65100' :
                      solicitacao.estado === 'Aprovado' ? '#2e7d32' :
                      solicitacao.estado === 'Entregue' ? '#1565c0' :
                      solicitacao.estado === 'Cancelado' ? '#c62828' : '#616161',
                  }}
                >
                  {solicitacao.estado || 'N/A'}
                </Box>
              </Box>
            </Grid>

            {/* Data da Solicitação */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                <CalendarIcon sx={{ fontSize: 20, color: theme.palette.text.secondary }} />
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                  Data:
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {formatDate(solicitacao.data_solicitacao)}
                </Typography>
              </Box>
            </Grid>

            {/* Estação */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                <LocationIcon sx={{ fontSize: 20, color: theme.palette.text.secondary }} />
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                  Estação:
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {solicitacao.nome_estacao || solicitacao.estacao || 'N/A'}
                </Typography>
              </Box>
            </Grid>

            {/* Responsável */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                <PersonIcon sx={{ fontSize: 20, color: theme.palette.text.secondary }} />
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                  Responsável:
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {solicitacao.nome_trabalhador || solicitacao.responsavel || 'N/A'}
                </Typography>
              </Box>
            </Grid>

            {/* Observações (si existen) */}
            {solicitacao.observacoes && (
              <Grid size={12}>
                <Box sx={{ mt: 1 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500, mb: 0.5 }}>
                    Observações:
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      p: 1.5,
                      backgroundColor: theme.palette.background.paper,
                      borderRadius: 1,
                      border: `1px solid ${theme.palette.divider}`,
                    }}
                  >
                    {solicitacao.observacoes}
                  </Typography>
                </Box>
              </Grid>
            )}
          </Grid>
        </Paper>

        {/* Lista de Materiais */}
        <Paper elevation={2} sx={{ p: 2.5, borderRadius: 2 }}>
          <Typography
            variant="h6"
            gutterBottom
            sx={{
              color: theme.palette.primary.main,
              fontWeight: 600,
              mb: 2,
            }}
          >
            Materiais Solicitados
          </Typography>
          <Divider sx={{ mb: 2 }} />

          <TableContainer>
            <Table size={isMobile ? 'small' : 'medium'}>
              <TableHead>
                <TableRow sx={{ backgroundColor: theme.palette.grey[200] }}>
                  <TableCell sx={{ fontWeight: 700, color: theme.palette.text.primary }}>
                    Material
                  </TableCell>
                  {/* ✅ Si está entregue, mostrar ambas columnas */}
                  {isEntregue ? (
                    <>
                      <TableCell align="center" sx={{ fontWeight: 700, color: theme.palette.text.primary }}>
                        Qtd. Solicitada
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700, color: theme.palette.text.primary }}>
                        Qtd. Entregue
                      </TableCell>
                    </>
                  ) : (
                    <TableCell align="center" sx={{ fontWeight: 700, color: theme.palette.text.primary }}>
                      Quantidade
                    </TableCell>
                  )}
                  <TableCell align="center" sx={{ fontWeight: 700, color: theme.palette.text.primary }}>
                    Unidade
                  </TableCell>
                  {!isMobile && materiais.some(m => m.talla) && (
                    <TableCell align="center" sx={{ fontWeight: 700, color: theme.palette.text.primary }}>
                      Tamanho
                    </TableCell>
                  )}
                  {/* ✅ Nuevas columnas si está en modo entrega */}
                  {entregaMode && (
                    <>
                      <TableCell align="center" sx={{ fontWeight: 700, color: theme.palette.text.primary }}>
                        Recebido
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700, color: theme.palette.text.primary }}>
                        Check
                      </TableCell>
                    </>
                  )}
                </TableRow>
              </TableHead>
              <TableBody>
                {materiais.length > 0 ? (
                  materiais.map((material, index) => (
                    <TableRow
                      key={material.id || index}
                      sx={{
                        '&:nth-of-type(odd)': { backgroundColor: theme.palette.action.hover },
                        '&:hover': { backgroundColor: theme.palette.action.selected },
                      }}
                    >
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {material.nome_material || material.item_key || 'N/A'}
                        </Typography>
                      </TableCell>
                      {/* ✅ Si está entregue, mostrar ambas cantidades */}
                      {isEntregue ? (
                        <>
                          <TableCell align="center">
                            <Box
                              component="span"
                              sx={{
                                px: 1.5,
                                py: 0.5,
                                borderRadius: '16px',
                                fontSize: '0.8125rem',
                                fontWeight: 500,
                                display: 'inline-flex',
                                alignItems: 'center',
                                border: `1px solid ${theme.palette.primary.main}`,
                                color: theme.palette.primary.main,
                                backgroundColor: 'transparent',
                              }}
                            >
                              {material.quantidade || 0}
                            </Box>
                          </TableCell>
                          <TableCell align="center">
                            <Box
                              component="span"
                              sx={{
                                px: 1.5,
                                py: 0.5,
                                borderRadius: '16px',
                                fontSize: '0.8125rem',
                                fontWeight: 500,
                                display: 'inline-flex',
                                alignItems: 'center',
                                border: `1px solid ${theme.palette.success.main}`,
                                color: theme.palette.success.main,
                                backgroundColor: 'transparent',
                              }}
                            >
                              {material.quantidade_entregue ?? material.recebido ?? material.quantidade ?? 0}
                            </Box>
                          </TableCell>
                        </>
                      ) : (
                        <TableCell align="center">
                          <Box
                            component="span"
                            sx={{
                              px: 1.5,
                              py: 0.5,
                              borderRadius: '16px',
                              fontSize: '0.8125rem',
                              fontWeight: 500,
                              display: 'inline-flex',
                              alignItems: 'center',
                              border: `1px solid ${theme.palette.primary.main}`,
                              color: theme.palette.primary.main,
                              backgroundColor: 'transparent',
                            }}
                          >
                            {material.quantidade || 0}
                          </Box>
                        </TableCell>
                      )}
                      <TableCell align="center">
                        <Typography variant="body2" color="text.secondary">
                          {material.unidade || 'N/A'}
                        </Typography>
                      </TableCell>
                      {!isMobile && materiais.some(m => m.talla) && (
                        <TableCell align="center">
                          {material.talla ? (
                            <Box
                              component="span"
                              sx={{
                                px: 1.5,
                                py: 0.5,
                                borderRadius: '16px',
                                fontSize: '0.8125rem',
                                fontWeight: 500,
                                display: 'inline-flex',
                                alignItems: 'center',
                                border: `1px solid ${theme.palette.divider}`,
                                color: theme.palette.text.primary,
                                backgroundColor: 'transparent',
                              }}
                            >
                              {material.talla}
                            </Box>
                          ) : (
                            <Typography variant="body2" color="text.secondary">
                              -
                            </Typography>
                          )}
                        </TableCell>
                      )}

                      {/* ✅ Nuevas celdas si está en modo entrega */}
                      {entregaMode && (
                        <>
                          <TableCell align="center" sx={{ minWidth: 120 }}>
                            <TextField
                              type="number"
                              size="small"
                              inputProps={{ min: 0, step: '1', style: { textAlign: 'center', width: 90 } }}
                              value={recebidos[index] ?? ''}
                              onChange={(e) => handleChangeRecebido(index, e.target.value)}
                            />
                          </TableCell>
                          <TableCell align="center">
                            <Checkbox
                              checked={Boolean(checked[index])}
                              onChange={(e) => handleCheck(index, e.target.checked)}
                            />
                          </TableCell>
                        </>
                      )}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={entregaMode ? 6 : (isEntregue ? 5 : 4)} align="center">
                      <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                        Nenhum material encontrado
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Total de materiais */}
          {materiais.length > 0 && !entregaMode && (
            <Box
              sx={{
                mt: 2,
                p: 1.5,
                backgroundColor: theme.palette.primary.main,
                borderRadius: 1,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <Typography variant="body2" sx={{ fontWeight: 600, color: 'white' }}>
                Total de Materiais:
              </Typography>
              <Box
                component="span"
                sx={{
                  px: 1.5,
                  py: 0.5,
                  borderRadius: '16px',
                  fontSize: '0.8125rem',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  backgroundColor: 'white',
                  color: theme.palette.primary.main,
                }}
              >
                {materiais.length}
              </Box>
            </Box>
          )}

          {/* ✅ Botón "Registrar Entrega" y Alert - solo si está en modo entrega */}
          {entregaMode && (
            <Box sx={{ mt: 3 }}>
              {/* Alert */}
              {alert.open && (
                <MuiAlert
                  severity={alert.severity}
                  onClose={handleCloseAlert}
                  sx={{ mb: 2 }}
                >
                  {alert.message}
                </MuiAlert>
              )}

              {/* Botón de registrar */}
              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  disabled={saving}
                  variant="contained"
                  color="success"
                  size="large"
                  onClick={handleRegistrarEntrega}
                  sx={{
                    px: 4,
                    py: 1.5,
                    fontWeight: 600,
                    boxShadow: 3,
                    '&:hover': {
                      boxShadow: 6,
                    }
                  }}
                >
                  {saving ? 'Guardando...' : 'Registrar Entrega'}
                </Button>
              </Box>
            </Box>
          )}
        </Paper>
      </DialogContent>

      <DialogActions sx={{ p: 2, backgroundColor: theme.palette.grey[100], justifyContent: 'space-between' }}>
        <Button
          onClick={handlePrint}
          variant="outlined"
          color="primary"
          startIcon={<PrintIcon />}
          sx={{ fontWeight: 600 }}
        >
          Imprimir PDF
        </Button>

        <Button onClick={onClose} variant="contained" color="primary">
          Fechar
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DetalhesSolicitacaoModal;