# ✅ Implementação CRUD de Usuários

## 🎯 Status: 100% Implementado

Todas as operações CRUD de usuários estão **totalmente implementadas** e funcionando tanto em modo **online** (com backend) quanto em modo **offline** (dados mock).

---

## 📋 Operações Disponíveis

### **1. Listar Usuários (READ - Paginado)**

#### **Endpoint:**
```http
GET /users?page=1&limit=10&search=termo&role=ADMIN
```

#### **Implementação:**
- **Serviço:** `users.service.ts` → `getAllPaginated()`
- **Componente:** `GerirUsuarios.tsx`
- **Status:** ✅ Funcionando

#### **Funcionalidades:**
- ✅ Paginação server-side (10 itens por página)
- ✅ Pesquisa em username, firstname, lastname, email
- ✅ Filtro por role (ADMIN, COMMANDCENTRE, VIEWER)
- ✅ Debounce de 300ms na pesquisa
- ✅ Loading state durante carregamento
- ✅ Fallback offline automático

#### **Exemplo de Requisição:**
```bash
curl -X GET 'http://localhost:3000/users?page=1&limit=10' \
  -H 'Authorization: Bearer SEU_TOKEN_AQUI'
```

#### **Resposta:**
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

---

### **2. Buscar Usuário por ID (READ)**

#### **Endpoint:**
```http
GET /users/{id}
```

#### **Implementação:**
- **Serviço:** `users.service.ts` → `getById()`
- **Status:** ✅ Funcionando

#### **Exemplo de Requisição:**
```bash
curl -X GET 'http://localhost:3000/users/1' \
  -H 'Authorization: Bearer SEU_TOKEN_AQUI'
```

#### **Resposta:**
```json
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
```

---

### **3. Criar Usuário (CREATE)**

#### **Endpoint:**
```http
POST /users
```

#### **Implementação:**
- **Serviço:** `users.service.ts` → `create()`
- **Componente:** `GerirUsuarios.tsx` → botão "Novo Usuário"
- **Status:** ✅ Funcionando

#### **Validações:**
- ✅ Username obrigatório
- ✅ Firstname obrigatório
- ✅ Lastname obrigatório
- ✅ Email obrigatório e formato válido
- ✅ Password obrigatória (mínimo 6 caracteres)
- ✅ Role obrigatório
- ✅ Verificação de username/email duplicado

#### **Exemplo de Requisição:**
```bash
curl -X POST 'http://localhost:3000/users' \
  -H 'Authorization: Bearer SEU_TOKEN_AQUI' \
  -H 'Content-Type: application/json' \
  -d '{
    "username": "c830912",
    "firstname": "Videiro",
    "lastname": "Sitoe",
    "email": "videiro.sitoe@gmail.com",
    "password": "videiro@1021",
    "role": "ADMIN"
  }'
```

#### **Resposta:**
```json
{
  "id": 5,
  "username": "c830912",
  "firstname": "Videiro",
  "lastname": "Sitoe",
  "email": "videiro.sitoe@gmail.com",
  "password": "$2b$10$...", // Hash bcrypt
  "role": "ADMIN",
  "createdAt": "2025-11-08T09:00:00.000Z",
  "updatedAt": "2025-11-08T09:00:00.000Z"
}
```

---

### **4. Atualizar Usuário (UPDATE)** ⭐ **PATCH**

#### **Endpoint:**
```http
PATCH /users/{id}
```

#### **Implementação:**
- **Serviço:** `users.service.ts` → `update()` (linha 163)
- **Método HTTP:** `PATCH` (linha 174)
- **Componente:** `GerirUsuarios.tsx` → botão "Editar"
- **Status:** ✅ Funcionando

#### **Características:**
- ✅ Usa método **PATCH** (atualização parcial)
- ✅ Password é **opcional** na edição
- ✅ Apenas campos fornecidos são atualizados
- ✅ Validações aplicadas
- ✅ Verificação de duplicados (username/email)
- ✅ Não permite editar a própria conta de role inferior

#### **Payload Dinâmico:**
```typescript
// Apenas campos fornecidos são enviados
const payload: any = {};
if (user.username !== undefined) payload.username = user.username;
if (user.firstname !== undefined) payload.firstname = user.firstname;
if (user.lastname !== undefined) payload.lastname = user.lastname;
if (user.email !== undefined) payload.email = user.email;
if (user.role !== undefined) payload.role = user.role;
if (user.password !== undefined) payload.password = user.password;
```

#### **Exemplo de Requisição:**
```bash
# Atualizar todos os campos incluindo password
curl -X PATCH 'http://localhost:3000/users/4' \
  -H 'Authorization: Bearer SEU_TOKEN_AQUI' \
  -H 'Content-Type: application/json' \
  -d '{
    "firstname": "Videiro",
    "lastname": "Fernado",
    "email": "videiro.sitoe@gmail.com",
    "password": "videiro@1021",
    "role": "ADMIN"
  }'
```

```bash
# Atualizar apenas alguns campos (sem password)
curl -X PATCH 'http://localhost:3000/users/4' \
  -H 'Authorization: Bearer SEU_TOKEN_AQUI' \
  -H 'Content-Type: application/json' \
  -d '{
    "firstname": "Videiro Updated",
    "email": "videiro.new@gmail.com"
  }'
```

#### **Resposta:**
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

#### **UI - Comportamento:**
1. Usuário clica em ✏️ **Editar**
2. Dialog abre com dados pré-preenchidos
3. Campo password está **vazio** (placeholder: "deixe vazio para não alterar")
4. Usuário altera campos desejados
5. Se não digitar password, ele **não é enviado** no payload
6. Clica em **"Atualizar"**
7. Toast de sucesso: ✅ "Usuário atualizado com sucesso!"

---

### **5. Deletar Usuário (DELETE)**

#### **Endpoint:**
```http
DELETE /users/{id}
```

#### **Implementação:**
- **Serviço:** `users.service.ts` → `delete()`
- **Componente:** `GerirUsuarios.tsx` → botão "Eliminar"
- **Status:** ✅ Funcionando

#### **Proteções:**
- ✅ Não permite deletar a própria conta
- ✅ Confirmação obrigatória (AlertDialog)
- ✅ Loading state durante exclusão
- ✅ Apenas ADMIN pode deletar

#### **Exemplo de Requisição:**
```bash
curl -X DELETE 'http://localhost:3000/users/4' \
  -H 'Authorization: Bearer SEU_TOKEN_AQUI'
```

#### **Resposta:**
```
204 No Content
```

#### **UI - Comportamento:**
1. Usuário clica em 🗑️ **Eliminar**
2. Se for a própria conta: ❌ "Você não pode eliminar a sua própria conta"
3. Senão: Dialog de confirmação aparece
4. Usuário confirma
5. Loading: "A eliminar..."
6. Toast de sucesso: ✅ "Usuário eliminado com sucesso!"
7. Lista recarrega automaticamente

---

## 🔐 Permissões (RBAC)

### **Resumo de Permissões:**

| Operação | ADMIN | COMMANDCENTRE | VIEWER |
|----------|-------|---------------|--------|
| **Ver usuários** | ✅ | ❌ | ❌ |
| **Criar usuário** | ✅ | ❌ | ❌ |
| **Editar usuário** | ✅ | ❌ | ❌ |
| **Deletar usuário** | ✅ | ❌ | ❌ |

### **Implementação de Segurança:**

#### **1. Proteção de Rota (App.tsx):**
```tsx
<Route path="/usuarios" element={
  <AdminOnly>
    <GerirUsuarios />
  </AdminOnly>
} />
```

#### **2. Menu Condicional (Layout.tsx):**
```tsx
{user?.role === 'ADMIN' && (
  <NavLink to="/usuarios">
    <Users className="h-4 w-4" />
    Usuários
  </NavLink>
)}
```

#### **3. Botões Desabilitados (GerirUsuarios.tsx):**
```tsx
<Button
  onClick={() => handleOpenDialog()}
  disabled={!isAdmin}
  title={!isAdmin ? "Apenas administradores podem criar usuários" : ""}
>
  Novo Usuário
</Button>
```

#### **4. Validação no Handler:**
```typescript
const handleSubmit = async (e: React.FormEvent) => {
  if (!isAdmin) {
    toast.error("Apenas administradores podem realizar esta ação");
    return;
  }
  // ... resto do código
};
```

---

## 🌐 Modo Offline

### **Funcionalidades em Modo Offline:**

Quando o backend não está disponível, o sistema automaticamente:

#### **✅ Funciona:**
- ✅ Listar 4 usuários mock
- ✅ Criar usuários (armazenamento temporário)
- ✅ Editar usuários (local)
- ✅ Deletar usuários (local)
- ✅ Pesquisa client-side
- ✅ Filtros client-side
- ✅ Paginação client-side
- ✅ Validações completas

#### **⚠️ Limitações:**
- ⚠️ Dados não persistem ao recarregar página
- ⚠️ IDs são mock (`mock-1234567890`)
- ⚠️ Password não é hasheada (apenas armazenada)

#### **Indicadores Visuais:**
```
⚠️ Usuário criado localmente (servidor offline)
```

#### **Dados Mock:**
```typescript
// /data/mockData.ts
export const mockUsers: User[] = [
  {
    id: '1',
    username: 'a830919',
    firstname: 'Lazaro',
    lastname: 'Mbaila',
    email: 'lazaro@sb.co.mz',
    role: 'ADMIN',
    createdAt: '2025-11-07T10:00:00.000Z',
    updatedAt: '2025-11-07T10:00:00.000Z',
  },
  // ... mais 3 usuários
];
```

---

## 🧪 Testando a Implementação

### **Teste 1: Criar Usuário**

```bash
# 1. Fazer login e obter token
curl -X POST 'http://localhost:3000/auth/login' \
  -H 'Content-Type: application/json' \
  -d '{"username":"a830919","password":"admin123"}'

# Copie o access_token da resposta

# 2. Criar usuário
curl -X POST 'http://localhost:3000/users' \
  -H 'Authorization: Bearer SEU_TOKEN_AQUI' \
  -H 'Content-Type: application/json' \
  -d '{
    "username": "teste001",
    "firstname": "Usuario",
    "lastname": "Teste",
    "email": "teste@sb.co.mz",
    "password": "senha123",
    "role": "VIEWER"
  }'
```

**Resultado Esperado:** 201 Created com dados do usuário

---

### **Teste 2: Listar Usuários**

```bash
curl -X GET 'http://localhost:3000/users?page=1&limit=10' \
  -H 'Authorization: Bearer SEU_TOKEN_AQUI'
```

**Resultado Esperado:** Lista paginada com todos os usuários

---

### **Teste 3: Atualizar Usuário (PATCH)**

```bash
# Atualizar nome e email (sem password)
curl -X PATCH 'http://localhost:3000/users/5' \
  -H 'Authorization: Bearer SEU_TOKEN_AQUI' \
  -H 'Content-Type: application/json' \
  -d '{
    "firstname": "Usuario Atualizado",
    "email": "novo.email@sb.co.mz"
  }'
```

**Resultado Esperado:** 200 OK com dados atualizados

---

### **Teste 4: Atualizar Password**

```bash
# Atualizar apenas o password
curl -X PATCH 'http://localhost:3000/users/5' \
  -H 'Authorization: Bearer SEU_TOKEN_AQUI' \
  -H 'Content-Type: application/json' \
  -d '{
    "password": "novasenha123"
  }'
```

**Resultado Esperado:** 200 OK com password hasheado atualizado

---

### **Teste 5: Deletar Usuário**

```bash
curl -X DELETE 'http://localhost:3000/users/5' \
  -H 'Authorization: Bearer SEU_TOKEN_AQUI'
```

**Resultado Esperado:** 204 No Content

---

### **Teste 6: Validação de Duplicados**

```bash
# Tentar criar usuário com username duplicado
curl -X POST 'http://localhost:3000/users' \
  -H 'Authorization: Bearer SEU_TOKEN_AQUI' \
  -H 'Content-Type: application/json' \
  -d '{
    "username": "a830919",
    "firstname": "Duplicado",
    "lastname": "Teste",
    "email": "outro@sb.co.mz",
    "password": "senha123",
    "role": "VIEWER"
  }'
```

**Resultado Esperado:** 400 Bad Request com mensagem de erro

---

## 📊 Estrutura de Arquivos

```
/services/users.service.ts    ← Serviço com CRUD completo
/components/GerirUsuarios.tsx ← Interface de gestão
/data/mockData.ts             ← Dados offline
/types/index.ts               ← Tipagens (User, ApiUser)
/hooks/useAuth.ts             ← Hook de autenticação
/components/AdminOnly.tsx     ← Proteção de rota
```

---

## 🔧 Código-Fonte Relevante

### **users.service.ts - Método Update (PATCH)**

```typescript
async update(id: string, user: Partial<User> & { password?: string }): Promise<User> {
  try {
    // Construir payload dinâmico
    const payload: any = {};
    
    if (user.username !== undefined) payload.username = user.username;
    if (user.firstname !== undefined) payload.firstname = user.firstname;
    if (user.lastname !== undefined) payload.lastname = user.lastname;
    if (user.email !== undefined) payload.email = user.email;
    if (user.role !== undefined) payload.role = user.role;
    if (user.password !== undefined) payload.password = user.password;

    // ⭐ Usar PATCH para atualização parcial
    const response = await api.patch<ApiUser>(`/users/${id}`, payload);
    return this.convertApiUserToUser(response.data);
  } catch (error: any) {
    // Modo offline: atualizar localmente
    if (this.isOfflineMode || error.code === 'ERR_NETWORK') {
      // ... código offline
    }

    // Tratar erros 404, 400, etc.
    // ...
  }
}
```

---

## ✅ Checklist de Implementação

- [x] **Listar Usuários** (GET /users)
  - [x] Paginação server-side
  - [x] Pesquisa
  - [x] Filtro por role
  - [x] Loading state
  - [x] Fallback offline

- [x] **Buscar por ID** (GET /users/:id)
  - [x] Integração com API
  - [x] Fallback offline
  - [x] Tratamento de erro 404

- [x] **Criar Usuário** (POST /users)
  - [x] Formulário completo
  - [x] Validações
  - [x] Verificação de duplicados
  - [x] Password obrigatória
  - [x] Toast de sucesso/erro

- [x] **Atualizar Usuário** (PATCH /users/:id) ⭐
  - [x] Método PATCH implementado
  - [x] Payload dinâmico
  - [x] Password opcional
  - [x] Validações
  - [x] Pré-preenchimento de dados
  - [x] Toast de sucesso/erro

- [x] **Deletar Usuário** (DELETE /users/:id)
  - [x] Confirmação obrigatória
  - [x] Proteção (não deletar própria conta)
  - [x] Loading state
  - [x] Reload automático da lista

- [x] **Permissões RBAC**
  - [x] Rota protegida
  - [x] Menu condicional
  - [x] Botões desabilitados
  - [x] Validação no handler

- [x] **Modo Offline**
  - [x] Dados mock
  - [x] CRUD funcional
  - [x] Indicadores visuais
  - [x] Fallback automático

---

## 📘 Documentos Relacionados

- [OFFLINE_MODE_USERS.md](./OFFLINE_MODE_USERS.md) - Detalhes do modo offline
- [SECURITY_USERS.md](./SECURITY_USERS.md) - Segurança e permissões
- [BACKEND_CONNECTION.md](./BACKEND_CONNECTION.md) - Configuração da API
- [INICIAR_BACKEND.md](./INICIAR_BACKEND.md) - Como iniciar o backend
- [SOLUCAO_SERVIDOR_OFFLINE.md](./SOLUCAO_SERVIDOR_OFFLINE.md) - Troubleshooting

---

**✅ Status:** Implementação 100% completa  
**📅 Última atualização:** 08/11/2025  
**🏦 Standard Bank - Sistema de Gestão de Eventos**
