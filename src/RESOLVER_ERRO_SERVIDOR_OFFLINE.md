# 🔧 Como Resolver: "Servidor offline. Usando dados locais"

## 🎯 O Que Significa Este Erro?

Este aviso indica que o **frontend não conseguiu conectar ao backend**. O sistema continua funcionando em **modo offline** com dados mock, mas as alterações **não serão salvas** no banco de dados.

---

## ✅ Solução Rápida (3 Passos)

### **Passo 1: Verificar se o Backend Está Rodando**

Abra uma nova aba do terminal e execute:

```bash
# Navegar até a pasta do backend
cd ../standard-bank-event-backend

# Verificar se o backend está rodando
curl http://localhost:3000
```

**Se retornar erro:** O backend **não está rodando**. Vá para o Passo 2.

**Se retornar JSON:** O backend **está rodando**. Vá para o Passo 3.

---

### **Passo 2: Iniciar o Backend**

```bash
# Dentro da pasta do backend
npm run dev
```

**Aguarde até ver:**
```
🚀 Server is running on http://localhost:3000
✅ Database connected successfully
```

**Agora:**
1. Volte para o navegador
2. Recarregue a página (F5)
3. O alerta deve desaparecer ✅

---

### **Passo 3: Verificar a URL do Backend**

Se o backend está rodando mas o erro persiste:

1. **Verifique se o backend está em `http://localhost:3000`**
   ```bash
   curl http://localhost:3000
   ```

2. **Se estiver em outra porta (ex: 3001):**
   
   Crie um arquivo `.env` na raiz do frontend:
   ```bash
   # Na pasta do frontend
   nano .env
   ```
   
   Adicione:
   ```env
   VITE_API_BASE_URL=http://localhost:3001
   ```
   
   Reinicie o frontend:
   ```bash
   npm run dev
   ```

---

## 🔍 Diagnóstico Detalhado

### **Teste 1: Backend Está Acessível?**

```bash
curl http://localhost:3000
```

**✅ Sucesso:** 
```json
{"message":"Standard Bank Events API"}
```

**❌ Erro:**
```
curl: (7) Failed to connect to localhost port 3000: Connection refused
```
**→ Backend não está rodando**

---

### **Teste 2: Login Funciona?**

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"a830919","password":"admin123"}'
```

**✅ Sucesso:**
```json
{
  "access_token": "eyJhbGc...",
  "user": {...}
}
```

**❌ Erro 401:**
```json
{"statusCode":401,"message":"Unauthorized"}
```
**→ Credenciais incorretas ou usuário não existe**

---

### **Teste 3: Endpoint de Usuários Funciona?**

Primeiro, obtenha um token (Teste 2).

```bash
TOKEN="seu_token_aqui"

curl -X GET 'http://localhost:3000/users?page=1&limit=10' \
  -H "Authorization: Bearer $TOKEN"
```

**✅ Sucesso:**
```json
{
  "data": [...],
  "total": 4,
  "page": 1,
  "limit": 10
}
```

---

## 🐛 Problemas Comuns e Soluções

### **Problema 1: Backend Não Inicia**

**Erro:**
```
Error: Cannot find module '@nestjs/core'
```

**Solução:**
```bash
cd ../standard-bank-event-backend
npm install
npm run dev
```

---

### **Problema 2: Erro de Banco de Dados**

**Erro:**
```
Error: P1001: Can't reach database server at localhost:5432
```

**Solução:**

1. **PostgreSQL está rodando?**
   ```bash
   # Linux/Mac
   sudo service postgresql status
   sudo service postgresql start
   
   # Windows - Verificar Serviços
   ```

2. **Criar banco de dados:**
   ```bash
   psql -U postgres
   CREATE DATABASE standard_bank_events;
   \q
   ```

3. **Rodar migrações:**
   ```bash
   cd ../standard-bank-event-backend
   npx prisma migrate dev
   npx prisma generate
   ```

---

### **Problema 3: Porta 3000 Ocupada**

**Erro:**
```
Error: listen EADDRINUSE: address already in use :::3000
```

**Solução:**

**Opção A - Matar processo:**
```bash
# Linux/Mac
lsof -i :3000
kill -9 <PID>

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

**Opção B - Usar outra porta:**
```bash
# No backend, editar .env
PORT=3001

# No frontend, criar .env
VITE_API_BASE_URL=http://localhost:3001
```

---

### **Problema 4: CORS Error**

**Erro no console do navegador:**
```
Access to XMLHttpRequest at 'http://localhost:3000/users' from origin 'http://localhost:5173' has been blocked by CORS policy
```

**Solução:**

No backend, verificar arquivo `main.ts`:

```typescript
// src/main.ts
app.enableCors({
  origin: 'http://localhost:5173', // URL do frontend
  credentials: true,
});
```

---

### **Problema 5: Token Expirado**

**Sintoma:** Alerta mostra "Servidor online, mas token inválido"

**Solução:**

1. Fazer logout
2. Fazer login novamente
3. Novo token será gerado

Ou pelo console do navegador:
```javascript
localStorage.removeItem('access_token');
localStorage.removeItem('user');
window.location.reload();
```

---

## 🎨 Interface do Sistema

Quando o backend está **offline**, você verá:

### **Alerta no Topo da Página:**
```
┌─────────────────────────────────────────────┐
│ 🔴 Servidor Offline                         │
│                                             │
│ O backend não está acessível. O sistema    │
│ está usando dados locais (mock).           │
│                                             │
│ URL do backend: http://localhost:3000      │
│                                             │
│ Para conectar ao backend:                  │
│ 1. Certifique-se que está rodando          │
│ 2. Execute: npm run dev no backend         │
│                                             │
│ [Tentar Novamente] [Continuar Offline]     │
└─────────────────────────────────────────────┘
```

### **Botão de Diagnóstico:**
- Clique em **"Testar Conexão"** no topo da página
- Veja detalhes técnicos da conexão
- Copie logs para debug

---

## 📊 Checklist de Verificação

Use este checklist para diagnosticar o problema:

- [ ] Backend está rodando? (`npm run dev`)
- [ ] Backend responde em `http://localhost:3000`?
- [ ] PostgreSQL está rodando?
- [ ] Banco de dados existe?
- [ ] Migrações foram executadas?
- [ ] `.env` do backend está configurado?
- [ ] Porta 3000 está livre?
- [ ] CORS está habilitado no backend?
- [ ] Token de autenticação é válido?
- [ ] Frontend está apontando para URL correta?

---

## 🚀 Inicialização Completa (Primeira Vez)

Se é a **primeira vez** rodando o projeto:

### **1. Backend**
```bash
# Clonar repositório (se necessário)
git clone <URL_BACKEND> standard-bank-event-backend
cd standard-bank-event-backend

# Instalar
npm install

# Configurar
cp .env.example .env
nano .env  # Editar configurações

# Banco de dados
npx prisma generate
npx prisma migrate dev
npx prisma db seed  # Opcional

# Rodar
npm run dev
```

### **2. Frontend**
```bash
# Em outra aba do terminal
cd standard-bank-event-frontend

# Instalar (se necessário)
npm install

# Rodar
npm run dev
```

### **3. Acessar**
```
http://localhost:5173
```

**Login padrão:**
- Username: `a830919`
- Password: `admin123`

---

## 🆘 Ainda Não Funciona?

### **Copie estas informações:**

1. **Versão do Node.js:**
   ```bash
   node --version
   ```

2. **Log do backend:**
   ```bash
   cd ../standard-bank-event-backend
   npm run dev 2>&1 | tee backend.log
   ```

3. **Console do navegador:**
   - Abra DevTools (F12)
   - Vá em "Console"
   - Copie erros em vermelho

4. **Teste de conectividade:**
   ```bash
   curl -v http://localhost:3000
   ```

### **Entre em contato com:**
- Email: suporte@standardbank.co.mz
- Slack: #evento-system-support
- Docs: [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)

---

## 📚 Documentos Relacionados

- [INICIAR_BACKEND_RAPIDO.md](./INICIAR_BACKEND_RAPIDO.md) - Guia rápido (5 min)
- [INICIAR_BACKEND.md](./INICIAR_BACKEND.md) - Guia completo
- [BACKEND_CONNECTION.md](./BACKEND_CONNECTION.md) - API endpoints
- [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) - Problemas gerais
- [SOLUCAO_SERVIDOR_OFFLINE.md](./SOLUCAO_SERVIDOR_OFFLINE.md) - Detalhes técnicos

---

**✅ Resultado Esperado:**

Após seguir este guia, o alerta **"Servidor offline"** deve **desaparecer** e você verá:

```
✅ Conectado com sucesso ao backend!
```

---

**📅 Última atualização:** 08/11/2025  
**🏦 Standard Bank - Sistema de Gestão de Eventos**
