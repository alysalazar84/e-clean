// backend/server.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const sequelize = require('./database/database');


// 1) Importar modelos existentes
const Estacao = require('./models/Estacao')(sequelize);
const Trabalhador = require('./models/Trabalhador')(sequelize);
const Categoria = require('./models/Categoria')(sequelize);
const Material = require('./models/Material')(sequelize);


// 2) Importar modelos de solicitudes
const SolicitacaoMaterial = require('./models/SolicitacaoMaterial')(sequelize);
const MaterialSolicitado = require('./models/MaterialSolicitado')(sequelize);


// 3) Importar modelos de vehículos y viajes
const Veiculo = require('./models/Veiculo')(sequelize);
const Viagem = require('./models/Viagem')(sequelize);


// 🚀 4) Importar modelos de planificación
const Planificacion = require('./models/Planificacion')(sequelize);
const PlantillaEstacao = require('./models/PlantillaEstacao')(sequelize);


// 🔧 5) Importar modelos de avarias
const Avaria             = require('./models/Avaria')(sequelize);
const AvariaEvento       = require('./models/AvariaEvento')(sequelize);
const AvariaIntervencao  = require('./models/AvariaIntervencao')(sequelize);
const AvariaEvidencia    = require('./models/AvariaEvidencia')(sequelize);
const EquipamentoEstacao = require('./models/EquipamentoEstacao')(sequelize);


// 6) Asociaciones existentes — SolicitacaoMaterial
SolicitacaoMaterial.hasMany(MaterialSolicitado, {
  foreignKey: 'id_solicitacao',
  as: 'materiais_solicitados',
});
MaterialSolicitado.belongsTo(SolicitacaoMaterial, {
  foreignKey: 'id_solicitacao',
});

SolicitacaoMaterial.belongsTo(Estacao, {
  foreignKey: 'estacao',
  targetKey: 'id_estacao',
  as: 'estacao_info',
});
Estacao.hasMany(SolicitacaoMaterial, {
  foreignKey: 'estacao',
  sourceKey: 'id_estacao',
});

Material.belongsTo(Categoria, {
  foreignKey: 'categoria_id',
  targetKey: 'id_categoria',
  as: 'categoria_info',
});
Categoria.hasMany(Material, {
  foreignKey: 'categoria_id',
  sourceKey: 'id_categoria',
  as: 'materiais',
});

MaterialSolicitado.belongsTo(Material, {
  foreignKey: 'id_material_catalogo',
  targetKey: 'id_material',
  as: 'material_catalogo',
});
Material.hasMany(MaterialSolicitado, {
  foreignKey: 'id_material_catalogo',
  sourceKey: 'id_material',
});


// 7) Asociaciones — Viagens
Viagem.belongsTo(Trabalhador, {
  foreignKey: 'id_trabalhador',
  as: 'trabalhador_info',
});
Trabalhador.hasMany(Viagem, {
  foreignKey: 'id_trabalhador',
});

Viagem.belongsTo(Veiculo, {
  foreignKey: 'id_veiculo',
  as: 'veiculo_info',
});
Veiculo.hasMany(Viagem, {
  foreignKey: 'id_veiculo',
});

Viagem.hasMany(SolicitacaoMaterial, {
  foreignKey: 'id_viagem',
  as: 'solicitacoes',
});
SolicitacaoMaterial.belongsTo(Viagem, {
  foreignKey: 'id_viagem',
  as: 'viagem_info',
});


// 🚀 8) Asociaciones — Planificación
Planificacion.belongsTo(Trabalhador, {
  foreignKey: 'id_trabalhador',
  as: 'trabalhador_info',
});
Trabalhador.hasMany(Planificacion, {
  foreignKey: 'id_trabalhador',
});

Planificacion.belongsTo(Estacao, {
  foreignKey: 'id_estacao',
  as: 'estacao_info',
});
Estacao.hasMany(Planificacion, {
  foreignKey: 'id_estacao',
});

PlantillaEstacao.belongsTo(Estacao, {
  foreignKey: 'id_estacao',
  as: 'estacao_info',
});
Estacao.hasMany(PlantillaEstacao, {
  foreignKey: 'id_estacao',
  as: 'plantillas',
});


// 🔧 9) Asociaciones — Avarias
Avaria.belongsTo(Estacao, {
  foreignKey: 'id_estacao',
  as: 'estacao_info',
});
Estacao.hasMany(Avaria, {
  foreignKey: 'id_estacao',
  as: 'avarias',
});

Avaria.belongsTo(Trabalhador, {
  foreignKey: 'id_trabalhador',
  as: 'trabalhador_info',
});
Trabalhador.hasMany(Avaria, {
  foreignKey: 'id_trabalhador',
  as: 'avarias',
});

Avaria.belongsTo(EquipamentoEstacao, {
  foreignKey: 'id_equipamento',
  as: 'equipamento_detalhes',
});
EquipamentoEstacao.hasMany(Avaria, {
  foreignKey: 'id_equipamento',
  as: 'avarias',
});

Avaria.hasMany(AvariaEvento, {
  foreignKey: 'id_avaria',
  as: 'eventos',
  onDelete: 'CASCADE',
});
AvariaEvento.belongsTo(Avaria, {
  foreignKey: 'id_avaria',
  as: 'avaria',
});

Avaria.hasMany(AvariaIntervencao, {
  foreignKey: 'id_avaria',
  as: 'intervencoes',
  onDelete: 'CASCADE',
});
AvariaIntervencao.belongsTo(Avaria, {
  foreignKey: 'id_avaria',
  as: 'avaria',
});

Avaria.hasMany(AvariaEvidencia, {
  foreignKey: 'id_avaria',
  as: 'evidencias',
  onDelete: 'CASCADE',
});
AvariaEvidencia.belongsTo(Avaria, {
  foreignKey: 'id_avaria',
  as: 'avaria',
});

EquipamentoEstacao.belongsTo(Estacao, {
  foreignKey: 'id_estacao',
  as: 'estacao_info',
});
Estacao.hasMany(EquipamentoEstacao, {
  foreignKey: 'id_estacao',
  as: 'equipamentos',
});


// 10) Inicializar app y middlewares
const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


// 11) Importar rutas existentes
const estacionesRoutes        = require('./routes/estaciones')(Estacao);
const trabalhadoresRoutes     = require('./routes/trabalhadores')(Trabalhador);
const categoriasRoutes        = require('./routes/categorias')(Categoria);
const materiaisCatalogoRoutes = require('./routes/materiaisCatalogo')(Material);
const materiaisRoutes         = require('./routes/materiais')(
  SolicitacaoMaterial,
  MaterialSolicitado,
  Estacao
);
const veiculosRoutes  = require('./routes/veiculos')(Veiculo);
const viagensRoutes   = require('./routes/viagens')(
  Viagem,
  SolicitacaoMaterial,
  Trabalhador,
  Veiculo,
  Estacao,
  MaterialSolicitado
);

// 🚀 12) Ruta de planificación
const planificacionRoutes = require('./routes/planificacion')(
  Estacao,
  Planificacion,
  PlantillaEstacao,
  sequelize
);

// 🔧 13) Ruta de avarias
const avariasRoutes = require('./routes/avarias')(
  Avaria,
  AvariaEvento,
  AvariaIntervencao,
  AvariaEvidencia,
  EquipamentoEstacao,
  Estacao,
  Trabalhador,
  sequelize
);


// 14) Montar rutas
app.use('/api/estaciones',       estacionesRoutes);
app.use('/api/trabalhadores',    trabalhadoresRoutes);
app.use('/api/categorias',       categoriasRoutes);
app.use('/api/materiais-catalogo', materiaisCatalogoRoutes);
app.use('/api/materiais',        materiaisRoutes);
app.use('/api/veiculos',         veiculosRoutes);
app.use('/api/viagens',          viagensRoutes);
app.use('/api/planificacion',    planificacionRoutes);
app.use('/api/avarias',          avariasRoutes);  // 🔧 nuevo


// 15) Sincronizar BD y arrancar
const syncOptions = process.env.SEQ_ALTER === '1' ? { alter: true } : undefined;

sequelize.sync(syncOptions)
  .then(() => {
    app.listen(port, () => {
      console.log(`✅ Servidor de backend a correr na porta ${port}`);
      console.log('✅ Base de dados sincronizada e modelos prontos.');
      if (syncOptions) {
        console.log('⚠️  Aviso: sync com { alter: true } ativo. Desativar em produção.');
      }
    });
  })
  .catch(err => {
    console.error('❌ Erro ao sincronizar a base de dados:', err);
    process.exit(1);
  });