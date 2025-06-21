// backend/routes/estaciones.js
const express = require('express');
const router = express.Router();

// Exporta uma função que recebe o modelo Estacao já inicializado
module.exports = (Estacao) => { // Estacao é a instância do modelo Sequelize
    // GET /api/estaciones - Obter todas as estações
    router.get('/', async (req, res) => {
        try {
            const estaciones = await Estacao.findAll(); // Agora Estacao é o modelo Sequelize real
            res.json(estaciones);
        } catch (error) {
            console.error('Erro ao obter estações:', error);
            res.status(500).json({ message: 'Erro interno do servidor ao obter estações.', error: error.message });
        }
    });

    // GET /api/estaciones/:id - Obter uma estação por ID
    router.get('/:id', async (req, res) => {
        try {
            const estacion = await Estacao.findByPk(req.params.id);
            if (!estacion) {
                return res.status(404).json({ message: 'Estação não encontrada.' });
            }
            res.json(estacion);
        } catch (error) {
            console.error('Erro ao obter estação por ID:', error);
            res.status(500).json({ message: 'Erro interno do servidor ao obter estação.', error: error.message });
        }
    });

    // POST /api/estaciones - Criar uma nova estação
    router.post('/', async (req, res) => {
        try {
            const novaEstacao = await Estacao.create(req.body);
            res.status(201).json(novaEstacao);
        } catch (error) {
            console.error('Erro ao criar estação:', error);
            if (error.name === 'SequelizeValidationError') {
                return res.status(400).json({ message: 'Erro de validação: ' + error.message, errors: error.errors });
            }
            res.status(500).json({ message: 'Erro interno do servidor ao criar estação.', error: error.message });
        }
    });

    // PUT /api/estaciones/:id - Atualizar uma estação existente
    router.put('/:id', async (req, res) => {
        try {
            const [rowsCount] = await Estacao.update(req.body, {
                where: { id_estacao: req.params.id },
            });

            if (rowsCount === 0) {
                return res.status(404).json({ message: 'Estação não encontrada ou nenhum dado para atualizar.' });
            }
            const estacionAtualizada = await Estacao.findByPk(req.params.id);
            res.json(estacionAtualizada);
        } catch (error) {
            console.error('Erro ao atualizar estação:', error);
            if (error.name === 'SequelizeValidationError') {
                return res.status(400).json({ message: 'Erro de validação: ' + error.message, errors: error.errors });
            }
            res.status(500).json({ message: 'Erro interno do servidor ao atualizar estação.', error: error.message });
        }
    });

    // DELETE /api/estaciones/:id - Eliminar uma estação
    router.delete('/:id', async (req, res) => {
        try {
            const deletedRowCount = await Estacao.destroy({
                where: { id_estacao: req.params.id },
            });

            if (deletedRowCount === 0) {
                return res.status(404).json({ message: 'Estação não encontrada.' });
            }
            res.status(204).send(); // No Content
        } catch (error) {
            console.error('Erro ao eliminar estação:', error);
            res.status(500).json({ message: 'Erro interno do servidor ao eliminar estação.', error: error.message });
        }
    });

    return router; // Retorna a instância do router configurado
};
