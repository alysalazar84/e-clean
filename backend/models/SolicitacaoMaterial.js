// backend/models/SolicitacaoMaterial.js
const { DataTypes } = require('sequelize');

module.exports = (sequelizeInstance) => {
  const SolicitacaoMaterial = sequelizeInstance.define('SolicitacaoMaterial', {
    id_solicitacao: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
      field: 'id_solicitacao'
    },
    data_solicitacao: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: 'data_solicitacao'
    },
    estacao: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'estacao',
      comment: 'ID da estação (referência a estaciones.id_estacao)'
    },
    distrito: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'distrito'
    },
    responsavel: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'responsavel'
    },
    observacoes: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'observacoes'
    },
    estado: {
      type: DataTypes.ENUM('Pendente', 'Aprovado', 'Entregue', 'Cancelado'),
      allowNull: false,
      defaultValue: 'Pendente',
      field: 'estado'
    },
    // FIX: campo id_viagem estava em falta no modelo.
    // A rota POST /api/viagens tentava fazer UPDATE deste campo
    // mas o Sequelize ignorava-o silenciosamente por não estar definido aqui,
    // deixando as solicitações desvinculadas da viagem criada.
    id_viagem: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: null,
      field: 'id_viagem',
      comment: 'FK para viagens.id_viagem — associa a solicitação a uma viagem'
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
    }
  }, {
    tableName: 'materiais_solicitacoes',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  return SolicitacaoMaterial;
};