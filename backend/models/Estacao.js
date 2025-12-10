// backend/models/Estacao.js
const { DataTypes } = require('sequelize');

// Agora exportamos uma FUNÇÃO que recebe a instância do Sequelize
module.exports = (sequelizeInstance) => { 
  const Estacao = sequelizeInstance.define('Estacao', {
    id_estacao: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
      field: 'id_estacao'
    },
    nome_estacao: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'nome_estacao'
    },
    distrito: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'distrito'
    },
    municipio: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'municipio'
    },
    freguesia: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'freguesia'
    },
    endereco: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'endereco'
    },
    codigo_postal: {
      type: DataTypes.STRING(9),
      allowNull: false,
      field: 'codigo_postal'
    },
    horario_inicio: {
      type: DataTypes.STRING(8),
      allowNull: false,
      field: 'horario_inicio'
    },
    horario_fim: {
      type: DataTypes.STRING(8),
      allowNull: false,
      field: 'horario_fim'
    },
    centro_custo: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: 'centro_custo'
    },
    nome_juridico: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'nome_juridico'
    },
    nif: {
      type: DataTypes.STRING(9),
      allowNull: false,
      field: 'nif'
    },
    pessoa_contacto: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'pessoa_contacto'
    },
    puesto_cargo: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'puesto_cargo'
    },
    telefone_juridico: {
      type: DataTypes.STRING(9),
      allowNull: false,
      field: 'telefone_juridico'
    },
    email_juridico: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      field: 'email_juridico'
    },
    trabalhadores_requeridos: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'trabalhadores_requeridos'
    },
    funcionario_responsavel: {
      type: DataTypes.STRING,
      allowNull: true,
      field: 'funcionario_responsavel'
    },
    telefone_pessoal: {
      type: DataTypes.STRING(9),
      allowNull: true,
      field: 'telefone_pessoal'
    },
    lavadoras_alta_pressao: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'lavadoras_alta_pressao'
    },
    aspirador: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'aspirador'
    },
    tornador: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'tornador'
    },
    tipo_lavagem: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: 'tipo_lavagem'
    },
    tipo_servico: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: 'tipo_servico'
    },
    imagem_url: {
      type: DataTypes.STRING(512),
      allowNull: true,
      field: 'imagem_url'
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'created_at'
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'updated_at'
    },
  }, {
    tableName: 'estaciones',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  return Estacao; // Retorna o modelo definido pela função
};
