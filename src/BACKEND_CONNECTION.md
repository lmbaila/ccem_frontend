# 🔌 Guia de Conexão com Backend

## 📡 Configuração da Conexão

### 1. URL Base da API

O frontend se conecta ao backend através da URL configurada em `.env`:

```bash
VITE_API_BASE_URL=http://localhost:3000
```

### 2. Estrutura de Requisições

Todas as requisições seguem o padrão:

```
[BASE_URL]/[endpoint]?[parametros]
```

**Exemplo:**
```
http://localhost:3000/events?page=1&limit=10&status=PENDING
```

## 🔐 Autenticação

### Sistema de Tokens JWT

O frontend usa autenticação baseada em Bearer Token:

```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Fluxo de Autenticação

1. **Login:** `POST /auth/login`
   ```json
   Request:
   {
     "username": "a830919",
     "password": "senha123"
   }

   Response:
   {
     "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
     "user": {
       "id": 1,
       "username": "a830919",
       "role": "ADMIN",
       "firstname": "Lazaro",
       "lastname": "Mbaila",
       "email": "lazaro@sb.co.mz"
     }
   }
   ```

2. **Token é armazenado:** `localStorage.setItem('access_token', token)`

3. **Token é enviado automaticamente:** Interceptor Axios adiciona header

4. **Token expira (401):** Usuário é redirecionado para login

## 📊 Endpoints Principais

### Eventos

#### Listar Eventos (com paginação)
```http
GET /events?page=1&limit=10&status=PENDING&priority=HIGH&search=termo
```

**Query Parameters:**
- `page` (number): Número da página (default: 1)
- `limit` (number): Itens por página (default: 10)
- `status` (string): PENDING | IN_PROGRESS | COMPLETED
- `priority` (string): LOW | MEDIUM | HIGH | CRITICAL
- `search` (string): Busca em code, summary, description, ticket
- `startDate` (ISO string): Filtro data início
- `endDate` (ISO string): Filtro data fim

**Response:**
```json
{
  "page": 1,
  "limit": 10,
  "total": 50,
  "totalPages": 5,
  "data": [
    {
      "id": "uuid",
      "code": "F2NZ7B27",
      "summary": "Resumo do evento",
      "description": "Descrição detalhada",
      "ticket": "INC001",
      "dashboardId": 1,
      "status": "PENDING",
      "priority": "HIGH",
      "createdAt": "2025-11-07T10:00:00.000Z",
      "updatedAt": "2025-11-07T10:00:00.000Z",
      "createdById": 1,
      "services": [...],
      "technicians": [...],
      "feedbacks": [...]
    }
  ]
}
```

#### Buscar Evento por ID
```http
GET /events/{id}
```

**Response:** Objeto evento completo (mesmo formato do item em `data`)

#### Criar Evento
```http
POST /events
Content-Type: application/json
```

**Request Body:**
```json
{
  "summary": "Sistema de pagamentos indisponível",
  "description": "Falha na comunicação com o gateway",
  "ticket": "INC20251107001",
  "dashboardId": 1,
  "status": "PENDING",
  "priority": "HIGH",
  "technicianIds": [1, 2],
  "services": [
    {
      "serviceId": 1,
      "startAt": "2025-11-07T08:00:00.000Z",
      "endAt": "2025-11-07T10:30:00.000Z"
    }
  ],
  "feedbacks": [
    {
      "comment": "Evento detectado automaticamente",
      "rating": 3
    }
  ]
}
```

**Response:** Objeto evento criado (201 Created)

#### Atualizar Evento
```http
PUT /events/{id}
Content-Type: application/json
```

**Request Body:** Mesma estrutura do POST (campos podem ser parciais)

**Response:** Objeto evento atualizado (200 OK)

#### Deletar Evento
```http
DELETE /events/{id}
```

**Response:** 204 No Content

### Dashboards

#### Listar Dashboards
```http
GET /dashboards
```

**Response:**
```json
[
  {
    "id": 1,
    "name": "Dynatrace",
    "description": "Application Performance Monitoring"
  },
  {
    "id": 2,
    "name": "SolarWinds",
    "description": "Network Performance Monitor"
  }
]
```

### Serviços

#### Listar Serviços (com paginação)
```http
GET /services?page=1&limit=10&search=termo
```

**Query Parameters:**
- `page` (number, opcional): Número da página (default: 1)
- `limit` (number, opcional): Itens por página (default: 10)
- `search` (string, opcional): Termo de busca em name e description

**Response:**
```json
{
  "data": [
    {
      "id": 1,
      "name": "OIC Transfer",
      "description": "Interbank transfers"
    },
    {
      "id": 2,
      "name": "EDM Credelec",
      "description": "Prepaid energy"
    }
  ],
  "total": 6,
  "page": 1,
  "limit": 10,
  "totalPages": 1
}
```

#### Buscar Serviço por ID
```http
GET /services/{id}
```

**Response:**
```json
{
  "id": 1,
  "name": "OIC Transfer",
  "description": "Interbank transfers"
}
```

#### Criar Serviço
```http
POST /services
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "Novo Serviço",
  "description": "Descrição do serviço"
}
```

**Response:** Objeto serviço criado (201 Created)

#### Atualizar Serviço
```http
PUT /services/{id}
Content-Type: application/json
```

**Request Body:**
```json
{
  "name": "Nome Atualizado",
  "description": "Descrição atualizada"
}
```

**Response:** Objeto serviço atualizado (200 OK)

#### Deletar Serviço
```http
DELETE /services/{id}
```

**Response:** 204 No Content

### Técnicos

#### Listar Técnicos
```http
GET /technicians
```

**Response:**
```json
[
  {
    "id": 1,
    "name": "Carlos Matavele",
    "code": "T001",
    "email": "carlos@sb.co.mz",
    "teamId": 1,
    "team": {
      "id": 1,
      "name": "Equipa Alpha"
    }
  }
]
```

### Equipas

#### Listar Equipas
```http
GET /teams
```

**Response:**
```json
[
  {
    "id": 1,
    "name": "Equipa Alpha",
    "description": "Equipa de infraestrutura",
    "technicians": [...]
  }
]
```

## 🔄 Interceptors Axios

### Request Interceptor

Adiciona automaticamente o token JWT:

```typescript
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

### Response Interceptor

Trata erros 401 (Unauthorized):

```typescript
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expirado - redirecionar para login
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);
```

## ⚙️ Timeout e Retry

### Configuração de Timeout

```typescript
const api = axios.create({
  timeout: 10000, // 10 segundos
});
```

### Tratamento de Timeout

```typescript
try {
  const response = await api.get('/events');
} catch (error) {
  if (error.code === 'ECONNABORTED') {
    // Timeout - mostrar mensagem
    toast.error('Timeout ao carregar eventos');
  }
}
```

## 🌐 CORS (Cross-Origin Resource Sharing)

### Backend deve permitir:

```javascript
// Exemplo NestJS
app.enableCors({
  origin: [
    'http://localhost:5173',  // Dev
    'https://eventos.standardbank.co.mz'  // Prod
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});
```

## 🧪 Testes de Conexão

### 1. Testar Backend Manualmente

```bash
# Testar se backend está rodando
curl http://localhost:3000/events

# Testar login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "a830919",
    "password": "admin123"
  }'

# Testar com token
curl http://localhost:3000/events \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

### 2. Usar Postman/Insomnia

Importe esta collection:

```json
{
  "info": {
    "name": "Eventos API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Login",
      "request": {
        "method": "POST",
        "header": [],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"username\": \"a830919\",\n  \"password\": \"admin123\"\n}",
          "options": {
            "raw": {
              "language": "json"
            }
          }
        },
        "url": {
          "raw": "http://localhost:3000/auth/login",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3000",
          "path": ["auth", "login"]
        }
      }
    },
    {
      "name": "Get Events",
      "request": {
        "method": "GET",
        "header": [
          {
            "key": "Authorization",
            "value": "Bearer {{token}}",
            "type": "text"
          }
        ],
        "url": {
          "raw": "http://localhost:3000/events?page=1&limit=10",
          "protocol": "http",
          "host": ["localhost"],
          "port": "3000",
          "path": ["events"],
          "query": [
            {"key": "page", "value": "1"},
            {"key": "limit", "value": "10"}
          ]
        }
      }
    }
  ]
}
```

## 🐛 Troubleshooting

### Erro: "Network Error"

**Causas:**
- Backend não está rodando
- URL incorreta no `.env`
- Firewall bloqueando porta
- CORS não configurado

**Solução:**
1. Verificar se backend está rodando: `curl http://localhost:3000/events`
2. Verificar `.env`: `cat .env | grep VITE_API_BASE_URL`
3. Verificar CORS no backend
4. Verificar firewall: `telnet localhost 3000`

### Erro: "401 Unauthorized"

**Causas:**
- Token não está sendo enviado
- Token expirado
- Token inválido
- Backend não aceita o token

**Solução:**
1. Verificar localStorage: F12 > Application > Local Storage
2. Fazer logout e login novamente
3. Verificar se backend aceita Bearer tokens
4. Verificar se secret do JWT está correto

### Erro: "CORS Policy"

**Causas:**
- Backend não configurou CORS
- Origin não está na whitelist

**Solução:**
```javascript
// Backend NestJS
app.enableCors({
  origin: 'http://localhost:5173',
  credentials: true,
});
```

### Erro: "ECONNABORTED" (Timeout)

**Causas:**
- Backend muito lento
- Timeout muito curto
- Consulta SQL pesada

**Solução:**
1. Aumentar timeout no `.env`: `VITE_API_TIMEOUT=30000`
2. Otimizar queries no backend
3. Adicionar índices no banco de dados

## 📈 Performance

### Otimizações Implementadas

1. **Debounce na Pesquisa:** 500ms
   ```typescript
   useEffect(() => {
     const timer = setTimeout(() => {
       setDebouncedSearch(searchTerm);
     }, 500);
     return () => clearTimeout(timer);
   }, [searchTerm]);
   ```

2. **Paginação Server-Side:** Reduz transferência de dados

3. **Cache Local:** Fallback offline com dados mock

4. **Lazy Loading:** Componentes carregados sob demanda

## 🔒 Segurança

### Boas Práticas Implementadas

- ✅ Token armazenado apenas no localStorage (não em cookies)
- ✅ Token enviado via header (não via query string)
- ✅ Interceptor remove token em caso de 401
- ✅ HTTPS recomendado em produção
- ✅ Timeout para evitar requisições eternas
- ✅ Validação de inputs no frontend
- ✅ Sanitização deve ser feita no backend

### Recomendações para Backend

- ✅ Validar e sanitizar todos os inputs
- ✅ Rate limiting (ex: 100 req/min por IP)
- ✅ JWT com expiração curta (15-30 min)
- ✅ Refresh tokens para renovação
- ✅ Logs de auditoria
- ✅ SQL parametrizado (evitar SQL injection)
- ✅ HTTPS em produção
- ✅ Headers de segurança (CSP, HSTS, etc.)

## 📊 Monitoramento

### Logs no Console

O frontend loga a configuração da API:

```
🔧 Configuração da API: {
  baseURL: 'http://localhost:3000',
  timeout: '10000ms'
}
```

### Requisições no DevTools

Abra F12 > Network para ver:
- URL completa de cada requisição
- Headers enviados/recebidos
- Tempo de resposta
- Status code
- Payload

## 👥 Usuários (Users)

### **Listar Usuários (com paginação e filtros)**
```http
GET /users?page=1&limit=10&search=termo&role=ADMIN
```

**Query Parameters:**
- `page` (number, opcional): Número da página (default: 1)
- `limit` (number, opcional): Itens por página (default: 10)
- `search` (string, opcional): Busca em username, firstname, lastname, email
- `role` (string, opcional): ADMIN | COMMANDCENTRE | VIEWER

**Response:**
```json
{
  "data": [
    {
      "id": 1,
      "username": "a830919",
      "firstname": "Lazaro",
      "lastname": "Mbaila",
      "email": "lazaro@sb.co.mz",
      "role": "ADMIN",
      "createdAt": "2025-11-08T08:56:11.435Z",
      "updatedAt": "2025-11-08T08:56:11.435Z"
    }
  ],
  "total": 4,
  "page": 1,
  "limit": 10
}
```

### **Buscar Usuário por ID**
```http
GET /users/{id}
```

**Response:** Objeto usuário (mesmo formato do item em `data`)

### **Criar Usuário**
```http
POST /users
Content-Type: application/json
```

**Request Body:**
```json
{
  "username": "c830912",
  "firstname": "Videiro",
  "lastname": "Sitoe",
  "email": "videiro.sitoe@gmail.com",
  "password": "videiro@1021",
  "role": "ADMIN"
}
```

**Response:** Objeto usuário criado (201 Created)

### **Atualizar Usuário (Atualização Parcial)**
```http
PATCH /users/{id}
Content-Type: application/json
```

**Request Body (todos os campos são opcionais):**
```json
{
  "firstname": "Videiro",
  "lastname": "Fernado",
  "email": "videiro.sitoe@gmail.com",
  "password": "videiro@1021",
  "role": "ADMIN"
}
```

**Observações:**
- ⭐ Usa método **PATCH** (não PUT)
- 🔑 Password é **opcional** (deixe vazio para não alterar)
- 📝 Apenas campos fornecidos são atualizados
- ✅ Backend retorna o password hasheado com bcrypt

**Response:** Objeto usuário atualizado (200 OK)
```json
{
  "id": 4,
  "username": "c830912",
  "firstname": "Videiro",
  "lastname": "Fernado",
  "email": "videiro.sitoe@gmail.com",
  "password": "$2b$10$.KjHFVAc5CVPblBwwGLioOX8a1x7sRI47dJyq6kJ.2ujR1zglM5Nu",
  "role": "ADMIN",
  "createdAt": "2025-11-08T08:56:11.435Z",
  "updatedAt": "2025-11-08T09:33:00.321Z"
}
```

### **Deletar Usuário**
```http
DELETE /users/{id}
```

**Response:** 204 No Content

**Regras:**
- ❌ Não pode deletar a própria conta
- 🔒 Apenas ADMIN pode deletar

---

**Última atualização:** 08 Novembro 2025
**Standard Bank - Sistema de Gestão de Eventos**
