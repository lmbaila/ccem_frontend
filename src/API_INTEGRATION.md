# Integração com Backend - Sistema de Gestão de Eventos

## Configuração

### URL Base da API
A URL base está configurada em `/utils/api.ts`:
```typescript
export const BASE_URL = 'http://localhost:3000';
```

Para alterar para produção, basta modificar esta constante.

## Estrutura de Serviços

### 1. Serviço de Autenticação (`/services/auth.service.ts`)

**Endpoints:**
- `POST /auth/login` - Autenticação de usuário

**Funcionalidades:**
- Login com username e password
- Armazenamento automático do token JWT no localStorage
- Gerenciamento do estado do usuário
- Logout e limpeza de sessão

**Exemplo de uso:**
```typescript
import authService from './services/auth.service';

// Login
const response = await authService.login({ 
  username: 'a830919', 
  password: 'admin123' 
});

// Verificar autenticação
const isAuth = authService.isAuthenticated();

// Obter usuário atual
const user = authService.getCurrentUser();

// Logout
authService.logout();
```

### 2. Serviço de Eventos (`/services/events.service.ts`)

**Endpoints implementados:**
- `GET /events` - Listar eventos com filtros, pesquisa e paginação
- `GET /events/:id` - Buscar evento por ID
- `POST /events` - Criar novo evento
- `PUT /events/:id` - Atualizar evento
- `DELETE /events/:id` - Deletar evento
- `POST /events/:id/feedback` - Adicionar feedback a um evento

**Parâmetros do GET /events:**
- `search` - Pesquisa em summary, description, code, ticket
- `status` - PENDING | IN_PROGRESS | COMPLETED
- `priority` - LOW | MEDIUM | HIGH | CRITICAL
- `startDate` - Data de início (formato ISO)
- `endDate` - Data de fim (formato ISO)
- `page` - Número da página (default: 1)
- `limit` - Itens por página (default: 10)

**Exemplo de uso:**
```typescript
import eventsService from './services/events.service';

// Listar eventos com filtros e paginação
const response = await eventsService.getAll({
  search: 'indisponível',
  status: 'PENDING',
  priority: 'HIGH',
  page: 1,
  limit: 10
});

// Resposta
{
  page: 1,
  limit: 10,
  total: 50,
  totalPages: 5,
  data: [...]
}

// Buscar evento por ID
const event = await eventsService.getById('52e8bdcf-5b24-4650-8703-ef8d570e49b9');
```

**Mapeamento de Status:**
O serviço faz conversão automática entre os status da API e do frontend:
- API: `PENDING` → Frontend: `Aberto`
- API: `IN_PROGRESS` → Frontend: `Em Progresso`
- API: `COMPLETED` → Frontend: `Resolvido`

**Formato da Resposta da API:**
```typescript
interface ApiEvent {
  id: string;
  code: string;
  summary: string;
  description: string;
  ticket?: string;
  dashboardId: number;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  createdAt: string;
  updatedAt: string;
  createdById: number;
  services: [{
    eventId: string;
    serviceId: number;
    startAt: string;
    endAt: string | null;
    service: {
      id: number;
      name: string;
      description?: string;
    }
  }];
  technicians: [{
    eventId: string;
    technicianId: number;
    technician: {
      id: number;
      name: string;
      code: string;
      email: string;
      teamId: number;
    }
  }];
  feedbacks: [{
    id: number;
    comment: string;
    rating: number;
    eventId: string;
    createdById: number;
    createdAt: string;
    updatedAt: string;
    createdBy: {
      id: number;
      username: string;
      firstname: string;
      lastname: string;
      email: string;
      role: string;
    }
  }];
}
```

### 3. Serviço de Serviços (`/services/services.service.ts`)

**Endpoints esperados:**
- `GET /services` - Listar todos os serviços
- `GET /services/:id` - Buscar serviço por ID
- `POST /services` - Criar novo serviço
- `PUT /services/:id` - Atualizar serviço
- `DELETE /services/:id` - Deletar serviço

### 4. Serviço de Técnicos (`/services/tecnicos.service.ts`)

**Endpoints esperados:**
- `GET /tecnicos` - Listar todos os técnicos
- `GET /tecnicos/:id` - Buscar técnico por ID
- `POST /tecnicos` - Criar novo técnico
- `PUT /tecnicos/:id` - Atualizar técnico
- `DELETE /tecnicos/:id` - Deletar técnico

### 5. Serviço de Equipas (`/services/equipas.service.ts`)

**Endpoints esperados:**
- `GET /equipas` - Listar todas as equipas
- `GET /equipas/:id` - Buscar equipa por ID
- `POST /equipas` - Criar nova equipa
- `PUT /equipas/:id` - Atualizar equipa
- `DELETE /equipas/:id` - Deletar equipa

## Componente ListaEventos

O componente `ListaEventos` foi atualizado para usar paginação do servidor:

**Funcionalidades:**
- Paginação no servidor (não mais no cliente)
- Filtros por status (PENDING, IN_PROGRESS, COMPLETED)
- Filtros por prioridade (LOW, MEDIUM, HIGH, CRITICAL)
- Pesquisa em texto livre (debounced 500ms)
- Filtro por intervalo de datas
- Indicador de carregamento
- Botão "Limpar Filtros"

**Comportamento:**
- Ao mudar qualquer filtro, volta para página 1
- Pesquisa tem debounce de 500ms para evitar muitas requisições
- Mostra total de eventos encontrados
- Exibe código do evento (primeiros 8 caracteres do ID)
- Badges coloridos para status e prioridade

## Interceptors

### Request Interceptor
Adiciona automaticamente o token JWT em todas as requisições:
```typescript
Authorization: Bearer {token}
```

### Response Interceptor
- Trata erros 401 (não autorizado) redirecionando para o login
- Limpa o localStorage quando o token expira

## Autenticação

### Fluxo de Autenticação
1. Usuário faz login através do componente `Login`
2. Token JWT é retornado e armazenado no localStorage
3. Todas as requisições subsequentes incluem o token no header
4. Ao fazer logout, o token é removido

### Persistência de Sessão
- O sistema verifica se há um token válido ao carregar (`useEffect` no App.tsx)
- Se houver token, o usuário é automaticamente autenticado
- Os dados são carregados automaticamente após login

## Tratamento de Erros

### Estratégia Híbrida (API + Dados Mock)
O sistema implementa uma estratégia de fallback:

1. **Modo Online:** Tenta usar a API do backend
2. **Modo Offline:** Se a API falhar, usa dados mock locais
3. **Feedback Visual:** Toast notifications informam o usuário do estado:
   - ✅ Sucesso com API
   - ⚠️ Operação local (sem conexão)
   - ❌ Erro fatal

**Exemplo:**
```typescript
try {
  const newEvent = await eventsService.create(eventData);
  toast.success("Evento criado com sucesso!");
} catch (error) {
  // Fallback para criação local
  const localEvent = { ...eventData, id: generateId() };
  toast.warning("Evento criado localmente (sem conexão com servidor)");
}
```

### 3. Serviço de Serviços (`/services/services.service.ts`)

**Endpoints implementados:**
- `GET /services?page=1&limit=10&search=termo` - Listar serviços com paginação
- `GET /services/:id` - Buscar serviço por ID
- `POST /services` - Criar novo serviço
- `PUT /services/:id` - Atualizar serviço
- `DELETE /services/:id` - Deletar serviço

**Parâmetros de Paginação:**
- `page` (opcional, padrão: 1) - Número da página
- `limit` (opcional, padrão: 10) - Itens por página
- `search` (opcional) - Termo de busca

**Formato de Resposta (GET /services):**
```json
{
  "data": [
    {
      "id": 1,
      "name": "OIC Transfer",
      "description": "Interbank transfers"
    }
  ],
  "total": 6,
  "page": 1,
  "limit": 10,
  "totalPages": 1
}
```

**Mapeamento de Dados:**
O serviço faz o mapeamento automático entre o formato da API e o formato interno:
- `name` → `nome`
- `description` → `descricao`

**Exemplo de uso:**
```typescript
import servicesService from './services/services.service';

// Listar com paginação e busca
const result = await servicesService.getAll({
  page: 1,
  limit: 10,
  search: 'OIC'
});

// Criar serviço
const newService = await servicesService.create({
  nome: 'Novo Serviço',
  descricao: 'Descrição do serviço'
});

// Atualizar serviço
const updated = await servicesService.update('1', {
  nome: 'Nome Atualizado'
});

// Deletar serviço
await servicesService.delete('1');

// Listar todos (sem paginação) - Para uso em selects
const allServices = await servicesService.getAllSimple();
```

**Fallback Offline:**
- Se a API não estiver disponível, retorna dados mock com estrutura paginada
- Filtragem por `search` funciona mesmo offline
- Paginação é simulada localmente

**Integração nos Formulários de Eventos:**

Os componentes `NovoEvento` e `EditarEvento` agora utilizam busca em tempo real da API ao adicionar serviços impactados:

1. **Pesquisa com Debounce:** Campo de pesquisa com debounce de 500ms
2. **Loading State:** Indicador visual durante a busca
3. **Filtragem Automática:** Remove serviços já adicionados ao evento
4. **Lista Interativa:** Mostra nome e descrição de cada serviço
5. **Seleção Visual:** Destaque para o serviço selecionado

```typescript
// Exemplo de uso interno no NovoEvento.tsx
const searchServices = async (query: string) => {
  const response = await servicesService.getAll({ 
    page: 1, 
    limit: 50,
    search: query 
  });
  
  // Filtrar serviços já adicionados
  const filtered = response.data.filter((s) => 
    !formData.servicosImpactados.some((si) => si.servicoId === s.id)
  );
  
  return filtered;
};
```

**Comportamento do Dialog de Adicionar Serviço:**
- Ao abrir, carrega os primeiros 50 serviços
- Usuário pode pesquisar por nome ou descrição
- Resultados são atualizados automaticamente após 500ms de digitação
- Funciona offline usando dados mock locais

## Configuração do Backend

### Requisitos
- Backend rodando em `http://localhost:3000`
- Endpoints implementados conforme especificado
- CORS configurado para aceitar requisições do frontend
- Autenticação JWT

### Headers Esperados
```
Content-Type: application/json
Accept: application/json
Authorization: Bearer {token}
```

## Testando a Integração

### 1. Verificar Conexão
```bash
curl -X 'GET' 'http://localhost:3000/events'
```

### 2. Testar Login
```bash
curl -X 'POST' \
  'http://localhost:3000/auth/login' \
  -H 'Content-Type: application/json' \
  -d '{
    "username": "a830919",
    "password": "admin123"
  }'
```

### 3. Listar Eventos com Filtros
```bash
curl -X 'GET' \
  'http://localhost:3000/events?status=PENDING&priority=HIGH&limit=5' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {seu_token_aqui}'
```

### 4. Pesquisar Eventos
```bash
curl -X 'GET' \
  'http://localhost:3000/events?search=indisponível' \
  -H 'Authorization: Bearer {seu_token_aqui}'
```

### 5. Filtrar por Datas
```bash
curl -X 'GET' \
  'http://localhost:3000/events?startDate=2025-11-01T00:00:00Z&endDate=2025-11-06T23:59:59Z' \
  -H 'Authorization: Bearer {seu_token_aqui}'
```

## Estrutura de Dados

### Event (Frontend)
```typescript
interface Event {
  id: string;
  dashboard: string;
  resumo: string;
  descricao: string;
  ticket?: string;
  estado: "Aberto" | "Em Progresso" | "Resolvido" | "Encerrado";
  prioridade?: string;
  servicosImpactados: ServiceImpact[];
  tecnicosResponsaveis: string[];
  feedbackInicial?: string;
  createdAt: string;
  updatedAt: string;
}
```

### ServiceImpact
```typescript
interface ServiceImpact {
  servicoId: string;
  servicoNome: string;
  horaInicioImpacto: string; // ISO string
  horaRestauracao?: string; // ISO string (opcional)
}
```

### PaginatedResponse
```typescript
interface PaginatedResponse<T> {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  data: T[];
}
```

### EventsFilterParams
```typescript
interface EventsFilterParams {
  search?: string;
  status?: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  startDate?: string; // ISO format
  endDate?: string; // ISO format
  page?: number;
  limit?: number;
}
```

## Conversão de Dados

### Status
- Frontend → API:
  - `Aberto` → `PENDING`
  - `Em Progresso` → `IN_PROGRESS`
  - `Resolvido` → `COMPLETED`
  - `Encerrado` → `COMPLETED`

- API → Frontend:
  - `PENDING` → `Aberto`
  - `IN_PROGRESS` → `Em Progresso`
  - `COMPLETED` → `Resolvido`

### Prioridade
- API: `LOW` | `MEDIUM` | `HIGH` | `CRITICAL`
- Frontend Labels: `Baixa` | `Média` | `Alta` | `Crítica`

### Datas
- Backend: ISO 8601 format (UTC)
- Frontend Display: dd/MM/yyyy HH:mm (Africa/Maputo timezone)
- Conversão automática via `utils/dateFormatter.ts`

## Modo Offline (Fallback)

Quando o backend não está disponível, o sistema entra automaticamente em **Modo Offline**:

### Autenticação Offline
- Credenciais válidas: `a830919` / `admin123`
- Gera um token mock local
- Exibe aviso "Modo Offline" no cabeçalho
- Permite acesso completo ao sistema com dados mock

### Indicadores Visuais
- Badge "Modo Offline" no canto superior direito (desktop)
- Toast notifications informam sobre o estado:
  - ⚠️ "Bem-vindo! (Modo offline - sem conexão com servidor)"
  - ⚠️ "Sem conexão com o servidor. Usando dados locais."

### Limitações no Modo Offline
- Dados não são persistidos no servidor
- Alterações são apenas locais
- Lista de eventos pode estar vazia (paginação do servidor)
- Criação/edição funciona apenas localmente

## Próximos Passos

1. ✅ Implementar endpoint GET /events com paginação e filtros
2. ✅ Configurar mapeamento de status entre API e frontend
3. ✅ Implementar paginação do servidor no componente ListaEventos
4. ✅ Adicionar filtros por status, prioridade e datas
5. ✅ Implementar pesquisa com debounce
6. ✅ Adicionar modo offline com fallback automático
7. ⏳ Implementar outros endpoints (POST, PUT, DELETE para events)
8. ⏳ Adicionar testes de integração
9. ⏳ Implementar gestão de feedbacks via API

## Notas Importantes

- Todos os campos de data/hora usam formato de 24 horas (sem AM/PM)
- Timezone: Africa/Maputo
- Token JWT expira após 8 horas (28800 segundos)
- Senhas devem ser hasheadas no backend
- Implementar rate limiting no backend para segurança
- A pesquisa tem debounce de 500ms para otimizar requisições
- Ao mudar filtros, a lista retorna automaticamente para página 1
