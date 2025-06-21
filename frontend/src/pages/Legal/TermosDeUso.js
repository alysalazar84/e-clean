// src/pages/Legal/TermosDeUso.js

import React from 'react';
import { Typography, Container, Link } from '@mui/material'; // 'Box' ha sido eliminado de aquí

function TermosDeUso() {
  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4, p: 3, bgcolor: 'background.paper', borderRadius: 2, boxShadow: 1 }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ color: 'primary.main', fontWeight: 'bold' }}>
        Termos de Uso
      </Typography>
      <Typography variant="body1" paragraph>
        Bem-vindo à Esteticlean. Ao aceder ou utilizar a nossa aplicação e serviços, concorda em cumprir e ficar vinculado(a) aos presentes Termos de Uso. Por favor, leia-os atentamente.
      </Typography>

      <Typography variant="h5" component="h2" gutterBottom sx={{ mt: 3, color: 'primary.dark' }}>
        1. Aceitação dos Termos
      </Typography>
      <Typography variant="body1" paragraph>
        Ao utilizar a aplicação Esteticlean, o utilizador declara ter lido, compreendido e aceite estes Termos de Uso. Se não concordar com qualquer parte destes termos, não deverá utilizar a aplicação.
      </Typography>

      <Typography variant="h5" component="h2" gutterBottom sx={{ mt: 3, color: 'primary.dark' }}>
        2. Alterações aos Termos
      </Typography>
      <Typography variant="body1" paragraph>
        Reservamo-nos o direito de modificar estes Termos de Uso a qualquer momento. Quaisquer alterações serão efetivas imediatamente após a sua publicação na aplicação. A sua utilização continuada da aplicação após a publicação de alterações constitui a sua aceitação dessas alterações.
      </Typography>

      <Typography variant="h5" component="h2" gutterBottom sx={{ mt: 3, color: 'primary.dark' }}>
        3. Uso da Aplicação
      </Typography>
      <Typography variant="body1" paragraph>
        A aplicação Esteticlean é fornecida para o seu uso pessoal e comercial interno, relacionado com os serviços oferecidos. Concorda em não utilizar a aplicação para quaisquer fins ilegais ou não autorizados.
      </Typography>
      <Typography variant="body1" paragraph>
        É responsável por manter a confidencialidade da sua conta e palavra-passe e por restringir o acesso ao seu dispositivo, aceitando a responsabilidade por todas as atividades que ocorram sob a sua conta ou palavra-passe.
      </Typography>

      <Typography variant="h5" component="h2" gutterBottom sx={{ mt: 3, color: 'primary.dark' }}>
        4. Propriedade Intelectual
      </Typography>
      <Typography variant="body1" paragraph>
        Todo o conteúdo presente na aplicação, incluindo, mas não se limitando a textos, gráficos, logótipos, ícones, imagens, clips de áudio, downloads digitais, compilações de dados e software, é propriedade da Esteticlean ou dos seus fornecedores de conteúdo e está protegido pelas leis de direitos de autor portuguesas e internacionais.
      </Typography>

      <Typography variant="h5" component="h2" gutterBottom sx={{ mt: 3, color: 'primary.dark' }}>
        5. Limitação de Responsabilidade
      </Typography>
      <Typography variant="body1" paragraph>
        A Esteticlean não será responsável por quaisquer danos diretos, indiretos, incidentais, consequenciais ou punitivos resultantes da sua utilização ou incapacidade de utilizar a aplicação, ou de quaisquer erros ou omissões no conteúdo.
      </Typography>

      <Typography variant="h5" component="h2" gutterBottom sx={{ mt: 3, color: 'primary.dark' }}>
        6. Lei Aplicável e Jurisdição
      </Typography>
      <Typography variant="body1" paragraph>
        Estes Termos de Uso são regidos e interpretados de acordo com as leis de Portugal. Qualquer litígio resultante ou relacionado com estes Termos de Uso será submetido à jurisdição exclusiva dos tribunais de Portugal.
      </Typography>

      <Typography variant="h5" component="h2" gutterBottom sx={{ mt: 3, color: 'primary.dark' }}>
        7. Contacto
      </Typography>
      <Typography variant="body1" paragraph>
        Se tiver alguma questão sobre estes Termos de Uso, por favor contacte-nos através de: <Link href="mailto:geral@esteticlean.com" color="primary">geral@esteticlean.com</Link>.
      </Typography>

      <Typography variant="body2" color="text.secondary" sx={{ mt: 4, textAlign: 'center' }}>
        Última atualização: {new Date().toLocaleDateString('pt-PT')}
      </Typography>
    </Container>
  );
}

export default TermosDeUso;
