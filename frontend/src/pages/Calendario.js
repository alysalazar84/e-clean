// src/pages/Calendario.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Box,
  Typography,
  Paper,
  Tabs,
  Tab,
  CircularProgress,
  Alert,
  TextField,
  InputAdornment,
  MenuItem,
  Button,
  Stack,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
// FIX: se añadió `pointerWithin` para que el drop se active
//      cuando el cursor esté dentro del área, no por proximidad de esquinas.
import { DndContext, DragOverlay, pointerWithin } from '@dnd-kit/core';

import SelectorFecha from '../components/planificacion/SelectorFecha';
import TableroEstaciones from '../components/planificacion/TableroEstaciones';
import ListaTrabalhadores from '../components/planificacion/ListaTrabalhadores';
import EstacionCard from '../components/planificacion/EstacionCard';
import ConfirmacionReasignacion from '../components/planificacion/ConfirmacionReasignacion';
import GestaoPresencaModal from '../components/planificacion/GestaoPresencaModal';
import ConfirmacionAsignacionEspecial from '../components/planificacion/ConfirmacionAsignacionEspecial';
import ModalPlanificacaoAvancada from '../components/planificacion/ModalPlanificacaoAvancada';
// FIX: se importa TrabalhadorDragItem para usarlo como visual del DragOverlay
import TrabalhadorDragItem from '../components/planificacion/TrabalhadorDragItem';

function Calendario() {
  const [fechaSeleccionada, setFechaSeleccionada] = useState(() => {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, '0');
    const dia = String(hoje.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
  });

  const [vistaRango, setVistaRango] = useState('dia');
  const [tabIndex, setTabIndex] = useState(0);

  const [estacoes, setEstacoes] = useState([]);
  const [trabalhadores, setTrabalhadores] = useState([]);

  const [loadingEstacoes, setLoadingEstacoes] = useState(false);
  const [loadingTrabalhadores, setLoadingTrabalhadores] = useState(false);
  const [errorEstacoes, setErrorEstacoes] = useState(null);
  const [errorTrabalhadores, setErrorTrabalhadores] = useState(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [trabalhadorSeleccionado, setTrabalhadorSeleccionado] = useState(null);
  const [estacaoOrigen, setEstacaoOrigen] = useState(null);
  const [estacaoDestino, setEstacaoDestino] = useState(null);
  const [procesandoAccion, setProcesandoAccion] = useState(false);

  const [modalPresencaOpen, setModalPresencaOpen] = useState(false);
  const [estacaoSeleccionada, setEstacaoSeleccionada] = useState(null);

  const [activeTrab, setActiveTrab] = useState(null);

  const [modalAsignacionEspecialOpen, setModalAsignacionEspecialOpen] =
    useState(false);
  const [estacaoParaAsignacionEspecial, setEstacaoParaAsignacionEspecial] =
    useState(null);
  const [
    trabalhadorParaAsignacionEspecial,
    setTrabalhadorParaAsignacionEspecial,
  ] = useState(null);

  const [filtroDistrito, setFiltroDistrito] = useState('');
  const [filtroMunicipio, setFiltroMunicipio] = useState('');
  const [filtroNomeEstacao, setFiltroNomeEstacao] = useState('');

  const [modalAvancadoOpen, setModalAvancadoOpen] = useState(false);
  const [estacaoPreselecionada, setEstacaoPreselecionada] = useState(null);

  useEffect(() => {
    cargarEstacoes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fechaSeleccionada]);

  useEffect(() => {
    if (tabIndex === 1) {
      cargarTrabalhadores();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabIndex, fechaSeleccionada]);

  const cargarEstacoes = async () => {
    setLoadingEstacoes(true);
    setErrorEstacoes(null);
    try {
      const response = await axios.get(
        'http://localhost:5000/api/planificacion/estaciones',
        { params: { fecha: fechaSeleccionada } }
      );
      setEstacoes(response.data || []);
    } catch (err) {
      console.error('Erro ao carregar estações:', err);
      setErrorEstacoes('Erro ao carregar estações. Tente novamente.');
    } finally {
      setLoadingEstacoes(false);
    }
  };

  const cargarTrabalhadores = async () => {
    setLoadingTrabalhadores(true);
    setErrorTrabalhadores(null);
    try {
      const response = await axios.get(
        'http://localhost:5000/api/planificacion/trabalhadores',
        { params: { fecha: fechaSeleccionada } }
      );
      setTrabalhadores(response.data || []);
    } catch (err) {
      console.error('Erro ao carregar trabalhadores:', err);
      setErrorTrabalhadores('Erro ao carregar trabalhadores. Tente novamente.');
    } finally {
      setLoadingTrabalhadores(false);
    }
  };

  const handleFechaChange = (novaData) => setFechaSeleccionada(novaData);
  const handleVistaChange = (novaVista) => setVistaRango(novaVista);
  const handleTabChange = (event, newValue) => setTabIndex(newValue);

  const handleGestionarEstacaoDesdeTabla = (estacao) => {
    setTabIndex(1);
    setEstacaoDestino(estacao);
  };

  const handleAsignarDesdeEstacion = (estacao) => {
    setEstacaoOrigen(null);
    setEstacaoDestino(estacao);
    setDialogOpen(false);
  };

  const handleDesasignarDesdeEstacion = (trab, estacao) => {
    if (!trab.id_asignacion) {
      console.warn('Trabalhador não tem id_asignacion para desasignar.', trab);
      return;
    }

    setTrabalhadorSeleccionado(trab);
    setEstacaoOrigen(estacao);
    setEstacaoDestino(null);
    setDialogOpen(true);
  };

  const handleSelectTrabalhador = (trab) => {
    setTrabalhadorSeleccionado(trab);

    if (!estacaoDestino) {
      return;
    }

    const esNuevo = !trab.id_asignacion;

    if (esNuevo) {
      if (
        estacaoDestino.trabalhadores_asignados <
        estacaoDestino.trabalhadores_requeridos
      ) {
        setEstacaoOrigen(null);
        setDialogOpen(true);
      } else {
        setTrabalhadorParaAsignacionEspecial(trab);
        setEstacaoParaAsignacionEspecial(estacaoDestino);
        setModalAsignacionEspecialOpen(true);
      }
      return;
    }

    if (
      trab.estado_asignacion === 'asignado' &&
      trab.id_estacao_asignada &&
      trab.id_estacao_asignada !== estacaoDestino.id_estacao
    ) {
      setEstacaoOrigen({
        id_estacao: trab.id_estacao_asignada,
        nome_estacao: trab.nome_estacao_asignada,
      });
      setEstacaoDestino(estacaoDestino);
      setDialogOpen(true);
    } else if (
      trab.estado_asignacion === 'asignado' &&
      trab.id_estacao_asignada === estacaoDestino.id_estacao
    ) {
      console.log('Trabalhador já está asignado nesta estação destino.');
    } else {
      if (
        estacaoDestino.trabalhadores_asignados >=
        estacaoDestino.trabalhadores_requeridos
      ) {
        setTrabalhadorParaAsignacionEspecial(trab);
        setEstacaoParaAsignacionEspecial(estacaoDestino);
        setModalAsignacionEspecialOpen(true);
      } else {
        setEstacaoOrigen(null);
        setDialogOpen(true);
      }
    }
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setTrabalhadorSeleccionado(null);
    setEstacaoOrigen(null);
    setEstacaoDestino(null);
    setProcesandoAccion(false);
  };

  const handleConfirmarAccion = async () => {
    if (!trabalhadorSeleccionado) {
      handleCloseDialog();
      return;
    }

    console.log('ConfirmarAccion ->', {
      trabalhadorSeleccionado,
      estacaoOrigen,
      estacaoDestino,
    });

    setProcesandoAccion(true);

    try {
      if (!estacaoOrigen && estacaoDestino) {
        console.log('Caso: nova asignação');
        await axios.post(
          'http://localhost:5000/api/planificacion/asignaciones',
          {
            id_trabalhador: trabalhadorSeleccionado.id_trabalhador,
            id_estacao: estacaoDestino.id_estacao,
            data_asignacion: fechaSeleccionada,
          }
        );
      } else if (estacaoOrigen && estacaoDestino) {
        console.log('Caso: mover entre estações');
        if (!trabalhadorSeleccionado.id_asignacion) {
          console.warn('Trabalhador não tem id_asignacion para mover.');
        } else {
          await axios.put(
            `http://localhost:5000/api/planificacion/asignaciones/${trabalhadorSeleccionado.id_asignacion}`,
            {
              id_estacao: estacaoDestino.id_estacao,
            }
          );
        }
      } else if (estacaoOrigen && !estacaoDestino) {
        console.log('Caso: desasignar');
        if (!trabalhadorSeleccionado.id_asignacion) {
          console.warn('Trabalhador não tem id_asignacion para desasignar.');
        } else {
          await axios.delete(
            `http://localhost:5000/api/planificacion/asignaciones/${trabalhadorSeleccionado.id_asignacion}`
          );
        }
      } else {
        console.warn('Nenhum caso de ação coincidiu.');
      }

      await cargarEstacoes();
      await cargarTrabalhadores();
      handleCloseDialog();
    } catch (err) {
      console.error('Erro ao processar ação:', err);
      setProcesandoAccion(false);
    }
  };

  const handleConfirmarAsignacionEspecial = async (tipoAsignacion) => {
    if (!trabalhadorParaAsignacionEspecial || !estacaoParaAsignacionEspecial) {
      setModalAsignacionEspecialOpen(false);
      return;
    }

    setProcesandoAccion(true);

    try {
      await axios.post('http://localhost:5000/api/planificacion/asignaciones', {
        id_trabalhador: trabalhadorParaAsignacionEspecial.id_trabalhador,
        id_estacao: estacaoParaAsignacionEspecial.id_estacao,
        data_asignacion: fechaSeleccionada,
        tipo_asignacion: tipoAsignacion,
      });

      await cargarEstacoes();
      await cargarTrabalhadores();

      setModalAsignacionEspecialOpen(false);
      setEstacaoParaAsignacionEspecial(null);
      setTrabalhadorParaAsignacionEspecial(null);
    } catch (err) {
      console.error('Erro ao processar asignação especial:', err);
    } finally {
      setProcesandoAccion(false);
    }
  };

  const togglePresencia = async (trab) => {
    if (!trab.id_asignacion) {
      console.warn('Trabalhador não tem asignação ativa para marcar presença.');
      return;
    }

    try {
      const novoEstado =
        trab.estado_asistencia === 'presente' ? null : 'presente';

      await axios.put(
        `http://localhost:5000/api/planificacion/asignaciones/${trab.id_asignacion}/presencia`,
        {
          estado_asistencia: novoEstado,
        }
      );

      await cargarEstacoes();
      await cargarTrabalhadores();
    } catch (err) {
      console.error('Erro ao alternar presença:', err);
    }
  };

  const handleAbrirGestaoPresenca = (estacao) => {
    setEstacaoSeleccionada(estacao);
    setModalPresencaOpen(true);
  };

  const handleCerrarGestaoPresenca = () => {
    setModalPresencaOpen(false);
    setEstacaoSeleccionada(null);
  };

  const marcarTodosPresentes = async (trabalhadores) => {
    try {
      const promises = trabalhadores
        .filter((t) => t.estado_asistencia !== 'presente' && t.id_asignacion)
        .map((t) =>
          axios.put(
            `http://localhost:5000/api/planificacion/asignaciones/${t.id_asignacion}/presencia`,
            { estado_asistencia: 'presente' }
          )
        );

      await Promise.all(promises);
      await cargarEstacoes();
      await cargarTrabalhadores();
    } catch (err) {
      console.error('Erro ao marcar todos presentes:', err);
    }
  };

  const marcarTodosAusentes = async (trabalhadores) => {
    try {
      const promises = trabalhadores
        .filter((t) => t.estado_asistencia === 'presente' && t.id_asignacion)
        .map((t) =>
          axios.put(
            `http://localhost:5000/api/planificacion/asignaciones/${t.id_asignacion}/presencia`,
            { estado_asistencia: null }
          )
        );

      await Promise.all(promises);
      await cargarEstacoes();
      await cargarTrabalhadores();
    } catch (err) {
      console.error('Erro ao marcar todos ausentes:', err);
    }
  };

  const getTrabalhadoresAsignadosAEstacao = (idEstacao) => {
    if (!Array.isArray(trabalhadores)) return [];
    return trabalhadores.filter(
      (t) =>
        t.id_estacao_asignada === idEstacao &&
        t.estado_asignacion === 'asignado'
    );
  };

  // FIX: handleDragStart ahora usa active.data.current.trabalhador primero
  //      (que viene de DraggableTrabalhador via data: { trabalhador }),
  //      y solo busca por ID como fallback (para EstacionCard).
  const handleDragStart = (event) => {
    const { active } = event;

    // Intentar obtener el trabajador directamente del data del elemento arrastrable
    const trabFromData = active.data?.current?.trabalhador;
    if (trabFromData) {
      setActiveTrab(trabFromData);
      return;
    }

    // Fallback: buscar por ID (para TrabalhadorDraggableItem de EstacionCard)
    const activeId = active.id;
    if (!String(activeId).startsWith('trab-')) return;
    const id_trabalhador = Number(String(activeId).replace('trab-', ''));
    const trab = trabalhadores.find((t) => t.id_trabalhador === id_trabalhador);
    if (trab) setActiveTrab(trab);
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    setActiveTrab(null);

    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (!String(overId).startsWith('estacao-')) return;

    const id_trabalhador = Number(String(activeId).replace('trab-', ''));
    const id_estacao_destino = Number(String(overId).replace('estacao-', ''));

    await handleDropTrabalhadorEnEstacao(id_trabalhador, id_estacao_destino);
  };

  const handleDropTrabalhadorEnEstacao = async (
    id_trabalhador,
    id_estacao_destino
  ) => {
    const trab = trabalhadores.find((t) => t.id_trabalhador === id_trabalhador);
    const estacao = estacoes.find((e) => e.id_estacao === id_estacao_destino);

    if (!trab || !estacao) {
      console.warn('Trabalhador ou estação não encontrados');
      return;
    }

    if (
      estacao.trabalhadores_asignados >= estacao.trabalhadores_requeridos &&
      !trab.id_asignacion
    ) {
      setTrabalhadorParaAsignacionEspecial(trab);
      setEstacaoParaAsignacionEspecial(estacao);
      setModalAsignacionEspecialOpen(true);
      return;
    }

    try {
      if (!trab.id_asignacion) {
        await axios.post(
          'http://localhost:5000/api/planificacion/asignaciones',
          {
            id_trabalhador: id_trabalhador,
            id_estacao: id_estacao_destino,
            data_asignacion: fechaSeleccionada,
          }
        );
      } else {
        if (trab.id_estacao_asignada === id_estacao_destino) {
          console.log('Trabalhador já está nesta estação.');
          return;
        }

        await axios.put(
          `http://localhost:5000/api/planificacion/asignaciones/${trab.id_asignacion}`,
          {
            id_estacao: id_estacao_destino,
          }
        );
      }

      await cargarEstacoes();
      await cargarTrabalhadores();
    } catch (err) {
      console.error('Erro ao processar drop:', err);
    }
  };

  const handleAbrirModalAvancadoGeral = () => {
    setEstacaoPreselecionada(null);
    setModalAvancadoOpen(true);
  };

  const handleAbrirModalAvancadoDesdeEstacao = (estacao) => {
    setEstacaoPreselecionada(estacao);
    setModalAvancadoOpen(true);
  };

  const handleCerrarModalAvancado = () => {
    setModalAvancadoOpen(false);
    setEstacaoPreselecionada(null);
  };

  const handlePlanificacionRealizada = async () => {
    await cargarEstacoes();
    await cargarTrabalhadores();
  };

  const distritos = [
    ...new Set(estacoes.map((e) => e.distrito).filter(Boolean)),
  ].sort();

  const municipiosFiltrados = [
    ...new Set(
      estacoes
        .filter((e) => !filtroDistrito || e.distrito === filtroDistrito)
        .map((e) => e.municipio)
        .filter(Boolean)
    ),
  ].sort();

  const estacoesFiltradas = estacoes.filter((e) => {
    if (filtroDistrito && e.distrito !== filtroDistrito) return false;
    if (filtroMunicipio && e.municipio !== filtroMunicipio) return false;
    if (
      filtroNomeEstacao &&
      !e.nome_estacao
        .toLowerCase()
        .includes(filtroNomeEstacao.toLowerCase())
    )
      return false;
    return true;
  });

  return (
    <Box p={3}>
      {/* CABECERA CON BOTÓN GLOBAL */}
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
      >
        <Box>
          <Typography variant="h4" gutterBottom>
            Calendário de Planificação
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Visualização e gestão da planificação de trabalhadores por estação.
          </Typography>
        </Box>

        <Button
          variant="contained"
          color="primary"
          startIcon={<CalendarTodayIcon />}
          onClick={handleAbrirModalAvancadoGeral}
        >
          Planificação avançada
        </Button>
      </Stack>

      <Paper sx={{ p: 2, mb: 3 }}>
        <SelectorFecha
          fechaSeleccionada={fechaSeleccionada}
          onFechaChange={handleFechaChange}
          vistaActual={vistaRango}
          onVistaChange={handleVistaChange}
        />
      </Paper>

      <Paper sx={{ mb: 2 }}>
        <Tabs
          value={tabIndex}
          onChange={handleTabChange}
          indicatorColor="primary"
          textColor="primary"
          variant="fullWidth"
        >
          <Tab label="Vista por Estações" />
          <Tab label="Tablero por Trabalhador" />
        </Tabs>
      </Paper>

      {tabIndex === 0 && (
        <>
          {loadingEstacoes && (
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              py={4}
            >
              <CircularProgress />
            </Box>
          )}

          {errorEstacoes && (
            <Box mb={2}>
              <Alert severity="error">{errorEstacoes}</Alert>
            </Box>
          )}

          {!loadingEstacoes && !errorEstacoes && estacoes.length > 0 && (
            <TableroEstaciones
              estacoes={estacoes}
              onGestionarEstacao={handleGestionarEstacaoDesdeTabla}
            />
          )}

          {!loadingEstacoes && !errorEstacoes && estacoes.length === 0 && (
            <Box py={4}>
              <Typography
                variant="body1"
                align="center"
                color="text.secondary"
              >
                Nenhuma estação encontrada para esta data.
              </Typography>
            </Box>
          )}
        </>
      )}

      {tabIndex === 1 && (
        // FIX: se añadió collisionDetection={pointerWithin} para que el drop
        //      solo se active cuando el cursor está DENTRO de la zona droppable,
        //      eliminando el desajuste visual entre ratón y elemento arrastrado.
        <DndContext
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          collisionDetection={pointerWithin}
        >
          <Box mt={1}>
            {(loadingEstacoes || loadingTrabalhadores) && (
              <Box
                display="flex"
                justifyContent="center"
                alignItems="center"
                py={4}
              >
                <CircularProgress />
              </Box>
            )}

            {(errorEstacoes || errorTrabalhadores) && (
              <Box mb={2}>
                {errorEstacoes && (
                  <Alert severity="error">{errorEstacoes}</Alert>
                )}
                {errorTrabalhadores && (
                  <Alert severity="error">{errorTrabalhadores}</Alert>
                )}
              </Box>
            )}

            {!loadingEstacoes &&
              !loadingTrabalhadores &&
              !errorEstacoes &&
              !errorTrabalhadores && (
                <>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: { xs: 'column', md: 'row' },
                      gap: 2,
                    }}
                  >
                    <Box
                      sx={{ width: { xs: '100%', md: 280 }, flexShrink: 0 }}
                    >
                      <ListaTrabalhadores
                        trabalhadores={trabalhadores}
                        onSelectTrabalhador={handleSelectTrabalhador}
                        onTogglePresencia={togglePresencia}
                      />
                    </Box>

                    <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                      <Paper
                        sx={{
                          p: 1.5,
                          mb: 2,
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: 1,
                          alignItems: 'center',
                        }}
                      >
                        <TextField
                          select
                          label="Distrito"
                          size="small"
                          value={filtroDistrito}
                          onChange={(e) => {
                            setFiltroDistrito(e.target.value);
                            setFiltroMunicipio('');
                          }}
                          sx={{ minWidth: 160 }}
                        >
                          <MenuItem value="">Todos</MenuItem>
                          {distritos.map((d) => (
                            <MenuItem key={d} value={d}>
                              {d}
                            </MenuItem>
                          ))}
                        </TextField>

                        <TextField
                          select
                          label="Município"
                          size="small"
                          value={filtroMunicipio}
                          onChange={(e) => setFiltroMunicipio(e.target.value)}
                          sx={{ minWidth: 160 }}
                          disabled={distritos.length === 0}
                        >
                          <MenuItem value="">Todos</MenuItem>
                          {municipiosFiltrados.map((m) => (
                            <MenuItem key={m} value={m}>
                              {m}
                            </MenuItem>
                          ))}
                        </TextField>

                        <TextField
                          size="small"
                          label="Pesquisar estação"
                          value={filtroNomeEstacao}
                          onChange={(e) =>
                            setFiltroNomeEstacao(e.target.value)
                          }
                          sx={{ flexGrow: 1, minWidth: 220 }}
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <SearchIcon fontSize="small" />
                              </InputAdornment>
                            ),
                          }}
                        />
                      </Paper>

                      <Box
                        sx={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          columnGap: 1,
                          rowGap: 3,
                          alignContent: 'flex-start',
                        }}
                      >
                        {estacoesFiltradas.map((estacao) => (
                          <Box
                            key={estacao.id_estacao}
                            sx={{
                              width: 'calc(16.666% - 8px)',
                              minWidth: 180,
                              boxSizing: 'border-box',
                            }}
                          >
                            <EstacionCard
                              estacao={estacao}
                              trabalhadoresAsignados={
                                getTrabalhadoresAsignadosAEstacao(
                                  estacao.id_estacao
                                ) || []
                              }
                              onAsignar={handleAsignarDesdeEstacion}
                              onDesasignar={handleDesasignarDesdeEstacion}
                              onGestionarPresenca={handleAbrirGestaoPresenca}
                              onPlanificarTrabalhador={
                                handleAbrirModalAvancadoDesdeEstacao
                              }
                            />
                          </Box>
                        ))}

                        {estacoesFiltradas.length === 0 && (
                          <Box sx={{ py: 3, px: 2, width: '100%' }}>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              align="center"
                            >
                              Nenhuma estação coincide com os filtros.
                            </Typography>
                          </Box>
                        )}
                      </Box>
                    </Box>
                  </Box>

                  {/* FIX: DragOverlay ahora usa TrabalhadorDragItem (el mismo
                      componente visual de la lista) para que el elemento flotante
                      que sigue el cursor sea idéntico al original. Se eliminó
                      el Paper simple que desincronizaba el visual con el ratón. */}
                  <DragOverlay dropAnimation={null}>
                    {activeTrab ? (
                      <TrabalhadorDragItem
                        trabalhador={activeTrab}
                        isDragging={true}
                      />
                    ) : null}
                  </DragOverlay>
                </>
              )}
          </Box>
        </DndContext>
      )}

      <ConfirmacionReasignacion
        open={dialogOpen}
        onClose={handleCloseDialog}
        onConfirm={handleConfirmarAccion}
        trabalhador={trabalhadorSeleccionado}
        estacaoOrigen={estacaoOrigen}
        estacaoDestino={estacaoDestino}
        loading={procesandoAccion}
      />

      <GestaoPresencaModal
        open={modalPresencaOpen}
        onClose={handleCerrarGestaoPresenca}
        estacao={estacaoSeleccionada}
        trabalhadoresAsignados={
          estacaoSeleccionada
            ? getTrabalhadoresAsignadosAEstacao(
                estacaoSeleccionada.id_estacao
              )
            : []
        }
        onTogglePresencia={togglePresencia}
        onMarcarTodosPresentes={marcarTodosPresentes}
        onMarcarTodosAusentes={marcarTodosAusentes}
      />

      <ConfirmacionAsignacionEspecial
        open={modalAsignacionEspecialOpen}
        onClose={() => {
          setModalAsignacionEspecialOpen(false);
          setEstacaoParaAsignacionEspecial(null);
          setTrabalhadorParaAsignacionEspecial(null);
        }}
        onConfirm={handleConfirmarAsignacionEspecial}
        trabalhador={trabalhadorParaAsignacionEspecial}
        estacao={estacaoParaAsignacionEspecial}
        loading={procesandoAccion}
      />

      {/* MODAL DE PLANIFICAÇÃO AVANÇADA */}
      <ModalPlanificacaoAvancada
        open={modalAvancadoOpen}
        onClose={handleCerrarModalAvancado}
        estacaoPreselecionada={estacaoPreselecionada}
        estacoes={estacoes}
        trabalhadores={trabalhadores}
        onPlanificacionRealizada={handlePlanificacionRealizada}
      />
    </Box>
  );
}

export default Calendario;