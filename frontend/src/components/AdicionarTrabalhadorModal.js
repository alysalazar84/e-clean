// AdicionarTrabalhadorModal.js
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
  FormLabel,
  FormControlLabel,
  Switch,
  useTheme,
  CircularProgress,
  Backdrop,
  Alert,
  Snackbar,
} from '@mui/material';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';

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

// Opciones para el selector de nacionalidad
const nacionalidadeOptions = [
    "Portuguesa", "Brasileira", "Venezolana", "Angolana", "Moçambicana",
    "Caboverdiana", "Guineense", "Santomense", "Timorense", "Equatoguineana"
];

// Opciones para el selector de tipo de contrato
const contratoOptions = [
    "Tempo Completo", "Tempo Parcial", "Termo Certo", "Termo Incerto", "Recibos Verdes", "Por dia trabalhado"
];

// Opciones para la frecuencia de pago
const frequenciaPagamentoOptions = [
    "Semanal", "Quinzenal", "Mensal", "Aleatória"
];

// El componente AdicionarTrabalhadorModal ahora acepta `workerData` para edición y `onSave`,
// y la nueva prop `readOnly` para el modo de visualización.
const AdicionarTrabalhadorModal = ({ open, onClose, workerData, onSave, readOnly = false }) => {
  const theme = useTheme();

  const [formData, setFormData] = useState({
    id_trabalhador: null, // Para identificação em caso de edição
    nome_completo: '',
    data_nascimento: null,
    nacionalidade: '',
    nif: '',
    niss: '',
    numero_cartao_cidadao: '',
    pasaporte: '',
    telefone: '',
    email: '',
    morada: '',
    codigo_postal: '',
    freguesia: '',
    municipio: '',
    distrito: '',
    iban: '',
    tipo_contrato: '',
    salario_base: 0,
    frequencia_pagamento: '',
    valor_hora_extra: 0,
    subsidio_alimentacao: false,
    carta_conducao: false,
    data_entrada: null,
    data_saida: null,
    estado: true, // true para 'Ativo', false para 'Inativo'
  });

  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [alertInfo, setAlertInfo] = useState({ open: false, message: '', severity: 'success' });

  // Preencher formulário se `workerData` for fornecido (para edição ou visualização)
  useEffect(() => {
    if (open) { // Só inicializa quando o modal abre
      if (workerData) {
        setFormData({
          id_trabalhador: workerData.id_trabalhador || null,
          nome_completo: workerData.nome_completo || '',
          // Converte as datas de string para objetos dayjs se existirem
          data_nascimento: workerData.data_nascimento ? dayjs(workerData.data_nascimento) : null,
          nacionalidade: workerData.nacionalidade || '',
          nif: workerData.nif || '',
          niss: workerData.niss || '',
          numero_cartao_cidadao: workerData.numero_cartao_cidadao || '',
          pasaporte: workerData.pasaporte || '',
          telefone: workerData.telefone || '',
          email: workerData.email || '',
          morada: workerData.morada || '',
          codigo_postal: workerData.codigo_postal || '',
          freguesia: workerData.freguesia || '',
          municipio: workerData.municipio || '',
          distrito: workerData.distrito || '',
          iban: workerData.iban || '',
          tipo_contrato: workerData.tipo_contrato || '',
          salario_base: workerData.salario_base || 0,
          frequencia_pagamento: workerData.frequencia_pagamento || '',
          valor_hora_extra: workerData.valor_hora_extra || 0,
          subsidio_alimentacao: workerData.subsidio_alimentacao || false,
          carta_conducao: workerData.carta_conducao || false,
          data_entrada: workerData.data_entrada ? dayjs(workerData.data_entrada) : null,
          data_saida: workerData.data_saida ? dayjs(workerData.data_saida) : null,
          estado: workerData.estado === 'Ativo' ? true : false, // Converte 'Ativo'/'Inativo' para booleano
        });
      } else {
        // Resetar o formulário para adicionar um novo trabalhador
        setFormData({
            id_trabalhador: null,
            nome_completo: '', data_nascimento: null, nacionalidade: '', nif: '', niss: '',
            numero_cartao_cidadao: '', pasaporte: '', telefone: '', email: '', morada: '',
            codigo_postal: '', freguesia: '', municipio: '', distrito: '', iban: '',
            tipo_contrato: '', salario_base: 0, frequencia_pagamento: '', valor_hora_extra: 0,
            subsidio_alimentacao: false, carta_conducao: false, data_entrada: null, data_saida: null,
            estado: true,
        });
      }
      setErrors({}); // Limpa erros ao abrir o modal
      setIsSaving(false);
      setShowSuccessMessage(false);
      setAlertInfo({ open: false, message: '', severity: 'success' });
    }
  }, [open, workerData]);


  const municipalities = formData.distrito ? Object.keys(portugueseLocations[formData.distrito]) : [];
  const freguesias = formData.distrito && formData.municipio ? portugueseLocations[formData.distrito][formData.municipio] : [];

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
    successBackdrop: {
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

  const validateField = (name, value) => {
    let error = '';
    // Si está en modo solo lectura, no se realizan validaciones
    if (readOnly) return '';

    switch (name) {
      case 'nome_completo':
      case 'nacionalidade':
      case 'morada':
      case 'distrito':
      case 'municipio':
      case 'freguesia':
      case 'tipo_contrato':
      case 'frequencia_pagamento':
        if (!value || value === '') error = 'Este campo é obrigatório.';
        break;
      case 'data_nascimento':
      case 'data_entrada':
        if (!value) error = 'Esta data é obrigatória.';
        break;
      case 'nif':
        if (value && !/^\d{9}$/.test(value)) {
          error = 'O NIF deve ter 9 dígitos.';
        }
        break;
      case 'niss':
        if (value && !/^\d{11}$/.test(value)) {
          error = 'O NISS deve ter 11 dígitos.';
        }
        break;
      case 'numero_cartao_cidadao':
        if (value && !/^\d{8}$/.test(value)) {
          error = 'O Número do Cartão de Cidadão deve ter 8 dígitos.';
        }
        break;
      case 'pasaporte':
        // Sem validação de formato específica para passaporte, mas pode ser adicionada
        break;
      case 'telefone':
        if (!value) {
          error = 'O telefone é obrigatório.';
        } else if (!/^\d{9}$/.test(value)) {
          error = 'O telefone deve ter 9 dígitos.';
        }
        break;
      case 'email':
        if (!value) {
          error = 'O email é obrigatório.';
        } else if (!/\S+@\S+\.\S+/.test(value)) {
          error = 'Formato de email inválido.';
        }
        break;
      case 'codigo_postal':
        if (!value) {
          error = 'O código postal é obrigatório.';
        } else if (!/^\d{4}-\d{3}$/.test(value)) {
          error = 'Formato de código postal inválido (Ex: 1234-567).';
        }
        break;
      case 'iban':
        if (value && !/^[A-Z]{2}\d{23}$/.test(value)) {
          error = 'Formato de IBAN inválido (Ex: PT50...).';
        }
        break;
      case 'salario_base':
      case 'valor_hora_extra':
        if (value === '' || value < 0) {
          error = 'Valor inválido ou negativo.';
        }
        break;
      case 'data_saida':
        if (formData.tipo_contrato === 'Termo Certo' && !value) {
          error = 'A data de saída é obrigatória para contratos a Termo Certo.';
        }
        if (formData.data_entrada && value && dayjs(value).isBefore(dayjs(formData.data_entrada))) {
          error = 'A data de saída não pode ser anterior à data de entrada.';
        }
        break;
      default:
        break;
    }
    return error;
  };

  const handleChange = (event) => {
    // Si está en modo solo lectura, no permitir cambios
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
      if (name === 'tipo_contrato' && value !== 'Termo Certo') {
        newFormData.data_saida = null;
        setErrors((prevErrors) => ({ ...prevErrors, data_saida: '' }));
      }

      const error = validateField(name, value);
      setErrors((prevErrors) => ({ ...prevErrors, [name]: error }));

      return newFormData;
    });
  };

  const handleSwitchChange = (event) => {
    // Si está en modo solo lectura, no permitir cambios
    if (readOnly) return;

    const { name, checked } = event.target;
    setFormData((prevFormData) => {
      const newFormData = { ...prevFormData, [name]: checked };
      return newFormData;
    });
  };

  const handleDateChange = (name, date) => {
    // Si está en modo solo lectura, no permitir cambios
    if (readOnly) return;

    setFormData((prevFormData) => {
      const newFormData = { ...prevFormData, [name]: date };

      const error = validateField(name, date);
      setErrors((prevErrors) => ({ ...prevErrors, [name]: error }));

      return newFormData;
    });
  };

  const handleCloseAlert = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setAlertInfo({ ...alertInfo, open: false });
  };

  const handleSubmit = async () => {
    // Si está en modo solo lectura, no permitir guardar
    if (readOnly) return;

    let newErrors = {};
    let formIsValid = true;

    // Campos obrigatórios (verifique se estes nomes correspondem aos campos de `formData`)
    const mandatoryFields = [
      'nome_completo', 'data_nascimento', 'nacionalidade', 'telefone', 'email',
      'morada', 'codigo_postal', 'freguesia', 'municipio', 'distrito',
      'tipo_contrato', 'salario_base', 'frequencia_pagamento', 'valor_hora_extra',
      'data_entrada',
    ];

    mandatoryFields.forEach(name => {
        const error = validateField(name, formData[name]);
        if (error) {
            newErrors[name] = error;
            formIsValid = false;
        }
    });

    // Validação condicional para data_saida
    if (formData.tipo_contrato === 'Termo Certo') {
        const dataSaidaError = validateField('data_saida', formData.data_saida);
        if (dataSaidaError) {
            newErrors.data_saida = dataSaidaError;
            formIsValid = false;
        }
    }

    // Validação de formato para campos opcionais se tiverem valor
    const optionalFieldsWithFormat = ['nif', 'niss', 'numero_cartao_cidadao', 'pasaporte', 'iban'];
    optionalFieldsWithFormat.forEach(name => {
      if (formData[name]) {
        const error = validateField(name, formData[name]);
        if (error) {
          newErrors[name] = error;
          formIsValid = false;
        }
      }
    });

    setErrors(newErrors);

    if (formIsValid) {
      setIsSaving(true);
      setAlertInfo({ open: false, message: '', severity: 'success' });

      // Mapeamento dos nomes dos campos do formulário (camelCase)
      // para os nomes das colunas da base de dados (snake_case)
      const dataToSend = {
        id_trabalhador: formData.id_trabalhador,
        nome_completo: formData.nome_completo,
        data_nascimento: formData.data_nascimento ? formData.data_nascimento.format('YYYY-MM-DD') : null,
        nacionalidade: formData.nacionalidade,
        nif: formData.nif,
        niss: formData.niss,
        numero_cartao_cidadao: formData.numero_cartao_cidadao,
        pasaporte: formData.pasaporte,
        telefone: formData.telefone,
        email: formData.email,
        morada: formData.morada,
        codigo_postal: formData.codigo_postal,
        freguesia: formData.freguesia,
        municipio: formData.municipio,
        distrito: formData.distrito,
        iban: formData.iban,
        tipo_contrato: formData.tipo_contrato,
        salario_base: parseFloat(formData.salario_base), // Converte para número float
        frequencia_pagamento: formData.frequencia_pagamento,
        valor_hora_extra: parseFloat(formData.valor_hora_extra), // Converte para número float
        subsidio_alimentacao: formData.subsidio_alimentacao,
        carta_conducao: formData.carta_conducao,
        data_entrada: formData.data_entrada ? formData.data_entrada.format('YYYY-MM-DD') : null,
        data_saida: formData.data_saida ? formData.data_saida.format('YYYY-MM-DD') : null,
        estado: formData.estado ? 'Ativo' : 'Inativo', // Converte booleano para 'Ativo'/'Inativo'
      };

      // Chamar a função onSave passada por props (que se comunica com o backend)
      // `onSave` deve lidar com o POST/PUT e a lógica de recarregar dados.
      try {
          await onSave(dataToSend);
          onClose(true); // Fecha o modal e indica para recarregar os dados
      } catch (error) {
          // O erro já é tratado no componente pai (Trabalhadores.js)
          console.error('Erro ao guardar trabalhador (no modal):', error);
      } finally {
          setIsSaving(false);
      }

    } else {
      console.log('Formulário com erros:', newErrors);
      setAlertInfo({ open: true, message: 'Por favor, corrija os erros no formulário.', severity: 'warning' });
    }
  };

  return (
    <Dialog open={open} onClose={() => onClose(false)} fullWidth maxWidth="lg" PaperProps={{ sx: { width: '900px' } }}>
      <DialogTitle sx={{ backgroundColor: theme.palette.primary.main, color: 'white' }}>
        {readOnly ? 'Ver Detalhes do Trabalhador' : (workerData ? 'Editar Trabalhador' : 'Adicionar Novo Trabalhador')}
      </DialogTitle>

      {/* Backdrop e CircularProgress para a carga */}
      <Backdrop
        sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1, flexDirection: 'column' }}
        open={isSaving}
      >
        <CircularProgress color="primary" size={60} thickness={4} />
        <Typography sx={{ mt: 2, color: 'white' }}>Guardando trabalhador...</Typography>
      </Backdrop>

      {/* Backdrop e mensagem de sucesso grande */}
      <Backdrop
        sx={styles.successBackdrop}
        open={showSuccessMessage}
      >
        <Typography variant="h4" sx={{ color: theme.palette.primary.main }}>
          Trabalhador guardado exitosamente!
        </Typography>
      </Backdrop>

      <DialogContent dividers>
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <form onSubmit={(e) => e.preventDefault()}>

            {/* Sección: Informação Pessoal */}
            <Typography variant="h6" gutterBottom sx={styles.sectionTitle}>
              Informação Pessoal
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
                <TextField
                  fullWidth
                  label="Nome Completo"
                  name="nome_completo"
                  value={formData.nome_completo}
                  onChange={handleChange}
                  variant="outlined"
                  size="small"
                  error={!!errors.nome_completo}
                  helperText={errors.nome_completo}
                  sx={styles.truncateText}
                  disabled={readOnly} // Deshabilitado en modo solo lectura
                />
              </Grid>
              <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
                <DatePicker
                  label="Data de Nascimento"
                  value={formData.data_nascimento}
                  onChange={(date) => handleDateChange('data_nascimento', date)}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      fullWidth
                      size="small"
                      error={!!errors.data_nascimento}
                      helperText={errors.data_nascimento}
                      sx={styles.truncateText}
                    />
                  )}
                  disabled={readOnly} // Deshabilitado en modo solo lectura
                />
              </Grid>
              <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
                <FormControl fullWidth variant="outlined" size="small" error={!!errors.nacionalidade} sx={styles.truncateText} disabled={readOnly}>
                  <InputLabel id="nacionalidade-label">Nacionalidade</InputLabel>
                  <Select
                    labelId="nacionalidade-label"
                    id="nacionalidade-select"
                    label="Nacionalidade"
                    name="nacionalidade"
                    value={formData.nacionalidade}
                    onChange={handleChange}
                    disabled={readOnly} // Deshabilitado en modo solo lectura
                  >
                    <MenuItem value="">
                      <em>Nenhum</em>
                    </MenuItem>
                    {nacionalidadeOptions.map((nacionalidade) => (
                      <MenuItem key={nacionalidade} value={nacionalidade}>
                        {nacionalidade}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.nacionalidade && <Typography color="error" variant="caption">{errors.nacionalidade}</Typography>}
                </FormControl>
              </Grid>
              {/* Campos NIF, NISS, Número do Cartão de Cidadão, Passaporte (agora opcionais) */}
              <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
                <TextField
                  fullWidth
                  label="NIF"
                  name="nif"
                  value={formData.nif}
                  onChange={handleChange}
                  variant="outlined"
                  size="small"
                  placeholder="9 dígitos"
                  error={!!errors.nif}
                  helperText={errors.nif}
                  sx={styles.truncateText}
                  disabled={readOnly} // Deshabilitado en modo solo lectura
                />
              </Grid>
              <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
                <TextField
                  fullWidth
                  label="NISS"
                  name="niss"
                  value={formData.niss}
                  onChange={handleChange}
                  variant="outlined"
                  size="small"
                  placeholder="11 dígitos"
                  error={!!errors.niss}
                  helperText={errors.niss}
                  sx={styles.truncateText}
                  disabled={readOnly} // Deshabilitado en modo solo lectura
                />
              </Grid>
              <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
                <TextField
                  fullWidth
                  label="Número do Cartão de Cidadão"
                  name="numero_cartao_cidadao"
                  value={formData.numero_cartao_cidadao}
                  onChange={handleChange}
                  variant="outlined"
                  size="small"
                  placeholder="8 dígitos"
                  error={!!errors.numero_cartao_cidadao}
                  helperText={errors.numero_cartao_cidadao}
                  sx={styles.truncateText}
                  disabled={readOnly} // Deshabilitado en modo solo lectura
                />
              </Grid>
              {/* Campo Passaporte */}
              <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
                <TextField
                  fullWidth
                  label="Passaporte"
                  name="pasaporte"
                  value={formData.pasaporte}
                  onChange={handleChange}
                  variant="outlined"
                  size="small"
                  placeholder="Número do Passaporte"
                  error={!!errors.pasaporte}
                  helperText={errors.pasaporte}
                  sx={styles.truncateText}
                  disabled={readOnly} // Deshabilitado en modo solo lectura
                />
              </Grid>
              {/* Campos Telefone e Email (continuam obrigatórios) */}
              <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
                <TextField
                  fullWidth
                  label="Telefone"
                  name="telefone"
                  value={formData.telefone}
                  onChange={handleChange}
                  variant="outlined"
                  size="small"
                  placeholder="9 dígitos"
                  error={!!errors.telefone}
                  helperText={errors.telefone}
                  sx={styles.truncateText}
                  disabled={readOnly} // Deshabilitado en modo solo lectura
                />
              </Grid>
              <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
                <TextField
                  fullWidth
                  label="Email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  variant="outlined"
                  size="small"
                  error={!!errors.email}
                  helperText={errors.email}
                  sx={styles.truncateText}
                  disabled={readOnly} // Deshabilitado en modo solo lectura
                />
              </Grid>
            </Grid>

            {/* Sección: Informação de Morada */}
            <Typography variant="h6" gutterBottom sx={styles.sectionTitle}>
              Informação de Morada
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
                <TextField
                  fullWidth
                  label="Morada"
                  name="morada"
                  value={formData.morada}
                  onChange={handleChange}
                  variant="outlined"
                  size="small"
                  error={!!errors.morada}
                  helperText={errors.morada}
                  sx={styles.truncateText}
                  disabled={readOnly} // Deshabilitado en modo solo lectura
                />
              </Grid>
              <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
                <TextField
                  fullWidth
                  label="Código Postal"
                  name="codigo_postal"
                  value={formData.codigo_postal}
                  onChange={handleChange}
                  variant="outlined"
                  size="small"
                  placeholder="Ex: 1234-567"
                  error={!!errors.codigo_postal}
                  helperText={errors.codigo_postal}
                  sx={styles.truncateText}
                  disabled={readOnly} // Deshabilitado en modo solo lectura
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
                    value={formData.distrito}
                    onChange={handleChange}
                    disabled={readOnly} // Deshabilitado en modo solo lectura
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
                    value={formData.municipio}
                    onChange={handleChange}
                    disabled={!formData.distrito || readOnly} // Deshabilitado si no hay distrito o es solo lectura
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
              <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
                <FormControl fullWidth variant="outlined" size="small" error={!!errors.freguesia} sx={styles.truncateText} disabled={readOnly}>
                  <InputLabel id="freguesia-label">Freguesia</InputLabel>
                  <Select
                    labelId="freguesia-label"
                    id="freguesia-select"
                    label="Freguesia"
                    name="freguesia"
                    value={formData.freguesia}
                    onChange={handleChange}
                    disabled={!formData.municipio || readOnly} // Deshabilitado si no hay municipio o es solo lectura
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
            </Grid>

            {/* Sección: Informação Financeira e Contratual */}
            <Typography variant="h6" gutterBottom sx={styles.sectionTitle}>
              Informação Financeira e Contratual
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
                <TextField
                  fullWidth
                  label="IBAN"
                  name="iban"
                  value={formData.iban}
                  onChange={handleChange}
                  variant="outlined"
                  size="small"
                  placeholder="Ex: PT50..."
                  error={!!errors.iban}
                  helperText={errors.iban}
                  sx={styles.truncateText}
                  disabled={readOnly} // Deshabilitado en modo solo lectura
                />
              </Grid>
              <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
                <FormControl fullWidth variant="outlined" size="small" error={!!errors.tipo_contrato} disabled={readOnly}>
                  <InputLabel id="tipo-contrato-label">Contrato</InputLabel>
                  <Select
                    labelId="tipo-contrato-label"
                    id="tipo-contrato-select"
                    label="Contrato"
                    name="tipo_contrato"
                    value={formData.tipo_contrato}
                    onChange={handleChange}
                    sx={styles.truncateText}
                    disabled={readOnly} // Deshabilitado en modo solo lectura
                  >
                    <MenuItem value="">
                      <em>Nenhum</em>
                    </MenuItem>
                    {contratoOptions.map((contrato) => (
                      <MenuItem key={contrato} value={contrato}>
                        {contrato}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.tipo_contrato && <Typography color="error" variant="caption">{errors.tipo_contrato}</Typography>}
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
                <TextField
                  fullWidth
                  label="Salário Base"
                  name="salario_base"
                  type="number"
                  value={formData.salario_base}
                  onChange={handleChange}
                  variant="outlined"
                  size="small"
                  inputProps={{ min: 0, step: "0.01" }}
                  error={!!errors.salario_base}
                  helperText={errors.salario_base}
                  sx={styles.truncateText}
                  disabled={readOnly} // Deshabilitado en modo solo lectura
                />
              </Grid>
              <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
                <FormControl fullWidth variant="outlined" size="small" error={!!errors.frequencia_pagamento} disabled={readOnly}>
                  <InputLabel id="frequencia-pagamento-label">Frequência de Pagamento</InputLabel>
                  <Select
                    labelId="frequencia-pagamento-label"
                    id="frequencia-pagamento-select"
                    label="Frequência de Pagamento"
                    name="frequencia_pagamento"
                    value={formData.frequencia_pagamento}
                    onChange={handleChange}
                    sx={styles.truncateText}
                    disabled={readOnly} // Deshabilitado en modo solo lectura
                  >
                    <MenuItem value="">
                      <em>Nenhum</em>
                    </MenuItem>
                    {frequenciaPagamentoOptions.map((frequencia) => (
                      <MenuItem key={frequencia} value={frequencia}>
                        {frequencia}
                      </MenuItem>
                    ))}
                  </Select>
                  {errors.frequencia_pagamento && <Typography color="error" variant="caption">{errors.frequencia_pagamento}</Typography>}
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
                <TextField
                  fullWidth
                  label="Valor por Hora Extra"
                  name="valor_hora_extra"
                  type="number"
                  value={formData.valor_hora_extra}
                  onChange={handleChange}
                  variant="outlined"
                  size="small"
                  inputProps={{ min: 0, step: "0.01" }}
                  error={!!errors.valor_hora_extra}
                  helperText={errors.valor_hora_extra}
                  sx={styles.truncateText}
                  disabled={readOnly} // Deshabilitado en modo solo lectura
                />
              </Grid>
              <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.subsidio_alimentacao}
                      onChange={handleSwitchChange}
                      name="subsidio_alimentacao"
                      color="primary"
                      disabled={readOnly} // Deshabilitado en modo solo lectura
                    />
                  }
                  label="Subsídio de Alimentação"
                  labelPlacement="start"
                  sx={{ justifyContent: 'space-between', width: '100%', m: 0 }}
                />
              </Grid>
              <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
                <DatePicker
                  label="Data de Entrada"
                  value={formData.data_entrada}
                  onChange={(date) => handleDateChange('data_entrada', date)}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      fullWidth
                      size="small"
                      error={!!errors.data_entrada}
                      helperText={errors.data_entrada}
                      sx={styles.truncateText}
                    />
                  )}
                  disabled={readOnly} // Deshabilitado en modo solo lectura
                />
              </Grid>
              <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
                <DatePicker
                  label="Data de Saída"
                  value={formData.data_saida}
                  onChange={(date) => handleDateChange('data_saida', date)}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      fullWidth
                      size="small"
                      error={!!errors.data_saida}
                      helperText={errors.data_saida}
                      sx={styles.truncateText}
                    />
                  )}
                  disabled={formData.tipo_contrato !== 'Termo Certo' || readOnly} // Solo habilitado para "Termo Certo" y no en solo lectura
                />
              </Grid>
              <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.carta_conducao}
                      onChange={handleSwitchChange}
                      name="carta_conducao"
                      color="primary"
                      disabled={readOnly} // Deshabilitado en modo solo lectura
                    />
                  }
                  label="Carta de Condução"
                  labelPlacement="start"
                  sx={{ justifyContent: 'space-between', width: '100%', m: 0 }}
                />
              </Grid>
            </Grid>

            {/* Sección: Status */}
            <Typography variant="h6" gutterBottom sx={styles.sectionTitle}>
              Informação de Status
            </Typography>
            <Grid item xs={12} sm={4} sx={styles.fixedWidthGridItem}>
              <FormControl component="fieldset" fullWidth disabled={readOnly}>
                <FormLabel component="legend">Estado</FormLabel>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.estado}
                      onChange={handleSwitchChange}
                      name="estado"
                      color="primary"
                      disabled={readOnly} // Deshabilitado en modo solo lectura
                    />
                  }
                  label={formData.estado ? 'Ativo' : 'Inativo'}
                  labelPlacement="end"
                  sx={{ justifyContent: 'flex-start', m: 0 }}
                />
              </FormControl>
            </Grid>
          </form>
        </LocalizationProvider>
      </DialogContent>

      <DialogActions sx={{ p: 3, display: 'flex', justifyContent: 'space-between' }}>
        <Button onClick={() => onClose(false)} variant="outlined" color="primary" disabled={isSaving}>
          {readOnly ? 'Cerrar' : 'Cancelar'} {/* Cambia el texto del botón si es solo lectura */}
        </Button>
        {!readOnly && ( // Oculta el botón "Guardar" si está en modo solo lectura
          <Button onClick={handleSubmit} variant="contained" sx={styles.modalSaveButton} disabled={isSaving}>
            {isSaving ? <CircularProgress size={24} color="inherit" /> : (workerData ? 'Guardar Alterações' : 'Guardar Trabalhador')}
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

export default AdicionarTrabalhadorModal;
