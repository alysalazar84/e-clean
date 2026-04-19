// backend/models/EquipamentoEstacao.js
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const EquipamentoEstacao = sequelize.define('EquipamentoEstacao', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    id_estacao: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    nome: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    tipo: {
      type: DataTypes.ENUM(
        'Máquina de pressão de água',
        'Tornador',
        'Aspiradora',
        'Outro'
      ),
      allowNull: false,
      defaultValue: 'Outro',
    },
    codigo_interno: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    ativo: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    criado_por: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
  }, {
    tableName: 'equipamentos_estacao',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  });

  EquipamentoEstacao.associate = (models) => {
    EquipamentoEstacao.belongsTo(models.Estacao, {
      foreignKey: 'id_estacao',
      as: 'estacao',
    });
    EquipamentoEstacao.hasMany(models.Avaria, {
      foreignKey: 'id_equipamento',
      as: 'avarias',
    });
  };

  return EquipamentoEstacao;
};
