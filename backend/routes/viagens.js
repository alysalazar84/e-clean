// backend/routes/viagens.js
const express = require('express');
const router = express.Router();

module.exports = (Viagem, SolicitacaoMaterial, Trabalhador, Veiculo, Estacao, MaterialSolicitado) => {
  
  // POST /api/viagens - Crear nueva viagem
  router.post('/', async (req, res) => {
    const transaction = await Viagem.sequelize.transaction();
    
    try {
      const { id_trabalhador, id_veiculo, data_entrega_planejada, solicitudes_ids, observacoes } = req.body;

      // Validaciones básicas
      if (!id_trabalhador || !id_veiculo || !data_entrega_planejada) {
        await transaction.rollback();
        return res.status(400).json({
          message: 'Campos obrigatórios: id_trabalhador, id_veiculo, data_entrega_planejada'
        });
      }

      if (!Array.isArray(solicitudes_ids) || solicitudes_ids.length === 0) {
        await transaction.rollback();
        return res.status(400).json({
          message: 'Deve incluir pelo menos uma solicitação na viagem'
        });
      }

      // Crear el registro del viaje
      const novaViagem = await Viagem.create({
        id_trabalhador,
        id_veiculo,
        data_entrega_planejada,
        data_criacao: new Date(),
        estado: 'Planejado',
        observacoes: observacoes || null
      }, { transaction });

      console.log('✅ Viagem criada:', novaViagem.id_viagem);

      // Actualizar las solicitudes seleccionadas
      const [updatedCount] = await SolicitacaoMaterial.update(
        { 
          id_viagem: novaViagem.id_viagem, 
          estado: 'Planejado' 
        },
        { 
          where: { id_solicitacao: solicitudes_ids }, 
          transaction 
        }
      );

      console.log(`✅ ${updatedCount} solicitações atualizadas`);

      await transaction.commit();

      res.status(201).json({
        ok: true,
        id_viagem: novaViagem.id_viagem,
        message: 'Viagem criada e solicitações atualizadas com sucesso!',
        solicitudes_atualizadas: updatedCount
      });
    } catch (error) {
      await transaction.rollback();
      console.error('❌ Erro ao criar viagem:', error);
      res.status(500).json({
        message: 'Erro interno do servidor ao criar viagem.',
        error: error.message
      });
    }
  });

  // GET /api/viagens/:id - Obtener detalles de una viagem
  router.get('/:id', async (req, res) => {
    try {
      const viagem = await Viagem.findByPk(req.params.id, {
        include: [
          {
            model: Trabalhador,
            as: 'trabalhador_info',
            attributes: ['id_trabalhador', 'nome_completo']
          },
          {
            model: Veiculo,
            as: 'veiculo_info',
            attributes: ['id_veiculo', 'matricula', 'modelo', 'marca']
          },
          {
            model: SolicitacaoMaterial,
            as: 'solicitacoes',
            include: [
              {
                model: Estacao,
                as: 'estacao_info',
                attributes: ['nome_estacao', 'distrito', 'municipio']
              },
              {
                model: MaterialSolicitado,
                as: 'materiais_solicitados'
              }
            ]
          }
        ]
      });

      if (!viagem) {
        return res.status(404).json({ message: 'Viagem não encontrada.' });
      }

      res.json(viagem);
    } catch (error) {
      console.error('❌ Erro ao obter viagem:', error);
      res.status(500).json({
        message: 'Erro interno do servidor ao obter viagem.',
        error: error.message
      });
    }
  });

  // GET /api/viagens - Listar todas las viagens
  router.get('/', async (req, res) => {
    try {
      const viagens = await Viagem.findAll({
        include: [
          {
            model: Trabalhador,
            as: 'trabalhador_info',
            attributes: ['nome_completo']
          },
          {
            model: Veiculo,
            as: 'veiculo_info',
            attributes: ['matricula', 'modelo']
          }
        ],
        order: [['created_at', 'DESC']]
      });

      res.json(viagens);
    } catch (error) {
      console.error('❌ Erro ao listar viagens:', error);
      res.status(500).json({
        message: 'Erro interno do servidor ao listar viagens.',
        error: error.message
      });
    }
  });

  return router;
};