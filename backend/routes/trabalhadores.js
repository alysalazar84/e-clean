// backend/routes/trabalhadores.js
const express = require('express');
const router = express.Router();

// Exporta uma função que recebe o modelo Trabalhador já inicializado
module.exports = (Trabalhador) => {
    
    // GET /api/trabalhadores - Obter todos os trabalhadores
    router.get('/', async (req, res) => {
        try {
            const trabalhadores = await Trabalhador.findAll({
                attributes: [
                    'id_trabalhador', 
                    'nome_completo', 
                    'telefone', 
                    'email',
                    'tipo_contrato',
                    'estado',
                    'carta_conducao' // ✅ Útil para filtrar choferes
                ],
                where: { estado: 'Ativo' },
                order: [['nome_completo', 'ASC']]
            });
            res.json(trabalhadores);
        } catch (error) {
            console.error('❌ Erro ao obter trabalhadores:', error);
            res.status(500).json({ 
                message: 'Erro interno do servidor ao obter trabalhadores.', 
                error: error.message 
            });
        }
    });

    // GET /api/trabalhadores/:id - Obter um trabalhador por ID
    router.get('/:id', async (req, res) => {
        try {
            const trabalhador = await Trabalhador.findByPk(req.params.id);
            if (!trabalhador) {
                return res.status(404).json({ message: 'Trabalhador não encontrado.' });
            }
            res.json(trabalhador);
        } catch (error) {
            console.error('❌ Erro ao obter trabalhador por ID:', error);
            res.status(500).json({ 
                message: 'Erro interno do servidor ao obter trabalhador.', 
                error: error.message 
            });
        }
    });

    // POST /api/trabalhadores - Criar um novo trabalhador
    router.post('/', async (req, res) => {
        try {
            const novoTrabalhador = await Trabalhador.create(req.body);
            res.status(201).json(novoTrabalhador);
        } catch (error) {
            console.error('❌ Erro ao criar trabalhador:', error);
            if (error.name === 'SequelizeValidationError') {
                return res.status(400).json({ 
                    message: 'Erro de validação: ' + error.message, 
                    errors: error.errors 
                });
            }
            res.status(500).json({ 
                message: 'Erro interno do servidor ao criar trabalhador.', 
                error: error.message 
            });
        }
    });

    // PUT /api/trabalhadores/:id - Atualizar um trabalhador existente
    router.put('/:id', async (req, res) => {
        try {
            const [rowsCount] = await Trabalhador.update(req.body, {
                where: { id_trabalhador: req.params.id }
            });

            if (rowsCount === 0) {
                return res.status(404).json({ 
                    message: 'Trabalhador não encontrado ou nenhum dado para atualizar.' 
                });
            }
            
            const trabalhadorAtualizado = await Trabalhador.findByPk(req.params.id);
            res.json(trabalhadorAtualizado);
        } catch (error) {
            console.error('❌ Erro ao atualizar trabalhador:', error);
            if (error.name === 'SequelizeValidationError') {
                return res.status(400).json({ 
                    message: 'Erro de validação: ' + error.message, 
                    errors: error.errors 
                });
            }
            res.status(500).json({ 
                message: 'Erro interno do servidor ao atualizar trabalhador.', 
                error: error.message 
            });
        }
    });

    // DELETE /api/trabalhadores/:id - Eliminar um trabalhador
    router.delete('/:id', async (req, res) => {
        try {
            const deletedRowCount = await Trabalhador.destroy({
                where: { id_trabalhador: req.params.id }
            });

            if (deletedRowCount === 0) {
                return res.status(404).json({ message: 'Trabalhador não encontrado.' });
            }
            res.status(204).send();
        } catch (error) {
            console.error('❌ Erro ao eliminar trabalhador:', error);
            res.status(500).json({ 
                message: 'Erro interno do servidor ao eliminar trabalhador.', 
                error: error.message 
            });
        }
    });

    return router;
};