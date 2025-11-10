# 🧪 Script de Teste - CRUD de Usuários

## 📋 Guia de Testes Completo

Este documento fornece scripts prontos para testar todas as operações CRUD de usuários.

---

## 🔧 Pré-requisitos

1. ✅ Backend rodando em `http://localhost:3000`
2. ✅ Banco de dados configurado
3. ✅ `curl` instalado (ou Postman/Insomnia)

---

## 🎯 Passo 1: Fazer Login

### **Obter Token de Autenticação**

```bash
curl -X POST 'http://localhost:3000/auth/login' \
  -H 'Content-Type: application/json' \
  -d '{
    "username": "a830919",
    "password": "admin123"
  }'
```

### **Resposta Esperada:**
```json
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

### **Copiar o Token:**
```bash
# Defina o token como variável de ambiente
export TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# Ou substitua nos comandos abaixo por SEU_TOKEN_AQUI
```

---

## ✅ Teste 1: Listar Todos os Usuários

### **Comando:**
```bash
curl -X GET 'http://localhost:3000/users?page=1&limit=10' \
  -H "Authorization: Bearer $TOKEN"
```

### **Ou sem variável de ambiente:**
```bash
curl -X GET 'http://localhost:3000/users?page=1&limit=10' \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```

### **Resposta Esperada:**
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
    },
    {
      "id": 2,
      "username": "b123456",
      "firstname": "Carlos",
      "lastname": "Silva",
      "email": "carlos@sb.co.mz",
      "role": "COMMANDCENTRE",
      "createdAt": "2025-11-08T08:56:11.435Z",
      "updatedAt": "2025-11-08T08:56:11.435Z"
    }
  ],
  "total": 4,
  "page": 1,
  "limit": 10
}
```

### **Status Esperado:** `200 OK`

---

## ✅ Teste 2: Buscar Usuário por ID

### **Comando:**
```bash
curl -X GET 'http://localhost:3000/users/1' \
  -H "Authorization: Bearer $TOKEN"
```

### **Resposta Esperada:**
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

### **Status Esperado:** `200 OK`

---

## ✅ Teste 3: Criar Novo Usuário

### **Comando:**
```bash
curl -X POST 'http://localhost:3000/users' \
  -H "Authorization: Bearer $TOKEN" \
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

### **Resposta Esperada:**
```json
{
  "id": 5,
  "username": "teste001",
  "firstname": "Usuario",
  "lastname": "Teste",
  "email": "teste@sb.co.mz",
  "password": "$2b$10$XyZ...", // Hash bcrypt
  "role": "VIEWER",
  "createdAt": "2025-11-08T09:00:00.000Z",
  "updatedAt": "2025-11-08T09:00:00.000Z"
}
```

### **Status Esperado:** `201 Created`

### **Validações Testadas:**
- ✅ Username obrigatório
- ✅ Firstname obrigatório
- ✅ Lastname obrigatório
- ✅ Email obrigatório e válido
- ✅ Password obrigatória
- ✅ Role obrigatório

---

## ✅ Teste 4: Atualizar Usuário (PATCH) - Todos os Campos

### **Comando:**
```bash
curl -X PATCH 'http://localhost:3000/users/5' \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{
    "firstname": "Usuario Atualizado",
    "lastname": "Teste Atualizado",
    "email": "teste.atualizado@sb.co.mz",
    "password": "novasenha123",
    "role": "COMMANDCENTRE"
  }'
```

### **Resposta Esperada:**
```json
{
  "id": 5,
  "username": "teste001",
  "firstname": "Usuario Atualizado",
  "lastname": "Teste Atualizado",
  "email": "teste.atualizado@sb.co.mz",
  "password": "$2b$10$ABC...", // Novo hash
  "role": "COMMANDCENTRE",
  "createdAt": "2025-11-08T09:00:00.000Z",
  "updatedAt": "2025-11-08T09:15:00.000Z" // Atualizado
}
```

### **Status Esperado:** `200 OK`

---

## ✅ Teste 5: Atualizar Usuário (PATCH) - Apenas Alguns Campos

### **Comando:**
```bash
# Atualizar apenas nome e email (SEM password)
curl -X PATCH 'http://localhost:3000/users/5' \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{
    "firstname": "Nome Novo",
    "email": "email.novo@sb.co.mz"
  }'
```

### **Resposta Esperada:**
```json
{
  "id": 5,
  "username": "teste001",
  "firstname": "Nome Novo",
  "lastname": "Teste Atualizado", // Não mudou
  "email": "email.novo@sb.co.mz",
  "password": "$2b$10$ABC...", // Mesmo hash (não mudou)
  "role": "COMMANDCENTRE", // Não mudou
  "createdAt": "2025-11-08T09:00:00.000Z",
  "updatedAt": "2025-11-08T09:20:00.000Z" // Atualizado
}
```

### **Status Esperado:** `200 OK`

### **Validações:**
- ✅ Apenas campos fornecidos são atualizados
- ✅ Password permanece inalterada se não enviada
- ✅ Outros campos mantêm valores anteriores

---

## ✅ Teste 6: Atualizar Apenas Password

### **Comando:**
```bash
curl -X PATCH 'http://localhost:3000/users/5' \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{
    "password": "supersenha2025"
  }'
```

### **Resposta Esperada:**
```json
{
  "id": 5,
  "username": "teste001",
  "firstname": "Nome Novo",
  "lastname": "Teste Atualizado",
  "email": "email.novo@sb.co.mz",
  "password": "$2b$10$DEF...", // Novo hash
  "role": "COMMANDCENTRE",
  "createdAt": "2025-11-08T09:00:00.000Z",
  "updatedAt": "2025-11-08T09:25:00.000Z"
}
```

### **Status Esperado:** `200 OK`

---

## ✅ Teste 7: Pesquisar Usuários

### **Por Nome:**
```bash
curl -X GET 'http://localhost:3000/users?page=1&limit=10&search=Lazaro' \
  -H "Authorization: Bearer $TOKEN"
```

### **Por Email:**
```bash
curl -X GET 'http://localhost:3000/users?page=1&limit=10&search=sb.co.mz' \
  -H "Authorization: Bearer $TOKEN"
```

### **Por Username:**
```bash
curl -X GET 'http://localhost:3000/users?page=1&limit=10&search=a830' \
  -H "Authorization: Bearer $TOKEN"
```

### **Resposta Esperada:**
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
  "total": 1,
  "page": 1,
  "limit": 10
}
```

---

## ✅ Teste 8: Filtrar por Role

### **Apenas ADMIN:**
```bash
curl -X GET 'http://localhost:3000/users?page=1&limit=10&role=ADMIN' \
  -H "Authorization: Bearer $TOKEN"
```

### **Apenas COMMANDCENTRE:**
```bash
curl -X GET 'http://localhost:3000/users?page=1&limit=10&role=COMMANDCENTRE' \
  -H "Authorization: Bearer $TOKEN"
```

### **Apenas VIEWER:**
```bash
curl -X GET 'http://localhost:3000/users?page=1&limit=10&role=VIEWER' \
  -H "Authorization: Bearer $TOKEN"
```

---

## ✅ Teste 9: Deletar Usuário

### **Comando:**
```bash
curl -X DELETE 'http://localhost:3000/users/5' \
  -H "Authorization: Bearer $TOKEN"
```

### **Resposta Esperada:**
```
(vazio)
```

### **Status Esperado:** `204 No Content`

### **Verificar se foi deletado:**
```bash
# Tentar buscar o usuário deletado
curl -X GET 'http://localhost:3000/users/5' \
  -H "Authorization: Bearer $TOKEN"
```

### **Resposta Esperada:**
```json
{
  "statusCode": 404,
  "message": "User not found",
  "error": "Not Found"
}
```

---

## ❌ Testes de Validação e Erros

### **Teste 10: Criar com Username Duplicado**
```bash
curl -X POST 'http://localhost:3000/users' \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{
    "username": "a830919",
    "firstname": "Teste",
    "lastname": "Duplicado",
    "email": "outro@sb.co.mz",
    "password": "senha123",
    "role": "VIEWER"
  }'
```

**Status Esperado:** `400 Bad Request`

**Resposta Esperada:**
```json
{
  "statusCode": 400,
  "message": "Username already exists",
  "error": "Bad Request"
}
```

---

### **Teste 11: Criar com Email Duplicado**
```bash
curl -X POST 'http://localhost:3000/users' \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{
    "username": "novo123",
    "firstname": "Teste",
    "lastname": "Duplicado",
    "email": "lazaro@sb.co.mz",
    "password": "senha123",
    "role": "VIEWER"
  }'
```

**Status Esperado:** `400 Bad Request`

---

### **Teste 12: Criar sem Campos Obrigatórios**
```bash
curl -X POST 'http://localhost:3000/users' \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{
    "username": "incompleto"
  }'
```

**Status Esperado:** `400 Bad Request`

**Resposta Esperada:**
```json
{
  "statusCode": 400,
  "message": [
    "firstname should not be empty",
    "lastname should not be empty",
    "email must be an email",
    "password should not be empty"
  ],
  "error": "Bad Request"
}
```

---

### **Teste 13: Atualizar com Email Inválido**
```bash
curl -X PATCH 'http://localhost:3000/users/1' \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{
    "email": "email-invalido"
  }'
```

**Status Esperado:** `400 Bad Request`

---

### **Teste 14: Buscar Usuário Inexistente**
```bash
curl -X GET 'http://localhost:3000/users/99999' \
  -H "Authorization: Bearer $TOKEN"
```

**Status Esperado:** `404 Not Found`

---

### **Teste 15: Sem Token de Autenticação**
```bash
curl -X GET 'http://localhost:3000/users'
```

**Status Esperado:** `401 Unauthorized`

**Resposta Esperada:**
```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

---

## 🎯 Teste Completo Sequencial

Execute todos os testes de uma vez:

```bash
#!/bin/bash

echo "🧪 Iniciando Testes CRUD de Usuários..."
echo ""

# 1. Login
echo "1️⃣ Fazendo login..."
TOKEN=$(curl -s -X POST 'http://localhost:3000/auth/login' \
  -H 'Content-Type: application/json' \
  -d '{"username":"a830919","password":"admin123"}' | jq -r '.access_token')

if [ -z "$TOKEN" ]; then
  echo "❌ Erro ao fazer login"
  exit 1
fi

echo "✅ Login realizado. Token: ${TOKEN:0:20}..."
echo ""

# 2. Listar usuários
echo "2️⃣ Listando usuários..."
curl -s -X GET "http://localhost:3000/users?page=1&limit=10" \
  -H "Authorization: Bearer $TOKEN" | jq '.data | length'
echo ""

# 3. Criar usuário
echo "3️⃣ Criando usuário de teste..."
USER_ID=$(curl -s -X POST 'http://localhost:3000/users' \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{
    "username": "teste_'$(date +%s)'",
    "firstname": "Usuario",
    "lastname": "Teste",
    "email": "teste_'$(date +%s)'@sb.co.mz",
    "password": "senha123",
    "role": "VIEWER"
  }' | jq -r '.id')

echo "✅ Usuário criado com ID: $USER_ID"
echo ""

# 4. Buscar por ID
echo "4️⃣ Buscando usuário criado..."
curl -s -X GET "http://localhost:3000/users/$USER_ID" \
  -H "Authorization: Bearer $TOKEN" | jq '.username'
echo ""

# 5. Atualizar (PATCH)
echo "5️⃣ Atualizando usuário (PATCH)..."
curl -s -X PATCH "http://localhost:3000/users/$USER_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{
    "firstname": "Usuario Atualizado",
    "email": "atualizado@sb.co.mz"
  }' | jq '.firstname'
echo ""

# 6. Deletar
echo "6️⃣ Deletando usuário..."
curl -s -X DELETE "http://localhost:3000/users/$USER_ID" \
  -H "Authorization: Bearer $TOKEN"
echo "✅ Usuário deletado"
echo ""

# 7. Verificar deleção
echo "7️⃣ Verificando se foi deletado..."
STATUS=$(curl -s -o /dev/null -w "%{http_code}" \
  -X GET "http://localhost:3000/users/$USER_ID" \
  -H "Authorization: Bearer $TOKEN")

if [ "$STATUS" == "404" ]; then
  echo "✅ Confirmado - Usuário não encontrado (404)"
else
  echo "❌ Erro - Status: $STATUS"
fi

echo ""
echo "✅ Todos os testes concluídos!"
```

### **Como executar:**
```bash
# Salvar em um arquivo
nano teste_users.sh

# Dar permissão de execução
chmod +x teste_users.sh

# Executar
./teste_users.sh
```

---

## 📊 Resumo dos Endpoints

| Operação | Método | Endpoint | Status |
|----------|--------|----------|--------|
| **Listar** | GET | `/users` | 200 |
| **Buscar** | GET | `/users/:id` | 200 / 404 |
| **Criar** | POST | `/users` | 201 / 400 |
| **Atualizar** | **PATCH** | `/users/:id` | 200 / 400 / 404 |
| **Deletar** | DELETE | `/users/:id` | 204 / 404 |

---

## ✅ Checklist de Testes

- [ ] Login funcionando
- [ ] Listar usuários (paginado)
- [ ] Buscar por ID
- [ ] Pesquisa (search)
- [ ] Filtro por role
- [ ] Criar usuário
- [ ] Atualizar todos os campos (PATCH)
- [ ] Atualizar apenas alguns campos (PATCH)
- [ ] Atualizar apenas password (PATCH)
- [ ] Deletar usuário
- [ ] Validação: username duplicado
- [ ] Validação: email duplicado
- [ ] Validação: campos obrigatórios
- [ ] Validação: email inválido
- [ ] Erro 404: usuário não encontrado
- [ ] Erro 401: sem autenticação

---

## 🐛 Troubleshooting

### **Erro: "Unauthorized"**
- ✅ Verifique se o token está correto
- ✅ Token pode ter expirado (fazer login novamente)
- ✅ Certifique-se de incluir "Bearer " antes do token

### **Erro: "Connection refused"**
- ✅ Backend está rodando?
- ✅ Porta 3000 está disponível?
- ✅ URL está correta?

### **Erro: "User not found"**
- ✅ ID do usuário existe no banco?
- ✅ Usuário foi deletado?

---

**📅 Última atualização:** 08/11/2025  
**🏦 Standard Bank - Sistema de Gestão de Eventos**
