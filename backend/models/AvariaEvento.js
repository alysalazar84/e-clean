// backend/models/AvariaEvento.js
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const AvariaEvento = sequelize.define('AvariaEvento', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    id_avaria: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    tipo_evento: {
      type: DataTypes.ENUM(
        'Criada',
        'Comentário',
        'Mudança de estado',
        'Planeamento',
        'Atribuição',
        'Resolução'
      ),
      allowNull: false,
      defaultValue: 'Comentário',
    },
    estado_anterior: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    estado_novo: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    comentario: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    utilizador_nome: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
  }, {
    tableName: 'avarias_eventos',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
  });

  AvariaEvento.associate = (models) => {
    AvariaEvento.belongsTo(models.Avaria, {
      foreignKey: 'id_avaria',
      as: 'avaria',
    });
  };

  return AvariaEvento;
};
