// backend/models/AvariaIntervencao.js
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const AvariaIntervencao = sequelize.define('AvariaIntervencao', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    id_avaria: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    tipo_intervencao: {
      type: DataTypes.ENUM('Reparação', 'Substituição'),
      allowNull: false,
    },
    data_planeada: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    fornecedor: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    custo_previsto: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    equipamento_substituto: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    observacoes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    estado_intervencao: {
      type: DataTypes.ENUM('Pendente', 'Confirmado', 'Executado'),
      allowNull: false,
      defaultValue: 'Pendente',
    },
  }, {
    tableName: 'avarias_intervencoes',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  });

  AvariaIntervencao.associate = (models) => {
    AvariaIntervencao.belongsTo(models.Avaria, {
      foreignKey: 'id_avaria',
      as: 'avaria',
    });
  };

  return AvariaIntervencao;
};
