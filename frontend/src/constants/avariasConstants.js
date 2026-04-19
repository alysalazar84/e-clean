// src/constants/avariasConstants.js

// ── Estados ────────────────────────────────────────────────────────────────────
export const AVARIA_ESTADOS = [
  'Pendente',
  'Em Revisão',
  'Planeado',
  'Resolvido',
  'Cancelado',
];

// Color MUI por estado
export const ESTADO_COLOR = {
  'Pendente':   'warning',   // naranja
  'Em Revisão': 'info',      // azul
  'Planeado':   'secondary', // morado
  'Resolvido':  'success',   // verde
  'Cancelado':  'default',   // gris
};

// Color HEX por estado (para iconos / timeline)
export const ESTADO_HEX = {
  'Pendente':   '#ed6c02',
  'Em Revisão': '#0288d1',
  'Planeado':   '#9c27b0',
  'Resolvido':  '#2e7d32',
  'Cancelado':  '#9e9e9e',
};

// ── Prioridades ────────────────────────────────────────────────────────────────
export const AVARIA_PRIORIDADES = [
  'Baixa',
  'Média',
  'Alta',
  'Urgente',
];

// Color MUI por prioridad
export const PRIORIDADE_COLOR = {
  'Baixa':   'success',  // verde
  'Média':   'warning',  // amarillo
  'Alta':    'error',    // naranja-rojo
  'Urgente': 'error',    // rojo
};

// Color HEX por prioridad
export const PRIORIDADE_HEX = {
  'Baixa':   '#2e7d32',
  'Média':   '#f9a825',
  'Alta':    '#e65100',
  'Urgente': '#b71c1c',
};

// ── Tipos de intervenção ───────────────────────────────────────────────────────
export const INTERVENCAO_TIPOS = [
  'Reparação',
  'Substituição',
  'Manutenção Preventiva',
  'Inspeção',
];

// ── Tipos de evento (timeline) ────────────────────────────────────────────────
export const EVENTO_TIPO_ICON = {
  'Criada':             'add_circle',
  'Mudança de estado':  'swap_horiz',
  'Comentário':         'chat_bubble',
  'Planeamento':        'event',
  'Resolução':          'check_circle',
};

// Color HEX por tipo de evento
export const EVENTO_TIPO_COLOR = {
  'Criada':             '#1976d2',
  'Mudança de estado':  '#ed6c02',
  'Comentário':         '#616161',
  'Planeamento':        '#9c27b0',
  'Resolução':          '#2e7d32',
};

// ── Tipos de equipamento ───────────────────────────────────────────────────────
export const EQUIPAMENTO_TIPOS = [
  'Aspiradora',
  'Máquina de pressão',
  'Tornador',
  'Enceradeira',
  'Soprador',
  'Outro',
];

// ── Transições de estado permitidas ───────────────────────────────────────────
// Define qué estados se pueden alcanzar desde cada estado actual
export const TRANSICOES_ESTADO = {
  'Pendente':   ['Em Revisão', 'Cancelado'],
  'Em Revisão': ['Planeado', 'Resolvido', 'Cancelado'],
  'Planeado':   ['Resolvido', 'Cancelado'],
  'Resolvido':  [],
  'Cancelado':  [],
};
