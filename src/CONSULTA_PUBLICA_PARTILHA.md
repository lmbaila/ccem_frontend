# 📱 Consulta Pública e Partilha de Eventos

## Visão Geral

O sistema de gestão de eventos do Standard Bank agora inclui uma funcionalidade de **consulta pública** que permite a utilizadores sem acesso ao sistema pesquisar eventos pelo código e partilhar informações através do Telegram ou Microsoft Teams.

## 🔍 Como Acessar a Consulta Pública

1. Na página de login, clique no botão **"Consultar Estado de Evento"**
2. Digite o código do evento (ex: A1B2C3D4, E5F6G7H8, etc.)
3. Clique em **"Pesquisar"**

## 📊 Informações Disponíveis

Ao pesquisar um evento, o utilizador terá acesso a:

- **Código do Evento** - Identificador único
- **Resumo** - Descrição breve do incidente
- **Estado Atual** - Aberto, Em Progresso, Resolvido ou Encerrado
- **Prioridade** - CRITICAL, HIGH, MEDIUM ou LOW
- **Descrição Detalhada** - Informação completa sobre o incidente
- **Ticket Associado** - Número do ticket (se aplicável)
- **Dashboard de Origem** - Sistema de monitoramento que detectou o evento
- **Serviços Impactados** - Lista de serviços afetados com:
  - Hora de início do impacto
  - Hora de restauração (quando aplicável)
- **Técnicos Responsáveis** - Equipa atribuída ao evento
- **Timeline de Feedbacks** - Todas as atualizações ordenadas da mais recente à mais antiga
- **Datas** - Criação e última atualização do evento

## 📤 Funcionalidades de Partilha

### 1. Pré-visualizar Mensagem
- Clique no botão **"Pré-visualizar"**
- Veja exatamente como a mensagem será formatada
- Escolha a plataforma de partilha diretamente do diálogo

### 2. Partilhar no Telegram
- Clique no botão **"Telegram"**
- Abre automaticamente o Telegram com a mensagem pré-formatada
- Escolha o contacto ou grupo para partilhar

### 3. Copiar para Teams
- Clique no botão **"Teams"**
- A mensagem formatada é copiada para a área de transferência
- Cole diretamente numa conversa do Microsoft Teams

### 4. Copiar Informação
- Clique no botão **"Copiar"**
- Copia a mensagem completa para qualquer uso

## 📝 Formato da Mensagem

A mensagem partilhada inclui:

```
🏦 *Standard Bank - Atualização de Evento*

📋 *Código:* [CÓDIGO]
📌 *Resumo:* [RESUMO]
⚡ *Estado:* [ESTADO]
🎯 *Prioridade:* [PRIORIDADE]
🎫 *Ticket:* [TICKET]

📝 *Descrição:*
[DESCRIÇÃO COMPLETA]

🔧 *Serviços Impactados:*
🟢 1. [SERVIÇO RESTAURADO]
   • Início: [DATA/HORA]
   • Restauração: [DATA/HORA]
🔴 2. [SERVIÇO NÃO RESTAURADO]
   • Início: [DATA/HORA]
   • Restauração: Pendente

💬 *Última Atualização:*
[FEEDBACK MAIS RECENTE]
_Por [AUTOR] em [DATA/HORA]_

📅 *Criado em:* [DATA/HORA]

_Para mais detalhes, consulte o código [CÓDIGO] no sistema_
```

### 🎨 Ícones e Indicadores Visuais

A mensagem utiliza ícones para facilitar a compreensão rápida do status:

#### Estado do Evento
- ✅ **Resolvido/Encerrado** - Evento concluído
- 🔄 **Em Progresso** - Equipa trabalhando na resolução
- 🔴 **Aberto** - Aguardando atendimento

#### Prioridade
- 🚨 **CRITICAL** - Prioridade crítica
- ⚠️ **HIGH** - Prioridade alta
- 📊 **MEDIUM** - Prioridade média
- ℹ️ **LOW** - Prioridade baixa

#### Status dos Serviços
- 🟢 **Verde** - Serviço já foi restaurado
- 🔴 **Vermelho** - Serviço ainda não foi restaurado (Pendente)

Esta codificação visual permite que os utilizadores identifiquem rapidamente o estado de cada serviço impactado sem precisar ler toda a mensagem.

## 🔐 Segurança e Privacidade

- ✅ Não requer autenticação para consulta
- ✅ Apenas informações de eventos são expostas
- ✅ Nenhum dado sensível de utilizadores é partilhado
- ✅ Código do evento é necessário para acesso
- ✅ Sistema funciona em modo offline com dados mockados

## 💡 Casos de Uso

### Para Clientes/Utilizadores Finais
- Consultar o estado de incidentes que afetam serviços
- Receber atualizações sobre a resolução de problemas
- Partilhar informações sobre indisponibilidades

### Para Equipas de Comunicação
- Partilhar atualizações oficiais em canais de comunicação
- Manter stakeholders informados sobre incidentes
- Documentar timeline de eventos para relatórios

### Para Gestão
- Acompanhar incidentes críticos em tempo real
- Partilhar status com equipas executivas
- Manter registro de comunicações sobre incidentes

## 🧪 Códigos de Teste

Para testar a funcionalidade, use os seguintes códigos de eventos de demonstração:

- **A1B2C3D4** - Lentidão no Internet Banking (Resolvido - todos os serviços restaurados 🟢)
- **E5F6G7H8** - Falha na comunicação com ATMs (Em Progresso - serviços parcialmente restaurados 🟢🔴)
- **I9J0K1L2** - Erro no processamento de cartões (Resolvido - todos os serviços restaurados 🟢)
- **Y5Z6A7B8** - Falha múltipla em serviços bancários (Em Progresso - alguns serviços ainda pendentes 🔴)
- **C9D0E1F2** - Erro no processamento de empréstimos (Aberto - aguardando restauração 🔴)
- **A3B4C5D6** - Falha na sincronização de dados (Aberto - CRÍTICO, múltiplos serviços afetados 🔴)

### 📋 Exemplo de Mensagem Completa

Ao pesquisar o código **Y5Z6A7B8**, a mensagem de partilha será:

```
🏦 *Standard Bank - Atualização de Evento*

📋 *Código:* Y5Z6A7B8
📌 *Resumo:* Falha múltipla em serviços bancários
🔄 *Estado:* Em Progresso
🚨 *Prioridade:* CRITICAL
🎫 *Ticket:* INC-2025-004

📝 *Descrição:*
Falha detectada em múltiplos serviços bancários críticos. 
Equipa técnica trabalhando na resolução.

🔧 *Serviços Impactados:*
🟢 1. Internet Banking
   • Início: 01/11/2025 08:15
   • Restauração: 01/11/2025 10:30
🟢 2. Mobile Banking
   • Início: 01/11/2025 08:20
   • Restauração: 01/11/2025 11:00
🔴 3. Sistema de Pagamentos
   • Início: 01/11/2025 08:25
   • Restauração: Pendente
🔴 4. Cartões de Crédito
   • Início: 01/11/2025 09:00
   • Restauração: Pendente

💬 *Última Atualização:*
Mobile Banking restaurado. Continuamos a trabalhar nos sistemas de pagamento e cartões.
_Por João Silva em 01/11/2025 11:30_

📅 *Criado em:* 01/11/2025 08:15

_Para mais detalhes, consulte o código Y5Z6A7B8 no sistema_
```

**Análise Visual Rápida:**
- 🔄 Evento ainda em progresso
- 🚨 Prioridade crítica - requer atenção urgente
- 🟢🟢 Dois serviços já restaurados (Internet e Mobile Banking)
- 🔴🔴 Dois serviços ainda pendentes de restauração (Pagamentos e Cartões)
- ⏱️ Tempo de resolução parcial: ~3 horas para os primeiros serviços

### 💡 Benefícios da Codificação Visual

A utilização de ícones coloridos nos serviços impactados oferece várias vantagens:

1. **Identificação Rápida** - Num relance, é possível ver quantos serviços foram restaurados vs. pendentes
2. **Comunicação Clara** - Stakeholders não-técnicos compreendem facilmente o status
3. **Tomada de Decisão** - Gestores podem priorizar ações baseando-se no status visual
4. **Acompanhamento de Progresso** - Facilita ver a evolução da resolução ao longo do tempo
5. **Redução de Perguntas** - Status claro reduz necessidade de esclarecimentos adicionais

#### Exemplos de Uso:

**Cenário 1 - Evento Totalmente Resolvido:**
```
🔧 *Serviços Impactados:*
🟢 1. Internet Banking - Restaurado
🟢 2. Mobile Banking - Restaurado
🟢 3. ATM Network - Restaurado
```
→ Todos os ícones verdes = Situação normalizada ✅

**Cenário 2 - Evento Parcialmente Resolvido:**
```
🔧 *Serviços Impactados:*
🟢 1. Internet Banking - Restaurado
🔴 2. Mobile Banking - Pendente
🔴 3. ATM Network - Pendente
```
→ Mix de ícones = Resolução em andamento 🔄

**Cenário 3 - Evento Recém-Criado:**
```
🔧 *Serviços Impactados:*
🔴 1. Internet Banking - Pendente
🔴 2. Mobile Banking - Pendente
🔴 3. ATM Network - Pendente
```
→ Todos os ícones vermelhos = Situação crítica 🚨

## 🎨 Design e UX

- Interface consistente com as cores corporativas do Standard Bank
- Design responsivo para mobile e desktop
- Feedback visual claro sobre ações do utilizador
- Mensagens de confirmação para todas as ações
- Navegação intuitiva de volta para o login

## 📱 Compatibilidade

### Telegram
- ✅ Desktop (Windows, macOS, Linux)
- ✅ Mobile (iOS, Android)
- ✅ Web (Telegram Web)

### Microsoft Teams
- ✅ Desktop (Windows, macOS)
- ✅ Mobile (iOS, Android)
- ✅ Web (Teams Web)
- ℹ️ Utiliza clipboard - Cole a mensagem manualmente

## 🔄 Modo Offline

O sistema funciona completamente em modo offline:
- Dados mockados mantidos em memória
- Busca por código funciona localmente
- Todas as funcionalidades de partilha disponíveis
- Mensagens indicam claramente quando em modo offline

## 📞 Suporte

Para questões ou problemas relacionados à consulta pública:
1. Verifique se o código do evento está correto
2. Confirme que o evento existe no sistema
3. Tente limpar o cache do navegador
4. Entre em contacto com o suporte técnico

## 🎯 Dicas de Uso por Público

### Para Clientes Finais
- **Ao receber um código de evento:** Pesquise imediatamente para ver o status atual
- **Partilhe a informação:** Use o botão "Copiar" para enviar por email ou WhatsApp
- **Verifique os ícones:** 🟢 = seu serviço voltou, 🔴 = ainda aguardando

### Para Equipas de Suporte
- **Comunicação Proativa:** Use "Telegram" ou "Teams" para atualizar grupos de suporte
- **Pré-visualize antes de partilhar:** Confirme que a informação está correta
- **Destaque os serviços críticos:** Mencione especialmente os serviços ainda 🔴

### Para Gestão e Comunicação
- **Status Executivo:** Use a pré-visualização para criar relatórios executivos
- **Timeline de Resolução:** Combine informações de múltiplas consultas para ver progresso
- **Comunicados Oficiais:** Adapte a mensagem formatada para comunicados externos

### Para Equipas Técnicas
- **Verificação Rápida:** Consulte eventos durante troubleshooting
- **Documentação:** Copie a informação para tickets ou relatórios técnicos
- **Handoff:** Partilhe no Teams ao passar casos para outras equipas

## ⚡ Atalhos e Truques

1. **Copiar Código Rapidamente:** Selecione o código no resultado e Ctrl+C
2. **Múltiplas Consultas:** Abra em múltiplas abas para comparar eventos
3. **Partilha Rápida:** Pré-visualize uma vez, depois use os botões diretos
4. **Formato Móvel:** Funciona perfeitamente em smartphones para consultas em campo

---

**Última atualização:** 08/11/2025
**Versão:** 1.1 - Adicionada codificação visual de status dos serviços
