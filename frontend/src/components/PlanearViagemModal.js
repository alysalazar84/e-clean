// src/components/PlanearViagemModal.js
import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  Typography,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
  CircularProgress,
  Backdrop,
  Snackbar,
  Alert,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Checkbox,
  Paper,
  // ✅ Chip eliminado - no se usa
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import dayjs from 'dayjs';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';

const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:5000';

export default function PlanearViagemModal({
  open,
  onClose,
  solicitacoesPendentes = [],
  onViagemCreated,
}) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Estados del formulario
  const [formData, setFormData] = useState({
    id_trabalhador: '',
    id_veiculo: '',
    data_entrega_planejada: '',
    observacoes: '',
  });

  // Datos desde el backend
  const [trabalhadores, setTrabalhadores] = useState([]);
  const [veiculos, setVeiculos] = useState([]);
  const [materiais, setMateriais] = useState([]);

  // Transfer List: izquierda (disponibles) y derecha (seleccionadas)
  const [left, setLeft] = useState([]);
  const [right, setRight] = useState([]);
  const [checked, setChecked] = useState([]);

  // Estados de carga y alertas
  const [loading, setLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [alertInfo, setAlertInfo] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  // Cargar materiales desde el backend
  const loadMateriais = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/materiais-catalogo`);
      if (!res.ok) throw new Error(`Erro ao carregar materiais (${res.status})`);
      const data = await res.json();
      setMateriais(data);
    } catch (error) {
      console.error('Erro ao carregar materiais:', error);
    }
  };

  // Cargar trabajadores (choferes)
  const loadTrabalhadores = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/trabalhadores`);
      if (!res.ok) throw new Error(`Erro ao carregar trabalhadores (${res.status})`);
      const data = await res.json();
      const choferes = data.filter(t => t.carta_conducao === true || t.carta_conducao === 1);
      setTrabalhadores(choferes);
    } catch (error) {
      console.error('Erro ao carregar trabalhadores:', error);
      setAlertInfo({
        open: true,
        message: 'Erro ao carregar lista de motoristas',
        severity: 'error',
      });
    }
  };

  // Cargar vehículos
  const loadVeiculos = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/veiculos`);
      if (!res.ok) throw new Error(`Erro ao carregar veículos (${res.status})`);
      const data = await res.json();
      setVeiculos(data);
    } catch (error) {
      console.error('Erro ao carregar veículos:', error);
      setAlertInfo({
        open: true,
        message: 'Erro ao carregar lista de veículos',
        severity: 'error',
      });
    }
  };

  useEffect(() => {
    if (open) {
      setLoading(true);
      Promise.all([loadTrabalhadores(), loadVeiculos(), loadMateriais()])
        .finally(() => setLoading(false));
      
      // Reset form
      setFormData({
        id_trabalhador: '',
        id_veiculo: '',
        data_entrega_planejada: dayjs().add(1, 'day').format('YYYY-MM-DD'),
        observacoes: '',
      });
      
      // Inicializar transfer list
      setLeft(solicitacoesPendentes);
      setRight([]);
      setChecked([]);
    }
  }, [open, solicitacoesPendentes]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // TRANSFER LIST LOGIC
  const leftChecked = checked.filter(id => left.some(s => s.id_solicitacao === id));
  const rightChecked = checked.filter(id => right.some(s => s.id_solicitacao === id));

  const handleToggle = (id) => {
    const currentIndex = checked.indexOf(id);
    const newChecked = [...checked];

    if (currentIndex === -1) {
      newChecked.push(id);
    } else {
      newChecked.splice(currentIndex, 1);
    }

    setChecked(newChecked);
  };

  const handleAllRight = () => {
    setRight(right.concat(left));
    setLeft([]);
  };

  const handleCheckedRight = () => {
    const toMove = left.filter(s => leftChecked.includes(s.id_solicitacao));
    setRight(right.concat(toMove));
    setLeft(left.filter(s => !leftChecked.includes(s.id_solicitacao)));
    setChecked(checked.filter(id => !leftChecked.includes(id)));
  };

  const handleCheckedLeft = () => {
    const toMove = right.filter(s => rightChecked.includes(s.id_solicitacao));
    setLeft(left.concat(toMove));
    setRight(right.filter(s => !rightChecked.includes(s.id_solicitacao)));
    setChecked(checked.filter(id => !rightChecked.includes(id)));
  };

  const handleAllLeft = () => {
    setLeft(left.concat(right));
    setRight([]);
  };

  // Obtener nombre del material por ID o item_key
  const getMaterialNome = (materialId) => {
    const material = materiais.find(m => m.id === materialId || m.nome === materialId);
    if (material) return material.nome;
    return materialId;
  };

  // Calcular resumen de materiales consolidados
  const calcularResumenMateriais = () => {
    const consolidado = {};
    
    right.forEach(sol => {
      (sol.materiais_solicitados || []).forEach(mat => {
        const nome = mat.nome_material || getMaterialNome(mat.id);
        const key = mat.talla ? `${nome} (${mat.talla})` : nome;
        
        if (!consolidado[key]) {
          consolidado[key] = {
            nome: nome,
            unidade: mat.unidade || mat.unidade_padrao,
            quantidade: 0,
            talla: mat.talla || null,
          };
        }
        consolidado[key].quantidade += parseFloat(mat.quantidade) || 0;
      });
    });

    return Object.values(consolidado);
  };

  // Calcular resumen por estación
  const calcularResumenPorEstacao = () => {
    const porEstacao = {};

    right.forEach(sol => {
      const estacao = sol.nome_estacao || 'Desconhecida';
      if (!porEstacao[estacao]) {
        porEstacao[estacao] = [];
      }
      (sol.materiais_solicitados || []).forEach(mat => {
        const nome = mat.nome_material || getMaterialNome(mat.id);
        porEstacao[estacao].push({
          nome: nome,
          quantidade: parseFloat(mat.quantidade) || 0,
          unidade: mat.unidade || mat.unidade_padrao,
          talla: mat.talla || null,
        });
      });
    });

    return porEstacao;
  };

  const handleSubmit = async () => {
    // Validaciones
    if (!formData.id_trabalhador) {
      setAlertInfo({
        open: true,
        message: 'Por favor, selecione um motorista',
        severity: 'warning',
      });
      return;
    }

    if (!formData.id_veiculo) {
      setAlertInfo({
        open: true,
        message: 'Por favor, selecione um veículo',
        severity: 'warning',
      });
      return;
    }

    if (!formData.data_entrega_planejada) {
      setAlertInfo({
        open: true,
        message: 'Por favor, selecione uma data de entrega',
        severity: 'warning',
      });
      return;
    }

    if (right.length === 0) {
      setAlertInfo({
        open: true,
        message: 'Por favor, adicione pelo menos uma solicitação ao plano de viagem',
        severity: 'warning',
      });
      return;
    }

    setIsSaving(true);

    try {
      const payload = {
        id_trabalhador: parseInt(formData.id_trabalhador, 10),
        id_veiculo: parseInt(formData.id_veiculo, 10),
        data_entrega_planejada: formData.data_entrega_planejada,
        solicitudes_ids: right.map(s => s.id_solicitacao),
        observacoes: formData.observacoes || null,
      };

      const res = await fetch(`${API_BASE}/api/viagens`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || `Erro HTTP ${res.status}`);
      }

      const result = await res.json();

      setAlertInfo({
        open: true,
        message: `Viagem #${result.id_viagem} criada com sucesso!`,
        severity: 'success',
      });

      // ✅ CRÍTICO: Llamar ANTES de cerrar el modal
      if (onViagemCreated) {
        onViagemCreated(result);
      }

      // ✅ Aumentar timeout para dar tiempo a que se actualice la tabla
      setTimeout(() => {
        onClose();
      }, 1500);

    } catch (error) {
      console.error('Erro ao criar viagem:', error);
      setAlertInfo({
        open: true,
        message: `Erro ao criar viagem: ${error.message}`,
        severity: 'error',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const resumenMateriais = calcularResumenMateriais();
  const resumenPorEstacao = calcularResumenPorEstacao();

  // Custom List para Transfer
  const customList = (title, items) => (
    <Paper
      variant="outlined"
      sx={{
        width: '100%',
        height: 300,
        overflow: 'auto',
        backgroundColor: theme.palette.grey[50],
      }}
    >
      <Box sx={{ p: 1.5, backgroundColor: theme.palette.primary.main, color: 'white' }}>
        <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
          {title} ({items.length})
        </Typography>
      </Box>
      <List dense component="div" role="list">
        {items.map(sol => {
          const labelId = `transfer-list-item-${sol.id_solicitacao}-label`;
          return (
            <ListItem
              key={sol.id_solicitacao}
              role="listitem"
              onClick={() => handleToggle(sol.id_solicitacao)}
              sx={{
                cursor: 'pointer',
                '&:hover': { backgroundColor: theme.palette.action.hover },
                borderBottom: `1px solid ${theme.palette.divider}`,
              }}
            >
              <ListItemIcon>
                <Checkbox
                  checked={checked.indexOf(sol.id_solicitacao) !== -1}
                  tabIndex={-1}
                  disableRipple
                  inputProps={{
                    'aria-labelledby': labelId,
                  }}
                />
              </ListItemIcon>
              <ListItemText
                id={labelId}
                primary={`#${sol.id_solicitacao} - ${sol.nome_estacao}`}
                secondary={`${sol.data_solicitacao} | ${sol.responsavel}`}
              />
            </ListItem>
          );
        })}
      </List>
    </Paper>
  );

  return (
    <>
      <Dialog
        open={open}
        onClose={() => !isSaving && onClose()}
        maxWidth="lg"
        fullWidth
        fullScreen={isMobile}
        PaperProps={{
          sx: {
            borderRadius: isMobile ? 0 : 2,
            maxHeight: '90vh',
          },
        }}
      >
        <DialogTitle
          sx={{
            backgroundColor: theme.palette.primary.main,
            color: 'white',
            py: 2,
            px: 3,
            display: 'flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <LocalShippingIcon />
          <Typography component="span" sx={{ fontWeight: 'bold', flex: 1, fontSize: '1.25rem' }}>
            Planear Viagem de Entrega
          </Typography>
        </DialogTitle>

        <Divider />

        <DialogContent sx={{ p: 3 }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <Grid container spacing={3}>
              {/* Sección 1: Dados da Viagem */}
              <Grid item xs={12}>
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 2 }}>
                  1. Dados da Viagem
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                  <FormControl required size="small" sx={{ flex: '1 1 200px', minWidth: '200px' }}>
                    <InputLabel>Motorista</InputLabel>
                    <Select
                      name="id_trabalhador"
                      label="Motorista"
                      value={formData.id_trabalhador}
                      onChange={handleChange}
                    >
                      <MenuItem value="">
                        <em>Selecione</em>
                      </MenuItem>
                      {trabalhadores.map(t => (
                        <MenuItem key={t.id_trabalhador} value={t.id_trabalhador}>
                          {t.nome_completo}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <FormControl required size="small" sx={{ flex: '1 1 200px', minWidth: '200px' }}>
                    <InputLabel>Veículo</InputLabel>
                    <Select
                      name="id_veiculo"
                      label="Veículo"
                      value={formData.id_veiculo}
                      onChange={handleChange}
                    >
                      <MenuItem value="">
                        <em>Selecione</em>
                      </MenuItem>
                      {veiculos.map(v => (
                        <MenuItem key={v.id_veiculo} value={v.id_veiculo}>
                          {v.matricula} - {v.modelo}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <TextField
                    name="data_entrega_planejada"
                    label="Data Planejada"
                    type="date"
                    value={formData.data_entrega_planejada}
                    onChange={handleChange}
                    required
                    size="small"
                    sx={{ flex: '1 1 200px', minWidth: '200px' }}
                    InputLabelProps={{ shrink: true }}
                  />

                  <TextField
                    name="observacoes"
                    label="Observações"
                    value={formData.observacoes}
                    onChange={handleChange}
                    size="small"
                    sx={{ flex: '1 1 200px', minWidth: '200px' }}
                  />
                </Box>
              </Grid>

              <Grid item xs={12}>
                <Divider />
              </Grid>

              {/* Sección 2: Transfer List */}
              <Grid item xs={12}>
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 2 }}>
                  2. Selecionar Solicitações
                </Typography>
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={12} md={5}>
                    {customList('Solicitações Pendentes', left)}
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <Grid container direction="column" alignItems="center" spacing={1}>
                      <Grid item>
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={handleAllRight}
                          disabled={left.length === 0}
                          sx={{ minWidth: 40 }}
                        >
                          ≫
                        </Button>
                      </Grid>
                      <Grid item>
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={handleCheckedRight}
                          disabled={leftChecked.length === 0}
                          sx={{ minWidth: 40 }}
                        >
                          &gt;
                        </Button>
                      </Grid>
                      <Grid item>
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={handleCheckedLeft}
                          disabled={rightChecked.length === 0}
                          sx={{ minWidth: 40 }}
                        >
                          &lt;
                        </Button>
                      </Grid>
                      <Grid item>
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={handleAllLeft}
                          disabled={right.length === 0}
                          sx={{ minWidth: 40 }}
                        >
                          ≪
                        </Button>
                      </Grid>
                    </Grid>
                  </Grid>
                  <Grid item xs={12} md={5}>
                    {customList('Plano de Viagem', right)}
                  </Grid>
                </Grid>
              </Grid>

              <Grid item xs={12}>
                <Divider />
              </Grid>

              {/* Sección 3: Resumo */}
              <Grid item xs={12}>
                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 2 }}>
                  3. Resumo da Viagem
                </Typography>

                {right.length === 0 ? (
                  <Paper variant="outlined" sx={{ p: 3, textAlign: 'center', backgroundColor: theme.palette.grey[50] }}>
                    <Typography color="text.secondary">
                      Adicione solicitações ao plano de viagem para ver o resumo
                    </Typography>
                  </Paper>
                ) : (
                  <Grid container spacing={2}>
                    {/* Materiales consolidados */}
                    <Grid item xs={12} md={6}>
                      <Paper variant="outlined" sx={{ p: 2, backgroundColor: theme.palette.info.light + '10', height: '100%' }}>
                        <Typography variant="body2" sx={{ fontWeight: 'bold', mb: 1 }}>
                          Materiais Consolidados:
                        </Typography>
                        <Box sx={{ maxHeight: 200, overflow: 'auto' }}>
                          {resumenMateriais.map((mat, idx) => (
                            <Typography key={idx} variant="body2">
                              • {mat.nome}{mat.talla ? ` (${mat.talla})` : ''}: {mat.quantidade} {mat.unidade}
                            </Typography>
                          ))}
                        </Box>
                      </Paper>
                    </Grid>

                    {/* Por estación */}
                    <Grid item xs={12} md={6}>
                      <Paper variant="outlined" sx={{ p: 2, backgroundColor: theme.palette.success.light + '10', height: '100%' }}>
                        <Typography variant="body2" sx={{ fontWeight: 'bold', mb: 1 }}>
                          Por Estação:
                        </Typography>
                        <Box sx={{ maxHeight: 200, overflow: 'auto' }}>
                          {Object.entries(resumenPorEstacao).map(([estacao, materiais], idx) => (
                            <Box key={idx} sx={{ mb: 1 }}>
                              <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                                {estacao}:
                              </Typography>
                              {materiais.map((mat, midx) => (
                                <Typography key={midx} variant="body2" sx={{ pl: 2, fontSize: '0.85rem' }}>
                                  - {mat.nome}{mat.talla ? ` (${mat.talla})` : ''}: {mat.quantidade} {mat.unidade}
                                </Typography>
                              ))}
                            </Box>
                          ))}
                        </Box>
                      </Paper>
                    </Grid>
                  </Grid>
                )}
              </Grid>
            </Grid>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2, borderTop: `1px solid ${theme.palette.divider}` }}>
          <Button onClick={onClose} disabled={isSaving} variant="outlined">
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSaving || right.length === 0}
            variant="contained"
            color="primary"
            sx={{ fontWeight: 'bold' }}
          >
            {isSaving ? <CircularProgress size={22} color="inherit" /> : 'Criar Viagem'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={alertInfo.open}
        autoHideDuration={4000}
        onClose={() => setAlertInfo(prev => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          severity={alertInfo.severity}
          sx={{ width: '100%' }}
          onClose={() => setAlertInfo(prev => ({ ...prev, open: false }))}
        >
          {alertInfo.message}
        </Alert>
      </Snackbar>

      <Backdrop open={isSaving} sx={{ zIndex: theme.zIndex.modal + 1, backgroundColor: 'rgba(255,255,255,0.7)' }}>
        <CircularProgress color="primary" size={60} />
      </Backdrop>
    </>
  );
}