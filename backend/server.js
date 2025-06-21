// backend/server.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const sequelize = require('./database/database'); // Importa a conexão à base de dados

// Importa os modelos, passando a instância do sequelize para eles.
const Estacao = require('./models/Estacao')(sequelize); 
const Trabalhador = require('./models/Trabalhador')(sequelize); 

const app = express();
const port = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());

// Importa as rotas, passando os modelos já inicializados
const estacionesRoutes = require('./routes/estaciones')(Estacao); // Passando o modelo Estacao
const trabalhadoresRoutes = require('./routes/trabalhadores')(Trabalhador); // Passando o modelo Trabalhador

app.use('/api/estaciones', estacionesRoutes); 
app.use('/api/trabalhadores', trabalhadoresRoutes); 

// Sincroniza os modelos com a base de dados (isto cria as tabelas se não existem)
sequelize.sync()
  .then(() => {
    app.listen(port, () => {
      console.log(`Servidor de backend a correr na porta ${port}`);
      console.log('Base de dados sincronizada e modelos prontos.');
    });
  })
  .catch(err => {
    console.error('Erro ao sincronizar a base de dados:', err);
    process.exit(1);
  });
