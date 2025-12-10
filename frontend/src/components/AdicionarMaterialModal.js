// src/components/AdicionarMaterialModal.js
import React, { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Grid, Typography,
  FormControlLabel, Checkbox, Box, FormControl, InputLabel, Select, MenuItem, Divider,
  CircularProgress, Backdrop, Snackbar, Alert, Tabs, Tab
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { AddCircleOutline as AddCircleOutlineIcon } from '@mui/icons-material';
import dayjs from 'dayjs';
import MaterialCatalogManager from './MaterialCatalogManager';

// ADDED: configuración de tamaño del modal (modificable por ti)
const CONFIG_DIALOG_WIDTH = 'lg'; // opciones MUI: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
const CONFIG_PAPER_SX = {
  borderRadius: 2,
  overflow: 'hidden',
  width: '100%',
  maxWidth: 1080, // px (ajústalo si quieres más ancho)
};
const CONFIG_CONTENT_MAX_HEIGHT = '78vh'; // altura útil de contenido, ajustable

// --- Constantes ---
const shoeSizes = Array.from({ length: 13 }, (_, i) => String(36 + i)); // 36 al 48
const clothingSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const pantsSizes = ['36', '38', '40', '42', '44', '46', '48', '50']; // NUEVO: tallas de pantalón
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
      { id: "calcas", label: "Calças", unit: "unid.", sizeType: "pants", type: "multi-quantity-size" }, // CAMBIADO: sizeType a "pants"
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

// NUEVA FUNCIÓN: obtener las tallas correctas según el tipo
const getSizesForType = (sizeType) => {
  if (sizeType === "shoe") return shoeSizes;
  if (sizeType === "pants") return pantsSizes;
  return clothingSizes; // default para "clothing"
};

// NUEVA FUNCIÓN: detectar automáticamente el tipo de talla según el nombre del material
const detectSizeType = (tipoControle, nome) => {
  if (tipoControle !== 'tamanho') return undefined;

  const nomeLower = (nome || '').toLowerCase();

  // Detectar botas/zapatos
  if (nomeLower.includes('bota') || nomeLower.includes('sapato') || nomeLower.includes('calçado')) {
    return 'shoe';
  }

  // Detectar pantalones/calças
  if (nomeLower.includes('calça') || nomeLower.includes('calca') || nomeLower.includes('pantalon')) {
    return 'pants';
  }

  // Default: ropa (camisola, colete, etc.)
  return 'clothing';
};

export default function AdicionarMaterialModal({
  open,
  onClose,
  requestData,
  onSave,
  readOnly = false,
  estacionesOptions,
  distritosOptions,
}) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Submodal (se mantiene)
  const [showCatalogManager, setShowCatalogManager] = useState(false);
  // Catálogo (se mantiene por compatibilidad)
  const [catalogoMateriais, setCatalogoMateriais] = useState([]);

  // ADDED: categorías dinámicas y mapeo de items por categoría
  const [dynamicCategories, setDynamicCategories] = useState([]); // [{ category: 'Nova', items: [{id,label,unit,type,...}] }]

  // ADDED: datos reales desde la BD
  const [dbCategories, setDbCategories] = useState([]); // [{category, items:[{id,label,unit,type,sizeType,quantityOptions}]}]
  const [dbLoaded, setDbLoaded] = useState(false);

  // --- ESTADOS ---
  const [formData, setFormData] = useState(() => ({
    dataSolicitacao: dayjs(),
    estacao: '',
    distrito: '',
    responsavel: '',
    selectedMaterials: getInitialSelectedMaterials(),
    observacoes: '',
  }));

  const [activeTab, setActiveTab] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [alertInfo, setAlertInfo] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  const mapFetchedMaterialsToSelectedMaterials = (fetchedMaterials) => {
    const initial = getInitialSelectedMaterials();
    (fetchedMaterials || []).forEach(mat => {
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

  // Mantengo la función por compatibilidad (aunque ya no mostramos el selector)
  const loadCatalogoMateriais = async () => {
    try {
      const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:5000';
      const res = await fetch(`${API_BASE}/api/materiais-catalogo`);
      if (!res.ok) throw new Error(`Erro ao carregar catálogo (${res.status})`);
      const data = await res.json();
      setCatalogoMateriais(data);
    } catch (error) {
      console.error('Erro ao carregar catálogo de materiais:', error);
      setAlertInfo({
        open: true,
        message: 'Erro ao carregar catálogo de materiais',
        severity: 'error'
      });
    }
  };

  // ACTUALIZADO: normalizador del backend -> estructura UI con detección automática de tallas
  const normalizeFromBackend = (apiList = []) => {
    const toType = (t) => {
      if (t === 'tamanho') return 'multi-quantity-size';
      if (t === 'volume_ml') return 'ml-quantity';
      return 'single-quantity';
    };

    const mapped = (apiList || []).map(cat => ({
      category: cat?.nome_categoria || cat?.categoria || 'Outros',
      items: (cat?.materiais || []).map(m => ({
        id: String(m?.id_front || m?.slug || m?.id || m?.nome?.toLowerCase()?.replace(/\s+/g, '') || `${(m?.nome||'').toLowerCase()}_${m?.id || Math.random()}`),
        label: m?.nome || 'Material',
        unit: m?.unidade || 'unid.',
        type: toType(m?.tipo_controle),
        sizeType: detectSizeType(m?.tipo_controle, m?.nome), // ACTUALIZADO: detección automática
        quantityOptions: m?.tipo_controle === 'volume_ml' ? mlQuantityOptions : undefined
      }))
    }));

    // Consolidar categorías por nombre (case-insensitive)
    const byName = {};
    for (const c of mapped) {
      const key = c.category.trim().toLowerCase();
      if (!byName[key]) byName[key] = { category: c.category, items: [] };
      byName[key].items.push(...(c.items || []));
    }
    const list = Object.values(byName);
    // Ordenar dejando "Outros" al final
    list.sort((a, b) => {
      const ao = a.category.trim().toLowerCase() === 'outros';
      const bo = b.category.trim().toLowerCase() === 'outros';
      if (ao && !bo) return 1;
      if (!ao && bo) return -1;
      return a.category.localeCompare(b.category, 'pt');
    });
    return list;
  };

  // ADDED: carga real desde API
  const loadDbCategories = async () => {
    try {
      const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:5000';
      // Ajusta a tu endpoint real si es distinto
      const res = await fetch(`${API_BASE}/api/materiais-catalogo/agrupado`);
      if (!res.ok) throw new Error(`Erro ao carregar categorias (${res.status})`);
      const data = await res.json();
      const normalized = normalizeFromBackend(data);
      setDbCategories(normalized);
      setDbLoaded(true);
    } catch (e) {
      console.error('Falha a carregar categorias DB:', e);
      setDbLoaded(false);
    }
  };

  // --- EFECTOS ---
  useEffect(() => {
    if (open) {
      setFormData(prev => ({
        ...prev,
        dataSolicitacao: requestData?.data_solicitacao ? dayjs(requestData.data_solicitacao) : dayjs(),
        estacao: requestData?.estacao ? String(requestData.estacao) : '',
        distrito: requestData?.distrito || '',
        responsavel: requestData?.responsavel || '',
        selectedMaterials: requestData?.materiais_solicitados
          ? mapFetchedMaterialsToSelectedMaterials(requestData.materiais_solicitados || [])
          : getInitialSelectedMaterials(),
        observacoes: requestData?.observacoes || '',
      }));
      // Carga se mantiene (no rompe nada)
      loadCatalogoMateriais();
      // ADDED: categorías y materiais desde BD
      loadDbCategories();
    } else {
      setFormData({
        dataSolicitacao: dayjs(),
        estacao: '',
        distrito: '',
        responsavel: '',
        selectedMaterials: getInitialSelectedMaterials(),
        observacoes: '',
      });
      setActiveTab(0);
    }
  }, [open, requestData]);

  // --- MANEJADORES (HANDLERS) ---

  const handleEstacaoChange = (e) => {
    const selectedId = String(e.target.value);
    const selectedEstacaoData = (estacionesOptions || []).find(
      est => String(est.value) === selectedId
    );

    if (selectedEstacaoData) {
      setFormData(prev => ({
        ...prev,
        estacao: selectedId,
        distrito: selectedEstacaoData.distrito || '',
        responsavel: selectedEstacaoData.responsavel || ''
      }));
    } else {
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
      const items = [...(prev.selectedMaterials[id]?.items || [])];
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
      const items = [...(prev.selectedMaterials[id]?.items || [])];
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
          items: [...(prev.selectedMaterials[id]?.items || []), { quantity: 1, selectedSize: '' }]
        }
      }
    }));
  };

  const handleRemoveMulti = (id, idx) => {
    setFormData(prev => {
      const newItems = (prev.selectedMaterials[id]?.items || []).filter((_, i) => i !== idx);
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

  const handleOpenCatalogManager = () => {
    setShowCatalogManager(true);
  };

  const handleCloseCatalogManager = () => {
    setShowCatalogManager(false);
  };

  // ADDED/REPLACED: computeRenderCategories ahora prioriza BD, integra dinámicas y deja "Outros" único al final
  const computeRenderCategories = () => {
    const base = (dbLoaded && dbCategories.length > 0) ? dbCategories : materialCategories;

    const isOutros = (name) => String(name || '').trim().toLowerCase() === 'outros';
    const baseWithoutOutros = base.filter(c => !isOutros(c.category));
    const baseOutros = base.find(c => isOutros(c.category));

    const mergedByName = {};
    for (const c of baseWithoutOutros) {
      mergedByName[c.category.trim().toLowerCase()] = { category: c.category, items: [...(c.items || [])] };
    }
    for (const c of dynamicCategories) {
      const key = c.category.trim().toLowerCase();
      if (!mergedByName[key]) {
        mergedByName[key] = { category: c.category, items: [] };
      }
      const ids = new Set(mergedByName[key].items.map(i => i.id));
      for (const it of (c.items || [])) {
        if (!ids.has(it.id)) mergedByName[key].items.push(it);
      }
    }

    const combined = Object.values(mergedByName).sort((a, b) =>
      a.category.localeCompare(b.category, 'pt')
    );

    if (baseOutros) {
      const uniqueOutros = {
        category: baseOutros.category,
        items: [...(baseOutros.items || [])]
      };
      const dynOutros = dynamicCategories.find(c => isOutros(c.category));
      if (dynOutros) {
        const ids = new Set(uniqueOutros.items.map(i => i.id));
        for (const it of (dynOutros.items || [])) {
          if (!ids.has(it.id)) uniqueOutros.items.push(it);
        }
      }
      combined.push(uniqueOutros);
    }

    return combined;
  };

  // ACTUALIZADO: al crear material desde el submodal, usar detección automática
  const handleMaterialCreated = async (materialCreado) => {
    await loadCatalogoMateriais();
    setAlertInfo({
      open: true,
      message: `Material "${materialCreado?.nome || ''}" criado com sucesso!`,
      severity: 'success'
    });

    const catName = materialCreado?.categoria_nome || materialCreado?.categoria || 'Outros';
    const newItem = {
      id: String(materialCreado?.id_front || materialCreado?.slug || materialCreado?.id_material || materialCreado?.id || materialCreado?.nome?.toLowerCase()?.replace(/\s+/g, '') || `${(materialCreado?.nome||'').toLowerCase()}_${Date.now()}`),
      label: materialCreado?.nome || 'Novo Material',
      unit: materialCreado?.unidade || 'unid.',
      type: (() => {
        const t = materialCreado?.tipo_controle;
        if (t === 'tamanho') return 'multi-quantity-size';
        if (t === 'volume_ml') return 'ml-quantity';
        return 'single-quantity';
      })(),
      sizeType: detectSizeType(materialCreado?.tipo_controle, materialCreado?.nome), // ACTUALIZADO: detección automática
      quantityOptions: materialCreado?.tipo_controle === 'volume_ml' ? mlQuantityOptions : undefined,
    };

    setDynamicCategories(prev => {
      const keyTarget = String(catName).trim().toLowerCase();
      const next = [...prev];
      const idx = next.findIndex(c => c.category.trim().toLowerCase() === keyTarget);
      if (idx >= 0) {
        const exists = (next[idx].items || []).some(it => it.id === newItem.id);
        if (!exists) next[idx] = { ...next[idx], items: [...(next[idx].items || []), newItem] };
        return next;
      }
      const existsInDb = (dbLoaded ? dbCategories : []).some(c => c.category.trim().toLowerCase() === keyTarget);
      if (existsInDb) {
        return [...next, { category: catName, items: [newItem] }];
      }
      return [...next, { category: catName, items: [newItem] }];
    });

    // si fue persistido en el backend, refrescar lista oficial
    if (materialCreado?.persisted === true || materialCreado?.saved === true) {
      await loadDbCategories();
    }

    // mover a la pestaña de la nueva categoría
    const listAfter = computeRenderCategories();
    const goTo = listAfter.findIndex(c => c.category.trim().toLowerCase() === String(catName).trim().toLowerCase());
    if (goTo >= 0) setActiveTab(goTo);
  };

  const handleSubmit = async () => {
    setIsSaving(true);
    try {
      if (!formData.estacao) {
        throw new Error("Por favor, selecione uma Estação.");
      }
      if (!formData.responsavel) {
        throw new Error("Por favor, selecione um Responsável.");
      }

      // ✅ CORREGIDO: usar categorías renderizadas en lugar de la constante estática
      const allRenderCategories = computeRenderCategories();
      
      const materiais_solicitados = Object.entries(formData.selectedMaterials || {}).reduce((acc, [id, val]) => {
        const itemDef = allRenderCategories
          .flatMap(c => c.items)
          .find(i => i.id === id);

        if (!itemDef || !val.checked) return acc;

        if (itemDef.type === "multi-quantity-size") {
          (val.items || []).forEach(entry => {
            if (entry.quantity > 0 && entry.selectedSize) {
              acc.push({
                id: itemDef.label,  // ✅ CORREGIDO: enviar el nombre en lugar del ID
                quantidade: entry.quantity,
                talla: entry.selectedSize,
                unidade: itemDef.unit
              });
            }
          });
        } else {
          if (val.quantity > 0) {
            acc.push({
              id: itemDef.label,  // ✅ CORREGIDO: enviar el nombre en lugar del ID
              quantidade: val.quantity,
              unidade: itemDef.unit
            });
          }
        }
        return acc;
      }, []);

      if (materiais_solicitados.length === 0) {
        throw new Error("Por favor, selecione pelo menos um material e especifique sua quantidade/tamanho.");
      }

      await onSave({
        id_solicitacao: requestData?.id_solicitacao || null,
        data_solicitacao: formData.dataSolicitacao.format('YYYY-MM-DD'),
        estacao: formData.estacao,
        distrito: formData.distrito,
        responsavel: formData.responsavel,
        materiais_solicitados: materiais_solicitados,
        observacoes: formData.observacoes || '',
      });

      setAlertInfo({
        open: true,
        message: 'Solicitação guardada com sucesso!',
        severity: 'success'
      });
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
  const isDistritoResponsavelDisabled = readOnly || formData.estacao !== '';

  // --- RENDERIZACIÓN ---
  return (
    <>
      <Dialog
        open={open}
        onClose={() => onClose(false)}
        maxWidth={CONFIG_DIALOG_WIDTH}
        fullWidth
        fullScreen={isMobile}
        PaperProps={{
          sx: isMobile
            ? { borderRadius: 0, width: '100%', maxWidth: '100%', height: '100%', m: 0 }
            : CONFIG_PAPER_SX
        }}
        disableEnforceFocus
        disableAutoFocus
        disableScrollLock={isMobile}
      >
        <DialogTitle
          sx={{
            backgroundColor: theme.palette.primary.main,
            color: 'white',
            py: isMobile ? 1.25 : 2,
            px: isMobile ? 2 : 3,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'sticky',
            top: 0,
            zIndex: theme.zIndex.appBar,
          }}
        >
          {/* Título principal alineado a la izquierda */}
          <Typography component="div" variant={isMobile ? 'subtitle1' : 'h6'} sx={{ fontWeight: 'bold', flex: 1 }}>
            {readOnly ? 'Detalhes da Solicitação' : requestData ? 'Editar Solicitação' : 'Nova Solicitação de Materiais'}
          </Typography>

          {/* Etiqueta "Data" + campo fecha alineados a la derecha */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: isMobile ? 1 : 1.5 }}>
            <Typography
              variant="body2"
              sx={{
                color: '#fff',
                fontWeight: 600,
                fontSize: isMobile ? '0.8rem' : '0.9rem',
                letterSpacing: 0.3
              }}
            >
              Data
            </Typography>
            <TextField
              value={formData.dataSolicitacao.format('DD/MM/YYYY')}
              disabled
              size="small"
              sx={{
                backgroundColor: 'white',
                borderRadius: 1,
                width: isMobile ? 120 : 140,
                '& .MuiInputBase-input': {
                  fontWeight: 600,
                  textAlign: 'center',
                  fontSize: isMobile ? '0.8rem' : '0.875rem',
                  py: 0.75
                },
                '& .MuiInputBase-root': { height: '36px' },
                '& .MuiOutlinedInput-notchedOutline': { border: 'none' }
              }}
            />
          </Box>
        </DialogTitle>

        <Divider sx={{ backgroundColor: theme.palette.primary.dark, height: 2, my: 0 }} />

        <DialogContent sx={{
          p: isMobile ? 2 : 3,
          maxHeight: isMobile ? 'unset' : CONFIG_CONTENT_MAX_HEIGHT,
          overflowY: isMobile ? 'visible' : 'auto'
        }}>
          <Box sx={{
            mb: 3,
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            gap: 2,
            alignItems: 'center',
            minWidth: 0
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
                MenuProps={{ PaperProps: { sx: { maxHeight: 360 }}}}
              >
                <MenuItem value=""><em>Selecione uma estação</em></MenuItem>
                {(estacionesOptions || []).map(opt => (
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
              onChange={handleChange}
              disabled={isDistritoResponsavelDisabled}
              fullWidth
              sx={{ '& .MuiInputBase-root': { height: '40px' } }}
            />

            {/* --- CAMPO RESPONSÁVEL --- */}
            <TextField
              name="responsavel"
              label="Responsável"
              value={formData.responsavel}
              onChange={handleChange}
              disabled={isDistritoResponsavelDisabled}
              fullWidth
              sx={{ '& .MuiInputBase-root': { height: '40px' } }}
            />
          </Box>

          <Divider sx={{ my: 2 }} />

          <Divider sx={{ my: 2 }} />

          <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 2 }}>
            Seleccionar Materiais
          </Typography>

          <Box sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            border: 1,
            borderColor: 'divider',
            borderRadius: 1,
            overflow: 'hidden',
            minWidth: 0
          }}>
            <Tabs
              orientation={isMobile ? 'horizontal' : 'vertical'}
              variant="scrollable"
              value={activeTab}
              onChange={handleTabChange}
              scrollButtons={isMobile ? 'auto' : false}
              allowScrollButtonsMobile
              sx={{
                borderRight: { md: 1, xs: 0 },
                borderBottom: { xs: 1, md: 0 },
                borderColor: 'divider',
                minWidth: isMobile ? 'auto' : 200,
                backgroundColor: theme.palette.grey[50],
                '& .MuiTab-root': {
                  color: theme.palette.text.primary,
                  textTransform: 'none',
                  minHeight: isMobile ? 44 : 'auto',
                  px: isMobile ? 1.25 : 2,
                  '&.Mui-selected': {
                    backgroundColor: theme.palette.primary.main,
                    color: 'white',
                    fontWeight: 'bold'
                  }
                }
              }}
            >
              {computeRenderCategories().map((category, index) => (
                <Tab
                  key={`tab-${index}-${category.category}`}
                  label={
                    <Typography sx={{ width: '100%', textAlign: isMobile ? 'center' : 'left' }}>
                      {category.category}
                    </Typography>
                  }
                  sx={{
                    alignItems: isMobile ? 'center' : 'flex-start',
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
              p: isMobile ? 2 : 3,
              backgroundColor: 'white',
              minWidth: 0
            }}>
              {computeRenderCategories().map((category, index) => (
                <div
                  key={`tabpanel-${index}-${category.category}`}
                  role="tabpanel"
                  hidden={activeTab !== index}
                  id={`vertical-tabpanel-${index}`}
                  aria-labelledby={`vertical-tab-${index}`}
                >
                  {activeTab === index && (
                    <Grid container spacing={2}>
                      {(category.items || []).map(item => (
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
                                  checked={!!(formData.selectedMaterials[item.id]?.checked)}
                                  name={item.id}
                                  onChange={(e) => handleMaterialCheck(e, item)}
                                  disabled={readOnly}
                                  color="primary"
                                  size={isMobile ? 'medium' : 'small'}
                                />
                              }
                              label={
                                <Typography sx={{
                                  fontWeight: 500,
                                  minWidth: 20,
                                  mr: 1,
                                  fontSize: isMobile ? '0.9rem' : '1rem'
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
                                      width: isMobile ? '80px' : '70px',
                                      '& .MuiInputBase-root': { height: isMobile ? '36px' : '32px' },
                                      '& input': { padding: isMobile ? '8px 10px' : '6px 8px', textAlign: 'center' }
                                    }
                                  }}>
                                    <TextField
                                      value={formData.selectedMaterials[item.id]?.quantity || ''}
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
                                    <FormControl size="small" sx={{ minWidth: isMobile ? 110 : 90 }}>
                                      <Select
                                        value={formData.selectedMaterials[item.id]?.quantity || ''}
                                        onChange={(e) => handleMlQuantityChange(e, item.id)}
                                        disabled={readOnly}
                                        displayEmpty
                                        MenuProps={{ PaperProps: { sx: { maxHeight: 360 }}}}
                                        sx={{ '& .MuiSelect-select': { padding: isMobile ? '10px 12px' : '8.5px 10px' } }}
                                      >
                                        <MenuItem value="">
                                          <em>Selecione</em>
                                        </MenuItem>
                                        {(item.quantityOptions || []).map(opt => (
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
                                    {(formData.selectedMaterials[item.id]?.items || []).map((mi, idx) => (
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
                                            width: isMobile ? '60px' : '50px',
                                            '& .MuiInputBase-root': { height: isMobile ? '36px' : '32px' },
                                            '& input': { padding: isMobile ? '8px 10px' : '6px 8px', textAlign: 'center' }
                                          }}
                                          disabled={readOnly}
                                        />
                                        <Typography variant="body2">
                                          {item.unit}
                                        </Typography>
                                        <FormControl size="small" sx={{ width: isMobile ? '72px' : '60px' }}>
                                          <Select
                                            value={mi.selectedSize || ''}
                                            onChange={(e) => handleMultiSizeChange(e, item.id, idx)}
                                            disabled={readOnly}
                                            MenuProps={{ PaperProps: { sx: { maxHeight: 360 }}}}
                                            sx={{ '& .MuiSelect-select': { padding: isMobile ? '8px 10px' : '6px 8px', minHeight: 'auto' } }}
                                          >
                                            <MenuItem value=""><em>-</em></MenuItem>
                                            {getSizesForType(item.sizeType).map(size => (
                                              <MenuItem key={size} value={size}>
                                                {size}
                                              </MenuItem>
                                            ))}
                                          </Select>
                                        </FormControl>

                                        {!readOnly && (formData.selectedMaterials[item.id]?.items || []).length > 1 && (
                                          <Button
                                            color="error"
                                            variant="text"
                                            size="small"
                                            onClick={() => handleRemoveMulti(item.id, idx)}
                                            sx={{ minWidth: 30, height: 30, p: 0 }}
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
                                        sx={{ mt: 1, alignSelf: 'flex-start', fontSize: '0.75rem', py: 0.5 }}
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

          {!readOnly && (
            <Box sx={{ display: 'flex', justifyContent: 'flex-start', mt: 2 }}>
              <Button
                variant="outlined"
                color="primary"
                onClick={handleOpenCatalogManager}
                sx={{ minWidth: 120, whiteSpace: 'nowrap' }}
              >
                + Novo
              </Button>
            </Box>
          )}

          <Box sx={{ mt: 2 }}>
            <TextField
              label="Observações"
              name="observacoes"
              value={formData.observacoes || ''}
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
          px: isMobile ? 2 : 3,
          py: isMobile ? 1.25 : 2,
          borderTop: 1,
          borderColor: 'divider',
          gap: 1,
          flexWrap: isMobile ? 'wrap' : 'nowrap'
        }}>
          <Button
            onClick={() => onClose(false)}
            variant="outlined"
            color="primary"
            disabled={isSaving}
            sx={{ px: 3, fontWeight: 'bold' }}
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
                '&:hover': { backgroundColor: theme.palette.secondary.dark }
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
          <CircularProgress color="primary" size={60} thickness={4} />
        </Backdrop>
      </Dialog>

      <MaterialCatalogManager
        open={showCatalogManager}
        onClose={handleCloseCatalogManager}
        onCreated={handleMaterialCreated}
      />
    </>
  );
}