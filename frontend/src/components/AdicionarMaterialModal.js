// src/components/AdicionarMaterialModal.js
import React, { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Grid, Typography,
  FormControlLabel, Checkbox, Box, FormControl, InputLabel, Select, MenuItem, Divider,
  CircularProgress, Backdrop, Snackbar, Alert, Tabs, Tab
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { AddCircleOutline as AddCircleOutlineIcon } from '@mui/icons-material';
import dayjs from 'dayjs';

// --- Constantes ---
const shoeSizes = Array.from({ length: 11 }, (_, i) => String(36 + i));
const clothingSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const mlQuantityOptions = [500, 1000, 1500, 2000, 2500, 3000];

// Materiales y Categorías - ACTUALIZADOS PARA CONCORDAR CON LA DB
const materialCategories = [
  {
    category: "Panos e Esponjas",
    items: [
      { id: "microfibra", label: "Microfibra", unit: "unid.", type: "single-quantity" },
      { id: "camuca", label: "Camuça", unit: "unid.", type: "single-quantity" },
      { id: "aplicadorCera", label: "Aplicador de Cera", unit: "unid.", type: "single-quantity" },
      { id: "esponjaLavar", label: "Esponja de Lavar", unit: "unid.", type: "single-quantity" },
    ],
  },
  {
    category: "Líquidos",
    items: [
      { id: "lavatudo", label: "Lavatudo", unit: "L", type: "single-quantity" },
      { id: "champoo", label: "Champoo", unit: "L", type: "single-quantity" },
      { id: "vinilPneus", label: "Vinil Pneus", unit: "L", type: "single-quantity" },
      { id: "cera", label: "Cera", unit: "ml", type: "ml-quantity", quantityOptions: mlQuantityOptions },
    ],
  },
  {
    category: "Fardas",
    items: [
      { id: "botas", label: "Botas", unit: "unid.", sizeType: "shoe", type: "multi-quantity-size" },
      { id: "camisolaInverno", label: "Camisola Inverno", unit: "unid.", sizeType: "clothing", type: "multi-quantity-size" },
      { id: "colete", label: "Colete", unit: "unid.", sizeType: "clothing", type: "multi-quantity-size" },
      { id: "calcas", label: "Calças", unit: "unid.", sizeType: "clothing", type: "multi-quantity-size" },
    ],
  },
  {
    category: "Outros",
    items: [
      { id: "roloPapel", label: "Rolo de Papel", unit: "unid.", type: "single-quantity" },
      { id: "vassoura", label: "Vassoura", unit: "unid.", type: "single-quantity" },
      { id: "cabo", label: "Cabo", unit: "unid.", type: "single-quantity" },
      { id: "luvaJantes", label: "Luva Jantes", unit: "unid.", type: "single-quantity" },
    ],
  },
];

const getInitialSelectedMaterials = () => {
  return materialCategories.reduce((acc, category) => {
    category.items.forEach(item => {
      acc[item.id] = item.type === "multi-quantity-size"
        ? { checked: false, items: [] }
        : { checked: false, quantity: 0 };
    });
    return acc;
  }, {});
};

export default function AdicionarMaterialModal({
  open,
  onClose,
  requestData, // Puede ser null para nueva solicitud, o un objeto para editar/ver
  onSave,      // Función a llamar al guardar
  readOnly = false, // Para modo de solo lectura
  // NUEVAS PROPS PARA DATOS DINÁMICOS
  estacionesOptions, // Array de { value: id, label: nome, distrito: distrito, responsavel: funcionario_responsavel }
  distritosOptions, // Array de { value: distrito, label: distrito } (únicos)
  // responsaveisOptions ya no es necesario aquí, ya que el campo es un TextField
}) {
  const theme = useTheme();

  // --- ESTADOS ---
  const [formData, setFormData] = useState(() => ({
    dataSolicitacao: dayjs(),
    estacao: '',
    distrito: '',
    responsavel: '',
    selectedMaterials: getInitialSelectedMaterials(), // 🔥 nunca undefined
    observacoes: '', // Inicializar observacoes
  }));

  const [activeTab, setActiveTab] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [alertInfo, setAlertInfo] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  // Función auxiliar para mapear materiales fetched a selectedMaterials
  const mapFetchedMaterialsToSelectedMaterials = (fetchedMaterials) => {
    const initial = getInitialSelectedMaterials();
    (fetchedMaterials || []).forEach(mat => { // 🔥 protección con fallback
      const itemDef = materialCategories.flatMap(c => c.items).find(i => i.id === mat.id);
      if (itemDef) {
        if (itemDef.type === "multi-quantity-size") {
          if (!initial[mat.id].items) {
            initial[mat.id].items = [];
          }
          initial[mat.id].checked = true;
          initial[mat.id].items.push({ quantity: mat.quantidade, selectedSize: mat.talla || '' });
        } else {
          initial[mat.id] = {
            checked: true,
            quantity: mat.quantidade
          };
        }
      }
    });
    return initial;
  };

  // --- EFECTOS ---
  useEffect(() => {
    // Cargar datos iniciales si es para editar o ver
    if (open) {
      setFormData(prev => ({
        ...prev,
        dataSolicitacao: requestData?.data_solicitacao ? dayjs(requestData.data_solicitacao) : dayjs(), // Ajustado a data_solicitacao
        estacao: requestData?.estacao ? String(requestData.estacao) : '',
        distrito: requestData?.distrito || '', // Ajustado a distrito
        responsavel: requestData?.responsavel || '', // Ajustado a responsavel
        selectedMaterials: requestData?.materiais_solicitados
          ? mapFetchedMaterialsToSelectedMaterials(requestData.materiais_solicitados || []) // 🔥 fallback seguro
          : getInitialSelectedMaterials(),
        observacoes: requestData?.observacoes || '', // Cargar observaciones
      }));
    } else {
      // Resetear el formulario cuando el modal se cierra y no hay requestData (o para una nueva solicitud)
      setFormData({
        dataSolicitacao: dayjs(),
        estacao: '',
        distrito: '',
        responsavel: '',
        selectedMaterials: getInitialSelectedMaterials(), // 🔥 reset seguro
        observacoes: '',
      });
      setActiveTab(0); // Restablecer a la primera pestaña
    }
  }, [open, requestData]);

  // --- MANEJADORES (HANDLERS) ---

  const handleEstacaoChange = (e) => {
    // cambio clave: normalizar a string para evitar mismatch número/string
    const selectedId = String(e.target.value);
    const selectedEstacaoData = (estacionesOptions || []).find(
      est => String(est.value) === selectedId
    ); // 🔥 protección + normalización

    if (selectedEstacaoData) {
      setFormData(prev => ({
        ...prev,
        estacao: selectedId,
        distrito: selectedEstacaoData.distrito || '',
        responsavel: selectedEstacaoData.responsavel || ''
      }));
    } else {
      // Limpiar si el usuario deselecciona
      setFormData(prev => ({
        ...prev,
        estacao: '',
        distrito: '',
        responsavel: ''
      }));
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleMaterialCheck = (e, item) => {
    const { name, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      selectedMaterials: {
        ...prev.selectedMaterials,
        [name]: item.type === "multi-quantity-size"
          ? {
            checked,
            items: checked ? [{ quantity: 1, selectedSize: '' }] : []
          }
          : {
            ...prev.selectedMaterials[name],
            checked,
            quantity: checked ? 1 : 0
          }
      }
    }));
  };

  const handleQuantityChange = (e, id) => {
    const value = Math.max(0, parseInt(e.target.value, 10)) || 0;
    setFormData(prev => ({
      ...prev,
      selectedMaterials: {
        ...prev.selectedMaterials,
        [id]: { ...prev.selectedMaterials[id], quantity: value }
      }
    }));
  };

  const handleMlQuantityChange = (e, id) => {
    setFormData(prev => ({
      ...prev,
      selectedMaterials: {
        ...prev.selectedMaterials,
        [id]: { ...prev.selectedMaterials[id], quantity: e.target.value }
      }
    }));
  };

  const handleMultiQtyChange = (e, id, idx) => {
    const value = Math.max(0, parseInt(e.target.value, 10)) || 0;
    setFormData(prev => {
      const items = [...(prev.selectedMaterials[id]?.items || [])]; // 🔥 protección
      items[idx] = { ...items[idx], quantity: value };
      return {
        ...prev,
        selectedMaterials: {
          ...prev.selectedMaterials,
          [id]: { ...prev.selectedMaterials[id], items }
        }
      };
    });
  };

  const handleMultiSizeChange = (e, id, idx) => {
    setFormData(prev => {
      const items = [...(prev.selectedMaterials[id]?.items || [])]; // 🔥 protección
      items[idx] = { ...items[idx], selectedSize: e.target.value };
      return {
        ...prev,
        selectedMaterials: {
          ...prev.selectedMaterials,
          [id]: { ...prev.selectedMaterials[id], items }
        }
      };
    });
  };

  const handleAddMulti = (id) => {
    setFormData(prev => ({
      ...prev,
      selectedMaterials: {
        ...prev.selectedMaterials,
        [id]: {
          ...prev.selectedMaterials[id],
          items: [...(prev.selectedMaterials[id]?.items || []), { quantity: 1, selectedSize: '' }] // 🔥 protección
        }
      }
    }));
  };

  const handleRemoveMulti = (id, idx) => {
    setFormData(prev => {
      const newItems = (prev.selectedMaterials[id]?.items || []).filter((_, i) => i !== idx); // 🔥 protección
      return {
        ...prev,
        selectedMaterials: {
          ...prev.selectedMaterials,
          [id]: {
            ...prev.selectedMaterials[id],
            items: newItems,
            checked: newItems.length > 0
          }
        }
      };
    });
  };

  const handleSubmit = async () => {
    setIsSaving(true);
    try {
      // Validar que la estación y el responsable estén seleccionados
      if (!formData.estacao) {
        throw new Error("Por favor, selecione uma Estação.");
      }
      if (!formData.responsavel) {
        throw new Error("Por favor, selecione um Responsável.");
      }

      const materiais_solicitados = Object.entries(formData.selectedMaterials || {}).reduce((acc, [id, val]) => { // 🔥 protección
        const itemDef = materialCategories
          .flatMap(c => c.items)
          .find(i => i.id === id);

        if (!itemDef || !val.checked) return acc;

        if (itemDef.type === "multi-quantity-size") {
          (val.items || []).forEach(entry => { // 🔥 protección
            // Asegurarse de que la cantidad y la talla no sean vacías para items multi-cantidad/talla
            if (entry.quantity > 0 && entry.selectedSize) {
              acc.push({
                id, // Este 'id' es el ID de tu JS (ej. "botas")
                quantidade: entry.quantity,
                talla: entry.selectedSize // 'talla' para el backend, corresponde a 'tamanho' en la DB
              });
            }
          });
        } else {
          // Asegurarse de que la cantidad sea mayor que 0 para items de cantidad única
          if (val.quantity > 0) {
            acc.push({
              id, // Este 'id' es el ID de tu JS (ej. "microfibra")
              quantidade: val.quantity
            });
          }
        }
        return acc;
      }, []);

      if (materiais_solicitados.length === 0) {
        throw new Error("Por favor, selecione pelo menos um material e especifique sua quantidade/tamanho.");
      }

      await onSave({
        id_solicitacao: requestData?.id_solicitacao || null, // Pasar el ID si es una edición
        data_solicitacao: formData.dataSolicitacao.format('YYYY-MM-DD'),
        estacao: formData.estacao,
        distrito: formData.distrito,
        responsavel: formData.responsavel,
        materiais_solicitados: materiais_solicitados,
        observacoes: formData.observacoes || '', // Asegúrate de que las observaciones se incluyan
      });

      setAlertInfo({
        open: true,
        message: 'Solicitação guardada com sucesso!',
        severity: 'success'
      });
      // onClose(true); // Cerrar y refrescar la tabla ya lo hace onSave
    } catch (error) {
      setAlertInfo({
        open: true,
        message: error.message || 'Ocorreu um erro ao guardar a solicitação',
        severity: 'error'
      });
    } finally {
      setIsSaving(false);
    }
  };

 

  // Determinar si los campos de distrito y responsable deben estar deshabilitados
  // Se deshabilitan si el modal es readOnly O si ya hay una estación seleccionada
  const isDistritoResponsavelDisabled = readOnly || formData.estacao !== '';

  // --- RENDERIZACIÓN ---
  return (
    <Dialog
      open={open}
      onClose={() => onClose(false)}
      maxWidth="md"
      fullWidth
      PaperProps={{ sx: { borderRadius: 2, overflow: 'hidden' } }}
    >
      <DialogTitle
        sx={{
          backgroundColor: theme.palette.primary.main,
          color: 'white',
          py: 2, px: 3,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between'
        }}
      >
        <Typography component="div" variant="h6" sx={{ fontWeight: 'bold' }}>
  {readOnly ? 'Detalhes da Solicitação' : requestData ? 'Editar Solicitação' : 'Nova Solicitação de Materiais'}
</Typography>
        <TextField
          label="Data"
          value={formData.dataSolicitacao.format('DD/MM/YYYY')}
          disabled
          size="small"
          sx={{
            backgroundColor: 'white', borderRadius: 1, width: 150,
            '& .MuiInputBase-input': { fontWeight: 'bold', textAlign: 'center' },
            '& .MuiInputBase-root': { height: '40px' }
          }}
        />
      </DialogTitle>

      <Divider sx={{ backgroundColor: theme.palette.primary.dark, height: 2, my: 0 }} />

      <DialogContent sx={{ p: 3 }}>
        <Box sx={{
          mb: 3, display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          gap: 2, alignItems: 'center'
        }}>
          {/* --- CAMPO ESTAÇÃO --- */}
          <FormControl fullWidth disabled={readOnly}>
            <InputLabel>Estação</InputLabel>
            <Select
              name="estacao"
              label="Estação"
              value={formData.estacao}
              onChange={handleEstacaoChange}
              sx={{ '& .MuiInputBase-root': { height: '40px' } }}
            >
              <MenuItem value=""><em>Selecione uma estação</em></MenuItem>
              {(estacionesOptions || []).map(opt => ( // 🔥 protección
                <MenuItem key={String(opt.value)} value={String(opt.value)}>
                  {opt.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* --- CAMPO DISTRITO --- */}
          <TextField
            name="distrito"
            label="Distrito"
            value={formData.distrito}
            onChange={handleChange} // Mantenemos onChange por si se necesita para otros fines, aunque estará deshabilitado
            disabled={isDistritoResponsavelDisabled} // Deshabilitado si readOnly o si ya hay estación
            fullWidth
            sx={{ '& .MuiInputBase-root': { height: '40px' } }}
          />

          {/* --- CAMPO RESPONSÁVEL (AHORA ES UN TEXTFIELD) --- */}
          <TextField
            name="responsavel"
            label="Responsável"
            value={formData.responsavel}
            onChange={handleChange} // Mantenemos onChange por si se necesita para otros fines, aunque estará deshabilitado
            disabled={isDistritoResponsavelDisabled} // Deshabilitado si readOnly o si ya hay estación
            fullWidth
            sx={{ '& .MuiInputBase-root': { height: '40px' } }}
          />
        </Box>

        <Divider sx={{ my: 2 }} />

        <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 2 }}>
          Seleccionar Materiais
        </Typography>

        <Box sx={{
          display: 'flex',
          border: 1,
          borderColor: 'divider',
          borderRadius: 1,
          overflow: 'hidden'
        }}>
          <Tabs
            orientation="vertical"
            variant="scrollable"
            value={activeTab}
            onChange={handleTabChange}
            sx={{
              borderRight: 1,
              borderColor: 'divider',
              minWidth: 180,
              backgroundColor: theme.palette.grey[50],
              '& .MuiTab-root': {
                color: theme.palette.text.primary,
                '&.Mui-selected': {
                  backgroundColor: theme.palette.primary.main,
                  color: 'white',
                  fontWeight: 'bold'
                }
              }
            }}
          >
            {materialCategories.map((category, index) => (
              <Tab
                key={`tab-${index}`}
                label={
                  <Typography
                    sx={{
                      width: '100%',
                      textAlign: 'left'
                    }}
                  >
                    {category.category}
                  </Typography>
                }
                sx={{
                  alignItems: 'flex-start',
                  py: 1.5,
                  px: 2,
                  textTransform: 'none',
                  minHeight: 'auto'
                }}
              />
            ))}
          </Tabs>

          <Box sx={{
            flex: 1,
            p: 3,
            backgroundColor: 'white'
          }}>
            {materialCategories.map((category, index) => (
              <div
                key={`tabpanel-${index}`}
                role="tabpanel"
                hidden={activeTab !== index}
                id={`vertical-tabpanel-${index}`}
                aria-labelledby={`vertical-tab-${index}`}
              >
                {activeTab === index && (
                  <Grid container spacing={2}>
                    {category.items.map(item => (
                      <Grid item xs={12} sm={6} key={item.id}>
                        <Box sx={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 1,
                          mb: 1.5
                        }}>
                          <FormControlLabel
                            control={
                              <Checkbox
                                checked={!!(formData.selectedMaterials[item.id]?.checked)} // 🔥 protección
                                name={item.id}
                                onChange={(e) => handleMaterialCheck(e, item)}
                                disabled={readOnly}
                                color="primary"
                                size="small"
                              />
                            }
                            label={
                              <Typography sx={{
                                fontWeight: 500,
                                minWidth: 20,
                                mr: 1
                              }}>
                                {item.label}
                              </Typography>
                            }
                          />

                          {formData.selectedMaterials[item.id]?.checked && (
                            <>
                              {item.type === "single-quantity" && (
                                <Box sx={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 1,
                                  '& .MuiTextField-root': {
                                    width: '70px',
                                    '& .MuiInputBase-root': {
                                      height: '32px'
                                    },
                                    '& input': {
                                      padding: '6px 8px',
                                      textAlign: 'center'
                                    }
                                  }
                                }}>
                                  <TextField
                                    value={formData.selectedMaterials[item.id]?.quantity || ''} // 🔥 protección
                                    type="number"
                                    onChange={(e) => handleQuantityChange(e, item.id)}
                                    inputProps={{ min: 1 }}
                                    size="small"
                                    disabled={readOnly}
                                  />
                                  <Typography variant="body2">
                                    {item.unit}
                                  </Typography>
                                </Box>
                              )}

                              {item.type === "ml-quantity" && (
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <FormControl size="small" sx={{ minWidth: 90 }}>
                                    <Select
                                      value={formData.selectedMaterials[item.id]?.quantity || ''} // 🔥 protección
                                      onChange={(e) => handleMlQuantityChange(e, item.id)}
                                      disabled={readOnly}
                                      displayEmpty
                                      sx={{
                                        '& .MuiSelect-select': {
                                          padding: '8.5px 10px'
                                        }
                                      }}
                                    >
                                      <MenuItem value="">
                                        <em>Selecione</em>
                                      </MenuItem>
                                      {(item.quantityOptions || []).map(opt => ( // 🔥 protección
                                        <MenuItem key={opt} value={opt}>
                                          {opt} ml
                                        </MenuItem>
                                      ))}
                                    </Select>
                                  </FormControl>
                                </Box>
                              )}

                              {item.type === "multi-quantity-size" && (
                                <Box sx={{
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: 1,
                                  width: '100%'
                                }}>
                                  {(formData.selectedMaterials[item.id]?.items || []).map((mi, idx) => ( // 🔥 PROTECCIÓN PRINCIPAL
                                    <Box
                                      key={`${item.id}-${idx}`}
                                      sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 1,
                                        mt: idx > 0 ? 1 : 0
                                      }}
                                    >
                                      <TextField
                                        value={mi.quantity || ''}
                                        type="number"
                                        onChange={(e) => handleMultiQtyChange(e, item.id, idx)}
                                        inputProps={{ min: 1 }}
                                        size="small"
                                        sx={{
                                          width: '50px',
                                          '& .MuiInputBase-root': {
                                            height: '32px'
                                          },
                                          '& input': {
                                            padding: '6px 8px',
                                            textAlign: 'center'
                                          }
                                        }}
                                        disabled={readOnly}
                                      />
                                      {/* Añadir la unidad "unid." para fardas */}
                                      <Typography variant="body2">
                                        {item.unit}
                                      </Typography>
                                      <FormControl size="small" sx={{ width: '60px' }}>
                                        <Select
                                          value={mi.selectedSize || ''}
                                          onChange={(e) => handleMultiSizeChange(e, item.id, idx)}
                                          disabled={readOnly}
                                          sx={{
                                            '& .MuiSelect-select': {
                                              padding: '6px 8px',
                                              minHeight: 'auto'
                                            }
                                          }}
                                        >
                                          <MenuItem value=""><em>-</em></MenuItem> {/* Placeholder para evitar error */}
                                          {(item.sizeType === "shoe" ? shoeSizes : clothingSizes).map(size => (
                                            <MenuItem key={size} value={size}>
                                              {size}
                                            </MenuItem>
                                          ))}
                                        </Select>
                                      </FormControl>

                                      {!readOnly && (formData.selectedMaterials[item.id]?.items || []).length > 1 && ( // 🔥 protección
                                        <Button
                                          color="error"
                                          variant="text"
                                          size="small"
                                          onClick={() => handleRemoveMulti(item.id, idx)}
                                          sx={{
                                            minWidth: 30,
                                            height: 30,
                                            p: 0
                                          }}
                                        >
                                          -
                                        </Button>
                                      )}
                                    </Box>
                                  ))}

                                  {!readOnly && (
                                    <Button
                                      variant="outlined"
                                      color="primary"
                                      size="small"
                                      startIcon={<AddCircleOutlineIcon fontSize="small" />}
                                      onClick={() => handleAddMulti(item.id)}
                                      sx={{
                                        mt: 1,
                                        alignSelf: 'flex-start',
                                        fontSize: '0.75rem',
                                        py: 0.5
                                      }}
                                    >
                                      Adicionar
                                    </Button>
                                  )}
                                </Box>
                              )}
                            </>
                          )}
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                )}
              </div>
            ))}
          </Box>
        </Box>
        <Box sx={{ mt: 2 }}>
          <TextField
            label="Observações"
            name="observacoes" // Asegúrate de que este nombre coincida con tu backend
            value={formData.observacoes || ''} // Asegúrate de manejar undefined/null
            onChange={handleChange}
            fullWidth
            multiline
            rows={3}
            disabled={readOnly}
            variant="outlined"
          />
        </Box>
      </DialogContent>

      <DialogActions sx={{
        px: 3,
        py: 2,
        borderTop: 1,
        borderColor: 'divider'
      }}>
        <Button
          onClick={() => onClose(false)}
          variant="outlined"
          color="primary"
          disabled={isSaving}
          sx={{
            px: 3,
            fontWeight: 'bold'
          }}
        >
          {readOnly ? "Fechar" : "Cancelar"}
        </Button>

        {!readOnly && (
          <Button
            onClick={handleSubmit}
            variant="contained"
            color="primary"
            disabled={isSaving}
            sx={{
              px: 3,
              fontWeight: 'bold',
              backgroundColor: theme.palette.secondary.main,
              '&:hover': {
                backgroundColor: theme.palette.secondary.dark,
              }
            }}
          >
            {isSaving ? (
              <CircularProgress size={22} color="inherit" />
            ) : (
              requestData ? "Guardar Alterações" : "Enviar Solicitação"
            )}
          </Button>
        )}
      </DialogActions>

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

      <Backdrop
        open={isSaving}
        sx={{
          zIndex: theme.zIndex.drawer + 1,
          backgroundColor: 'rgba(255, 255, 255, 0.7)'
        }}
      >
        <CircularProgress
          color="primary"
          size={60}
          thickness={4}
        />
      </Backdrop>
    </Dialog>
  );
}