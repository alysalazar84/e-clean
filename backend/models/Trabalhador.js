// backend/models/Trabalhador.js
const { DataTypes } = require('sequelize');

// A instância do Sequelize (sequelize) é passada para a função define
// para que o modelo seja associado a ela.
// Não é necessário importar 'sequelize' aqui novamente se o 'database.js' o faz.
// No seu caso, você já tem 'const sequelize = require('../database/database');'

module.exports = (sequelizeInstance) => { // A função recebe a instância do sequelize
  const Trabalhador = sequelizeInstance.define('Trabalhador', {
    // id_trabalhador será auto-gerado e PK por padrão pelo Sequelize
    id_trabalhador: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
      field: 'id_trabalhador' // Mapeia para o nome da coluna na DB
    },
    nome_completo: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: 'nome_completo'
    },
    data_nascimento: {
      type: DataTypes.DATEONLY, // Usar DATEONLY para apenas a data (sem tempo)
      allowNull: true, // NULL no SQL
      field: 'data_nascimento'
    },
    nacionalidade: {
      type: DataTypes.STRING(100),
      allowNull: true, // NULL no SQL
      field: 'nacionalidade'
    },
    nif: {
      type: DataTypes.STRING(9),
      allowNull: true, // NULL no SQL
      field: 'nif'
    },
    niss: {
      type: DataTypes.STRING(11),
      allowNull: true, // NULL no SQL
      field: 'niss'
    },
    numero_cartao_cidadao: {
      type: DataTypes.STRING(12),
      allowNull: true, // NULL no SQL
      field: 'numero_cartao_cidadao'
    },
    pasaporte: {
      type: DataTypes.STRING(20),
      allowNull: true, // NULL no SQL
      field: 'pasaporte'
    },
    telefone: {
      type: DataTypes.STRING(9),
      allowNull: false, // NOT NULL no SQL
      field: 'telefone'
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false, // CORRIGIDO para NOT NULL, conforme seu 'alter-table-trabalhadores-not-null'
      field: 'email'
    },
    morada: {
      type: DataTypes.STRING(255),
      allowNull: false, // CORRIGIDO para NOT NULL
      field: 'morada'
    },
    codigo_postal: {
      type: DataTypes.STRING(9),
      allowNull: false, // CORRIGIDO para NOT NULL
      field: 'codigo_postal'
    },
    distrito: {
      type: DataTypes.STRING(100),
      allowNull: false, // CORRIGIDO para NOT NULL
      field: 'distrito'
    },
    municipio: {
      type: DataTypes.STRING(100),
      allowNull: false, // CORRIGIDO para NOT NULL
      field: 'municipio'
    },
    freguesia: {
      type: DataTypes.STRING(100),
      allowNull: false, // CORRIGIDO para NOT NULL
      field: 'freguesia'
    },
    iban: {
      type: DataTypes.STRING(29),
      allowNull: true, // NULL no SQL
      field: 'iban'
    },
    tipo_contrato: {
      type: DataTypes.STRING(50),
      allowNull: false, // CORRIGIDO para NOT NULL
      field: 'tipo_contrato'
    },
    salario_base: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false, // CORRIGIDO para NOT NULL
      field: 'salario_base'
    },
    frequencia_pagamento: {
      type: DataTypes.STRING(50),
      allowNull: false, // CORRIGIDO para NOT NULL
      field: 'frequencia_pagamento'
    },
    valor_hora_extra: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false, // CORRIGIDO para NOT NULL
      field: 'valor_hora_extra'
    },
    subsidio_alimentacao: {
      type: DataTypes.BOOLEAN,
      allowNull: false, // CORRIGIDO para NOT NULL
      defaultValue: false, // Adicionado defaultValue para corresponder ao SQL DEFAULT FALSE
      field: 'subsidio_alimentacao'
    },
    carta_conducao: {
      type: DataTypes.BOOLEAN,
      allowNull: false, // CORRIGIDO para NOT NULL
      defaultValue: false, // Adicionado defaultValue para corresponder ao SQL DEFAULT FALSE
      field: 'carta_conducao'
    },
    data_entrada: {
      type: DataTypes.DATEONLY,
      allowNull: false, // CORRIGIDO para NOT NULL
      field: 'data_entrada'
    },
    data_saida: {
      type: DataTypes.DATEONLY,
      allowNull: true, // NULL no SQL
      field: 'data_saida'
    },
    estado: {
      type: DataTypes.ENUM('Ativo', 'Inativo'),
      allowNull: true, // NULL com DEFAULT 'Ativo' no SQL
      defaultValue: 'Ativo',
      field: 'estado'
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: true, // MariaDB gerencia ou pode ser false se quiser que Sequelize defina
      field: 'created_at'
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: true, // MariaDB gerencia ou pode ser false se quiser que Sequelize defina
      field: 'updated_at'
    }
  }, {
    tableName: 'trabalhadores', // Nome da tabela na base de dados
    timestamps: true, // Para que o Sequelize gerencie created_at e updated_at
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });
  return Trabalhador; // Retorna o modelo definido
};
