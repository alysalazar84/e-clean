const express = require('express');
const router = express.Router();

module.exports = (Material) => {
  // GET /api/materiais-catalogo - obtener todos los materiales del catálogo
  router.get('/', async (req, res) => {
    try {
      const materiais = await Material.findAll({
        order: [['nome', 'ASC']],
      });
      res.json(materiais);
    } catch (error) {
      console.error('Erro ao obter materiais do catálogo:', error);
      res.status(500).json({
        message: 'Erro interno do servidor ao obter materiais do catálogo.',
        error: error.message,
      });
    }
  });

  /**
   * ✅ ENDPOINT AGRUPADO
   * GET /api/materiais-catalogo/agrupado
   * Retorna materiales agrupados por categoría, con formato ideal para el modal.
   */
  router.get('/agrupado', async (req, res) => {
    try {
      const sequelize = Material.sequelize;
      const Categoria = sequelize.models.Categoria;

      // ✅ Obtener categorías con sus materiales
      const categorias = await Categoria.findAll({
        include: [
          {
            model: Material,
            as: 'materiais',
            attributes: ['id_material', 'nome', 'unidade', 'tipo_controle', 'ativo'],
            where: { ativo: true },
            required: false,
          },
        ],
        order: [['nome', 'ASC']],
      });

      // ✅ Formatear respuesta
      const resultado = categorias.map((cat) => ({
        nome_categoria: cat.nome,
        materiais: (cat.materiais || []).map((m) => ({
          id: m.id_material,
          nome: m.nome,
          unidade: m.unidade,
          tipo_controle: m.tipo_controle,
        })),
      }));

      // ✅ Agregar materiales legacy (con categoria string) a sus categorías correspondientes
      const materialesLegacy = await Material.findAll({
        where: {
          categoria_id: null,
          categoria: { [sequelize.Sequelize.Op.ne]: null },
          ativo: true,
        },
        attributes: ['id_material', 'nome', 'unidade', 'tipo_controle', 'categoria'],
      });

      // Agrupar legacy por nombre de categoría
      materialesLegacy.forEach((m) => {
        const catNombre = m.categoria;
        let catExistente = resultado.find(
          (c) => c.nome_categoria.toLowerCase() === catNombre.toLowerCase()
        );

        if (!catExistente) {
          catExistente = { nome_categoria: catNombre, materiais: [] };
          resultado.push(catExistente);
        }

        const yaExiste = catExistente.materiais.some(mat => mat.id === m.id_material);
        if (!yaExiste) {
          catExistente.materiais.push({
            id: m.id_material,
            nome: m.nome,
            unidade: m.unidade,
            tipo_controle: m.tipo_controle,
          });
        }
      });

      // ✅ Ordenar alfabéticamente con "Outros" al final
      resultado.sort((a, b) => {
        const aOutros = a.nome_categoria.toLowerCase() === 'outros';
        const bOutros = b.nome_categoria.toLowerCase() === 'outros';
        if (aOutros && !bOutros) return 1;
        if (!aOutros && bOutros) return -1;
        return a.nome_categoria.localeCompare(b.nome_categoria, 'pt');
      });

      res.json(resultado);
    } catch (error) {
      console.error('Erro ao buscar materiais agrupados:', error);
      res.status(500).json({
        message: 'Erro interno do servidor ao obter materiais agrupados.',
        error: error.message,
      });
    }
  });

  // POST /api/materiais-catalogo - crear nuevo material
  router.post('/', async (req, res) => {
    try {
      let {
        nome,
        categoria_id,
        categoria,
        unidade = 'unid.',
        tipo_controle,
        descricao,
      } = req.body;

      nome = typeof nome === 'string' ? nome.trim() : nome;
      categoria = typeof categoria === 'string' ? categoria.trim() : categoria;
      unidade = typeof unidade === 'string' ? unidade.trim() : unidade;
      descricao = typeof descricao === 'string' ? descricao.trim() : descricao;

      if (!nome || !tipo_controle) {
        return res.status(400).json({
          message: 'Campos obrigatórios: nome, tipo_controle',
        });
      }

      const allowedTipos = ['simples', 'tamanho', 'volume_ml'];
      if (!allowedTipos.includes(tipo_controle)) {
        return res.status(400).json({
          message: 'tipo_controle inválido (permitidos: simples, tamanho, volume_ml)',
        });
      }

      // ✅ Validar categoria_id si se proporciona
      const sequelize = Material.sequelize;
      const Categoria = sequelize.models.Categoria;
      let categoriaValida = null;

      if (categoria_id) {
        categoriaValida = await Categoria.findByPk(categoria_id);
        if (!categoriaValida) {
          return res.status(400).json({ message: 'Categoria ID não encontrada' });
        }
      }

      // ✅ NUEVO: Verificar duplicado por nombre únicamente (sin importar categoría)
      const existing = await Material.findOne({ 
        where: { nome }
      });
      
      if (existing) {
        // Obtener el nombre de la categoría del material existente
        let categoriaNome = 'Sem categoria';
        if (existing.categoria_id) {
          const catExistente = await Categoria.findByPk(existing.categoria_id);
          categoriaNome = catExistente ? catExistente.nome : existing.categoria;
        } else if (existing.categoria) {
          categoriaNome = existing.categoria;
        }
        
        return res.status(409).json({
          message: `Material "${nome}" já existe na categoria "${categoriaNome}"`,
        });
      }

      // ✅ Crear material con FK correcta y nombre de categoría
      const created = await Material.create({
        nome,
        categoria_id: categoriaValida ? categoriaValida.id_categoria : (categoria_id || null),
        categoria: categoriaValida ? categoriaValida.nome : (categoria || null),
        unidade,
        tipo_controle,
        descricao: descricao || null,
        ativo: true,
      });

      return res.status(201).json(created);
    } catch (error) {
      console.error('Erro ao criar material no catálogo:', error);
      res.status(500).json({
        message: 'Erro interno do servidor ao criar material no catálogo.',
        error: error.message,
      });
    }
  });

  return router;
};