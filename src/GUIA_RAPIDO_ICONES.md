# 🎨 Guia Rápido de Ícones - Consulta Pública de Eventos

## 📊 Referência Rápida de Status

### Status do Evento

| Ícone | Status | Significado |
|-------|--------|-------------|
| ✅ | Resolvido/Encerrado | Evento completamente resolvido, todos os serviços restaurados |
| 🔄 | Em Progresso | Equipa técnica trabalhando ativamente na resolução |
| 🔴 | Aberto | Evento identificado, aguardando início do atendimento |

### Nível de Prioridade

| Ícone | Prioridade | Tempo Esperado | Impacto |
|-------|------------|----------------|---------|
| 🚨 | CRITICAL | < 1 hora | Serviços críticos offline, prejuízo imediato |
| ⚠️ | HIGH | < 4 horas | Serviços importantes afetados, grande impacto |
| 📊 | MEDIUM | < 24 horas | Impacto moderado, workarounds disponíveis |
| ℹ️ | LOW | < 72 horas | Impacto mínimo, sem urgência |

### Status de Serviços Impactados

| Ícone | Status | Ação Necessária |
|-------|--------|-----------------|
| 🟢 | Restaurado | ✓ Serviço funcionando normalmente |
| 🔴 | Pendente | ⏳ Aguardando restauração |

## 🎯 Interpretação Rápida

### Cenários Comuns

#### 1️⃣ Situação Normal
```
✅ Evento: Resolvido
🟢 Todos os serviços restaurados
```
**Ação:** Nenhuma, situação normalizada

#### 2️⃣ Resolução em Andamento
```
🔄 Evento: Em Progresso
⚠️ Prioridade: HIGH
🟢 50% dos serviços restaurados
🔴 50% dos serviços pendentes
```
**Ação:** Monitorar, progresso positivo

#### 3️⃣ Situação Crítica
```
🔴 Evento: Aberto
🚨 Prioridade: CRITICAL
🔴 Todos os serviços pendentes
```
**Ação:** Alertar stakeholders, situação crítica

#### 4️⃣ Quase Resolvido
```
🔄 Evento: Em Progresso
📊 Prioridade: MEDIUM
🟢 90% dos serviços restaurados
🔴 10% dos serviços pendentes
```
**Ação:** Aguardar, resolução iminente

## 📈 Métricas Visuais

### Como Calcular Status Geral

**Fórmula:**
```
% Restaurado = (Serviços 🟢) / (Total de Serviços) × 100
```

**Exemplos:**

| Serviços | Cálculo | Status Geral |
|----------|---------|--------------|
| 🟢🟢🟢🟢 | 4/4 = 100% | ✅ Totalmente Resolvido |
| 🟢🟢🟢🔴 | 3/4 = 75% | 🔄 Quase Completo |
| 🟢🟢🔴🔴 | 2/4 = 50% | 🔄 Meio Caminho |
| 🟢🔴🔴🔴 | 1/4 = 25% | 🔴 Início da Resolução |
| 🔴🔴🔴🔴 | 0/4 = 0% | 🚨 Situação Crítica |

## 🚦 Semáforo de Severidade

### Combinação Status + Prioridade + Serviços

| Combinação | Alerta | Resposta Recomendada |
|------------|--------|---------------------|
| 🚨 🔴 🔴🔴🔴 | 🔴 VERMELHO | Escalar imediatamente, comunicar clientes |
| ⚠️ 🔴 🔴🔴🔴 | 🟠 LARANJA | Monitorar de perto, preparar comunicação |
| 🚨 🔄 🟢🔴🔴 | 🟡 AMARELO | Acompanhar progresso, manter stakeholders informados |
| 📊 🔄 🟢🟢🔴 | 🟢 VERDE | Situação sob controle, resolução em curso |
| ℹ️ ✅ 🟢🟢🟢 | ⚪ BRANCO | Tudo normal, nenhuma ação necessária |

## 💡 Dicas de Leitura Rápida

### Em 3 Segundos
1. **Olhe o emoji principal do evento:** ✅ 🔄 🔴
2. **Conte os ícones verdes vs vermelhos:** 🟢 vs 🔴
3. **Verifique a prioridade:** 🚨 ⚠️ 📊 ℹ️

### Em 10 Segundos
1. Leia o resumo do evento
2. Verifique quantos serviços estão 🟢 vs 🔴
3. Veja a última atualização e horário
4. Identifique se sua área/serviço está afetado

### Em 30 Segundos
1. Leia toda a descrição
2. Verifique os horários de início e restauração
3. Leia todos os feedbacks na timeline
4. Avalie se precisa tomar alguma ação

## 📱 Guia para Diferentes Dispositivos

### Desktop
- **Pré-visualização:** Sempre disponível, use para confirmar antes de partilhar
- **Multi-janela:** Abra várias consultas para comparar eventos

### Mobile
- **Toque nos botões:** Telegram e Teams abrem automaticamente
- **Copiar:** Use para partilhar em WhatsApp ou SMS
- **Giro de tela:** Layout adapta-se automaticamente

### Tablet
- **Modo híbrido:** Combine funcionalidades de desktop e mobile
- **Partilha rápida:** Ideal para reuniões e apresentações

## 🎓 Exemplos de Interpretação

### Exemplo 1: Evento Simples
```
Código: A1B2C3D4
Estado: ✅ Resolvido
Prioridade: 📊 MEDIUM
Serviços: 🟢 Internet Banking
```
**Interpretação:** Pequeno problema já resolvido, um único serviço afetado, baixo impacto

### Exemplo 2: Evento Complexo
```
Código: Y5Z6A7B8
Estado: 🔄 Em Progresso
Prioridade: 🚨 CRITICAL
Serviços: 
  🟢 Internet Banking
  🟢 Mobile Banking
  🔴 Sistema de Pagamentos
  🔴 Cartões de Crédito
```
**Interpretação:** 
- Incidente grave em andamento
- 50% dos serviços já restaurados (progresso positivo)
- Ainda há serviços críticos offline
- Requer monitoramento contínuo

### Exemplo 3: Evento Crítico Novo
```
Código: A3B4C5D6
Estado: 🔴 Aberto
Prioridade: 🚨 CRITICAL
Serviços: 
  🔴 Internet Banking
  🔴 Mobile Banking
  🔴 ATM Network
```
**Interpretação:**
- Situação muito grave
- Recém-detectado, sem resolução ainda
- Múltiplos serviços críticos afetados
- Requer ação imediata e comunicação urgente

## 📞 Quando Escalar

Use estes ícones como gatilho para escalação:

| Condição | Escalar Para | Urgência |
|----------|--------------|----------|
| 🚨 + 🔴 + 🔴🔴🔴 | Diretoria | Imediato |
| 🚨 + 🔄 + 🔴🔴 (>2h) | Gestão Sênior | Alta |
| ⚠️ + 🔴 + 🔴🔴🔴 | Coordenação | Alta |
| 📊 + 🔄 + 🔴 (>24h) | Gestão de Projeto | Média |

## ✅ Checklist de Comunicação

Antes de partilhar um evento, verifique:

- [ ] Código do evento está correto
- [ ] Status atual foi verificado (pode ter mudado)
- [ ] Prioridade reflete a severidade real
- [ ] Lista de serviços está atualizada
- [ ] Última atualização é recente
- [ ] Mensagem está clara e profissional
- [ ] Destinatários corretos foram selecionados
- [ ] Canal apropriado foi escolhido (Telegram/Teams)

---

**Dica Final:** Mantenha este guia aberto como referência rápida durante consultas de eventos!

**Última atualização:** 08/11/2025
**Versão:** 1.0
