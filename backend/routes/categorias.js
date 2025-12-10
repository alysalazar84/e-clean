// backend/routes/categorias.js
const express = require('express');

module.exports = (Categoria) => {
  const router = express.Router();

  // GET /api/categorias
  router.get('/', async (req, res) => {
    try {
      const categorias = await Categoria.findAll({
        where: { ativo: true },
        order: [['nome', 'ASC']]
      });
      res.json(categorias);
    } catch (err) {
      console.error('Erro ao listar categorias:', err);
      res.status(500).json({ message: 'Erro ao listar categorias' });
    }
  });

  // POST /api/categorias
  router.post('/', async (req, res) => {
    try {
      const { nome } = req.body;
      if (!nome || String(nome).trim().length < 2) {
        return res.status(400).json({ message: 'Nome da categoria é obrigatório (mín. 2 caracteres)' });
      }
      const existing = await Categoria.findOne({ where: { nome: String(nome).trim() } });
      if (existing) {
        return res.status(409).json({ message: 'Categoria já existe' });
      }
      const created = await Categoria.create({ nome: String(nome).trim(), ativo: true });
      res.status(201).json(created);
    } catch (err) {
      console.error('Erro ao criar categoria:', err);
      res.status(500).json({ message: 'Erro ao criar categoria' });
    }
  });

  return router;
};