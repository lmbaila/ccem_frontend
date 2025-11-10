# 🚀 Guia Rápido: Iniciar o Backend

## ⚡ Passos Rápidos (5 minutos)

### 1️⃣ **Verificar se o Backend Está Instalado**

```bash
# Navegue até a pasta do backend
cd ../standard-bank-event-backend

# Se a pasta não existir, clone o repositório
git clone <URL_DO_REPOSITORIO_BACKEND> standard-bank-event-backend
cd standard-bank-event-backend
```

---

### 2️⃣ **Instalar Dependências**

```bash
npm install
```

---

### 3️⃣ **Configurar Banco de Dados**

```bash
# Criar arquivo .env (copiar do exemplo)
cp .env.example .env

# Editar .env com suas configurações
nano .env
```

**Conteúdo mínimo do `.env`:**
```env
DATABASE_URL="postgresql://usuario:senha@localhost:5432/standard_bank_events"
JWT_SECRET="seu-secret-jwt-aqui-minimo-32-caracteres"
PORT=3000
```

---

### 4️⃣ **Rodar Migrações do Prisma**

```bash
# Gerar cliente Prisma
npx prisma generate

# Rodar migrações
npx prisma migrate dev

# (Opcional) Popular banco com dados iniciais
npx prisma db seed
```

---

### 5️⃣ **Iniciar o Backend**

```bash
# Modo desenvolvimento
npm run dev
```

**Você deve ver:**
```
🚀 Server is running on http://localhost:3000
✅ Database connected successfully
```

---

## ✅ Verificar se Funcionou

### **Teste 1: Health Check**
```bash
curl http://localhost:3000
```

**Resposta esperada:** `{"message":"Standard Bank Events API"}`

---

### **Teste 2: Fazer Login**
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"a830919","password":"admin123"}'
```

**Resposta esperada:** JSON com `access_token`

---

## 🐛 Problemas Comuns

### **Erro: "Cannot find module 'prisma'"**
```bash
npm install prisma @prisma/client --save-dev
npx prisma generate
```

---

### **Erro: "Database connection failed"**

1. **PostgreSQL está rodando?**
   ```bash
   # Linux/Mac
   sudo service postgresql status
   
   # Windows
   # Verificar nos serviços do Windows
   ```

2. **Criar banco de dados:**
   ```bash
   # Entrar no PostgreSQL
   psql -U postgres
   
   # Criar banco
   CREATE DATABASE standard_bank_events;
   
   # Sair
   \q
   ```

3. **Verificar credenciais no .env**
   - Usuário correto?
   - Senha correta?
   - Host correto? (localhost)
   - Porta correta? (5432)

---

### **Erro: "Port 3000 already in use"**

```bash
# Linux/Mac - Encontrar processo na porta 3000
lsof -i :3000

# Matar processo
kill -9 <PID>

# Ou usar outra porta no .env
PORT=3001
```

---

### **Erro: "JWT_SECRET is required"**

Adicionar no `.env`:
```env
JWT_SECRET="standard-bank-jwt-secret-2025-mozambique-eventos-sistema"
```

---

## 📂 Estrutura Esperada do Backend

```
standard-bank-event-backend/
├── src/
│   ├── auth/
│   ├── users/
│   ├── events/
│   ├── services/
│   ├── technicians/
│   ├── teams/
│   └── main.ts
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── .env
├── package.json
└── tsconfig.json
```

---

## 🔄 Reiniciar o Backend

```bash
# Parar (Ctrl+C)
# Depois:
npm run dev
```

---

## 📊 Logs Úteis

### **Backend rodando com sucesso:**
```
[Nest] 12345  - 08/11/2025, 09:00:00     LOG [NestFactory] Starting Nest application...
[Nest] 12345  - 08/11/2025, 09:00:00     LOG [InstanceLoader] AppModule dependencies initialized
[Nest] 12345  - 08/11/2025, 09:00:00     LOG [RoutesResolver] AuthController {/auth}
[Nest] 12345  - 08/11/2025, 09:00:00     LOG [RoutesResolver] UsersController {/users}
[Nest] 12345  - 08/11/2025, 09:00:00     LOG [NestApplication] Nest application successfully started
🚀 Server is running on http://localhost:3000
```

---

## 🎯 Próximos Passos

1. ✅ Backend rodando
2. ✅ Testar login
3. ✅ Atualizar frontend (recarregar página)
4. ✅ Verificar se o alerta "Servidor Offline" desaparece

---

## 📞 Suporte

- **Documentação completa:** [INICIAR_BACKEND.md](./INICIAR_BACKEND.md)
- **Troubleshooting:** [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)
- **Conexão:** [BACKEND_CONNECTION.md](./BACKEND_CONNECTION.md)

---

**✅ Status:** Guia rápido de inicialização  
**📅 Última atualização:** 08/11/2025  
**🏦 Standard Bank - Sistema de Gestão de Eventos**
