# Consulta Pública de Eventos - Integração com API

## ✅ Implementação Concluída

A funcionalidade de consultar eventos por código na página de Consulta Pública já está totalmente integrada com a API do backend.

## 🔧 Alterações Realizadas

### 1. **Corrigido Endpoint no `events.service.ts`**

Atualizado o método `getByCode()` para usar o endpoint correto da API:

```typescript
// ANTES: 
const response = await api.get<ApiEvent>(`/events/code/${code}`);

// DEPOIS:
const response = await api.get<ApiEvent>(`/events/find`, {
  params: { code }
});
```

**Endpoint da API:** `GET /events/find?code=J2I15IYW`

### 2. **Adicionado Cache de Dashboards**

Implementado mapeamento de IDs de dashboards para nomes:

```typescript
private dashboardCache: Record<number, string> = {
  1: 'Dynatrace',
  2: 'SolarWinds',
  3: 'Grafana',
  4: 'Prometheus',
  5: 'New Relic',
  6: 'Datadog',
  7: 'Splunk',
  8: 'Nagios',
};
```

### 3. **Mapeamento Automático de Dados**

O serviço converte automaticamente os dados da API para o formato do frontend:

#### Campos Mapeados:
- ✅ `id` → UUID do evento
- ✅ `code` → Código único do evento (ex: `J2I15IYW`)
- ✅ `summary` → `resumo`
- ✅ `description` → `descricao`
- ✅ `ticket` → Número do ticket (ex: `021913822891M`)
- ✅ `dashboardId` → Nome do dashboard (ex: `1` → `Dynatrace`)
- ✅ `status` → Estado mapeado:
  - `PENDING` → `Aberto`
  - `IN_PROGRESS` → `Em Progresso`
  - `COMPLETED` → `Resolvido`
- ✅ `priority` → Prioridade (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`)
- ✅ `services` → `servicosImpactados` com horas individuais
- ✅ `technicians` → `tecnicosResponsaveis` (lista de nomes)
- ✅ `feedbacks` → Timeline de feedbacks com autor e data

## 📋 Estrutura da Resposta da API

```json
{
  "id": "47639730-1b21-469e-8664-6b4361b25e38",
  "code": "J2I15IYW",
  "summary": "Servico indisponivel parcialmente",
  "description": "Apenas alguns canais continuam indisponiveis.",
  "ticket": "021913822891M",
  "dashboardId": 1,
  "status": "IN_PROGRESS",
  "priority": "MEDIUM",
  "services": [
    {
      "serviceId": 1,
      "startAt": "2025-11-01T10:00:00.000Z",
      "endAt": "2025-11-01T12:00:00.000Z",
      "service": {
        "id": 1,
        "name": "OIC Transfer"
      }
    }
  ],
  "technicians": [
    {
      "technician": {
        "id": 1,
        "name": "Acacio Matavele",
        "code": "T001",
        "email": "acacio.matavele@sb.co.mz"
      }
    }
  ],
  "feedbacks": [
    {
      "id": 5,
      "comment": "Evento criado automaticamente via Dynatrace.",
      "rating": 4,
      "createdAt": "2025-11-07T12:25:47.669Z",
      "createdBy": {
        "firstname": "Lazaro",
        "lastname": "Mbaila"
      }
    }
  ]
}
```

## 🎯 Funcionalidades

### ✅ Busca Online (API)
- Busca em tempo real no servidor
- Retorna dados atualizados
- Suporte a todos os campos

### ✅ Modo Offline (Fallback)
- Se o servidor estiver offline, busca nos dados mockados
- Mantém a aplicação funcional mesmo sem conexão
- Transição transparente entre modos

### ✅ Partilha de Detalhes
- Gera mensagens formatadas para Telegram e Teams
- Inclui todos os detalhes do evento
- Emojis baseados em estado e prioridade

## 🔐 Segurança

- ✅ Consulta pública não requer autenticação
- ✅ Apenas leitura de dados (sem modificação)
- ✅ Busca por código único (não expõe IDs internos)

## 📱 Como Usar

1. **Aceder à Consulta Pública:**
   - Clicar em "Consultar Evento" na página de login

2. **Pesquisar Evento:**
   - Digitar o código do evento (ex: `J2I15IYW`)
   - Pressionar Enter ou clicar em "Pesquisar"

3. **Visualizar Detalhes:**
   - Estado atual do evento
   - Serviços impactados com horas
   - Timeline de feedbacks
   - Técnicos responsáveis

4. **Partilhar:**
   - Clicar em "Partilhar no Telegram" ou "Partilhar no Teams"
   - Mensagem formatada é copiada automaticamente

## 🧪 Testar

### Exemplo de Código para Testar:
```bash
curl -X 'GET' \
  'http://localhost:3000/events/find?code=J2I15IYW' \
  -H 'accept: */*'
```

### No Frontend:
1. Ir para a página de Consulta Pública
2. Digitar: `J2I15IYW`
3. Verificar se os dados são carregados corretamente

## 📝 Notas Técnicas

- **Timezone:** Todas as datas são exibidas no formato de Moçambique (`Africa/Maputo`)
- **Formato de Data:** `dd/MM/yyyy HH:mm` (24 horas)
- **Cache:** Dashboards são mapeados em cache para melhor performance
- **Fallback:** Sistema funciona offline com dados mockados

## ✨ Melhorias Futuras

- [ ] Cache de eventos consultados recentemente
- [ ] Histórico de buscas
- [ ] QR Code para acesso rápido ao evento
- [ ] Notificações de atualização de eventos consultados
