# Segurança da Gestão de Usuários

## 🔒 Controle de Acesso - SOMENTE ADMIN

A gestão de usuários possui múltiplas camadas de proteção para garantir que **APENAS ADMINISTRADORES** possam acessar e manipular contas de usuários.

---

## 📋 Camadas de Proteção Implementadas

### 1. **Proteção de Rota (App.tsx)**
```tsx
{currentPage === "usuarios" && (
  <AdminOnly>
    <GerirUsuarios />
  </AdminOnly>
)}
```
- ✅ Componente `<AdminOnly>` bloqueia acesso completo
- ✅ Usuários não-admin veem tela de "Acesso Restrito"
- ✅ Não conseguem carregar o componente GerirUsuarios

### 2. **Visibilidade no Menu (Layout.tsx)**
```tsx
{ id: "usuarios", label: "Usuários", icon: Lock, adminOnly: true }
```
- ✅ Item de menu marcado como `adminOnly: true`
- ✅ Usuários não-admin não veem a opção no menu
- ✅ Impossível navegar para a página via interface

### 3. **Verificação no Componente (GerirUsuarios.tsx)**
```tsx
const { user: currentUser } = useAuth();
const isAdmin = currentUser?.role === 'ADMIN';
```

**Proteções aplicadas:**
- ✅ Botão "Novo Usuário" desabilitado para não-admin
- ✅ Botões de editar/deletar desabilitados para não-admin
- ✅ Card de aviso exibido para não-admin
- ✅ Todas as operações verificam `isAdmin` antes de executar

### 4. **Validação no Backend (API)**
```typescript
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
```
- ✅ Endpoint protegido com guard de autenticação
- ✅ Endpoint protegido com guard de role (ADMIN)
- ✅ Mesmo que frontend seja burlado, backend rejeita requisição

---

## 🛡️ Proteções Específicas

### **Criação de Usuários**
```typescript
if (!isAdmin) {
  toast.error("Apenas administradores podem realizar esta ação");
  return;
}
```
- Botão desabilitado visualmente
- Verificação antes de abrir formulário
- Verificação antes de enviar para API
- API rejeita se não for ADMIN

### **Edição de Usuários**
```typescript
disabled={!isAdmin}
title={!isAdmin ? "Apenas administradores podem editar" : ""}
```
- Botão com tooltip explicativo
- Verificação antes de abrir formulário
- Verificação antes de enviar para API
- API rejeita se não for ADMIN

### **Exclusão de Usuários**
```typescript
disabled={!isAdmin || currentUser?.id === user.id}
```
- **Dupla proteção:**
  1. Usuário deve ser ADMIN
  2. Não pode deletar a própria conta
- Verificação antes de abrir dialog de confirmação
- Verificação antes de confirmar exclusão
- API rejeita auto-exclusão

---

## 🔐 Fluxo de Segurança Completo

```
┌─────────────────────────────────────────────────────────┐
│ 1. Usuário tenta acessar /usuarios                      │
│    ↓                                                     │
│ 2. Layout.tsx verifica role                             │
│    ├─ ADMIN: Mostra item no menu                        │
│    └─ Outros: Esconde item do menu                      │
│                                                          │
│ 3. Se tentar acessar diretamente via URL                │
│    ↓                                                     │
│ 4. AdminOnly wrapper verifica role                      │
│    ├─ ADMIN: Renderiza GerirUsuarios                    │
│    └─ Outros: Mostra tela "Acesso Restrito"             │
│                                                          │
│ 5. Se burlar frontend (DevTools, etc)                   │
│    ↓                                                     │
│ 6. API verifica token JWT + role                        │
│    ├─ ADMIN: Processa requisição                        │
│    └─ Outros: 403 Forbidden                             │
└─────────────────────────────────────────────────────────┘
```

---

## ⚠️ Avisos para Usuários Não-Admin

### **Card de Aviso no Topo da Página**
```tsx
{!isAdmin && (
  <Card className="p-4 bg-amber-50 border-amber-200">
    <Lock className="h-5 w-5 text-amber-600" />
    <strong>Acesso Limitado:</strong> 
    Apenas administradores podem criar, editar ou eliminar usuários.
  </Card>
)}
```

### **Tooltips nos Botões Desabilitados**
- "Apenas administradores podem criar usuários"
- "Apenas administradores podem editar"
- "Apenas administradores podem eliminar"
- "Não pode eliminar a sua própria conta"

---

## 🚫 Ações Bloqueadas para Não-Admin

| Ação | Admin | Command Centre | Viewer |
|------|-------|----------------|--------|
| **Ver lista de usuários** | ❌ Bloqueado | ❌ Bloqueado | ❌ Bloqueado |
| **Criar usuário** | ✅ Permitido | ❌ Bloqueado | ❌ Bloqueado |
| **Editar usuário** | ✅ Permitido | ❌ Bloqueado | ❌ Bloqueado |
| **Deletar usuário** | ✅ Permitido* | ❌ Bloqueado | ❌ Bloqueado |
| **Deletar a si mesmo** | ❌ Bloqueado | ❌ Bloqueado | ❌ Bloqueado |

*\* Admin pode deletar qualquer usuário, exceto a própria conta*

---

## 🔍 Testando Segurança

### **Teste 1: Acesso Via Menu**
1. Fazer login como COMMANDCENTRE ou VIEWER
2. Verificar que item "Usuários" não aparece no menu
3. ✅ ESPERADO: Item invisível

### **Teste 2: Acesso Direto**
1. Fazer login como não-admin
2. Modificar `currentPage` no DevTools para "usuarios"
3. ✅ ESPERADO: Tela "Acesso Restrito" exibida

### **Teste 3: Botões Desabilitados**
1. Se conseguir acessar (burlando proteções)
2. Verificar que botões estão desabilitados
3. ✅ ESPERADO: Botões cinzas com tooltips

### **Teste 4: API Protection**
1. Tentar fazer POST/PATCH/DELETE via Postman/curl
2. Com token de não-admin
3. ✅ ESPERADO: 403 Forbidden

---

## 📊 Resumo de Segurança

| Camada | Proteção | Status |
|--------|----------|--------|
| **Menu** | `adminOnly: true` | ✅ Implementado |
| **Rota** | `<AdminOnly>` wrapper | ✅ Implementado |
| **Componente** | `isAdmin` checks | ✅ Implementado |
| **UI** | Botões desabilitados | ✅ Implementado |
| **Avisos** | Cards e tooltips | ✅ Implementado |
| **Backend** | JWT + RolesGuard | ✅ Implementado |

---

## 🎯 Conclusão

A gestão de usuários está protegida em **6 camadas diferentes**, garantindo que:

1. ✅ Apenas ADMIN pode acessar a página
2. ✅ Apenas ADMIN pode criar usuários
3. ✅ Apenas ADMIN pode editar usuários
4. ✅ Apenas ADMIN pode deletar usuários
5. ✅ Ninguém pode deletar a própria conta
6. ✅ Backend valida todas as requisições

**Mesmo que todas as proteções frontend sejam burladas, o backend SEMPRE bloqueia usuários não-admin.**

---

**Última atualização:** 08/11/2025  
**Versão da Segurança:** 1.0  
**Status:** ✅ PRODUÇÃO - APROVADO
