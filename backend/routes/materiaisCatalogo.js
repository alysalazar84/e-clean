// backend/routes/materiaisCatalogo.js
const express = require('express');
const router = express.Router();

// Exporta una función que recibe el modelo Material ya inicializado
module.exports = (Material) => {
  // GET /api/materiais-catalogo - Obtener todos los materiales del catálogo
  router.get('/', async (req, res) => {
    try {
      const materiais = await Material.findAll(); // Obtiene todos los materiales
      res.json(materiais);
    } catch (error) {
      console.error('Erro ao obter materiais do catálogo:', error);
      res.status(500).json({ message: 'Erro interno do servidor ao obter materiais do catálogo.', error: error.message });
    }
  });

  return router;
};
