// backend/routes/veiculos.js
const express = require('express');
const router = express.Router();

module.exports = (Veiculo) => {
  
  // GET /api/veiculos - Obtener todos los vehículos activos
  router.get('/', async (req, res) => {
    try {
      const veiculos = await Veiculo.findAll({
        where: { estado: 'Ativo' },
        attributes: ['id_veiculo', 'matricula', 'modelo', 'marca', 'ano'],
        order: [['matricula', 'ASC']]
      });
      res.json(veiculos);
    } catch (error) {
      console.error('❌ Erro ao obter veículos:', error);
      res.status(500).json({ 
        message: 'Erro interno do servidor ao obter veículos.', 
        error: error.message 
      });
    }
  });

  return router;
};