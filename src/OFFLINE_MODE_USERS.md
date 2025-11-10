# Modo Offline - Gestão de Usuários

## 🔌 Funcionalidade Offline Implementada

O módulo de gestão de usuários agora suporta **modo offline completo**, permitindo que o sistema continue funcionando mesmo quando o backend não está disponível.

---

## ✅ Funcionalidades no Modo Offline

### **1. Listagem de Usuários**
- ✅ Exibe 4 usuários mock pré-configurados
- ✅ Pesquisa funciona localmente (username, nome, email)
- ✅ Filtro por role funciona localmente
- ✅ Paginação funciona localmente
- ⚠️ Aviso visual: "Servidor offline. Usando dados locais."

### **2. Criar Usuário**
- ✅ Cria usuário localmente com ID único (`mock-{timestamp}`)
- ✅ Validação de campos obrigatórios
- ✅ Validação de email duplicado (local)
- ✅ Validação de username duplicado (local)
- ⚠️ Toast: "Usuário criado localmente (servidor offline)"

### **3. Editar Usuário**
- ✅ Atualiza usuário na lista local
- ✅ Validação de duplicados (local)
- ✅ Mantém ID original
- ⚠️ Toast de confirmação

### **4. Deletar Usuário**
- ✅ Remove usuário da lista local
- ✅ Validação de existência
- ⚠️ Toast de confirmação

---

## 📦 Dados Mock Pré-configurados

```typescript
export const mockUsers: User[] = [
  { 
    id: "1", 
    username: "a830919", 
    firstname: "Lazaro", 
    lastname: "Mbaila", 
    email: "lazaro@sb.co.mz", 
    role: "ADMIN" 
  },
  { 
    id: "2", 
    username: "c830920", 
    firstname: "Joao", 
    lastname: "Mabote", 
    email: "joao@sb.co.mz", 
    role: "COMMANDCENTRE" 
  },
  { 
    id: "3", 
    username: "v830921", 
    firstname: "Maria", 
    lastname: "Silva", 
    email: "maria@sb.co.mz", 
    role: "VIEWER" 
  },
  { 
    id: "4", 
    username: "c830912", 
    firstname: "Videiro", 
    lastname: "Sitoe", 
    email: "videiro.sitoe@sb.co.mz", 
    role: "COMMANDCENTRE" 
  },
];
```

---

## 🔄 Detecção de Modo Offline

O serviço detecta automaticamente quando o servidor está offline:

```typescript
try {
  // Tenta requisição à API
  const response = await api.get('/users', { params });
  this.isOfflineMode = false;
  return response.data;
} catch (error) {
  // Servidor offline - usa dados mock
  console.warn('Servidor offline. Usando dados locais.');
  this.isOfflineMode = true;
  return mockData;
}
```

### **Indicadores de Modo Offline:**

1. **Console:** `Servidor offline. Usando dados locais para usuários.`
2. **Toast (Criar):** `Usuário criado localmente (servidor offline)`
3. **ServerStatusBadge:** Mostra "Servidor Offline" na topbar

---

## 🎯 Filtros Locais (Offline)

### **Pesquisa (Search):**
Busca em múltiplos campos:
- Username
- Nome (firstname)
- Apelido (lastname)
- Email

```typescript
const searchLower = params.search.toLowerCase();
filtered = users.filter(user =>
  user.username.toLowerCase().includes(searchLower) ||
  user.firstname.toLowerCase().includes(searchLower) ||
  user.lastname.toLowerCase().includes(searchLower) ||
  user.email.toLowerCase().includes(searchLower)
);
```

### **Filtro por Role:**
```typescript
if (params.role) {
  filtered = users.filter(user => user.role === params.role);
}
```

### **Paginação:**
```typescript
const page = params?.page || 1;
const limit = params?.limit || 10;
const startIndex = (page - 1) * limit;
const endIndex = startIndex + limit;
const paginatedData = filtered.slice(startIndex, endIndex);
```

---

## ⚠️ Limitações do Modo Offline

### **1. Persistência**
- ❌ Dados não são salvos no localStorage
- ❌ Ao recarregar a página, volta aos dados mock originais
- ⚙️ **Solução futura:** Implementar localStorage

### **2. Sincronização**
- ❌ Alterações offline não são sincronizadas quando servidor volta online
- ⚙️ **Solução futura:** Fila de sincronização

### **3. Senha**
- ❌ Password criada offline não é criptografada
- ✅ Campo password não é salvo nos dados mock (segurança)

### **4. Validações Simplificadas**
- ✅ Validação de duplicados (local)
- ❌ Validações complexas do backend não são executadas

---

## 🔐 Segurança no Modo Offline

### **Protegido:**
- ✅ Verificação de role ADMIN permanece ativa
- ✅ Não pode deletar a própria conta
- ✅ Validação de campos obrigatórios
- ✅ Validação de email formato
- ✅ Password não é exibida nos dados mock

### **Não Protegido:**
- ⚠️ Validações avançadas do backend
- ⚠️ Criptografia de senha (apenas no backend)

---

## 📊 Comparação: Online vs Offline

| Funcionalidade | Online (API) | Offline (Mock) |
|---------------|--------------|----------------|
| **Listar usuários** | ✅ Completo | ✅ Limitado (4 usuários) |
| **Pesquisa** | ✅ Server-side | ✅ Client-side |
| **Filtro por role** | ✅ Server-side | ✅ Client-side |
| **Paginação** | ✅ Server-side | ✅ Client-side |
| **Criar usuário** | ✅ Com criptografia | ⚠️ Sem criptografia |
| **Editar usuário** | ✅ Completo | ✅ Completo |
| **Deletar usuário** | ✅ Completo | ✅ Completo |
| **Persistência** | ✅ Banco de dados | ❌ Memória (temporário) |
| **Sincronização** | ✅ Automática | ❌ N/A |
| **Validação duplicados** | ✅ Global | ⚠️ Local (4 usuários) |

---

## 🚀 Melhorias Futuras

### **Fase 1: Persistência**
```typescript
// Salvar no localStorage
localStorage.setItem('mockUsers', JSON.stringify(this.mockUsersData));

// Carregar do localStorage
const saved = localStorage.getItem('mockUsers');
if (saved) {
  this.mockUsersData = JSON.parse(saved);
}
```

### **Fase 2: Sincronização**
```typescript
// Fila de operações pendentes
interface PendingOperation {
  type: 'CREATE' | 'UPDATE' | 'DELETE';
  data: any;
  timestamp: string;
}

// Sincronizar quando servidor voltar online
async syncPendingOperations() {
  const pending = getPendingOperations();
  for (const op of pending) {
    await executeSyncOperation(op);
  }
}
```

### **Fase 3: Service Worker**
- Implementar PWA
- Cache de requisições
- Sincronização em background

---

## 🧪 Testando Modo Offline

### **Teste 1: Simular Servidor Offline**
1. Parar o backend (`Ctrl+C`)
2. Acessar página de usuários
3. ✅ ESPERADO: Lista mostra 4 usuários mock
4. ✅ ESPERADO: Console mostra "Servidor offline..."

### **Teste 2: Criar Usuário Offline**
1. Servidor offline
2. Clicar "Novo Usuário"
3. Preencher formulário
4. ✅ ESPERADO: Toast "criado localmente (servidor offline)"
5. ✅ ESPERADO: Usuário aparece na lista com ID `mock-{timestamp}`

### **Teste 3: Filtros Offline**
1. Servidor offline
2. Pesquisar "maria"
3. ✅ ESPERADO: Mostra apenas Maria Silva
4. Filtrar por role "ADMIN"
5. ✅ ESPERADO: Mostra apenas Lazaro Mbaila

### **Teste 4: Recarregar Página**
1. Criar usuário offline
2. Recarregar página (F5)
3. ✅ ESPERADO: Volta aos 4 usuários mock originais
4. ❌ LIMITAÇÃO: Novo usuário não persiste

---

## 📝 Logs e Debug

### **Console Warnings:**
```
Servidor offline. Usando dados locais para usuários.
```

### **Toast Messages:**
```
⚠️ Usuário criado localmente (servidor offline)
✅ Usuário criado com sucesso! (online)
❌ Erro ao salvar usuário (validação falhou)
```

### **Network Tab (DevTools):**
```
GET /users → Failed (Network Error)
↓
Fallback para mockUsers
```

---

## 🎯 Status Atual

| Item | Status |
|------|--------|
| **Modo offline** | ✅ Implementado |
| **Dados mock** | ✅ 4 usuários |
| **Filtros locais** | ✅ Funcionando |
| **CRUD offline** | ✅ Completo |
| **Persistência** | ❌ Não implementado |
| **Sincronização** | ❌ Não implementado |
| **Service Worker** | ❌ Não implementado |

---

**Última atualização:** 08/11/2025  
**Versão:** 1.0  
**Status:** ✅ FUNCIONAL - Modo Offline Básico
