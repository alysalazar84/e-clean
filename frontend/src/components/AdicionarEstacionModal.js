import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  RadioGroup,
  FormControlLabel,
  Radio,
  useTheme,
  Box,
  CircularProgress,
  Backdrop,
  Alert,
  Snackbar
} from '@mui/material';

// Datos de distritos, municípios y freguesias de Portugal (representativo, no exhaustivo)
const portugueseLocations = {
  "Aveiro": {
    "Águeda": ["Aguada de Cima", "Barrô", "Borralha"],
    "Albergaria-a-Velha": ["Albergaria-a-Velha e Valmaior", "Branca", "Frossos"],
    "Anadia": ["Avelãs de Caminho", "Avelãs de Cima", "Mogofores"],
    "Arouca": ["Alvarenga", "Arouca e Burgo", "Cabril"],
    "Aveiro": ["Aradas", "Cacia", "Esgueira", "Glória e Vera Cruz"],
    "Estarreja": ["Avanca", "Canelas e Fermelã", "Pardilhó"],
    "Ílhavo": ["Gafanha da Nazaré", "Gafanha do Carmo", "Ílhavo (São Salvador)"],
    "Mealhada": ["Barcouço", "Casal Comba", "Luso"],
    "Ovar": ["Arada", "Cortegaça", "Esmoriz", "Ovar, São João, Arada e São Miguel"],
    "Santa Maria da Feira": ["Argoncilhe", "Arrifana", "Fiães", "Santa Maria da Feira, Travanca, Sanfins e Espargo"],
  },
  "Beja": {
    "Aljustrel": ["Aljustrel e Rio de Moinhos", "Ervidel", "Messejana"],
    "Beja": ["Albernoa e Trindade", "Baleizão", "Beja (Santiago Maior e São João Batista)"],
    "Moura": ["Amareleja", "Moura", "Safara e Santo Aleixo da Restauração"],
  },
  "Braga": {
    "Barcelos": ["Abade de Neiva", "Barcelos, Vila Boa e Vila Frescainha", "Apúlia e Fão"],
    "Braga": ["Braga (Maximinos, Sé e Cividade)", "Braga (São João do Souto e São Vicente)", "Crespos e Pousada", "Este (São Pedro e São Mamede)"],
    "Guimarães": ["Azurém", "Candoso (São Tiago e Santa Maria)", "Creixomil", "Guimarães (Oliveira, São Paio e São Sebastião)"],
    "Vila Nova de Famalicão": ["Antas e Abade de Vermoim", "Brufe", "Calendário", "Vila Nova de Famalicão e Calendário"],
  },
  "Bragança": {
    "Bragança": ["Alfândega da Fé", "Bragança (Sé)"],
    "Mirandela": ["Abambres", "Aguieiras", "Avantos e Romeu"],
  },
  "Castelo Branco": {
    "Castelo Branco": ["Alcains", "Castelo Branco"],
    "Covilhã": ["Aldeias e Teixoso", "Boidobra", "Covilhã e Canhoso"],
  },
  "Coimbra": {
    "Coimbra": ["Almalaguês", "Assafarge e Antanhol", "Coimbra (Sé Nova, Santa Cruz, Almedina e São Bartolomeu)"],
    "Figueira da Foz": ["Alqueidão", "Buarcos e São Julião", "Ferreira-a-Nova"],
  },
  "Évora": {
    "Évora": ["Bacelo e Senhora da Saúde", "Évora (São Mamede, Sé e São Pedro)"],
    "Montemor-o-Novo": ["Cabrela", "Cortiçadas de Lavre e Foros da Fonte da Figueira"],
  },
  "Faro": {
    "Albufeira": ["Albufeira e Olhos de Água", "Ferreiras", "Guia"],
    "Faro": ["Conceição e Estoi", "Faro (Sé e São Pedro)", "Montenegro"],
    "Portimão": ["Alvor", "Mexilhoeira Grande", "Portimão"],
    "Loulé": ["Almancil", "Boliqueime", "Quarteira", "São Clemente"],
    "Tavira": ["Cabanas de Tavira", "Santa Luzia", "Tavira (Santa Maria e Santiago)"],
  },
  "Guarda": {
    "Guarda": ["Aldeia do Bispo", "Adão", "Arrifana"],
    "Seia": ["Alvoco da Serra", "Loriga", "Santa Comba", "Seia, São Romão e Lapa dos Dinheiros"],
  },
  "Leiria": {
    "Leiria": ["Amor", "Batalha", "Caranguejeira", "Leiria, Pousos, Barreira e Cortes"],
    "Alcobaça": ["Alcobaça e Vestiaria", "Alfeizerão", "Bárrio"],
    "Caldas da Rainha": ["A dos Francos", "Caldas da Rainha - Santo Onofre e Serra do Bouro"],
  },
  "Lisboa": {
    "Lisboa": ["Avenidas Novas", "Campo de Ourique", "Estrela", "Parque das Nações", "Santa Maria Maior"],
    "Sintra": ["Algueirão-Mem Martins", "Casal de Cambra", "Queluz e Belas", "Rio de Mouro", "Sintra (Santa Maria e São Miguel, São Martinho e São Pedro de Penaferrim)"],
    "Cascais": ["Alcabideche", "Cascais e Estoril", "Parede"],
    "Almada": ["Almada, Cova da Piedade, Pragal e Cacilhas", "Caparica e Trafaria", "Charneca de Caparica e Sobreda"],
    "Loures": ["Bucelas", "Loures", "Sacavém e Prior Velho"],
  },
  "Portalegre": {
    "Portalegre": ["Alagoa", "Cabo de Vila", "Carrascal", "Portalegre"],
    "Elvas": ["Caia, São Pedro e Alcáçova", "Santa Eulália", "Vila Fernando", "Elvas (Santa Eulália)"],
  },
  "Porto": {
    "Porto": ["Aldoar, Foz do Douro e Nevogilde", "Bonfim", "Campanhã", "Cedofeita, Santo Ildefonso, Sé, Miragaia, São Nicolau e Vitória"],
    "Vila Nova de Gaia": ["Arcozelo", "Canidelo", "Grijó e Sermonde", "Mafamude e Vilar do Paraíso", "Olival"],
    "Matosinhos": ["Custóias, Leça do Balio e Guifões", "Matosinhos e Leça da Palmeira", "Senhora da Hora e São Mamede de Infesta"],
    "Gondomar": ["Fânzeres e São Pedro da Cova", "Gondomar (São Cosme), Valbom e Jovim"],
    "Maia": ["Águas Santas", "Castelo da Maia", "Cidade da Maia", "Folgueiras"],
  },
  "Santarém": {
    "Santarém": ["Azoia de Cima e Tremês", "Moita dos Ferreiros", "Santarém (São Salvador)"],
    "Tomar": ["Além da Ribeira e Pedreira", "Carregueiros", "Serra e Junceira", "Tomar (São João Batista)"],
    "Entroncamento": ["Entroncamento (Nossa Senhora de Fátima)", "Entroncamento (São João Batista)"],
  },
  "Setúbal": {
    "Setúbal": ["Azeitão (São Lourenço e São Simão)", "Gâmbia, Pontes e Alto da Guerra", "Setúbal (São Julião, Nossa Senhora da Anunciada e Santa Maria da Graça)"],
    "Palmela": ["Palmela", "Pinhal Novo", "Poceirão e Marateca"],
    "Seixal": ["Amora", "Corroios", "Fernão Ferro", "Seixal, Arrentela e Aldeia de Paio Pires"],
  },
  "Viana do Castelo": {
    "Viana do Castelo": ["Afife", "Areosa", "Darque", "Meadela", "Viana do Castelo (Santa Maria Maior e Monserrate)"],
    "Ponte de Lima": ["Arca e Ponte de Lima", "Beiral do Lima", "Feitosa"],
  },
  "Vila Real": {
    "Vila Real": ["Adoufe e Vilarinho de Samardã", "Borba de Montanha", "Constantim e Vale de Nogueiras", "Vila Real"],
    "Chaves": ["Anelhe", "Cimo de Vila da Castanheira", "Faiões", "Santa Maria Maior", "Vila Verde da Raia"],
  },
  "Viseu": {
    "Viseu": ["Abraveses", "Campo", "Cava de Viriato", "Corpo de Deus", "Ribeira", "Viseu"],
    "Lamego": ["Almacave e Sé", "Britiande", "Cambres"],
  },
  "Açores": {
    "Ponta Delgada": ["Arrifes", "Candelária", "Fajã de Baixo", "Ponta Delgada (São Sebastião)", "Relva"],
    "Angra do Heroísmo": ["Angra (Sé)", "Cinco Ribeiras", "Doze Ribeiras"],
  },
  "Madeira": {
    "Funchal": ["Imaculado Coração de Maria", "Monte", "Santa Luzia", "São Gonçalo", "São Martinho", "São Pedro", "São Roque", "Santo António", "Sé", "Funchal (Santa Luzia)"],
    "Machico": ["Água de Pena", "Caniçal", "Machico", "Porto da Cruz", "Ribeira Brava"],
  },
};

// Función auxiliar para generar opciones de tiempo en intervalos de 30 minutos.
const generateTimeOptions = (startHour, endHour) => {
  const options = [];
  for (let h = startHour; h <= endHour; h++) {
    for (let m = 0; m < 60; m += 30) {
      const hour = String(h).padStart(2, '0');
      const minute = String(m).padStart(2, '0');
      options.push(`${hour}:${minute}`);
    }
  }
  return options;
};

// Horarios predefinidos para los selectores de hora.
const horarioEntradaOptions = generateTimeOptions(7, 10);
const horarioSaidaOptions = generateTimeOptions(16, 20);

/**
 * Componente principal del modal para añadir, editar o visualizar detalles de una estación.
 * Ahora recibe 'stationData' para edición y 'onSave' para guardar en el backend.
 * Se añade la prop 'readOnly' para controlar el modo de visualización.
 */
const AdicionarEstacionModal = ({ open, onClose, stationData, onSave, readOnly = false }) => {
  const theme = useTheme();

  // Estados para gestionar los datos del formulario.
  const [formData, setFormData] = useState({
    id_estacao: null, // Campo para el ID de la estación (null para nueva, valor para edición)
    nome_estacao: '',
    distrito: '',
    municipio: '',
    freguesia: '',
    endereco: '',
    codigo_postal: '',
    horario_inicio: '',
    horario_fim: '',
    centro_custo: '',
    nome_juridico: '',
    nif: '',
    pessoa_contacto: '',
    puesto_cargo: '',
    telefone_juridico: '',
    email_juridico: '',
    trabalhadores_requeridos: 0,
    funcionario_responsavel: '',
    telefone_pessoal: '',
    lavadoras_alta_pressao: 0,
    aspirador: 0,
    tornador: 0,
    tipo_lavagem: '',
    tipo_servico: '',
    imagem_url: '',
  });

  // Estado para gestionar los errores de validación de cada campo.
  const [errors, setErrors] = useState({});

  // Estado para controlar la visibilidad del CircularProgress (indicador de carga).
  const [isSaving, setIsSaving] = useState(false); // Renombrado de 'loading' para ser más específico

  // Estado para controlar los mensajes de alerta (ej: validación o error).
  const [alertInfo, setAlertInfo] = useState({ open: false, message: '', severity: 'success' });


  // Efecto para precargar los datos del formulario si estamos editando o viendo
  useEffect(() => {
    if (open) { // Solo ejecutar cuando el modal se abre
      if (stationData) {
        // Mapear los datos de la estación a los nombres de los campos del formulario
        setFormData({
          id_estacao: stationData.id_estacao || null,
          nome_estacao: stationData.nome_estacao || '',
          distrito: stationData.distrito || '',
          municipio: stationData.municipio || '',
          freguesia: stationData.freguesia || '',
          codigo_postal: stationData.codigo_postal || '',
          endereco: stationData.endereco || '',
          // Formatear horarios a HH:MM para el Select
          horario_inicio: stationData.horario_inicio ? stationData.horario_inicio.substring(0, 5) : '',
          horario_fim: stationData.horario_fim ? stationData.horario_fim.substring(0, 5) : '',
          centro_custo: stationData.centro_custo || '',
          nome_juridico: stationData.nome_juridico || '',
          nif: stationData.nif || '',
          pessoa_contacto: stationData.pessoa_contacto || '',
          puesto_cargo: stationData.puesto_cargo || '',
          telefone_juridico: stationData.telefone_juridico || '',
          email_juridico: stationData.email_juridico || '',
          trabalhadores_requeridos: stationData.trabalhadores_requeridos || 0,
          funcionario_responsavel: stationData.funcionario_responsavel || '',
          telefone_pessoal: stationData.telefone_pessoal || '',
          lavadoras_alta_pressao: stationData.lavadoras_alta_pressao || 0,
          aspirador: stationData.aspirador || 0,
          tornador: stationData.tornador || 0,
          tipo_lavagem: stationData.tipo_lavagem || '',
          tipo_servico: stationData.tipo_servico || '',
          imagem_url: stationData.imagem_url || '',
        });
      } else {
        // Resetear el formulario para añadir una nueva estación
        setFormData({
          id_estacao: null,
          nome_estacao: '',
          distrito: '',
          municipio: '',
          freguesia: '',
          codigo_postal: '',
          endereco: '',
          horario_inicio: '',
          horario_fim: '',
          centro_custo: '',
          nome_juridico: '',
          nif: '',
          pessoa_contacto: '',
          puesto_cargo: '',
          telefone_juridico: '',
          email_juridico: '',
          trabalhadores_requeridos: 0,
          funcionario_responsavel: '',
          telefone_pessoal: '',
          lavadoras_alta_pressao: 0,
          aspirador: 0,
          tornador: 0,
          tipo_lavagem: '',
          tipo_servico: '',
          imagem_url: '',
        });
      }
      setErrors({}); // Limpiar errores al abrir el modal (añadir, editar o ver)
      setIsSaving(false); // Resetear estado de guardado
      setAlertInfo({ open: false, message: '', severity: 'success' }); // Resetear alertas
    }
  }, [open, stationData]); // Dependencias del useEffect


  // Datos derivados del estado para los selectores de ubicación.
  const municipalities = formData.distrito ? Object.keys(portugueseLocations[formData.distrito]) : [];
  const freguesias = formData.distrito && formData.municipio ? portugueseLocations[formData.distrito][formData.municipio] : [];

  // Estilos definidos usando el objeto de tema de Material UI para consistencia.
  const styles = {
    modalSaveButton: {
      backgroundColor: theme.palette.secondary.main,
      color: theme.palette.secondary.contrastText,
      '&:hover': {
        backgroundColor: theme.palette.secondary.dark,
      },
    },
    sectionTitle: {
        mt: 2,
        mb: 2,
        color: theme.palette.primary.main,
        fontWeight: 'bold',
    },
    imageUploadBox: {
      border: '2px dashed #ccc',
      borderRadius: '4px',
      padding: '20px',
      textAlign: 'center',
      cursor: readOnly ? 'default' : 'pointer', // Cursor cambiado si es solo lectura
      minHeight: '120px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      color: '#888',
      '&:hover': {
        borderColor: readOnly ? '#ccc' : theme.palette.primary.main, // Color de borde si es solo lectura
        color: readOnly ? '#888' : theme.palette.primary.main, // Color de texto si es solo lectura
      },
    },
    previewImage: {
      maxWidth: '100%',
      maxHeight: '100px',
      marginTop: '10px',
      objectFit: 'contain',
    },
    fixedWidthGridItem: {
        width: 'calc(33.33% - 16px)',
        minWidth: '180px',
        [theme.breakpoints.down('sm')]: {
            width: '100%',
            minWidth: 'auto',
        }
    },
      truncateText: {
        '& .MuiSelect-select': {
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
        },
        '& .MuiInputBase-input': {
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
        }
    },
    successBackdrop: { // No se usa en este modal ya que el éxito se maneja en Home.js
      zIndex: theme.zIndex.drawer + 1,
      color: '#fff',
      flexDirection: 'column',
      '& .MuiCircularProgress-root': {
        marginBottom: theme.spacing(2),
      },
      '& .MuiTypography-root': {
        fontSize: '2rem',
        textAlign: 'center',
      },
    }
  };

  /**
   * Función para validar un campo específico del formulario.
   * @param {string} name - Nombre del campo a validar.
   * @param {*} value - Valor del campo a validar.
   * @returns {string} Mensaje de error si la validación falla, cadena vacía si es válido.
   */
  const validateField = (name, value) => {
    let error = '';
    // Solo validar si no estamos en modo solo lectura
    if (readOnly) return '';

    switch (name) {
      // Campos obligatorios que no pueden estar vacíos
      case 'nome_estacao':
      case 'distrito':
      case 'municipio':
      case 'freguesia':
      case 'endereco':
      case 'horario_inicio':
      case 'horario_fim':
      case 'centro_custo':
      case 'nome_juridico':
      case 'pessoa_contacto':
      case 'puesto_cargo':
      case 'funcionario_responsavel':
      case 'tipo_lavagem':
      case 'tipo_servico':
        if (!value || value === '') error = 'Este campo é obrigatório.';
        break;
      case 'codigo_postal':
        if (!value) {
          error = 'O código postal é obrigatório.';
        } else if (!/^\d{4}-\d{3}$/.test(value)) {
          error = 'Formato de código postal inválido (Ex: 1234-567).';
        }
        break;
      case 'nif':
        if (!value) {
          error = 'O NIF é obrigatório.';
        } else if (!/^\d{9}$/.test(value)) {
          error = 'O NIF deve ter 9 dígitos.';
        }
        break;
      case 'telefone_juridico':
      case 'telefone_pessoal':
        if (!value) {
          error = 'O telefone é obrigatório.';
        } else if (!/^\d{9}$/.test(value)) {
          error = 'O telefone deve ter 9 dígitos.';
        }
        break;
      case 'email_juridico':
        if (!value) {
          error = 'O email é obrigatório.';
        } else if (!/\S+@\S+\.\S+/.test(value)) {
          error = 'Formato de email inválido.';
        }
        break;
      case 'trabalhadores_requeridos':
      case 'lavadoras_alta_pressao':
      case 'aspirador':
      case 'tornador':
        if (value === '' || value < 0) { // Permitir 0, pero no negativo
              error = 'Valor inválido ou negativo.';
          }
          break;
      default:
        break;
    }
    return error;
  };

  // Manejador genérico para cambios en los campos del formulario.
  const handleChange = (event) => {
    // Si estamos en modo solo lectura, no permitir cambios
    if (readOnly) return;

    const { name, value } = event.target;
    setFormData((prevFormData) => {
      const newFormData = { ...prevFormData, [name]: value };

      if (name === 'distrito') {
        newFormData.municipio = '';
        newFormData.freguesia = '';
        setErrors((prevErrors) => ({ ...prevErrors, municipio: '', freguesia: '' }));
      } else if (name === 'municipio') {
        newFormData.freguesia = '';
        setErrors((prevErrors) => ({ ...prevErrors, freguesia: '' }));
      }

      const error = validateField(name, value);
      setErrors((prevErrors) => ({ ...prevErrors, [name]: error }));

      return newFormData;
    });
  };

  // Manejador para la carga de imágenes.
  const handleImageUpload = (event) => {
    // Si estamos en modo solo lectura, no permitir carga de imágenes
    if (readOnly) return;

    const file = event.target.files[0];
    if (file) {
      setFormData((prev) => ({ ...prev, imagem_url: URL.createObjectURL(file) }));
    }
  };

  // Manejador para cerrar el Snackbar de alerta.
  const handleCloseAlert = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setAlertInfo({ ...alertInfo, open: false });
  };

  // Manejador para el envío del formulario.
  const handleSubmit = async () => {
    // Si estamos en modo solo lectura, no permitir guardar
    if (readOnly) return;

    let newErrors = {};
    let formIsValid = true;

    // Lista de todos los campos que requieren validación.
    const fieldsToValidate = [
      'nome_estacao', 'distrito', 'municipio', 'freguesia', 'endereco',
      'codigo_postal', 'horario_inicio', 'horario_fim', 'centro_custo',
      'nome_juridico', 'nif', 'pessoa_contacto', 'puesto_cargo', 'telefone_juridico',
      'email_juridico', 'trabalhadores_requeridos', 'funcionario_responsavel',
      'telefone_pessoal', 'lavadoras_alta_pressao', 'aspirador', 'tornador',
      'tipo_lavagem', 'tipo_servico'
    ];

    // Recorre todos los campos y los valida.
    fieldsToValidate.forEach(name => {
        const error = validateField(name, formData[name]);
        if (error) {
            newErrors[name] = error;
            formIsValid = false;
        }
    });

    // Actualiza el estado de errores con los resultados de la validación.
    setErrors(newErrors);

    if (formIsValid) {
      setIsSaving(true); // Iniciar indicador de carga
      setAlertInfo({ open: false, message: '', severity: 'success' }); // Limpiar alertas anteriores

      // Formatear horarios a HH:MM:SS antes de enviar
      const dataToSend = {
          ...formData,
          horario_inicio: formData.horario_inicio ? `${formData.horario_inicio}:00` : '',
          horario_fim: formData.horario_fim ? `${formData.horario_fim}:00` : '',
          // Asegurarse de que los campos numéricos sean números
          trabalhadores_requeridos: parseFloat(formData.trabalhadores_requeridos),
          lavadoras_alta_pressao: parseFloat(formData.lavadoras_alta_pressao),
          aspirador: parseFloat(formData.aspirador),
          tornador: parseFloat(formData.tornador),
      };


      console.log('AdicionarEstacionModal: Datos enviados al Home.js:', dataToSend);

      try {
        await onSave(dataToSend); // Llama a la función onSave pasada por props (que se comunica con el backend)
        // Si onSave tiene éxito, se cerrará el modal y se mostrará el Snackbar en Home.js
        onClose(true); // Cierra el modal y notifica a Home que debe refrescar los datos
      } catch (error) {
        console.error('Erro ao guardar estação (no modal):', error);
        // El error ya se maneja en Home.js con un Snackbar, pero se puede añadir un alert aquí si se quiere
        setAlertInfo({ open: true, message: `Erro ao guardar estação: ${error.message}`, severity: 'error' });
      } finally {
        setIsSaving(false); // Detener indicador de carga
      }
    } else {
      console.log('Formulário com erros:', newErrors);
      setAlertInfo({ open: true, message: 'Por favor, corrija os erros no formulário.', severity: 'warning' });
    }
  };


  return (
    <Dialog open={open} onClose={() => onClose(false)} fullWidth maxWidth="lg" PaperProps={{ sx: { width: '900px' } }}>
      <DialogTitle sx={{ backgroundColor: theme.palette.primary.main, color: 'white' }}>
        {readOnly ? 'Ver Detalhes da Estação' : (stationData ? 'Editar Estação' : 'Adicionar Nova Estação')}
      </DialogTitle>

      <Backdrop
        sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1, flexDirection: 'column' }}
        open={isSaving} // Usa 'isSaving' para controlar el backdrop de guardado
      >
        <CircularProgress color="primary" size={60} thickness={4} />
        <Typography sx={{ mt: 2, color: 'white' }}>Guardando estação...</Typography>
      </Backdrop>


      <DialogContent dividers>
        <form onSubmit={(e) => e.preventDefault()}>

          {/* Sección: Informação Básica */}
          <Typography variant="h6" gutterBottom sx={styles.sectionTitle}>
            Informação Básica
          </Typography>
          <Grid container spacing={2}>
            {/* ID da Estação (apenas para visualização ou edição) */}
            {(stationData && readOnly) && ( // Mostrar ID solo si hay data y estamos en modo readonly
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="ID da Estação"
                  name="id_estacao"
                  value={formData.id_estacao || ''}
                  variant="outlined"
                  size="small"
                  InputProps={{
                    readOnly: true,
                  }}
                  sx={styles.truncateText}
                />
              </Grid>
            )}
            <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
              <TextField
                fullWidth
                label="Nome da Estação"
                name="nome_estacao"
                value={formData.nome_estacao || ''}
                onChange={handleChange}
                variant="outlined"
                size="small"
                error={!!errors.nome_estacao}
                helperText={errors.nome_estacao}
                sx={styles.truncateText}
                disabled={readOnly}
              />
            </Grid>
            <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
              <FormControl fullWidth variant="outlined" size="small" error={!!errors.distrito} sx={styles.truncateText} disabled={readOnly}>
                <InputLabel id="distrito-label">Distrito</InputLabel>
                <Select
                  labelId="distrito-label"
                  id="distrito-select"
                  label="Distrito"
                  name="distrito"
                  value={formData.distrito || ''}
                  onChange={handleChange}
                  disabled={readOnly}
                >
                  <MenuItem value="">
                    <em>Nenhum</em>
                  </MenuItem>
                  {Object.keys(portugueseLocations).map((distrito) => (
                    <MenuItem key={distrito} value={distrito}>
                      {distrito}
                    </MenuItem>
                  ))}
                </Select>
                {errors.distrito && <Typography color="error" variant="caption">{errors.distrito}</Typography>}
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
              <FormControl fullWidth variant="outlined" size="small" error={!!errors.municipio} sx={styles.truncateText} disabled={readOnly}>
                <InputLabel id="municipio-label">Município</InputLabel>
                <Select
                  labelId="municipio-label"
                  id="municipio-select"
                  label="Município"
                  name="municipio"
                  value={formData.municipio || ''}
                  onChange={handleChange}
                  disabled={!formData.distrito || readOnly}
                >
                  <MenuItem value="">
                    <em>Nenhum</em>
                  </MenuItem>
                  {municipalities.map((municipio) => (
                    <MenuItem key={municipio} value={municipio}>
                      {municipio}
                    </MenuItem>
                  ))}
                </Select>
                {errors.municipio && <Typography color="error" variant="caption">{errors.municipio}</Typography>}
              </FormControl>
            </Grid>

            {/* Línea 2: Freguesia, Endereço, Código Postal */}
            <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
              <FormControl fullWidth variant="outlined" size="small" error={!!errors.freguesia} sx={styles.truncateText} disabled={readOnly}>
                <InputLabel id="freguesia-label">Freguesia</InputLabel>
                <Select
                  labelId="freguesia-label"
                  id="freguesia-select"
                  label="Freguesia"
                  name="freguesia"
                  value={formData.freguesia || ''}
                  onChange={handleChange}
                  disabled={!formData.municipio || readOnly}
                >
                  <MenuItem value="">
                    <em>Nenhum</em>
                  </MenuItem>
                  {freguesias.map((freguesia) => (
                    <MenuItem key={freguesia} value={freguesia}>
                      {freguesia}
                    </MenuItem>
                  ))}
                </Select>
                {errors.freguesia && <Typography color="error" variant="caption">{errors.freguesia}</Typography>}
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
              <TextField
                fullWidth
                label="Endereço"
                name="endereco"
                value={formData.endereco || ''}
                onChange={handleChange}
                variant="outlined"
                size="small"
                error={!!errors.endereco}
                helperText={errors.endereco}
                sx={styles.truncateText}
                disabled={readOnly}
              />
            </Grid>
            <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
              <TextField
                fullWidth
                label="Código Postal"
                name="codigo_postal"
                value={formData.codigo_postal || ''}
                onChange={handleChange}
                variant="outlined"
                size="small"
                placeholder="Ex: 1234-567"
                error={!!errors.codigo_postal}
                helperText={errors.codigo_postal}
                sx={styles.truncateText}
                disabled={readOnly}
              />
            </Grid>

            {/* Línea 3: Horário de Entrada (Das), Horário de Saída (Há) y Centro de Custo */}
            <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
              <FormControl fullWidth variant="outlined" size="small" error={!!errors.horario_inicio} disabled={readOnly}>
                <InputLabel id="horario-inicio-label">Horário de Entrada (Das)</InputLabel>
                <Select
                  labelId="horario-inicio-label"
                  id="horario-inicio-select"
                  label="Horário de Entrada (Das)"
                  name="horario_inicio"
                  value={formData.horario_inicio || ''}
                  onChange={handleChange}
                  sx={styles.truncateText}
                  disabled={readOnly}
                >
                  <MenuItem value="">
                    <em>Nenhum</em>
                  </MenuItem>
                  {horarioEntradaOptions.map((time) => (
                    <MenuItem key={time} value={time}>
                      {time}
                    </MenuItem>
                  ))}
                </Select>
                {errors.horario_inicio && <Typography color="error" variant="caption">{errors.horario_inicio}</Typography>}
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
              <FormControl fullWidth variant="outlined" size="small" error={!!errors.horario_fim} disabled={readOnly}>
                <InputLabel id="horario-fim-label">Horário de Saída (Há)</InputLabel>
                <Select
                  labelId="horario-fim-label"
                  id="horario-fim-select"
                  label="Horário de Saída (Há)"
                  name="horario_fim"
                  value={formData.horario_fim || ''}
                  onChange={handleChange}
                  sx={styles.truncateText}
                  disabled={readOnly}
                >
                  <MenuItem value="">
                    <em>Nenhum</em>
                  </MenuItem>
                  {horarioSaidaOptions.map((time) => (
                    <MenuItem key={time} value={time}>
                      {time}
                    </MenuItem>
                  ))}
                </Select>
                {errors.horario_fim && <Typography color="error" variant="caption">{errors.horario_fim}</Typography>}
              </FormControl>
            </Grid>
            {/* Campo 'Centro de Custo' */}
            <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
              <TextField
                fullWidth
                label="Centro de Custo"
                name="centro_custo"
                value={formData.centro_custo || ''}
                onChange={handleChange}
                variant="outlined"
                size="small"
                error={!!errors.centro_custo}
                helperText={errors.centro_custo}
                sx={styles.truncateText}
                disabled={readOnly}
              />
            </Grid>

            {/* Línea 4: Carga de Imagen */}
            <Grid item xs={12} sm={4}>
              <Box
                sx={styles.imageUploadBox}
                onClick={readOnly ? null : () => document.getElementById('image-upload-input').click()}
              >
                {formData.imagem_url ? (
                  <img src={formData.imagem_url} alt="Pré-visualização da imagem" style={styles.previewImage} />
                ) : (
                  <>
                    <Typography>Carregar Foto ou Arrastar e Soltar Imagem</Typography>
                    <input
                      id="image-upload-input"
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={handleImageUpload}
                      disabled={readOnly}
                    />
                  </>
                )}
              </Box>
            </Grid>
          </Grid>

          {/* Sección: Informação Jurídica */}
          <Typography variant="h6" gutterBottom sx={styles.sectionTitle}>
            Informação Jurídica
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
              <TextField
                fullWidth
                label="Nome Jurídico"
                name="nome_juridico"
                value={formData.nome_juridico || ''}
                onChange={handleChange}
                variant="outlined"
                size="small"
                error={!!errors.nome_juridico}
                helperText={errors.nome_juridico}
                sx={styles.truncateText}
                disabled={readOnly}
              />
            </Grid>
            <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
              <TextField
                fullWidth
                label="NIF"
                name="nif"
                value={formData.nif || ''}
                onChange={handleChange}
                variant="outlined"
                size="small"
                placeholder="9 dígitos"
                error={!!errors.nif}
                helperText={errors.nif}
                sx={styles.truncateText}
                disabled={readOnly}
              />
            </Grid>
            <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
              <TextField
                fullWidth
                label="Pessoa de Contacto"
                name="pessoa_contacto"
                value={formData.pessoa_contacto || ''}
                onChange={handleChange}
                variant="outlined"
                size="small"
                error={!!errors.pessoa_contacto}
                helperText={errors.pessoa_contacto}
                sx={styles.truncateText}
                disabled={readOnly}
              />
            </Grid>
            <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
              <TextField
                fullWidth
                label="Puesto ou Cargo"
                name="puesto_cargo"
                value={formData.puesto_cargo || ''}
                onChange={handleChange}
                variant="outlined"
                size="small"
                error={!!errors.puesto_cargo}
                helperText={errors.puesto_cargo}
                sx={styles.truncateText}
                disabled={readOnly}
              />
            </Grid>
            <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
              <TextField
                fullWidth
                label="Telefone (Jurídico)"
                name="telefone_juridico"
                value={formData.telefone_juridico || ''}
                onChange={handleChange}
                variant="outlined"
                size="small"
                placeholder="9 dígitos"
                error={!!errors.telefone_juridico}
                helperText={errors.telefone_juridico}
                sx={styles.truncateText}
                disabled={readOnly}
              />
            </Grid>
            <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
              <TextField
                fullWidth
                label="Email (Jurídico)"
                name="email_juridico"
                value={formData.email_juridico || ''}
                onChange={handleChange}
                variant="outlined"
                size="small"
                error={!!errors.email_juridico}
                helperText={errors.email_juridico}
                sx={styles.truncateText}
                disabled={readOnly}
              />
            </Grid>
          </Grid>

          {/* Sección: Pessoal e Equipamento Requerido */}
          <Typography variant="h6" gutterBottom sx={styles.sectionTitle}>
            Pessoal e Equipamento Requerido
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
              <TextField
                fullWidth
                label="Trabalhadores Requeridos"
                name="trabalhadores_requeridos"
                type="number"
                value={formData.trabalhadores_requeridos}
                onChange={handleChange}
                variant="outlined"
                size="small"
                error={!!errors.trabalhadores_requeridos}
                helperText={errors.trabalhadores_requeridos}
                inputProps={{ min: 0 }}
                sx={styles.truncateText}
                disabled={readOnly}
              />
            </Grid>
            <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
              <TextField
                fullWidth
                label="Funcionário Responsável"
                name="funcionario_responsavel"
                value={formData.funcionario_responsavel || ''}
                onChange={handleChange}
                variant="outlined"
                size="small"
                error={!!errors.funcionario_responsavel}
                helperText={errors.funcionario_responsavel}
                sx={styles.truncateText}
                disabled={readOnly}
              />
            </Grid>
            <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
              <TextField
                fullWidth
                label="Telefone (Pessoal)"
                name="telefone_pessoal"
                value={formData.telefone_pessoal || ''}
                onChange={handleChange}
                variant="outlined"
                size="small"
                placeholder="9 dígitos"
                error={!!errors.telefone_pessoal}
                helperText={errors.telefone_pessoal}
                sx={styles.truncateText}
                disabled={readOnly}
              />
            </Grid>
            <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
              <TextField
                fullWidth
                label="Lavadoras de Alta Pressão"
                name="lavadoras_alta_pressao"
                type="number"
                value={formData.lavadoras_alta_pressao}
                onChange={handleChange}
                variant="outlined"
                size="small"
                error={!!errors.lavadoras_alta_pressao}
                helperText={errors.lavadoras_alta_pressao}
                inputProps={{ min: 0 }}
                sx={styles.truncateText}
                disabled={readOnly}
              />
            </Grid>
            <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
              <TextField
                fullWidth
                label="Aspirador"
                name="aspirador"
                type="number"
                value={formData.aspirador}
                onChange={handleChange}
                variant="outlined"
                size="small"
                error={!!errors.aspirador}
                helperText={errors.aspirador}
                inputProps={{ min: 0 }}
                sx={styles.truncateText}
                disabled={readOnly}
              />
            </Grid>
            {/* Campo 'Tornador' añadido */}
            <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
              <TextField
                fullWidth
                label="Tornador"
                name="tornador"
                type="number"
                value={formData.tornador}
                onChange={handleChange}
                variant="outlined"
                size="small"
                error={!!errors.tornador}
                helperText={errors.tornador}
                inputProps={{ min: 0 }}
                sx={styles.truncateText}
                disabled={readOnly}
              />
            </Grid>

            {/* Tipo de Lavagem y Tipo de Serviço en la misma fila */}
            <Grid item xs={12} sm={6}> {/* Tipo de Lavagem */}
              <FormControl component="fieldset" fullWidth error={!!errors.tipo_lavagem} disabled={readOnly}>
                <Typography component="legend" variant="body2" sx={{ mb: 1 }}>Tipo de Lavagem:</Typography>
                <RadioGroup
                  aria-label="tipo_lavagem"
                  name="tipo_lavagem"
                  value={formData.tipo_lavagem || ''}
                  onChange={handleChange}
                  row
                  disabled={readOnly}
                >
                  <FormControlLabel value="LAVAGEM MANUAL" control={<Radio size="small" />} label="LAVAGEM MANUAL" disabled={readOnly} />
                  <FormControlLabel value="SISTEMA TÚNEL" control={<Radio size="small" />} label="SISTEMA TÚNEL" disabled={readOnly} />
                </RadioGroup>
                {errors.tipo_lavagem && <Typography color="error" variant="caption">{errors.tipo_lavagem}</Typography>}
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}> {/* Nuevo Campo Tipo de Serviço */}
              <FormControl component="fieldset" fullWidth error={!!errors.tipo_servico} disabled={readOnly}>
                <Typography component="legend" variant="body2" sx={{ mb: 1 }}>Tipo de Serviço:</Typography>
                <RadioGroup
                  aria-label="tipo_servico"
                  name="tipo_servico"
                  value={formData.tipo_servico || ''}
                  onChange={handleChange}
                  row
                  disabled={readOnly}
                >
                  <FormControlLabel value="Lavagem por Peça" control={<Radio size="small" />} label="Lavagem por Peça" disabled={readOnly} />
                  <FormControlLabel value="Fornecimento de Pessoal" control={<Radio size="small" />} label="Fornecimento de Pessoal" disabled={readOnly} />
                  <FormControlLabel value="Misto" control={<Radio size="small" />} label="Misto" disabled={readOnly} />
                </RadioGroup>
                {errors.tipo_servico && <Typography color="error" variant="caption">{errors.tipo_servico}</Typography>}
              </FormControl>
            </Grid>
          </Grid>
        </form>
      </DialogContent>

      <DialogActions sx={{ p: 3, display: 'flex', justifyContent: 'space-between' }}>
        {/* Cambiar el texto del botón y deshabilitarlo si es solo lectura */}
        <Button onClick={() => onClose(false)} variant="outlined" color="primary" disabled={isSaving} sx={{ px: 3, py: 1 }}>
          {readOnly ? 'Cerrar' : 'Cancelar'}
        </Button>
        {/* Ocultar el botón "Guardar" si está en modo solo lectura */}
        {!readOnly && (
          <Button onClick={handleSubmit} variant="contained" sx={styles.modalSaveButton} disabled={isSaving}>
            {isSaving ? <CircularProgress size={24} color="inherit" /> : (stationData ? 'Guardar Alterações' : 'Guardar Estação')}
          </Button>
        )}
      </DialogActions>

      <Snackbar open={alertInfo.open} autoHideDuration={6000} onClose={handleCloseAlert} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
        <Alert onClose={handleCloseAlert} severity={alertInfo.severity} sx={{ width: '100%' }}>
          {alertInfo.message}
        </Alert>
      </Snackbar>
    </Dialog>
  );
};

export default AdicionarEstacionModal;
