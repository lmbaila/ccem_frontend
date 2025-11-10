# 📤 Partilha de Detalhes de Evento

## 📋 Visão Geral

A página de detalhes de evento agora inclui botões de ação rápida para partilhar as informações completas do evento através do **Telegram**, **Microsoft Teams**, ou simplesmente **copiar** o texto formatado para uso em outros canais.

## 🎯 Funcionalidades

### Botões de Ação

Na parte superior da página de detalhes do evento, ao lado do botão "Editar Evento", existem três novos botões:

1. **📱 Telegram** - Abre o Telegram com a mensagem pré-formatada
2. **💬 Teams** - Copia a mensagem formatada para colar no Teams
3. **📋 Copiar** - Copia o texto formatado para a área de transferência

## 🔧 Como Usar

### 1. Partilhar no Telegram

1. Na página de detalhes do evento, clique no botão **"Telegram"**
2. O sistema irá:
   - Formatar automaticamente todos os detalhes do evento
   - Abrir o Telegram (web ou app)
   - Preparar a mensagem para partilha
3. Escolha o contato ou grupo onde deseja partilhar
4. Envie a mensagem

**Exemplo de uso:**
- Partilhar atualizações críticas com a equipa técnica
- Notificar stakeholders sobre eventos importantes
- Comunicar resolução de incidentes

### 2. Partilhar no Teams

1. Na página de detalhes do evento, clique no botão **"Teams"**
2. O sistema irá:
   - Formatar automaticamente todos os detalhes do evento
   - Copiar a mensagem para a área de transferência
   - Mostrar notificação de sucesso
3. Abra o Microsoft Teams
4. Cole (Ctrl+V / Cmd+V) a mensagem no canal desejado
5. Envie a mensagem

**Por que não abre o Teams automaticamente?**
O Teams não possui um deep link universal para partilha de mensagens como o Telegram. Por isso, copiamos a mensagem formatada para facilitar o processo.

### 3. Copiar Informação

1. Na página de detalhes do evento, clique no botão **"Copiar"**
2. O sistema irá:
   - Formatar automaticamente todos os detalhes do evento
   - Copiar a mensagem para a área de transferência
   - Mostrar notificação de sucesso
3. Cole onde desejar (email, documentos, chat, etc.)

**Exemplo de uso:**
- Enviar por email para parceiros externos
- Incluir em relatórios de incidentes
- Documentar em sistemas de tickets
- Partilhar em canais internos da organização

## 📝 Formato da Mensagem

A mensagem gerada inclui automaticamente:

### Informações Básicas
- 🏦 **Cabeçalho** - Standard Bank - Atualização de Evento
- 📋 **Código do Evento** - Ex: A1B2C3D4
- 📌 **Resumo** - Título do evento
- ✅/🔄/🔴 **Estado** - Visual com emoji
- 🚨/⚠️/📊/ℹ️ **Prioridade** - Com ícone apropriado
- 🎫 **Ticket** - Número do ticket (se existir)

### Detalhes
- 📝 **Descrição** - Descrição completa do evento
- 🔧 **Serviços Impactados** - Lista com ícones de status:
  - 🟢 Serviço restaurado
  - 🔴 Serviço ainda impactado
  - Horários de início e restauração individuais

### Atualizações
- 💬 **Última Atualização** - Último feedback registado
  - Texto do feedback
  - Autor e data/hora

### Metadados
- 📅 **Data de Criação** - Quando o evento foi criado
- 📌 **Nota Final** - Instrução para consultar o código no sistema

## 🎨 Exemplo de Mensagem Gerada

```
🏦 *Standard Bank - Atualização de Evento*

📋 *Código:* A1B2C3D4
📌 *Resumo:* Lentidão no Internet Banking
🔄 *Estado:* Em Progresso
🚨 *Prioridade:* CRITICAL
🎫 *Ticket:* INC-2025-001

📝 *Descrição:*
Clientes reportando lentidão significativa no acesso ao Internet Banking. Equipa investigando causa raiz.

🔧 *Serviços Impactados:*
🔴 1. Internet Banking
   • Início: 09/11/2025 09:30
   • Restauração: Pendente
🟢 2. Mobile Banking
   • Início: 09/11/2025 09:30
   • Restauração: 09/11/2025 10:15

💬 *Última Atualização:*
Identificado problema em servidor de aplicação. Equipa a trabalhar na solução.
_Por João Silva em 09/11/2025 10:00_

📅 *Criado em:* 09/11/2025 09:30

_Para mais detalhes, consulte o código A1B2C3D4 no sistema_
```

## 🎯 Casos de Uso

### Cenário 1: Incidente Crítico
**Situação:** Falha crítica afeta múltiplos serviços

**Ação:**
1. Aceder aos detalhes do evento
2. Clicar em "Telegram"
3. Partilhar no grupo da equipa técnica
4. Todos recebem notificação instantânea com todos os detalhes

**Benefício:** Comunicação rápida e completa em situações urgentes

---

### Cenário 2: Atualização para Gestão
**Situação:** Necessário reportar status à gestão

**Ação:**
1. Aceder aos detalhes do evento
2. Clicar em "Teams"
3. Colar no canal de gestão
4. Mensagem profissional com formatação consistente

**Benefício:** Relatórios padronizados e profissionais

---

### Cenário 3: Documentação de Incidente
**Situação:** Criar relatório pós-incidente

**Ação:**
1. Aceder aos detalhes do evento
2. Clicar em "Copiar"
3. Colar em documento Word/email
4. Ajustar formatação se necessário

**Benefício:** Base completa para documentação

---

### Cenário 4: Notificação de Resolução
**Situação:** Evento resolvido, comunicar a todos

**Ação:**
1. Aceder aos detalhes do evento (já resolvido)
2. Ver que todos os serviços estão 🟢 restaurados
3. Partilhar via Telegram ou Teams
4. Stakeholders veem claramente a resolução

**Benefício:** Comunicação clara de resolução com métricas

## 🔐 Segurança e Privacidade

### ✅ O que é Partilhado
- Código público do evento (ex: A1B2C3D4)
- Informações de negócio do evento
- Status de serviços
- Feedbacks registados
- Datas e horários

### ❌ O que NÃO é Partilhado
- IDs internos do banco de dados
- Informações sensíveis de utilizadores
- Dados técnicos internos do sistema
- Credenciais ou tokens

### 🛡️ Recomendações de Uso

1. **Canais Apropriados**
   - Use apenas em canais oficiais da organização
   - Verifique quem tem acesso ao canal
   - Evite partilhar em grupos públicos

2. **Informação Sensível**
   - Revise a informação antes de partilhar
   - Considere editar eventos críticos antes de partilhar
   - Use o botão "Copiar" se precisar remover partes

3. **Compliance**
   - Siga políticas de comunicação da organização
   - Mantenha logs de comunicações críticas
   - Documente partilhas externas importantes

## 💡 Dicas e Truques

### Personalização da Mensagem
1. Clique em "Copiar"
2. Cole em editor de texto
3. Edite conforme necessário
4. Partilhe a versão personalizada

### Partilha Seletiva
**Cenário:** Só quer partilhar alguns serviços

**Solução:**
1. Copie a mensagem
2. Edite removendo serviços não relevantes
3. Partilhe a versão editada

### Múltiplos Canais
**Cenário:** Precisa partilhar em vários lugares

**Solução:**
1. Use "Copiar" uma vez
2. Cole em todos os canais necessários
3. Evita abrir múltiplos diálogos

### Histórico de Partilhas
**Dica:** O sistema copia para clipboard, então:
- Use Ctrl+V múltiplas vezes sem re-copiar
- Guarde em documento para referência futura
- Use como template para relatórios

## 🚀 Atalhos de Teclado

Enquanto na página de detalhes:

| Ação | Descrição |
|------|-----------|
| Botões visíveis | Sempre acessíveis no topo da página |
| Copiar tradicional | Ctrl+C funciona no texto selecionado |
| Colar | Ctrl+V cola a última mensagem copiada |

## 📱 Responsividade

### Desktop
- Todos os botões visíveis lado a lado
- Layout horizontal otimizado

### Tablet
- Botões em linha com quebra se necessário
- Ícones e texto sempre visíveis

### Mobile
- Botões empilhados verticalmente
- Ícones mantidos para clareza
- Touch-friendly (alvos grandes)

## 🔄 Diferença vs Consulta Pública

### Página de Detalhes (Esta Feature)
- ✅ Acesso autenticado
- ✅ Inclui último feedback automaticamente
- ✅ Mais informações técnicas
- ✅ Integrado no fluxo de trabalho interno

### Consulta Pública
- 🌐 Acesso sem autenticação
- 🔍 Busca por código
- 👥 Orientado para clientes externos
- 📊 Vista mais geral

**Quando usar cada uma:**
- **Detalhes:** Comunicação interna entre equipas
- **Pública:** Partilhar com clientes ou stakeholders externos

## 📊 Métricas e Feedback

### Informações Incluídas Automaticamente

✅ **Sempre Incluído:**
- Código do evento
- Resumo e descrição
- Estado e prioridade
- Serviços impactados com status
- Data de criação

✅ **Se Existir:**
- Número de ticket
- Técnicos responsáveis
- Último feedback
- Horários de restauração

❌ **Nunca Incluído:**
- IDs internos
- Informações de usuários
- Dados técnicos sensíveis

## 🎓 Boas Práticas

### 1. Timing
- Partilhe após atualizações importantes
- Não spamme com cada pequena mudança
- Consolide informações antes de partilhar

### 2. Contexto
- Adicione contexto ao partilhar
- Ex: "Atualização: problema resolvido ✅"
- Use mensagens adicionais se necessário

### 3. Audiência
- **Telegram** - Equipa técnica, comunicação rápida
- **Teams** - Gestão, comunicação formal
- **Copiar** - Relatórios, documentação, email

### 4. Follow-up
- Partilhe status inicial
- Atualize durante progresso
- Confirme resolução final

## 🐛 Resolução de Problemas

### Problema: Telegram não abre
**Solução:** 
- Verifique se tem Telegram instalado
- Tente usar Telegram Web
- Use botão "Copiar" como alternativa

### Problema: Formatação estranha no Teams
**Solução:**
- Teams pode não suportar todos os emojis
- Use "Copiar" e formate manualmente se necessário
- A informação permanece completa

### Problema: Não consegue colar
**Solução:**
- Clique novamente em "Copiar" ou "Teams"
- Verifique permissões de clipboard do browser
- Tente usar atalho Ctrl+V

### Problema: Informação desatualizada
**Solução:**
- Recarregue a página de detalhes
- Verifique se há feedbacks novos
- Copie novamente após atualização

## 📚 Documentação Relacionada

- [CONSULTA_PUBLICA_PARTILHA.md](CONSULTA_PUBLICA_PARTILHA.md) - Sistema de consulta pública
- [GUIA_RAPIDO_ICONES.md](GUIA_RAPIDO_ICONES.md) - Referência de ícones
- [SEGURANCA_ID_EVENTO.md](SEGURANCA_ID_EVENTO.md) - Segurança de IDs

## 🔄 Atualizações Futuras

### Planejado
- [ ] Botão WhatsApp Business
- [ ] Email direto integrado
- [ ] Templates personalizáveis
- [ ] Histórico de partilhas

### Em Consideração
- [ ] Partilha com filtros (ex: só serviços críticos)
- [ ] Agendamento de notificações
- [ ] Integração com Slack
- [ ] Export para PDF

---

**Implementado em:** 09/11/2025  
**Versão:** 1.0  
**Status:** ✅ Ativo  
**Disponível em:** Página de Detalhes do Evento
