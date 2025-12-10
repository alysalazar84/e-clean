// backend/routes/planificacion.js
const express = require('express');
const router = express.Router();
const { QueryTypes } = require('sequelize');

module.exports = (Estacao, Planificacion, PlantillaEstacao, sequelize) => {
    
    // ========================================
    // 1. GET /api/planificacion/estaciones?fecha=YYYY-MM-DD
    // Retorna as estações com o estado de cumprimento para a data indicada
    // ========================================
    router.get('/estaciones', async (req, res) => {
        try {
            let { fecha } = req.query;

            if (!fecha) {
                const hoje = new Date();
                const ano = hoje.getFullYear();
                const mes = String(hoje.getMonth() + 1).padStart(2, '0');
                const dia = String(hoje.getDate()).padStart(2, '0');
                fecha = `${ano}-${mes}-${dia}`;
            }

            if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
                return res.status(400).json({
                    message: 'Parâmetro "fecha" inválido. Use o formato YYYY-MM-DD.'
                });
            }

            const query = `
                SELECT 
                  e.id_estacao,
                  e.nome_estacao,
                  e.distrito,
                  e.municipio,
                  :fecha AS data_referencia,
                  
                  COALESCE(
                    (SELECT p.trabalhadores_requeridos 
                     FROM plantillas_estacoes p 
                     WHERE p.id_estacao = e.id_estacao 
                       AND p.activo = 1
                       AND :fecha BETWEEN p.data_inicio AND COALESCE(p.data_fim, '9999-12-31')
                       AND (p.dia_semana IS NULL OR p.dia_semana = DAYOFWEEK(:fecha) - 1)
                     ORDER BY p.data_inicio DESC
                     LIMIT 1
                    ),
                    e.trabalhadores_requeridos
                  ) AS trabalhadores_requeridos,
                  
                  (SELECT COUNT(DISTINCT pp.id_trabalhador)
                   FROM planificacion_personal pp
                   WHERE pp.id_estacao = e.id_estacao
                     AND pp.data_asignacion = :fecha
                     AND pp.estado = 'activo'
                  ) AS trabalhadores_asignados,
                  
                  (SELECT COUNT(DISTINCT pp.id_trabalhador)
                   FROM planificacion_personal pp
                   WHERE pp.id_estacao = e.id_estacao
                     AND pp.data_asignacion = :fecha
                     AND pp.estado = 'activo'
                     AND pp.estado_asistencia = 'presente'
                  ) AS trabalhadores_presentes,
                  
                  CASE 
                    WHEN (SELECT COUNT(DISTINCT pp.id_trabalhador)
                          FROM planificacion_personal pp
                          WHERE pp.id_estacao = e.id_estacao
                            AND pp.data_asignacion = :fecha
                            AND pp.estado = 'activo'
                         ) >= COALESCE(
                              (SELECT p.trabalhadores_requeridos 
                               FROM plantillas_estacoes p 
                               WHERE p.id_estacao = e.id_estacao 
                                 AND p.activo = 1
                                 AND :fecha BETWEEN p.data_inicio AND COALESCE(p.data_fim, '9999-12-31')
                                 AND (p.dia_semana IS NULL OR p.dia_semana = DAYOFWEEK(:fecha) - 1)
                               ORDER BY p.data_inicio DESC
                               LIMIT 1
                              ),
                              e.trabalhadores_requeridos
                            )
                    THEN 'cumplido'
                    ELSE 'deficit'
                  END AS estado_cumplimiento,
                  
                  (SELECT COUNT(DISTINCT pp.id_trabalhador)
                   FROM planificacion_personal pp
                   WHERE pp.id_estacao = e.id_estacao
                     AND pp.data_asignacion = :fecha
                     AND pp.estado = 'activo'
                  ) - COALESCE(
                        (SELECT p.trabalhadores_requeridos 
                         FROM plantillas_estacoes p 
                         WHERE p.id_estacao = e.id_estacao 
                           AND p.activo = 1
                           AND :fecha BETWEEN p.data_inicio AND COALESCE(p.data_fim, '9999-12-31')
                           AND (p.dia_semana IS NULL OR p.dia_semana = DAYOFWEEK(:fecha) - 1)
                         ORDER BY p.data_inicio DESC
                         LIMIT 1
                        ),
                        e.trabalhadores_requeridos
                      ) AS diferencia

                FROM estaciones e
                WHERE e.id_estacao IS NOT NULL
                ORDER BY e.nome_estacao ASC
            `;

            const estaciones = await sequelize.query(query, {
                replacements: { fecha },
                type: QueryTypes.SELECT
            });

            res.json(estaciones);

        } catch (error) {
            console.error('❌ Erro ao obter estações:', error);
            res.status(500).json({
                message: 'Erro interno do servidor.',
                error: error.message
            });
        }
    });

    // ========================================
    // 2. GET /api/planificacion/trabalhadores?fecha=YYYY-MM-DD&id_estacao=123
    // Retorna os trabalhadores com o seu estado de asignação
    // ========================================
    router.get('/trabalhadores', async (req, res) => {
        try {
            let { fecha, id_estacao } = req.query;

            if (!fecha) {
                const hoje = new Date();
                const ano = hoje.getFullYear();
                const mes = String(hoje.getMonth() + 1).padStart(2, '0');
                const dia = String(hoje.getDate()).padStart(2, '0');
                fecha = `${ano}-${mes}-${dia}`;
            }

            if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
                return res.status(400).json({
                    message: 'Parâmetro "fecha" inválido. Use o formato YYYY-MM-DD.'
                });
            }

            const query = `
                SELECT 
                  t.id_trabalhador,
                  t.nome_completo,
                  t.telefone,
                  t.email,
                  t.tipo_contrato,
                  t.carta_conducao,
                  
                  CASE 
                    WHEN pp.id_asignacion IS NOT NULL THEN 'asignado'
                    ELSE 'disponible'
                  END AS estado_asignacion,
                  
                  pp.id_estacao AS id_estacao_asignada,
                  e.nome_estacao AS nome_estacao_asignada,
                  pp.id_asignacion,
                  pp.estado_asistencia,
                  pp.tipo_asignacion
                  
                FROM trabalhadores t
                
                LEFT JOIN planificacion_personal pp 
                  ON pp.id_trabalhador = t.id_trabalhador
                  AND pp.data_asignacion = :fecha
                  AND pp.estado = 'activo'
                
                LEFT JOIN estaciones e
                  ON e.id_estacao = pp.id_estacao
                
                WHERE t.estado = 'Ativo'
                
                ORDER BY t.nome_completo ASC
            `;

            const trabalhadores = await sequelize.query(query, {
                replacements: { fecha },
                type: QueryTypes.SELECT
            });

            let resultado = trabalhadores;

            if (id_estacao) {
                resultado = trabalhadores.filter(t => 
                    t.estado_asignacion === 'disponible' || 
                    t.id_estacao_asignada == id_estacao
                );
            }

            res.json(resultado);

        } catch (error) {
            console.error('❌ Erro ao obter trabalhadores:', error);
            res.status(500).json({
                message: 'Erro interno do servidor.',
                error: error.message
            });
        }
    });

    // ========================================
    // 3. POST /api/planificacion/asignaciones
    // Cria uma nova asignação de trabalhador a estação
    // Body: { id_trabalhador, id_estacao, data_asignacion, tipo_asignacion?, hora_entrada?, hora_salida?, observaciones?, asignado_por? }
    // ========================================
    router.post('/asignaciones', async (req, res) => {
        try {
            const {
                id_trabalhador,
                id_estacao,
                data_asignacion,
                tipo_asignacion,
                hora_entrada,
                hora_salida,
                observaciones,
                asignado_por
            } = req.body;

            // Validaciones básicas
            if (!id_trabalhador || !id_estacao || !data_asignacion) {
                return res.status(400).json({
                    message: 'Campos obrigatórios: id_trabalhador, id_estacao, data_asignacion.'
                });
            }

            if (!/^\d{4}-\d{2}-\d{2}$/.test(data_asignacion)) {
                return res.status(400).json({
                    message: 'data_asignacion deve estar no formato YYYY-MM-DD.'
                });
            }

            // Verificar si el trabajador já está asignado en esa fecha
            const existente = await Planificacion.findOne({
                where: {
                    id_trabalhador,
                    data_asignacion,
                    estado: 'activo'
                }
            });

            if (existente) {
                return res.status(409).json({
                    message: 'O trabalhador já tem uma asignação ativa nesta data.'
                });
            }

            // Determinar estado_asistencia inicial según tipo
            let estado_asistencia = null;
            
            // Si es sustitución, marcar automáticamente como presente
            if (tipo_asignacion === 'sustitucion') {
                estado_asistencia = 'presente';
            }

            // Crear la asignación
            const nuevaAsignacion = await Planificacion.create({
                id_trabalhador,
                id_estacao,
                data_asignacion,
                tipo_asignacion: tipo_asignacion || 'normal',
                hora_entrada: hora_entrada || null,
                hora_salida: hora_salida || null,
                observaciones: observaciones || null,
                asignado_por: asignado_por || null,
                estado: 'activo',
                estado_asistencia
            });

            res.status(201).json(nuevaAsignacion);

        } catch (error) {
            console.error('❌ Erro ao criar asignação:', error);
            if (error.name === 'SequelizeValidationError') {
                return res.status(400).json({
                    message: 'Erro de validação.',
                    errors: error.errors
                });
            }
            res.status(500).json({
                message: 'Erro interno do servidor.',
                error: error.message
            });
        }
    });

    // ========================================
    // 4. PUT /api/planificacion/asignaciones/:id
    // Atualiza uma asignação existente
    // Body: { id_estacao?, data_asignacion?, hora_entrada?, hora_salida?, observaciones?, estado? }
    // ========================================
    router.put('/asignaciones/:id', async (req, res) => {
        try {
            const { id } = req.params;
            const {
                id_estacao,
                data_asignacion,
                hora_entrada,
                hora_salida,
                observaciones,
                estado
            } = req.body;

            const asignacion = await Planificacion.findByPk(id);

            if (!asignacion) {
                return res.status(404).json({
                    message: 'Asignação não encontrada.'
                });
            }

            // Validar formato de fecha si viene
            if (data_asignacion && !/^\d{4}-\d{2}-\d{2}$/.test(data_asignacion)) {
                return res.status(400).json({
                    message: 'data_asignacion deve estar no formato YYYY-MM-DD.'
                });
            }

            // Validar estado si viene
            if (estado && !['activo', 'cancelado', 'completado'].includes(estado)) {
                return res.status(400).json({
                    message: 'estado deve ser: activo, cancelado ou completado.'
                });
            }

            // Actualizar campos
            if (id_estacao !== undefined) asignacion.id_estacao = id_estacao;
            if (data_asignacion !== undefined) asignacion.data_asignacion = data_asignacion;
            if (hora_entrada !== undefined) asignacion.hora_entrada = hora_entrada;
            if (hora_salida !== undefined) asignacion.hora_salida = hora_salida;
            if (observaciones !== undefined) asignacion.observaciones = observaciones;
            if (estado !== undefined) asignacion.estado = estado;

            await asignacion.save();

            res.json(asignacion);

        } catch (error) {
            console.error('❌ Erro ao atualizar asignação:', error);
            if (error.name === 'SequelizeValidationError') {
                return res.status(400).json({
                    message: 'Erro de validação.',
                    errors: error.errors
                });
            }
            res.status(500).json({
                message: 'Erro interno do servidor.',
                error: error.message
            });
        }
    });

    // ========================================
    // 4b. PUT /api/planificacion/asignaciones/:id/presencia
    // Marca ou desmarca a presença de um trabalhador numa asignação
    // Body: { estado_asistencia: 'presente' | null }
    // ========================================
    router.put('/asignaciones/:id/presencia', async (req, res) => {
        try {
            const { id } = req.params;
            const { estado_asistencia } = req.body;

            const asignacion = await Planificacion.findByPk(id);

            if (!asignacion) {
                return res.status(404).json({
                    message: 'Asignação não encontrada.'
                });
            }

            // Validar valor permitido
            if (
                estado_asistencia !== 'presente' &&
                estado_asistencia !== null &&
                estado_asistencia !== undefined
            ) {
                return res.status(400).json({
                    message: 'estado_asistencia deve ser "presente" ou null.'
                });
            }

            asignacion.estado_asistencia = estado_asistencia ?? null;
            await asignacion.save();

            res.json(asignacion);

        } catch (error) {
            console.error('❌ Erro ao atualizar presença:', error);
            if (error.name === 'SequelizeValidationError') {
                return res.status(400).json({
                    message: 'Erro de validação.',
                    errors: error.errors
                });
            }
            res.status(500).json({
                message: 'Erro interno do servidor.',
                error: error.message
            });
        }
    });

    // ========================================
    // 5. DELETE /api/planificacion/asignaciones/:id
    // Elimina (cancela) uma asignação
    // ========================================
    router.delete('/asignaciones/:id', async (req, res) => {
        try {
            const { id } = req.params;

            const asignacion = await Planificacion.findByPk(id);

            if (!asignacion) {
                return res.status(404).json({
                    message: 'Asignação não encontrada.'
                });
            }

            // En lugar de eliminar físicamente, cambiamos el estado a 'cancelado'
            asignacion.estado = 'cancelado';
            await asignacion.save();

            res.status(200).json({
                message: 'Asignação cancelada com sucesso.',
                asignacion
            });

        } catch (error) {
            console.error('❌ Erro ao cancelar asignação:', error);
            res.status(500).json({
                message: 'Erro interno do servidor.',
                error: error.message
            });
        }
    });

    // ========================================
    // 6. GET /api/planificacion/asignaciones?fecha_inicio=YYYY-MM-DD&fecha_fin=YYYY-MM-DD&id_estacao=123&id_trabalhador=5
    // Retorna asignações com filtros opcionais
    // ========================================
    router.get('/asignaciones', async (req, res) => {
        try {
            const { fecha_inicio, fecha_fin, id_estacao, id_trabalhador } = req.query;

            let whereClause = {};

            // Filtro por rango de fechas
            if (fecha_inicio && fecha_fin) {
                if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha_inicio) || !/^\d{4}-\d{2}-\d{2}$/.test(fecha_fin)) {
                    return res.status(400).json({
                        message: 'Formato de fecha inválido. Use YYYY-MM-DD.'
                    });
                }
                whereClause.data_asignacion = {
                    [sequelize.Sequelize.Op.between]: [fecha_inicio, fecha_fin]
                };
            } else if (fecha_inicio) {
                if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha_inicio)) {
                    return res.status(400).json({
                        message: 'Formato de fecha inválido. Use YYYY-MM-DD.'
                    });
                }
                whereClause.data_asignacion = {
                    [sequelize.Sequelize.Op.gte]: fecha_inicio
                };
            } else if (fecha_fin) {
                if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha_fin)) {
                    return res.status(400).json({
                        message: 'Formato de fecha inválido. Use YYYY-MM-DD.'
                    });
                }
                whereClause.data_asignacion = {
                    [sequelize.Sequelize.Op.lte]: fecha_fin
                };
            }

            // Filtro por estación
            if (id_estacao) {
                whereClause.id_estacao = id_estacao;
            }

            // Filtro por trabajador
            if (id_trabalhador) {
                whereClause.id_trabalhador = id_trabalhador;
            }

            const asignaciones = await Planificacion.findAll({
                where: whereClause,
                include: [
                    {
                        model: Estacao,
                        as: 'estacao_info',
                        attributes: ['id_estacao', 'nome_estacao', 'distrito', 'municipio']
                    }
                ],
                order: [['data_asignacion', 'ASC'], ['id_trabalhador', 'ASC']]
            });

            res.json(asignaciones);

        } catch (error) {
            console.error('❌ Erro ao obter asignações:', error);
            res.status(500).json({
                message: 'Erro interno do servidor.',
                error: error.message
            });
        }
    });

    // ========================================
    // 7. GET /api/planificacion/plantillas?id_estacao=123
    // Retorna as plantillas de uma estação (ou todas se não vier id_estacao)
    // ========================================
    router.get('/plantillas', async (req, res) => {
        try {
            const { id_estacao } = req.query;

            let whereClause = {};

            if (id_estacao) {
                whereClause.id_estacao = id_estacao;
            }

            const plantillas = await PlantillaEstacao.findAll({
                where: whereClause,
                include: [
                    {
                        model: Estacao,
                        as: 'estacao_info',
                        attributes: ['id_estacao', 'nome_estacao']
                    }
                ],
                order: [['id_estacao', 'ASC'], ['data_inicio', 'DESC']]
            });

            res.json(plantillas);

        } catch (error) {
            console.error('❌ Erro ao obter plantillas:', error);
            res.status(500).json({
                message: 'Erro interno do servidor.',
                error: error.message
            });
        }
    });

    // ========================================
    // 8. POST /api/planificacion/plantillas
    // Cria uma nova plantilla personalizada para uma estação
    // Body: { id_estacao, data_inicio, data_fim?, dia_semana?, trabalhadores_requeridos, observaciones?, activo? }
    // ========================================
    router.post('/plantillas', async (req, res) => {
        try {
            const {
                id_estacao,
                data_inicio,
                data_fim,
                dia_semana,
                trabalhadores_requeridos,
                observaciones,
                activo
            } = req.body;

            // Validaciones básicas
            if (!id_estacao || !data_inicio || trabalhadores_requeridos === undefined) {
                return res.status(400).json({
                    message: 'Campos obrigatórios: id_estacao, data_inicio, trabalhadores_requeridos.'
                });
            }

            if (!/^\d{4}-\d{2}-\d{2}$/.test(data_inicio)) {
                return res.status(400).json({
                    message: 'data_inicio deve estar no formato YYYY-MM-DD.'
                });
            }

            if (data_fim && !/^\d{4}-\d{2}-\d{2}$/.test(data_fim)) {
                return res.status(400).json({
                    message: 'data_fim deve estar no formato YYYY-MM-DD.'
                });
            }

            if (dia_semana !== undefined && dia_semana !== null && (dia_semana < 0 || dia_semana > 6)) {
                return res.status(400).json({
                    message: 'dia_semana deve ser entre 0 (Domingo) e 6 (Sábado), ou NULL.'
                });
            }

            // Crear la plantilla
            const nuevaPlantilla = await PlantillaEstacao.create({
                id_estacao,
                data_inicio,
                data_fim: data_fim || null,
                dia_semana: dia_semana !== undefined ? dia_semana : null,
                trabalhadores_requeridos,
                observaciones: observaciones || null,
                activo: activo !== undefined ? activo : true
            });

            res.status(201).json(nuevaPlantilla);

        } catch (error) {
            console.error('❌ Erro ao criar plantilla:', error);
            if (error.name === 'SequelizeValidationError') {
                return res.status(400).json({
                    message: 'Erro de validação.',
                    errors: error.errors
                });
            }
            res.status(500).json({
                message: 'Erro interno do servidor.',
                error: error.message
            });
        }
    });

    // ========================================
    // 9. POST /api/planificacion/plan-avanzada
    // Planificação avançada: asignar/desasignar múltiplos trabalhadores em múltiplas datas
    // Body: { modo, id_estacao, ids_trabalhadores, tipo_periodo, data_unica?, data_inicio?, data_fim?, apenas_dias_uteis, turno }
    // ========================================
    router.post('/plan-avanzada', async (req, res) => {
        try {
            const {
                modo,
                id_estacao,
                ids_trabalhadores,
                tipo_periodo,
                data_unica,
                data_inicio,
                data_fim,
                apenas_dias_uteis,
                turno
            } = req.body;

            // Validaciones básicas
            if (!modo || !id_estacao || !Array.isArray(ids_trabalhadores) || ids_trabalhadores.length === 0) {
                return res.status(400).json({
                    error: 'Campos obrigatórios: modo, id_estacao, ids_trabalhadores (array não vazio).'
                });
            }

            if (!['asignar', 'desasignar'].includes(modo)) {
                return res.status(400).json({
                    error: 'modo deve ser "asignar" ou "desasignar".'
                });
            }

            // Generar lista de fechas según tipo_periodo
            let fechas = [];

            if (tipo_periodo === 'unico') {
                if (!data_unica) {
                    return res.status(400).json({ error: 'data_unica é obrigatória para tipo_periodo "unico".' });
                }
                fechas = [data_unica];
            } else if (tipo_periodo === 'intervalo') {
                if (!data_inicio || !data_fim) {
                    return res.status(400).json({ error: 'data_inicio e data_fim são obrigatórias para tipo_periodo "intervalo".' });
                }
                const start = new Date(data_inicio);
                const end = new Date(data_fim);
                const current = new Date(start);

                while (current <= end) {
                    const dayOfWeek = current.getDay();
                    if (!apenas_dias_uteis || (dayOfWeek !== 0 && dayOfWeek !== 6)) {
                        fechas.push(current.toISOString().slice(0, 10));
                    }
                    current.setDate(current.getDate() + 1);
                }
            } else if (tipo_periodo === 'indefinido') {
                if (!data_inicio) {
                    return res.status(400).json({ error: 'data_inicio é obrigatória para tipo_periodo "indefinido".' });
                }
                // Para indefinido, generamos 6 meses a partir de data_inicio
                const start = new Date(data_inicio);
                const end = new Date(start);
                end.setMonth(end.getMonth() + 6);
                const current = new Date(start);

                while (current <= end) {
                    const dayOfWeek = current.getDay();
                    if (!apenas_dias_uteis || (dayOfWeek !== 0 && dayOfWeek !== 6)) {
                        fechas.push(current.toISOString().slice(0, 10));
                    }
                    current.setDate(current.getDate() + 1);
                }
            } else {
                return res.status(400).json({ error: 'tipo_periodo inválido.' });
            }

            let total_asignaciones_creadas = 0;
            let total_asignaciones_ignoradas = 0;
            let total_asignaciones_eliminadas = 0;

            // Procesar cada combinación de trabajador + fecha
            for (const id_trabalhador of ids_trabalhadores) {
                for (const fecha of fechas) {
                    if (modo === 'asignar') {
                        // Verificar si ya existe asignación activa
                        const existente = await Planificacion.findOne({
                            where: {
                                id_trabalhador,
                                data_asignacion: fecha,
                                estado: 'activo'
                            }
                        });

                        if (existente) {
                            total_asignaciones_ignoradas++;
                            continue;
                        }

                        // Crear asignación
                        await Planificacion.create({
                            id_trabalhador,
                            id_estacao,
                            data_asignacion: fecha,
                            tipo_asignacion: 'normal',
                            estado: 'activo',
                            estado_asistencia: null
                        });

                        total_asignaciones_creadas++;
                    } else if (modo === 'desasignar') {
                        // Buscar asignación activa para cancelar
                        const asignacion = await Planificacion.findOne({
                            where: {
                                id_trabalhador,
                                id_estacao,
                                data_asignacion: fecha,
                                estado: 'activo'
                            }
                        });

                        if (asignacion) {
                            asignacion.estado = 'cancelado';
                            await asignacion.save();
                            total_asignaciones_eliminadas++;
                        } else {
                            total_asignaciones_ignoradas++;
                        }
                    }
                }
            }

            res.json({
                message: 'Planificação avançada processada com sucesso.',
                resumen: {
                    total_asignaciones_creadas,
                    total_asignaciones_ignoradas,
                    total_asignaciones_eliminadas,
                    total_fechas: fechas.length,
                    total_trabalhadores: ids_trabalhadores.length
                }
            });

        } catch (error) {
            console.error('❌ Erro ao processar planificação avançada:', error);
            res.status(500).json({
                error: 'Erro interno do servidor.',
                message: error.message
            });
        }
    });

    return router;
};