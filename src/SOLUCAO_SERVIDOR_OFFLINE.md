# ✅ Solução: "Servidor Offline"

## 🎯 Resumo Executivo

O aviso **"Servidor offline. Usando dados locais para usuários"** indica que o **backend não está acessível**. Implementamos uma solução completa com:

1. ✅ **Modo Offline Funcional** - Sistema continua funcionando com dados mock
2. ✅ **Diagnóstico de Conexão** - Interface visual para testar o servidor
3. ✅ **Documentação Completa** - Guias de como iniciar o backend
4. ✅ **Configuração Automática** - Arquivo `.env` criado

---

## 🔧 O Que Foi Implementado

### **1. Arquivo `.env` Criado**
```bash
# /.env
VITE_API_BASE_URL=http://localhost:3000
VITE_API_TIMEOUT=10000
VITE_ENV=development
```

**Ação:** Verifique se o arquivo existe na raiz do projeto.

### **2. Componente de Diagnóstico**
```
/components/ConnectionDiagnostic.tsx
```

**Funcionalidades:**
- ✅ Testa conexão com o backend automaticamente
- ✅ Mostra status visual (Online/Offline)
- ✅ Exibe detalhes técnicos (URL, tempo de resposta)
- ✅ Fornece instruções de solução
- ✅ Botão "Testar Novamente"

**Como usar:**
1. Vá até **Usuários** (menu lateral)
2. Clique em **"Testar Conexão"**
3. Veja o diagnóstico completo

### **3. Serviço com Modo Offline**
```
/services/users.service.ts (atualizado)
```

**Comportamento:**
- ✅ Tenta conectar ao backend primeiro
- ✅ Se falhar, usa dados mock automaticamente
- ✅ Mantém todas as funcionalidades (CRUD, filtros, paginação)
- ✅ Não interrompe o usuário com erros

### **4. Documentação Criada**

| Documento | Descrição |
|-----------|-----------|
| `INICIAR_BACKEND.md` | Guia completo de como iniciar o backend |
| `BACKEND_CONNECTION.md` | Detalhes técnicos da conexão |
| `OFFLINE_MODE_USERS.md` | Como funciona o modo offline |
| `SOLUCAO_SERVIDOR_OFFLINE.md` | Este documento |

---

## 🚀 Como Resolver (3 Opções)

### **Opção 1: Iniciar o Backend (Recomendado)**

#### **Passo a Passo:**

```bash
# 1. Navegue até a pasta do backend
cd ../backend
# ou
cd ~/projetos/eventos-backend

# 2. Instale dependências (primeira vez)
npm install

# 3. Configure o .env do backend
# Crie/edite o arquivo .env com:
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=suasenha
DATABASE_NAME=eventos_db
JWT_SECRET=chave_secreta_aqui
PORT=3000

# 4. Execute migrações (primeira vez)
npm run typeorm migration:run
# ou
npx prisma migrate deploy

# 5. Inicie o servidor
npm run start:dev
```

#### **Verificar se funcionou:**
```bash
# Teste no terminal
curl http://localhost:3000/dashboards

# Ou abra no navegador
http://localhost:3000
```

#### **No Frontend:**
1. Recarregue a página (F5)
2. Vá até **Usuários** > **"Testar Conexão"**
3. Deve mostrar: ✅ **"Conexão estabelecida!"**

---

### **Opção 2: Continuar em Modo Offline**

Se você não tem o backend disponível ainda, pode continuar usando o sistema normalmente:

#### **Funcionalidades Disponíveis:**
- ✅ Ver lista de usuários (4 usuários mock)
- ✅ Criar usuários (armazenamento temporário)
- ✅ Editar usuários (local)
- ✅ Deletar usuários (local)
- ✅ Pesquisa e filtros (client-side)
- ✅ Todas as outras páginas funcionam normalmente

#### **Limitações:**
- ❌ Dados não persistem ao recarregar a página
- ❌ Alterações não sincronizam com servidor
- ⚠️ Apenas para desenvolvimento/testes

#### **Indicador Visual:**
O sistema mostra claramente quando está offline:
```
⚠️ Usuário criado localmente (servidor offline)
```

---

### **Opção 3: Alterar URL do Backend**

Se o backend está rodando em outra URL/porta:

#### **Edite o arquivo `.env`:**
```bash
# Se backend está em outra porta
VITE_API_BASE_URL=http://localhost:3001

# Se backend está em servidor remoto
VITE_API_BASE_URL=https://api.standardbank.co.mz

# Se backend está em IP local
VITE_API_BASE_URL=http://192.168.1.100:3000
```

#### **Reinicie o frontend:**
```bash
# Pare o servidor (Ctrl+C)
# Inicie novamente
npm run dev
```

---

## 🔍 Diagnóstico Visual

### **Como Acessar:**

1. **Menu Lateral** → **Usuários** (🔒 apenas ADMIN)
2. Clique no botão **"Testar Conexão"** (topo da página)
3. Aguarde o diagnóstico automático

### **Interpretando os Resultados:**

#### **✅ Status: Online**
```
✅ Conectado ao servidor com sucesso!

Detalhes:
• URL: http://localhost:3000
• Endpoint: /dashboards
• Tempo de resposta: 145ms

✅ Conexão estabelecida! Todas as funcionalidades estão disponíveis.
```

**Ação:** Nenhuma. Está tudo funcionando!

---

#### **❌ Status: Offline**
```
❌ Servidor não está acessível

Detalhes:
• URL: http://localhost:3000
• Erro: Verifique se o backend está rodando

⚠️ Servidor não acessível. Verifique:
• O backend está rodando? Execute: npm run start:dev
• A URL está correta? Verifique o arquivo .env
• Firewall bloqueando a porta 3000?
• CORS configurado no backend?

ℹ️ O sistema está usando dados mock locais temporariamente.
```

**Ação:** Seguir as instruções na tela ou ver `INICIAR_BACKEND.md`

---

#### **🔄 Status: Verificando...**
```
🔄 Verificando conexão com o servidor...
```

**Ação:** Aguardar alguns segundos.

---

## 🐛 Troubleshooting Rápido

### **Backend não inicia:**

```bash
# Erro: "Port 3000 in use"
lsof -ti:3000 | xargs kill -9  # Mac/Linux
netstat -ano | findstr :3000  # Windows

# Erro: "Cannot connect to database"
sudo systemctl start postgresql
# ou
brew services start postgresql

# Erro: "Module not found"
rm -rf node_modules
npm install
```

### **Frontend não conecta:**

```bash
# Verificar arquivo .env
cat .env | grep VITE_API_BASE_URL

# Deve mostrar:
VITE_API_BASE_URL=http://localhost:3000

# Se não existir, criar:
echo "VITE_API_BASE_URL=http://localhost:3000" > .env

# Reiniciar frontend
npm run dev
```

### **CORS Error:**

No backend (NestJS), adicione:
```typescript
// main.ts
app.enableCors({
  origin: 'http://localhost:5173',
  credentials: true,
});
```

---

## 📊 Comparação: Online vs Offline

| Funcionalidade | Online (Backend) | Offline (Mock) |
|----------------|------------------|----------------|
| **Login** | ✅ Autenticação JWT | ⚠️ Auth simulado |
| **Listar Usuários** | ✅ Todos do banco | ⚠️ 4 usuários mock |
| **Criar Usuário** | ✅ Salva no banco | ⚠️ Temporário |
| **Editar Usuário** | ✅ Atualiza banco | ⚠️ Temporário |
| **Deletar Usuário** | ✅ Remove do banco | ⚠️ Temporário |
| **Pesquisa** | ✅ Server-side | ✅ Client-side |
| **Filtros** | ✅ Server-side | ✅ Client-side |
| **Paginação** | ✅ Server-side | ✅ Client-side |
| **Persistência** | ✅ Banco de dados | ❌ Memória |
| **Sincronização** | ✅ Tempo real | ❌ N/A |

---

## 🎯 Checklist de Resolução

Use este checklist para resolver o problema:

### **Frontend:**
- [x] Arquivo `.env` existe com `VITE_API_BASE_URL`
- [x] Frontend está rodando (`npm run dev`)
- [x] Porta 5173 disponível
- [x] Console não mostra erros de CORS

### **Backend:**
- [ ] Backend está instalado (`npm install`)
- [ ] Arquivo `.env` do backend configurado
- [ ] Banco de dados está rodando
- [ ] Migrações executadas
- [ ] Backend iniciado (`npm run start:dev`)
- [ ] Porta 3000 disponível
- [ ] CORS configurado para aceitar frontend
- [ ] Endpoint `/dashboards` responde

### **Teste:**
- [ ] `curl http://localhost:3000/dashboards` retorna dados
- [ ] Diagnóstico no frontend mostra "Online"
- [ ] Consegue fazer login
- [ ] Dados reais aparecem (não mock)

---

## 📞 Links Úteis

| Documento | O Que Contém |
|-----------|--------------|
| [INICIAR_BACKEND.md](./INICIAR_BACKEND.md) | **Guia completo de como iniciar o backend** |
| [BACKEND_CONNECTION.md](./BACKEND_CONNECTION.md) | Detalhes técnicos da API |
| [OFFLINE_MODE_USERS.md](./OFFLINE_MODE_USERS.md) | Como funciona o modo offline |
| [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) | Resolução de problemas gerais |
| [API_INTEGRATION.md](./API_INTEGRATION.md) | Integração completa da API |

---

## 💡 Resumo das Soluções

### **Solução Rápida (1 minuto):**
```bash
cd backend && npm run start:dev
```

### **Solução Completa (5 minutos):**
1. Ler `INICIAR_BACKEND.md`
2. Configurar `.env` do backend
3. Executar migrações
4. Iniciar backend
5. Testar conexão no frontend

### **Continuar Offline (imediato):**
- Sistema funciona normalmente
- Dados temporários
- Ideal para desenvolvimento/testes

---

## ✅ Status Atual

| Item | Status |
|------|--------|
| **Frontend** | ✅ Funcionando (modo offline) |
| **Modo Offline** | ✅ Implementado |
| **Diagnóstico** | ✅ Disponível |
| **Documentação** | ✅ Completa |
| **Backend** | ⚠️ Aguardando inicialização |

---

**Próximo Passo Recomendado:**  
📘 Leia [INICIAR_BACKEND.md](./INICIAR_BACKEND.md) para iniciar o servidor.

---

**Última atualização:** 08/11/2025  
**Standard Bank - Sistema de Gestão de Eventos**
