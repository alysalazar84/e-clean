import React, { useEffect, useMemo, useState } from 'react';
import ReactDOM from 'react-dom';

const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:5000';

export default function MaterialCatalogManager({
  open,
  onClose,
  onCreated, // (materialCreado) => void
}) {
  const [tabs, setTabs] = useState('material'); // 'material' | 'categoria'
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [okMsg, setOkMsg] = useState('');

  // Datos para Material
  const [categorias, setCategorias] = useState([]);
  const [matNome, setMatNome] = useState('');
  const [matCategoriaId, setMatCategoriaId] = useState('');
  const [matUnidade, setMatUnidade] = useState('unid.');
  const [matTipoControle, setMatTipoControle] = useState('simples');
  const [matDescricao, setMatDescricao] = useState('');

  // Datos para Categoria
  const [catNome, setCatNome] = useState('');

  const isOpen = open === true;

  // ✅ CORREGIDO: Función segura para cerrar
  const handleClose = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (typeof onClose === 'function') {
      onClose();
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    setErr('');
    setOkMsg('');
    // Cargar categorías al abrir
    const load = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/categorias`);
        if (!res.ok) throw new Error(`Erro ao carregar categorias (${res.status})`);
        const data = await res.json();
        setCategorias(data);
      } catch (e) {
        setErr(e.message);
      }
    };
    load();
  }, [isOpen]);

  // Evitar scroll del body cuando el submodal está abierto
  useEffect(() => {
    if (!isOpen) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
    };
  }, [isOpen]);

  const canCreateMaterial = useMemo(() => {
    return (
      matNome.trim().length >= 2 &&
      ['simples', 'tamanho', 'volume_ml'].includes(matTipoControle) &&
      String(matCategoriaId || '').length > 0
    );
  }, [matNome, matTipoControle, matCategoriaId]);

  const canCreateCategoria = useMemo(() => catNome.trim().length >= 2, [catNome]);

  const resetMaterialForm = () => {
    setMatNome('');
    setMatCategoriaId('');
    setMatUnidade('unid.');
    setMatTipoControle('simples');
    setMatDescricao('');
  };

  const resetCategoriaForm = () => {
    setCatNome('');
  };

  const handleCreateCategoria = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!canCreateCategoria) return;
    setLoading(true);
    setErr('');
    setOkMsg('');
    try {
      const res = await fetch(`${API_BASE}/api/categorias`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome: catNome.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || `Erro ${res.status}`);
      }
      
      setCategorias((prev) => {
        const updated = [...prev, data];
        return updated.sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));
      });
      
      setMatCategoriaId(data.id_categoria);
      setTabs('material');
      setOkMsg(`Categoria "${data.nome}" criada com sucesso! Agora pode criar o material.`);
      resetCategoriaForm();
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateMaterial = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!canCreateMaterial) return;
    setLoading(true);
    setErr('');
    setOkMsg('');
    try {
      const payload = {
        nome: matNome.trim(),
        categoria_id: Number(matCategoriaId),
        unidade: matUnidade.trim(),
        tipo_controle: matTipoControle,
        descricao: matDescricao.trim() || null,
      };
      const res = await fetch(`${API_BASE}/api/materiais-catalogo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || `Erro ${res.status}`);
      }
      setOkMsg(`Material "${data.nome}" criado com sucesso!`);
      
      if (typeof onCreated === 'function') {
        onCreated(data);
      }
      
      resetMaterialForm();
      
      setTimeout(() => {
        handleClose();
      }, 800);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  // Contenido del submodal
  const modalContent = (
    <div
      style={styles.backdrop}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleClose(e);
        }
      }}
    >
      <div
        style={styles.modal}
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <div style={styles.header}>
          <h3 style={{ margin: 0 }}>Gerir Catálogo de Materiais</h3>
          <button 
            onClick={handleClose} 
            style={styles.closeBtn}
            type="button"
          >
            ×
          </button>
        </div>

        <div style={styles.tabs}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setTabs('material');
            }}
            style={{ ...styles.tabBtn, ...(tabs === 'material' ? styles.tabActive : {}) }}
            type="button"
          >
            Criar Material
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setTabs('categoria');
            }}
            style={{ ...styles.tabBtn, ...(tabs === 'categoria' ? styles.tabActive : {}) }}
            type="button"
          >
            Criar Categoria
          </button>
        </div>

        {err && <div style={styles.errorBox}>{err}</div>}
        {okMsg && <div style={styles.okBox}>{okMsg}</div>}

        {tabs === 'material' ? (
          <form onSubmit={handleCreateMaterial} style={styles.form}>
            <label style={styles.label}>Nome do material *</label>
            <input
              value={matNome}
              onChange={(e) => setMatNome(e.target.value)}
              placeholder="Ex.: Detergente Neutro"
              style={styles.input}
              autoFocus
            />

            <label style={styles.label}>Categoria *</label>
            <select
              value={matCategoriaId}
              onChange={(e) => setMatCategoriaId(e.target.value)}
              style={styles.input}
            >
              <option value="">-- selecione --</option>
              {categorias.map((c) => (
                <option key={c.id_categoria} value={c.id_categoria}>
                  {c.nome}
                </option>
              ))}
            </select>

            <label style={styles.label}>Unidade</label>
            <input
              value={matUnidade}
              onChange={(e) => setMatUnidade(e.target.value)}
              placeholder="Ex.: unid., L, kg"
              style={styles.input}
            />

            <label style={styles.label}>Tipo de controle *</label>
            <select
              value={matTipoControle}
              onChange={(e) => setMatTipoControle(e.target.value)}
              style={styles.input}
            >
              <option value="simples">Simples</option>
              <option value="tamanho">Tamanho</option>
              <option value="volume_ml">Volume (ml)</option>
            </select>

            <label style={styles.label}>Descrição (opcional)</label>
            <textarea
              value={matDescricao}
              onChange={(e) => setMatDescricao(e.target.value)}
              rows={3}
              style={styles.textarea}
            />

            <div style={styles.footer}>
              <button 
                type="button" 
                onClick={handleClose} 
                style={styles.btnLight}
              >
                Cancelar
              </button>
              <button 
                type="submit" 
                disabled={!canCreateMaterial || loading} 
                style={styles.btnPrimary}
              >
                {loading ? 'Guardando...' : 'Criar Material'}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleCreateCategoria} style={styles.form}>
            <label style={styles.label}>Nome da categoria *</label>
            <input
              value={catNome}
              onChange={(e) => setCatNome(e.target.value)}
              placeholder="Ex.: Limpeza"
              style={styles.input}
              autoFocus
            />
            <div style={styles.footer}>
              <button 
                type="button" 
                onClick={handleClose} 
                style={styles.btnLight}
              >
                Cancelar
              </button>
              <button 
                type="submit" 
                disabled={!canCreateCategoria || loading} 
                style={styles.btnPrimary}
              >
                {loading ? 'Guardando...' : 'Criar Categoria'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );

  return ReactDOM.createPortal(modalContent, document.body);
}

const styles = {
  backdrop: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.45)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2000,
  },
  modal: {
    width: 520,
    maxWidth: '95%',
    background: '#fff',
    borderRadius: 8,
    boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
    padding: 16,
    zIndex: 2001,
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  closeBtn: {
    border: 'none',
    background: 'transparent',
    fontSize: 22,
    cursor: 'pointer',
  },
  tabs: {
    display: 'flex',
    gap: 8,
    marginBottom: 8,
  },
  tabBtn: {
    border: '1px solid #ddd',
    background: '#f8f8f8',
    padding: '6px 10px',
    borderRadius: 6,
    cursor: 'pointer',
  },
  tabActive: {
    background: '#e8f0ff',
    borderColor: '#bcd3ff',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  label: { fontWeight: 600, fontSize: 13 },
  input: { padding: 8, borderRadius: 6, border: '1px solid #ddd' },
  textarea: { padding: 8, borderRadius: 6, border: '1px solid #ddd', resize: 'vertical' },
  footer: { display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 },
  btnLight: { padding: '8px 12px', borderRadius: 6, border: '1px solid #ccc', background: '#fff', cursor: 'pointer' },
  btnPrimary: { padding: '8px 12px', borderRadius: 6, border: '1px solid #2b6cb0', background: '#2b6cb0', color: '#fff', cursor: 'pointer' },
  errorBox: { background: '#ffe6e6', color: '#b91c1c', border: '1px solid #f5c2c2', padding: 8, borderRadius: 6, marginBottom: 8 },
  okBox: { background: '#e6ffed', color: '#065f46', border: '1px solid #a7f3d0', padding: 8, borderRadius: 6, marginBottom: 8 },
};