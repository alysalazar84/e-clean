// backend/routes/avarias.js
const express = require('express');
const upload  = require('../middleware/upload');

module.exports = (
  Avaria,
  AvariaEvento,
  AvariaIntervencao,
  AvariaEvidencia,
  EquipamentoEstacao,
  Estacao,
  Trabalhador,
  sequelize
) => {
  const router = express.Router();

  // ── HELPER — regista evento na timeline ────────────────────────────────────
  const registarEvento = async (id_avaria, dados, transaction) => {
    await AvariaEvento.create(
      {
        id_avaria,
        tipo_evento:     dados.tipo_evento     || 'Comentário',
        estado_anterior: dados.estado_anterior || null,
        estado_novo:     dados.estado_novo     || null,
        comentario:      dados.comentario      || null,
        utilizador_nome: dados.utilizador_nome || 'Sistema',
      },
      { transaction }
    );
  };

  // ══════════════════════════════════════════════════════════════════════════
  // ROTAS ESTÁTICAS — devem vir ANTES das rotas com parâmetros dinâmicos (:id)
  // ══════════════════════════════════════════════════════════════════════════

  // ── GET /api/avarias/equipamentos-todos ────────────────────────────────────
  router.get('/equipamentos-todos', async (req, res) => {
    try {
      const equipamentos = await EquipamentoEstacao.findAll({
        include: [{ model: Estacao, as: 'estacao_info', attributes: ['id_estacao', 'nome_estacao'] }],
        order: [['id_estacao', 'ASC'], ['nome', 'ASC']],
      });
      res.json(equipamentos);
    } catch (err) {
      console.error('GET /avarias/equipamentos-todos:', err.message);
      res.status(500).json({ error: err.message });
    }
  });

  // ── POST /api/avarias/equipamentos ─────────────────────────────────────────
  router.post('/equipamentos', async (req, res) => {
    try {
      const { id_estacao, nome, tipo, codigo_interno, criado_por } = req.body;
      const eq = await EquipamentoEstacao.create({
        id_estacao,
        nome,
        tipo:           tipo           || 'Outro',
        codigo_interno: codigo_interno || null,
        criado_por:     criado_por     || null,
        ativo: true,
      });
      res.status(201).json(eq);
    } catch (err) {
      console.error('POST /avarias/equipamentos:', err.message);
      res.status(500).json({ error: err.message });
    }
  });

  // ── PATCH /api/avarias/equipamentos/:id/ativo ──────────────────────────────
  router.patch('/equipamentos/:id/ativo', async (req, res) => {
    try {
      const eq = await EquipamentoEstacao.findByPk(req.params.id);
      if (!eq) return res.status(404).json({ error: 'Equipamento não encontrado.' });
      await eq.update({ ativo: req.body.ativo });
      res.json(eq);
    } catch (err) {
      console.error('PATCH /avarias/equipamentos/:id/ativo:', err.message);
      res.status(500).json({ error: err.message });
    }
  });

  // ── GET /api/avarias/equipamentos/:id_estacao ──────────────────────────────
  router.get('/equipamentos/:id_estacao', async (req, res) => {
    try {
      const equipamentos = await EquipamentoEstacao.findAll({
        where: { id_estacao: req.params.id_estacao, ativo: true },
        order: [['nome', 'ASC']],
      });
      res.json(equipamentos);
    } catch (err) {
      console.error('GET /avarias/equipamentos/:id_estacao:', err.message);
      res.status(500).json({ error: err.message });
    }
  });

  // ══════════════════════════════════════════════════════════════════════════
  // ROTAS DE AVARIAS
  // ══════════════════════════════════════════════════════════════════════════

  // ── GET /api/avarias ───────────────────────────────────────────────────────
  router.get('/', async (req, res) => {
    try {
      const { estado, prioridade, id_estacao } = req.query;
      const where = {};
      if (estado)     where.estado     = estado;
      if (prioridade) where.prioridade = prioridade;
      if (id_estacao) where.id_estacao = id_estacao;

      const avarias = await Avaria.findAll({
        where,
        include: [
          { model: Estacao,            as: 'estacao_info',         attributes: ['id_estacao', 'nome_estacao'] },
          { model: Trabalhador,        as: 'trabalhador_info',     attributes: ['id_trabalhador', 'nome_completo'] },
          { model: EquipamentoEstacao, as: 'equipamento_detalhes', attributes: ['id', 'nome', 'tipo'] },
        ],
        order: [['createdAt', 'DESC']],
      });
      res.json(avarias);
    } catch (err) {
      console.error('GET /avarias:', err.message);
      res.status(500).json({ error: err.message });
    }
  });

  // ── POST /api/avarias ──────────────────────────────────────────────────────
  router.post('/', async (req, res) => {
    const t = await sequelize.transaction();
    try {
      const {
        id_estacao, id_trabalhador, id_equipamento,
        equipamento, descricao_problema, prioridade,
        data_planeamento, observacoes, utilizador_nome,
      } = req.body;

      const avaria = await Avaria.create(
        {
          id_estacao,
          id_trabalhador:   id_trabalhador   || null,
          id_equipamento:   id_equipamento   || null,
          equipamento:      equipamento      || null,
          descricao_problema,
          prioridade:       prioridade       || 'Média',
          estado:           'Pendente',
          data_planeamento: data_planeamento || null,
          observacoes:      observacoes      || null,
        },
        { transaction: t }
      );

      await registarEvento(avaria.id_avaria, {
        tipo_evento:     'Criada',
        estado_novo:     'Pendente',
        comentario:      'Avaria registada: ' + descricao_problema,
        utilizador_nome: utilizador_nome || 'Sistema',
      }, t);

      await t.commit();
      res.status(201).json(avaria);
    } catch (err) {
      await t.rollback();
      console.error('POST /avarias:', err.message);
      res.status(500).json({ error: err.message });
    }
  });

  // ── GET /api/avarias/:id ───────────────────────────────────────────────────
  router.get('/:id', async (req, res) => {
    try {
      const avaria = await Avaria.findByPk(req.params.id, {
        include: [
          { model: Estacao,            as: 'estacao_info',         attributes: ['id_estacao', 'nome_estacao'] },
          { model: Trabalhador,        as: 'trabalhador_info',     attributes: ['id_trabalhador', 'nome_completo'] },
          { model: EquipamentoEstacao, as: 'equipamento_detalhes', attributes: ['id', 'nome', 'tipo'] },
          { model: AvariaEvento,       as: 'eventos',              order: [['createdAt', 'ASC']] },
          { model: AvariaIntervencao,  as: 'intervencoes' },
          { model: AvariaEvidencia,    as: 'evidencias' },
        ],
      });
      if (!avaria) return res.status(404).json({ error: 'Avaria não encontrada.' });
      res.json(avaria);
    } catch (err) {
      console.error('GET /avarias/:id:', err.message);
      res.status(500).json({ error: err.message });
    }
  });

  // ── PUT /api/avarias/:id ───────────────────────────────────────────────────
  router.put('/:id', async (req, res) => {
    try {
      const avaria = await Avaria.findByPk(req.params.id);
      if (!avaria) return res.status(404).json({ error: 'Avaria não encontrada.' });

      const {
        descricao_problema, prioridade, equipamento,
        id_equipamento, id_trabalhador,
        data_planeamento, observacoes,
      } = req.body;

      await avaria.update({
        descricao_problema: descricao_problema ?? avaria.descricao_problema,
        prioridade:         prioridade         ?? avaria.prioridade,
        equipamento:        equipamento        ?? avaria.equipamento,
        id_equipamento:     id_equipamento     ?? avaria.id_equipamento,
        id_trabalhador:     id_trabalhador     ?? avaria.id_trabalhador,
        data_planeamento:   data_planeamento   ?? avaria.data_planeamento,
        observacoes:        observacoes        ?? avaria.observacoes,
      });
      res.json(avaria);
    } catch (err) {
      console.error('PUT /avarias/:id:', err.message);
      res.status(500).json({ error: err.message });
    }
  });

  // ── PATCH /api/avarias/:id/estado ──────────────────────────────────────────
  router.patch('/:id/estado', async (req, res) => {
    const t = await sequelize.transaction();
    try {
      const { estado_novo, comentario, utilizador_nome } = req.body;
      const avaria = await Avaria.findByPk(req.params.id, { transaction: t });
      if (!avaria) {
        await t.rollback();
        return res.status(404).json({ error: 'Avaria não encontrada.' });
      }

      const estado_anterior = avaria.estado;
      const data_resolucao  = estado_novo === 'Resolvido' ? new Date() : avaria.data_resolucao;

      await avaria.update({ estado: estado_novo, data_resolucao }, { transaction: t });

      await registarEvento(avaria.id_avaria, {
        tipo_evento:     'Mudança de estado',
        estado_anterior,
        estado_novo,
        comentario:      comentario      || null,
        utilizador_nome: utilizador_nome || 'Sistema',
      }, t);

      await t.commit();
      res.json(avaria);
    } catch (err) {
      await t.rollback();
      console.error('PATCH /avarias/:id/estado:', err.message);
      res.status(500).json({ error: err.message });
    }
  });

  // ── POST /api/avarias/:id/comentario ───────────────────────────────────────
  router.post('/:id/comentario', async (req, res) => {
    try {
      const { comentario, utilizador_nome } = req.body;
      const avaria = await Avaria.findByPk(req.params.id);
      if (!avaria) return res.status(404).json({ error: 'Avaria não encontrada.' });

      const evento = await AvariaEvento.create({
        id_avaria:       avaria.id_avaria,
        tipo_evento:     'Comentário',
        comentario,
        utilizador_nome: utilizador_nome || 'Sistema',
      });
      res.status(201).json(evento);
    } catch (err) {
      console.error('POST /avarias/:id/comentario:', err.message);
      res.status(500).json({ error: err.message });
    }
  });

  // ── POST /api/avarias/:id/intervencao ──────────────────────────────────────
  router.post('/:id/intervencao', async (req, res) => {
    const t = await sequelize.transaction();
    try {
      const {
        tipo_intervencao, data_planeada, fornecedor,
        custo_previsto, equipamento_substituto,
        observacoes, utilizador_nome,
      } = req.body;

      const avaria = await Avaria.findByPk(req.params.id, { transaction: t });
      if (!avaria) {
        await t.rollback();
        return res.status(404).json({ error: 'Avaria não encontrada.' });
      }

      const intervencao = await AvariaIntervencao.create(
        {
          id_avaria:              avaria.id_avaria,
          tipo_intervencao,
          data_planeada:          data_planeada          || null,
          fornecedor:             fornecedor             || null,
          custo_previsto:         custo_previsto         || null,
          equipamento_substituto: equipamento_substituto || null,
          observacoes:            observacoes            || null,
          estado_intervencao:     'Pendente',
        },
        { transaction: t }
      );

      const estado_anterior = avaria.estado;

      await avaria.update({
        estado:           'Planeado',
        data_planeamento: data_planeada || avaria.data_planeamento,
      }, { transaction: t });

      await registarEvento(avaria.id_avaria, {
        tipo_evento:     'Planeamento',
        estado_anterior,
        estado_novo:     'Planeado',
        comentario:      'Intervenção: ' + tipo_intervencao + (fornecedor ? ' — ' + fornecedor : ''),
        utilizador_nome: utilizador_nome || 'Sistema',
      }, t);

      await t.commit();
      res.status(201).json({ avaria, intervencao });
    } catch (err) {
      await t.rollback();
      console.error('POST /avarias/:id/intervencao:', err.message);
      res.status(500).json({ error: err.message });
    }
  });

  // ── POST /api/avarias/:id/evidencias ───────────────────────────────────────
  router.post('/:id/evidencias', upload.array('evidencias', 10), async (req, res) => {
    try {
      const avaria = await Avaria.findByPk(req.params.id);
      if (!avaria) return res.status(404).json({ error: 'Avaria não encontrada.' });

      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ error: 'Nenhum ficheiro recebido.' });
      }

      const tipoEnum = (mimetype) => {
        if (mimetype?.startsWith('image/')) return 'Foto';
        if (mimetype?.startsWith('video/')) return 'Vídeo';
        return 'Documento';
      };

      const evidencias = await Promise.all(
        req.files.map(file =>
          AvariaEvidencia.create({
            id_avaria:   avaria.id_avaria,
            url_arquivo: `/uploads/avarias/${file.filename}`,
            tipo:        tipoEnum(file.mimetype),
            legenda:     file.originalname,
          })
        )
      );

      res.status(201).json(evidencias);
    } catch (err) {
      console.error('POST /avarias/:id/evidencias:', err.message);
      res.status(500).json({ error: err.message });
    }
  });

  return router;
};