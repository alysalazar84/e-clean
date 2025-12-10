const { DataTypes } = require('sequelize');

module.exports = (sequelizeInstance) => {
  const Material = sequelizeInstance.define('Material', {
    id_material: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
      field: 'id_material'
    },
    nome: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: 'nome',
      validate: { len: [2, 255] }
    },
    // Mantemos 'categoria' por compatibilidade, mas preferimos 'categoria_id'
    categoria: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'categoria'
    },
    categoria_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'categoria_id',
      references: {
        model: 'categorias',
        key: 'id_categoria',
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    },
    unidade: {
      type: DataTypes.STRING(20),
      allowNull: true,
      defaultValue: 'unid.',
      field: 'unidade'
    },
    tipo_controle: {
      type: DataTypes.ENUM('simples', 'tamanho', 'volume_ml'),
      allowNull: false,
      field: 'tipo_controle'
    },
    ativo: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'ativo'
    },
    descricao: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'descricao'
    }
  }, {
    tableName: 'materiais', // ✅ Ya estaba correcto
    timestamps: false
  });

  return Material;
};