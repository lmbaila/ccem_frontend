# 🚀 Como Iniciar o Backend

## ⚠️ Problema Atual

Você está vendo a mensagem:
```
Servidor offline. Usando dados locais para usuários.
```

Isso significa que o **backend não está rodando** e o sistema está usando **dados mock temporários**.

---

## 📋 Pré-requisitos

Antes de iniciar, certifique-se de ter:

- ✅ Node.js instalado (versão 16 ou superior)
- ✅ npm ou yarn instalado
- ✅ Código do backend (NestJS) clonado
- ✅ Banco de dados configurado (PostgreSQL, MySQL, etc.)

---

## 🔧 Passo a Passo para Iniciar o Backend

### **1. Navegue até a pasta do backend**

```bash
# Se o backend está em uma pasta separada
cd caminho/para/pasta/backend

# Exemplo:
cd ../eventos-backend
# ou
cd ~/projetos/standard-bank-backend
```

### **2. Instale as dependências (primeira vez)**

```bash
# Usando npm
npm install

# OU usando yarn
yarn install
```

### **3. Configure o arquivo .env**

Crie ou edite o arquivo `.env` na raiz do backend:

```bash
# Banco de dados
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=suasenha
DATABASE_NAME=eventos_db

# JWT
JWT_SECRET=sua_chave_secreta_super_segura
JWT_EXPIRATION=30m

# Servidor
PORT=3000
NODE_ENV=development

# CORS
FRONTEND_URL=http://localhost:5173
```

### **4. Execute as migrações do banco de dados**

```bash
# TypeORM
npm run typeorm migration:run

# OU Prisma
npx prisma migrate deploy
npx prisma generate

# OU Sequelize
npm run db:migrate
```

### **5. (Opcional) Popule o banco com dados iniciais**

```bash
# Seed do banco de dados
npm run seed

# OU
npm run db:seed
```

### **6. Inicie o servidor backend**

```bash
# Modo desenvolvimento (com hot-reload)
npm run start:dev

# OU modo produção
npm run build
npm run start:prod
```

### **7. Verifique se o servidor iniciou**

Você deve ver algo como:

```
[Nest] INFO [NestApplication] Nest application successfully started
[Nest] INFO Listening on http://localhost:3000
[Nest] INFO Connected to database
```

---

## ✅ Testando a Conexão

### **Teste 1: Via Browser**

Abra no navegador:
```
http://localhost:3000
```

Você deve ver uma resposta (pode ser 404 ou uma mensagem do NestJS).

### **Teste 2: Via curl**

```bash
# Testar endpoint de dashboards
curl http://localhost:3000/dashboards

# Testar login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"a830919","password":"admin123"}'
```

### **Teste 3: Via Frontend**

1. No frontend, vá até **Usuários** (menu lateral)
2. Clique em **"Testar Conexão"**
3. Deve mostrar: ✅ **"Conexão estabelecida!"**

---

## 🐛 Problemas Comuns

### **Erro: "Port 3000 is already in use"**

**Causa:** Já existe algo rodando na porta 3000.

**Solução 1:** Matar o processo:
```bash
# Linux/Mac
lsof -ti:3000 | xargs kill -9

# Windows
netstat -ano | findstr :3000
taskkill /PID [número_do_PID] /F
```

**Solução 2:** Usar outra porta:
```bash
# No backend/.env
PORT=3001

# No frontend/.env
VITE_API_BASE_URL=http://localhost:3001
```

### **Erro: "Cannot connect to database"**

**Causa:** Banco de dados não está rodando ou configuração incorreta.

**Soluções:**

```bash
# PostgreSQL
# Verificar se está rodando
sudo systemctl status postgresql
# ou
brew services list | grep postgresql

# Iniciar PostgreSQL
sudo systemctl start postgresql
# ou
brew services start postgresql

# Conectar manualmente para testar
psql -U postgres -d eventos_db
```

```bash
# MySQL
# Verificar se está rodando
sudo systemctl status mysql
# ou
brew services list | grep mysql

# Iniciar MySQL
sudo systemctl start mysql
# ou
brew services start mysql
```

### **Erro: "JWT_SECRET is not defined"**

**Causa:** Arquivo `.env` não configurado.

**Solução:** Criar arquivo `.env` (ver passo 3).

### **Erro: "Module not found"**

**Causa:** Dependências não instaladas.

**Solução:**
```bash
# Deletar node_modules e reinstalar
rm -rf node_modules
npm install
```

---

## 📂 Estrutura Esperada do Backend

```
backend/
├── .env                    ← Configurações
├── package.json
├── src/
│   ├── main.ts            ← Ponto de entrada
│   ├── app.module.ts
│   ├── auth/
│   ├── users/
│   ├── events/
│   ├── services/
│   ├── technicians/
│   ├── teams/
│   └── dashboards/
└── node_modules/
```

---

## 🔄 Reiniciando o Backend

### **Parar o servidor:**
```bash
# Pressione Ctrl+C no terminal onde está rodando
# OU
pkill -f "nest start"
```

### **Reiniciar com mudanças:**
```bash
npm run start:dev
```

### **Reiniciar em modo produção:**
```bash
npm run build
npm run start:prod
```

---

## 🌐 Endpoints Principais

Quando o backend estiver rodando, estes endpoints devem funcionar:

| Endpoint | Método | Descrição |
|----------|--------|-----------|
| `/auth/login` | POST | Login de usuário |
| `/users` | GET | Listar usuários (requer AUTH) |
| `/events` | GET | Listar eventos (requer AUTH) |
| `/services` | GET | Listar serviços (requer AUTH) |
| `/technicians` | GET | Listar técnicos (requer AUTH) |
| `/teams` | GET | Listar equipas (requer AUTH) |
| `/dashboards` | GET | Listar dashboards |

---

## 📊 Logs do Backend

### **Ver logs em tempo real:**
```bash
# O backend já mostra logs no terminal
npm run start:dev

# OU redirecionar para arquivo
npm run start:dev > backend.log 2>&1
```

### **Logs importantes:**
```
✅ [Nest] Nest application successfully started
✅ [TypeOrmModule] Database connection established
✅ [RouterExplorer] Mapped {/events, GET} route
❌ [ExceptionsHandler] Cannot connect to database
```

---

## 🎯 Checklist Rápido

Use este checklist para garantir que tudo está funcionando:

- [ ] Backend está rodando (`npm run start:dev`)
- [ ] Banco de dados está rodando
- [ ] Arquivo `.env` configurado corretamente
- [ ] Migrations executadas
- [ ] Porta 3000 disponível
- [ ] CORS configurado para aceitar `http://localhost:5173`
- [ ] Frontend consegue fazer login
- [ ] Dados reais aparecem no frontend (não mock)

---

## 💡 Dicas Extras

### **Executar backend e frontend simultaneamente:**

Crie um script no `package.json` raiz:

```json
{
  "scripts": {
    "dev": "concurrently \"cd backend && npm run start:dev\" \"cd frontend && npm run dev\""
  }
}
```

Instale o concurrently:
```bash
npm install -D concurrently
```

Execute:
```bash
npm run dev
```

### **Usar PM2 para manter backend rodando:**

```bash
# Instalar PM2
npm install -g pm2

# Iniciar backend com PM2
cd backend
pm2 start npm --name "eventos-api" -- run start:prod

# Ver logs
pm2 logs eventos-api

# Parar
pm2 stop eventos-api

# Reiniciar
pm2 restart eventos-api
```

---

## 📞 Precisa de Ajuda?

Se o backend continuar offline:

1. ✅ **Verifique os logs** do backend no terminal
2. ✅ **Teste manualmente** com curl ou Postman
3. ✅ **Verifique o banco de dados** está rodando
4. ✅ **Verifique o `.env`** está configurado
5. ✅ **Use o diagnóstico** no frontend (botão "Testar Conexão")

---

## 📄 Documentos Relacionados

- 📘 [BACKEND_CONNECTION.md](./BACKEND_CONNECTION.md) - Detalhes técnicos da conexão
- 📘 [API_INTEGRATION.md](./API_INTEGRATION.md) - Integração completa da API
- 📘 [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) - Resolução de problemas
- 📘 [OFFLINE_MODE_USERS.md](./OFFLINE_MODE_USERS.md) - Como funciona o modo offline

---

**Última atualização:** 08/11/2025  
**Standard Bank - Sistema de Gestão de Eventos**
