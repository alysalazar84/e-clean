// backend/models/AvariaEvidencia.js
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const AvariaEvidencia = sequelize.define('AvariaEvidencia', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    id_avaria: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    url_arquivo: {
      type: DataTypes.STRING(512),
      allowNull: false,
    },
    tipo: {
      type: DataTypes.ENUM('Foto', 'Vídeo', 'Documento'),
      allowNull: false,
      defaultValue: 'Foto',
    },
    legenda: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
  }, {
    tableName: 'avarias_evidencias',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false,
  });

  AvariaEvidencia.associate = (models) => {
    AvariaEvidencia.belongsTo(models.Avaria, {
      foreignKey: 'id_avaria',
      as: 'avaria',
    });
  };

  return AvariaEvidencia;
};
