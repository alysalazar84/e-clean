// backend/routes/materiais.js
const express = require('express');
const router = express.Router();

// Exporta una función que recibe los modelos ya inicializados
module.exports = (SolicitacaoMaterial, MaterialSolicitado, Estacao) => {
  
  // Importar el modelo Material para incluirlo en las consultas
  const Material = require('../models/Material')(SolicitacaoMaterial.sequelize);
  
  // ✅ NUEVO: Crear modelo para materiais_entregues
  const { DataTypes } = require('sequelize');
  const MaterialEntregue = SolicitacaoMaterial.sequelize.define('MaterialEntregue', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    id_solicitacao: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    item_key: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    id_material_catalogo: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    quantidade: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    talla: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    unidade: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    created_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    tableName: 'materiais_entregues',
    timestamps: false
  });

  // ✅ NUEVO ENDPOINT: GET /api/materiais-catalogo - Obtener catálogo de materiales
  router.get('/materiais-catalogo', async (req, res) => {
    try {
      const materiais = await Material.findAll({
        attributes: ['id_material', 'nome', 'unidade', 'tipo_controle'],
        order: [['nome', 'ASC']]
      });

      // Formatear para que coincida con lo que espera el frontend
      const formatted = materiais.map(mat => ({
        id: mat.nome, // ✅ Usar nombre como ID para coincidir con item_key
        nome: mat.nome,
        unidade: mat.unidade,
        tipo_controle: mat.tipo_controle
      }));

      res.json(formatted);
    } catch (error) {
      console.error('Erro ao buscar catálogo de materiais:', error);
      res.status(500).json({ 
        message: 'Erro ao buscar catálogo de materiais', 
        error: error.message 
      });
    }
  });

  // GET /api/materiais - Obtener todas las solicitudes de materiales
  router.get('/', async (req, res) => {
    try {
      const solicitacoes = await SolicitacaoMaterial.findAll({
        include: [
          {
            model: MaterialSolicitado,
            as: 'materiais_solicitados',
            include: [
              {
                model: Material,
                as: 'material_catalogo',
                attributes: ['id_material', 'nome', 'tipo_controle', 'unidade']
              }
            ]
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
      const formattedData = await Promise.all(solicitacoes.map(async sol => {
        let materiais = [];

        // ✅ Si está entregue, traer de materiais_entregues
        if (sol.estado === 'Entregue') {
          const materiaisEntregues = await MaterialEntregue.findAll({
            where: { id_solicitacao: sol.id_solicitacao }
          });

          materiais = materiaisEntregues.map(mat => ({
            id: mat.item_key, // ✅ Usar item_key como ID
            item_key: mat.item_key,
            quantidade: mat.quantidade,
            quantidade_entregue: mat.quantidade, // ✅ Cantidad realmente entregada
            talla: mat.talla,
            unidade: mat.unidade,
            nome_material: mat.item_key,
            tipo_controle: 'quantidade',
            unidade_padrao: mat.unidade
          }));
        } else {
          // Si no está entregue, traer de materiais_solicitados
          materiais = sol.materiais_solicitados.map(mat => ({
            id: mat.item_key, // ✅ Usar item_key como ID
            item_key: mat.item_key,
            quantidade: mat.quantidade,
            talla: mat.talla,
            unidade: mat.unidade,
            nome_material: mat.material_catalogo?.nome || mat.item_key,
            tipo_controle: mat.material_catalogo?.tipo_controle || 'quantidade',
            unidade_padrao: mat.material_catalogo?.unidade || mat.unidade
          }));
        }

        return {
          id_solicitacao: sol.id_solicitacao,
          data_solicitacao: sol.data_solicitacao,
          estacao: sol.estacao,
          distrito: sol.distrito,
          responsavel: sol.responsavel,
          observacoes: sol.observacoes,
          estado: sol.estado,
          created_at: sol.created_at,
          updated_at: sol.updated_at,
          nome_estacao: sol.estacao_info?.nome_estacao || 'N/A',
          nome_trabalhador: sol.responsavel || 'N/A',
          materiais_solicitados: materiais
        };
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
            as: 'materiais_solicitados',
            include: [
              {
                model: Material,
                as: 'material_catalogo',
                attributes: ['id_material', 'nome', 'tipo_controle', 'unidade']
              }
            ]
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

      let materiais = [];

      // ✅ Si está entregue, traer de materiais_entregues
      if (solicitacao.estado === 'Entregue') {
        const materiaisEntregues = await MaterialEntregue.findAll({
          where: { id_solicitacao: solicitacao.id_solicitacao }
        });

        // ✅ También traer los solicitados para comparar
        const solicitados = solicitacao.materiais_solicitados;

        materiais = materiaisEntregues.map((entregue, idx) => {
          const solicitado = solicitados.find(s => s.item_key === entregue.item_key) || {};
          
          return {
            id: entregue.item_key, // ✅ Usar item_key como ID
            item_key: entregue.item_key,
            quantidade: solicitado.quantidade || 0, // ✅ Cantidad solicitada original
            quantidade_entregue: entregue.quantidade, // ✅ Cantidad realmente entregada
            talla: entregue.talla,
            unidade: entregue.unidade,
            nome_material: solicitado.material_catalogo?.nome || entregue.item_key,
            tipo_controle: solicitado.material_catalogo?.tipo_controle || 'quantidade',
            unidade_padrao: solicitado.material_catalogo?.unidade || entregue.unidade
          };
        });
      } else {
        // Si no está entregue, traer de materiais_solicitados
        materiais = solicitacao.materiais_solicitados.map(mat => ({
          id: mat.item_key, // ✅ Usar item_key como ID
          item_key: mat.item_key,
          quantidade: mat.quantidade,
          talla: mat.talla,
          unidade: mat.unidade,
          nome_material: mat.material_catalogo?.nome || mat.item_key,
          tipo_controle: mat.material_catalogo?.tipo_controle || 'quantidade',
          unidade_padrao: mat.material_catalogo?.unidade || mat.unidade
        }));
      }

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
        materiais_solicitados: materiais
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

      // Buscar los IDs de los materiales en el catálogo basándose en item_key
      const materiaisToCreate = await Promise.all(
        materiais_solicitados.map(async (material) => {
          // Buscar el material en el catálogo por nombre o crear referencia
          const materialCatalogo = await Material.findOne({
            where: { nome: material.id },
            transaction
          });

          return {
            id_solicitacao: novaSolicitacao.id_solicitacao,
            item_key: material.id,
            id_material_catalogo: materialCatalogo?.id_material || null,
            quantidade: material.quantidade,
            talla: material.talla || null,
            unidade: material.unidade || null
          };
        })
      );

      await MaterialSolicitado.bulkCreate(materiaisToCreate, { transaction });

      await transaction.commit();

      // Buscar la solicitud creada con todos los includes para devolverla completa
      const solicitacaoCompleta = await SolicitacaoMaterial.findByPk(novaSolicitacao.id_solicitacao, {
        include: [
          {
            model: MaterialSolicitado,
            as: 'materiais_solicitados',
            include: [
              {
                model: Material,
                as: 'material_catalogo',
                attributes: ['id_material', 'nome', 'tipo_controle', 'unidade']
              }
            ]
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
          const materiaisToCreate = await Promise.all(
            materiais_solicitados.map(async (material) => {
              const materialCatalogo = await Material.findOne({
                where: { nome: material.id },
                transaction
              });

              return {
                id_solicitacao: parseInt(req.params.id),
                item_key: material.id,
                id_material_catalogo: materialCatalogo?.id_material || null,
                quantidade: material.quantidade,
                talla: material.talla || null,
                unidade: material.unidade || null
              };
            })
          );

          await MaterialSolicitado.bulkCreate(materiaisToCreate, { transaction });
        }
      }

      await transaction.commit();

      // Buscar la solicitud actualizada
      const solicitacaoAtualizada = await SolicitacaoMaterial.findByPk(req.params.id, {
        include: [
          {
            model: MaterialSolicitado,
            as: 'materiais_solicitados',
            include: [
              {
                model: Material,
                as: 'material_catalogo',
                attributes: ['id_material', 'nome', 'tipo_controle', 'unidade']
              }
            ]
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

  // ✅ ENDPOINT ACTUALIZADO: POST /api/materiais/:id/registrar-entrega
  router.post('/:id/registrar-entrega', async (req, res) => {
    const transaction = await SolicitacaoMaterial.sequelize.transaction();
    
    try {
      const { id } = req.params;
      const { itens } = req.body; 
      // itens = [{ id_material, nome_material, solicitado, recebido, check, unidade, talla }]

      console.log('📦 Recibido en backend:', { id, itens });

      // Validar que la solicitud existe
      const solicitacao = await SolicitacaoMaterial.findByPk(id, { transaction });
      if (!solicitacao) {
        await transaction.rollback();
        return res.status(404).json({ message: 'Solicitação não encontrada.' });
      }

      // ✅ Guardar en la tabla materiais_entregues
      const materiaisEntregues = itens.map(item => ({
        id_solicitacao: parseInt(id),
        item_key: item.nome_material,
        // FIX: A API /materiais-catalogo usa mat.nome como id (string), não o id_material (integer).
        // Ao tentar inserir uma string como 'Microfibra' numa coluna INTEGER NULL,
        // o MariaDB em strict mode lança: "Incorrect integer value" → HTTP 500.
        // Solução: converter para integer se válido, ou NULL se for texto.
        id_material_catalogo: (() => {
          const n = parseInt(item.id_material, 10);
          return (!isNaN(n) && String(n) === String(item.id_material).trim()) ? n : null;
        })(),
        quantidade: parseFloat(item.recebido) || 0,
        talla: item.talla || null,
        unidade: item.unidade || null,
        created_at: new Date(),
        updated_at: new Date()
      }));

      await MaterialEntregue.bulkCreate(materiaisEntregues, { transaction });

      // Actualizar el estado de la solicitud a "Entregue"
      await SolicitacaoMaterial.update(
        { estado: 'Entregue' },
        { where: { id_solicitacao: id }, transaction }
      );

      await transaction.commit();

      res.json({ 
        ok: true, 
        message: 'Entrega registrada com sucesso!',
        id_solicitacao: id,
        itens: materiaisEntregues
      });
    } catch (error) {
      await transaction.rollback();
      console.error('Erro ao registrar entrega:', error);
      res.status(500).json({ 
        message: 'Erro interno do servidor ao registrar entrega.', 
        error: error.message 
      });
    }
  });

  // ✅ IMPORTANTE: return router debe estar AL FINAL
  return router;
};