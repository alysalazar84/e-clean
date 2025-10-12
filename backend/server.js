// backend/server.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const sequelize = require('./database/database'); // Importa a conexão à base de dados

// ===== MODELOS EXISTENTES (MANTENER EXACTAMENTE IGUAL) =====
const Estacao = require('./models/Estacao')(sequelize); 
const Trabalhador = require('./models/Trabalhador')(sequelize); 
const Material = require('./models/Material')(sequelize); // <-- NUEVA IMPORTACIÓN DEL MODELO MATERIAL

// ===== NUEVOS MODELOS PARA MATERIALES (AÑADIR ESTAS 2 LÍNEAS) =====
const SolicitacaoMaterial = require('./models/SolicitacaoMaterial')(sequelize);
const MaterialSolicitado = require('./models/MaterialSolicitado')(sequelize);

// ===== DEFINIR ASOCIACIONES ENTRE MODELOS (AÑADIR ESTE BLOQUE) =====
// Asociación: Una solicitud tiene muchos materiales solicitados
SolicitacaoMaterial.hasMany(MaterialSolicitado, {
  foreignKey: 'id_solicitacao',
  as: 'materiais_solicitados'
});
MaterialSolicitado.belongsTo(SolicitacaoMaterial, {
  foreignKey: 'id_solicitacao'
});

// Asociación: Una solicitud pertenece a una estación
SolicitacaoMaterial.belongsTo(Estacao, {
  foreignKey: 'estacao',
  targetKey: 'id_estacao',
  as: 'estacao_info'
});
Estacao.hasMany(SolicitacaoMaterial, {
  foreignKey: 'estacao',
  sourceKey: 'id_estacao'
});

// Asociación opcional: Material solicitado puede referenciar al catálogo
MaterialSolicitado.belongsTo(Material, {
  foreignKey: 'id_material_catalogo',
  targetKey: 'id_material',
  as: 'material_catalogo'
});
Material.hasMany(MaterialSolicitado, {
  foreignKey: 'id_material_catalogo',
  sourceKey: 'id_material'
});
// ===== FIN DE ASOCIACIONES =====

const app = express();
const port = process.env.PORT || 5000;

// ===== MIDDLEWARES (MANTENER EXACTAMENTE IGUAL) =====
app.use(cors());
app.use(express.json());

// ===== IMPORTAR RUTAS EXISTENTES (MANTENER EXACTAMENTE IGUAL) =====
const estacionesRoutes = require('./routes/estaciones')(Estacao); // Passando o modelo Estacao
const trabalhadoresRoutes = require('./routes/trabalhadores')(Trabalhador); // Passando o modelo Trabalhador
const materiaisCatalogoRoutes = require('./routes/materiaisCatalogo')(Material); // <-- NUEVA IMPORTACIÓN DE LA RUTA DE CATÁLOGO

// ===== NUEVA RUTA PARA SOLICITUDES DE MATERIALES (AÑADIR ESTA LÍNEA) =====
const materiaisRoutes = require('./routes/materiais')(SolicitacaoMaterial, MaterialSolicitado, Estacao);

// ===== MONTAR RUTAS EXISTENTES (MANTENER EXACTAMENTE IGUAL) =====
app.use('/api/estaciones', estacionesRoutes); 
app.use('/api/trabalhadores', trabalhadoresRoutes); 
app.use('/api/materiais-catalogo', materiaisCatalogoRoutes); // <-- NUEVA RUTA PARA EL CATÁLOGO DE MATERIALES

// ===== MONTAR LA NUEVA RUTA (AÑADIR ESTA LÍNEA) =====
app.use('/api/materiais', materiaisRoutes);

// ===== SINCRONIZACIÓN Y ARRANQUE (MANTENER EXACTAMENTE IGUAL) =====
// Sincroniza os modelos com a base de dados (isto cria as tabelas se não existem)
// NOTA: Si ya tienes las tablas creadas y pobladas, sequelize.sync() sin { alter: true }
// no modificará las tablas existentes, solo verificará que existen.
// Si quieres que Sequelize intente aplicar cambios al esquema existente, usa { alter: true }
// PERO TEN CUIDADO EN PRODUCCIÓN, PUEDE CAUSAR PÉRDIDA DE DATOS.
sequelize.sync()
  .then(() => {
    app.listen(port, () => {
      console.log(`Servidor de backend a correr na porta ${port}`);
      console.log('Base de dados sincronizada e modelos prontos.');
    });
  })
  .catch(err => {
    console.error('Erro ao sincronizar a base de dados:', err);
    process.exit(1); // Añadido para salir del proceso si la conexión falla al inicio
  });