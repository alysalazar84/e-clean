// backend/models/Avaria.js
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Avaria = sequelize.define('Avaria', {
    id_avaria: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    id_estacao: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    id_trabalhador: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    id_equipamento: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    equipamento: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    descricao_problema: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    prioridade: {
      type: DataTypes.ENUM('Baixa', 'Média', 'Alta', 'Urgente'),
      allowNull: true,
      defaultValue: 'Média',
    },
    estado: {
      type: DataTypes.ENUM(
        'Pendente',
        'Em Revisão',
        'Planeado',
        'Resolvido',
        'Cancelado'
      ),
      allowNull: true,
      defaultValue: 'Pendente',
    },
    data_planeamento: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    data_resolucao: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    observacoes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  }, {
    tableName: 'avarias',
    timestamps: true,
    // BD usa createdAt/updatedAt — padrão Sequelize, sem underscore
  });

  Avaria.associate = (models) => {
    Avaria.belongsTo(models.Estacao, {
      foreignKey: 'id_estacao',
      as: 'estacao_info',
    });
    Avaria.belongsTo(models.Trabalhador, {
      foreignKey: 'id_trabalhador',
      as: 'trabalhador_info',
    });
    Avaria.belongsTo(models.EquipamentoEstacao, {
      foreignKey: 'id_equipamento',
      as: 'equipamento_detalhes',
    });
    Avaria.hasMany(models.AvariaEvento, {
      foreignKey: 'id_avaria',
      as: 'eventos',
      onDelete: 'CASCADE',
    });
    Avaria.hasMany(models.AvariaIntervencao, {
      foreignKey: 'id_avaria',
      as: 'intervencoes',
      onDelete: 'CASCADE',
    });
    Avaria.hasMany(models.AvariaEvidencia, {
      foreignKey: 'id_avaria',
      as: 'evidencias',
      onDelete: 'CASCADE',
    });
  };

  return Avaria;
};
