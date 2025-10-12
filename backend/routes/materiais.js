// backend/routes/materiais.js
const express = require('express');
const router = express.Router();

// Exporta una función que recibe los modelos ya inicializados
module.exports = (SolicitacaoMaterial, MaterialSolicitado, Estacao) => {
  
  // GET /api/materiais - Obtener todas las solicitudes de materiales
  router.get('/', async (req, res) => {
    try {
      const solicitacoes = await SolicitacaoMaterial.findAll({
        include: [
          {
            model: MaterialSolicitado,
            as: 'materiais_solicitados'
          },
          {
            model: Estacao,
            as: 'estacao_info',
            attributes: ['nome_estacao', 'distrito', 'funcionario_responsavel']
          }
        ],
        order: [['created_at', 'DESC']]
      });

      // Formatear los datos para que coincidan con lo que espera el frontend
      const formattedData = solicitacoes.map(sol => ({
        id_solicitacao: sol.id_solicitacao,
        data_solicitacao: sol.data_solicitacao,
        estacao: sol.estacao,
        distrito: sol.distrito,
        responsavel: sol.responsavel,
        observacoes: sol.observacoes,
        estado: sol.estado,
        created_at: sol.created_at,
        updated_at: sol.updated_at,
        // Información de la estación para mostrar en la tabla
        nome_estacao: sol.estacao_info?.nome_estacao || 'N/A',
        nome_trabalhador: sol.responsavel || 'N/A', // El responsável ya está en el campo
        // Materiales solicitados
        materiais_solicitados: sol.materiais_solicitados || []
      }));

      res.json(formattedData);
    } catch (error) {
      console.error('Erro ao obter solicitações de materiais:', error);
      res.status(500).json({ 
        message: 'Erro interno do servidor ao obter solicitações de materiais.', 
        error: error.message 
      });
    }
  });

  // GET /api/materiais/:id - Obtener una solicitud específica
  router.get('/:id', async (req, res) => {
    try {
      const solicitacao = await SolicitacaoMaterial.findByPk(req.params.id, {
        include: [
          {
            model: MaterialSolicitado,
            as: 'materiais_solicitados'
          },
          {
            model: Estacao,
            as: 'estacao_info',
            attributes: ['nome_estacao', 'distrito', 'funcionario_responsavel']
          }
        ]
      });

      if (!solicitacao) {
        return res.status(404).json({ message: 'Solicitação não encontrada.' });
      }

      // Formatear igual que en GET /
      const formatted = {
        id_solicitacao: solicitacao.id_solicitacao,
        data_solicitacao: solicitacao.data_solicitacao,
        estacao: solicitacao.estacao,
        distrito: solicitacao.distrito,
        responsavel: solicitacao.responsavel,
        observacoes: solicitacao.observacoes,
        estado: solicitacao.estado,
        created_at: solicitacao.created_at,
        updated_at: solicitacao.updated_at,
        nome_estacao: solicitacao.estacao_info?.nome_estacao || 'N/A',
        nome_trabalhador: solicitacao.responsavel || 'N/A',
        materiais_solicitados: solicitacao.materiais_solicitados || []
      };

      res.json(formatted);
    } catch (error) {
      console.error('Erro ao obter solicitação por ID:', error);
      res.status(500).json({ 
        message: 'Erro interno do servidor ao obter solicitação.', 
        error: error.message 
      });
    }
  });

  // POST /api/materiais - Crear nueva solicitud de materiales
  router.post('/', async (req, res) => {
    const transaction = await SolicitacaoMaterial.sequelize.transaction();
    
    try {
      const { 
        data_solicitacao, 
        estacao, 
        distrito, 
        responsavel, 
        materiais_solicitados, 
        observacoes 
      } = req.body;

      // Validaciones básicas
      if (!data_solicitacao || !estacao || !responsavel) {
        await transaction.rollback();
        return res.status(400).json({ 
          message: 'Campos obrigatórios: data_solicitacao, estacao, responsavel' 
        });
      }

      if (!materiais_solicitados || materiais_solicitados.length === 0) {
        await transaction.rollback();
        return res.status(400).json({ 
          message: 'Deve incluir pelo menos um material na solicitação' 
        });
      }

      // Crear la solicitud principal
      const novaSolicitacao = await SolicitacaoMaterial.create({
        data_solicitacao,
        estacao,
        distrito,
        responsavel,
        observacoes: observacoes || null,
        estado: 'Pendente'
      }, { transaction });

      // Crear los materiales solicitados
      const materiaisToCreate = materiais_solicitados.map(material => ({
        id_solicitacao: novaSolicitacao.id_solicitacao,
        item_key: material.id, // El frontend envía 'id' (ej: 'botas')
        quantidade: material.quantidade,
        talla: material.talla || null,
        unidade: material.unidade || null
      }));

      await MaterialSolicitado.bulkCreate(materiaisToCreate, { transaction });

      await transaction.commit();

      // Buscar la solicitud creada con todos los includes para devolverla completa
      const solicitacaoCompleta = await SolicitacaoMaterial.findByPk(novaSolicitacao.id_solicitacao, {
        include: [
          {
            model: MaterialSolicitado,
            as: 'materiais_solicitados'
          },
          {
            model: Estacao,
            as: 'estacao_info',
            attributes: ['nome_estacao', 'distrito', 'funcionario_responsavel']
          }
        ]
      });

      res.status(201).json(solicitacaoCompleta);
    } catch (error) {
      await transaction.rollback();
      console.error('Erro ao criar solicitação de material:', error);
      
      if (error.name === 'SequelizeValidationError') {
        return res.status(400).json({ 
          message: 'Erro de validação: ' + error.message, 
          errors: error.errors 
        });
      }
      
      res.status(500).json({ 
        message: 'Erro interno do servidor ao criar solicitação.', 
        error: error.message 
      });
    }
  });

  // PUT /api/materiais/:id - Actualizar solicitud existente
  router.put('/:id', async (req, res) => {
    const transaction = await SolicitacaoMaterial.sequelize.transaction();
    
    try {
      const { 
        data_solicitacao, 
        estacao, 
        distrito, 
        responsavel, 
        materiais_solicitados, 
        observacoes,
        estado
      } = req.body;

      // Buscar la solicitud existente
      const solicitacaoExistente = await SolicitacaoMaterial.findByPk(req.params.id);
      if (!solicitacaoExistente) {
        await transaction.rollback();
        return res.status(404).json({ message: 'Solicitação não encontrada.' });
      }

      // Actualizar la solicitud principal
      await SolicitacaoMaterial.update({
        data_solicitacao: data_solicitacao || solicitacaoExistente.data_solicitacao,
        estacao: estacao || solicitacaoExistente.estacao,
        distrito: distrito || solicitacaoExistente.distrito,
        responsavel: responsavel || solicitacaoExistente.responsavel,
        observacoes: observacoes !== undefined ? observacoes : solicitacaoExistente.observacoes,
        estado: estado || solicitacaoExistente.estado
      }, {
        where: { id_solicitacao: req.params.id },
        transaction
      });

      // Si se enviaron materiales, reemplazar todos los existentes
      if (materiais_solicitados && Array.isArray(materiais_solicitados)) {
        // Eliminar materiales existentes
        await MaterialSolicitado.destroy({
          where: { id_solicitacao: req.params.id },
          transaction
        });

        // Crear los nuevos materiales
        if (materiais_solicitados.length > 0) {
          const materiaisToCreate = materiais_solicitados.map(material => ({
            id_solicitacao: parseInt(req.params.id),
            item_key: material.id,
            quantidade: material.quantidade,
            talla: material.talla || null,
            unidade: material.unidade || null
          }));

          await MaterialSolicitado.bulkCreate(materiaisToCreate, { transaction });
        }
      }

      await transaction.commit();

      // Buscar la solicitud actualizada
      const solicitacaoAtualizada = await SolicitacaoMaterial.findByPk(req.params.id, {
        include: [
          {
            model: MaterialSolicitado,
            as: 'materiais_solicitados'
          },
          {
            model: Estacao,
            as: 'estacao_info',
            attributes: ['nome_estacao', 'distrito', 'funcionario_responsavel']
          }
        ]
      });

      res.json(solicitacaoAtualizada);
    } catch (error) {
      await transaction.rollback();
      console.error('Erro ao atualizar solicitação:', error);
      
      if (error.name === 'SequelizeValidationError') {
        return res.status(400).json({ 
          message: 'Erro de validação: ' + error.message, 
          errors: error.errors 
        });
      }
      
      res.status(500).json({ 
        message: 'Erro interno do servidor ao atualizar solicitação.', 
        error: error.message 
      });
    }
  });

  // DELETE /api/materiais/:id - Eliminar solicitud
  router.delete('/:id', async (req, res) => {
    const transaction = await SolicitacaoMaterial.sequelize.transaction();
    
    try {
      // Primero eliminar los materiales solicitados (por la FK constraint)
      await MaterialSolicitado.destroy({
        where: { id_solicitacao: req.params.id },
        transaction
      });

      // Luego eliminar la solicitud principal
      const deletedRowCount = await SolicitacaoMaterial.destroy({
        where: { id_solicitacao: req.params.id },
        transaction
      });

      if (deletedRowCount === 0) {
        await transaction.rollback();
        return res.status(404).json({ message: 'Solicitação não encontrada.' });
      }

      await transaction.commit();
      res.status(204).send(); // No Content
    } catch (error) {
      await transaction.rollback();
      console.error('Erro ao eliminar solicitação:', error);
      res.status(500).json({ 
        message: 'Erro interno do servidor ao eliminar solicitação.', 
        error: error.message 
      });
    }
  });

  return router;
};