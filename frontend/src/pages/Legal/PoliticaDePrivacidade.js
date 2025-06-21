// src/pages/Legal/PoliticaDePrivacidade.js (ou components/Legal/PoliticaDePrivacidade.js)

import React from 'react';
import { Box, Typography, Container, Link } from '@mui/material';

function PoliticaDePrivacidade() {
  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4, p: 3, bgcolor: 'background.paper', borderRadius: 2, boxShadow: 1 }}>
      <Typography variant="h4" component="h1" gutterBottom sx={{ color: 'primary.main', fontWeight: 'bold' }}>
        Política de Privacidade
      </Typography>
      <Typography variant="body1" paragraph>
        A sua privacidade é de extrema importância para a Esteticlean. Esta Política de Privacidade descreve como recolhemos, usamos e protegemos as suas informações pessoais quando utiliza a nossa aplicação e serviços.
      </Typography>
      <Typography variant="body1" paragraph>
        Estamos empenhados em proteger a sua privacidade e em cumprir o Regulamento Geral sobre a Proteção de Dados (RGPD) da União Europeia e a legislação portuguesa aplicável.
      </Typography>

      <Typography variant="h5" component="h2" gutterBottom sx={{ mt: 3, color: 'primary.dark' }}>
        1. Recolha de Informações
      </Typography>
      <Typography variant="body1" paragraph>
        Recolhemos informações para fornecer e melhorar os nossos serviços. Os tipos de informações que podemos recolher incluem:
      </Typography>
      <Box component="ul" sx={{ ml: 2 }}>
        <Typography component="li" variant="body1" paragraph>
          **Informações Fornecidas por Si:** Nome, endereço de email, número de telefone, morada, informações de pagamento, e quaisquer outros dados que nos forneça diretamente através da utilização dos nossos formulários ou interações.
        </Typography>
        <Typography component="li" variant="body1" paragraph>
          **Informações de Uso:** Dados sobre como acede e utiliza a nossa aplicação, incluindo o seu endereço IP, tipo de dispositivo, sistema operativo, tipo de navegador, páginas visitadas, tempo gasto na aplicação, e dados de diagnóstico.
        </Typography>
      </Box>

      <Typography variant="h5" component="h2" gutterBottom sx={{ mt: 3, color: 'primary.dark' }}>
        2. Uso das Informações
      </Typography>
      <Typography variant="body1" paragraph>
        Utilizamos as informações recolhidas para diversos fins, incluindo:
      </Typography>
      <Box component="ul" sx={{ ml: 2 }}>
        <Typography component="li" variant="body1" paragraph>
          Para fornecer, operar e manter a nossa aplicação e serviços.
        </Typography>
        <Typography component="li" variant="body1" paragraph>
          Para melhorar, personalizar e expandir a nossa aplicação.
        </Typography>
        <Typography component="li" variant="body1" paragraph>
          Para compreender e analisar como utiliza a nossa aplicação.
        </Typography>
        <Typography component="li" variant="body1" paragraph>
          Para desenvolver novos produtos, serviços, recursos e funcionalidades.
        </Typography>
        <Typography component="li" variant="body1" paragraph>
          Para comunicar consigo, diretamente ou através de um dos nossos parceiros, incluindo para atendimento ao cliente, para fornecer atualizações e outras informações relacionadas com a aplicação, e para fins de marketing e promocionais.
        </Typography>
        <Typography component="li" variant="body1" paragraph>
          Para detetar e prevenir fraudes.
        </Typography>
      </Box>

      <Typography variant="h5" component="h2" gutterBottom sx={{ mt: 3, color: 'primary.dark' }}>
        3. Partilha de Informações
      </Typography>
      <Typography variant="body1" paragraph>
        Não vendemos, trocamos ou alugamos as suas informações de identificação pessoal a terceiros. Podemos partilhar informações agregadas e anónimas para fins de análise ou marketing.
      </Typography>
      <Typography variant="body1" paragraph>
        Podemos partilhar as suas informações pessoais com terceiros apenas nas seguintes circunstâncias:
      </Typography>
      <Box component="ul" sx={{ ml: 2 }}>
        <Typography component="li" variant="body1" paragraph>
          Com o seu consentimento.
        </Typography>
        <Typography component="li" variant="body1" paragraph>
          Para cumprir uma obrigação legal.
        </Typography>
        <Typography component="li" variant="body1" paragraph>
          Com prestadores de serviços que nos ajudam a operar o nosso negócio, sujeitos a acordos de confidencialidade.
        </Typography>
      </Box>

      <Typography variant="h5" component="h2" gutterBottom sx={{ mt: 3, color: 'primary.dark' }}>
        4. Segurança dos Dados
      </Typography>
      <Typography variant="body1" paragraph>
        Implementamos medidas de segurança técnicas e organizacionais adequadas para proteger as suas informações pessoais contra acesso não autorizado, alteração, divulgação ou destruição. No entanto, nenhum método de transmissão pela Internet ou de armazenamento eletrónico é 100% seguro.
      </Typography>

      <Typography variant="h5" component="h2" gutterBottom sx={{ mt: 3, color: 'primary.dark' }}>
        5. Os Seus Direitos (RGPD)
      </Typography>
      <Typography variant="body1" paragraph>
        De acordo com o RGPD, tem direitos relativamente aos seus dados pessoais, incluindo:
      </Typography>
      <Box component="ul" sx={{ ml: 2 }}>
        <Typography component="li" variant="body1" paragraph>
          **Direito de Acesso:** Solicitar uma cópia dos seus dados pessoais que detemos.
        </Typography>
        <Typography component="li" variant="body1" paragraph>
          **Direito de Retificação:** Solicitar a correção de dados incompletos ou imprecisos.
        </Typography>
        <Typography component="li" variant="body1" paragraph>
          **Direito ao Apagamento ("Direito a Ser Esquecido"):** Solicitar que eliminemos os seus dados pessoais sob certas condições.
        </Typography>
        <Typography component="li" variant="body1" paragraph>
          **Direito à Limitação do Tratamento:** Solicitar que restrinjamos o tratamento dos seus dados pessoais sob certas condições.
        </Typography>
        <Typography component="li" variant="body1" paragraph>
          **Direito à Portabilidade dos Dados:** Solicitar a transferência dos dados que recolhemos para outra organização ou diretamente para si, sob certas condições.
        </Typography>
        <Typography component="li" variant="body1" paragraph>
          **Direito de Oposição:** Opor-se ao tratamento dos seus dados pessoais, sob certas condições.
        </Typography>
      </Box>
      <Typography variant="body1" paragraph>
        Para exercer qualquer um destes direitos, por favor contacte-nos.
      </Typography>

      <Typography variant="h5" component="h2" gutterBottom sx={{ mt: 3, color: 'primary.dark' }}>
        6. Alterações a Esta Política de Privacidade
      </Typography>
      <Typography variant="body1" paragraph>
        Podemos atualizar a nossa Política de Privacidade periodicamente. Iremos notificá-lo(a) de quaisquer alterações, publicando a nova Política de Privacidade nesta página. Aconselhamos a rever esta Política de Privacidade periodicamente para quaisquer alterações.
      </Typography>

      <Typography variant="h5" component="h2" gutterBottom sx={{ mt: 3, color: 'primary.dark' }}>
        7. Contacto
      </Typography>
      <Typography variant="body1" paragraph>
        Se tiver alguma questão sobre esta Política de Privacidade, por favor contacte-nos através de: <Link href="mailto:geral@esteticlean.com" color="primary">geral@esteticlean.com</Link>.
      </Typography>

      <Typography variant="body2" color="text.secondary" sx={{ mt: 4, textAlign: 'center' }}>
        Última atualização: {new Date().toLocaleDateString('pt-PT')}
      </Typography>
    </Container>
  );
}

export default PoliticaDePrivacidade;
