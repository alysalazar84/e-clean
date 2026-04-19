// src/services/avariasService.js
import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const API      = `${BASE_URL}/avarias`;

export const getAvarias = async (filtros = {}) => {
  const params = {};
  if (filtros.estado)     params.estado     = filtros.estado;
  if (filtros.prioridade) params.prioridade = filtros.prioridade;
  if (filtros.id_estacao) params.id_estacao = filtros.id_estacao;
  const { data } = await axios.get(API, { params });
  return data;
};

export const getAvariaById = async (id) => {
  const { data } = await axios.get(`${API}/${id}`);
  return data;
};

export const criarAvaria = async (payload) => {
  // payload es siempre un objeto plano — las evidencias se suben por separado
  const { data } = await axios.post(API, payload);
  return data;
};

export const uploadEvidencias = async (idAvaria, files) => {
  // files: array de objetos File del navegador
  if (!files || files.length === 0) return [];
  const fd = new FormData();
  files.forEach(file => fd.append('evidencias', file));
  // ⚠️ NO pongas Content-Type manual — axios lo pone solo con el boundary correcto
  const { data } = await axios.post(`${API}/${idAvaria}/evidencias`, fd);
  return data;
};

export const editarAvaria = async (id, payload) => {
  const { data } = await axios.put(`${API}/${id}`, payload);
  return data;
};

export const mudarEstado = async (id, estado_novo, comentario = '', utilizador_nome = 'Sistema') => {
  const { data } = await axios.patch(`${API}/${id}/estado`, {
    estado_novo, comentario, utilizador_nome,
  });
  return data;
};

export const adicionarComentario = async (id, comentario, utilizador_nome = 'Sistema') => {
  const { data } = await axios.post(`${API}/${id}/comentario`, {
    comentario, utilizador_nome,
  });
  return data;
};

export const criarIntervencao = async (id, payload) => {
  const { data } = await axios.post(`${API}/${id}/intervencao`, payload);
  return data;
};

export const getEquipamentosByEstacao = async (id_estacao) => {
  const { data } = await axios.get(`${API}/equipamentos/${id_estacao}`);
  return data;
};

export const getTodosEquipamentos = async () => {
  const { data } = await axios.get(`${API}/equipamentos-todos`);
  return data;
};

export const criarEquipamento = async (payload) => {
  const { data } = await axios.post(`${API}/equipamentos`, payload);
  return data;
};

export const toggleEquipamentoAtivo = async (id, ativo) => {
  const { data } = await axios.patch(`${API}/equipamentos/${id}/ativo`, { ativo });
  return data;
};
