# Guia Rápido: Ações de Feedbacks

## Visão Geral dos Botões

Cada feedback pode ter até 3 ícones de ação, dependendo das permissões do usuário:

```
┌─────────────────────────────────────────────────────┐
│  👤 João Silva  [Você]                              │
│  📅 07/11/2025 10:30                                │
│                                      [✏️] [🗑️] [🔒]  │
│  "Este é o meu feedback sobre o evento..."          │
└─────────────────────────────────────────────────────┘

✏️ = Editar (Edit)
🗑️ = Remover (Trash2)  
🔒 = Bloqueado (Lock)
```

## Matriz de Permissões

### Legenda
- ✅ = Botão ativo (pode clicar)
- ⚠️ = Botão visível mas desabilitado (tooltip explica)
- ❌ = Botão não aparece
- ℹ️ = Ícone informativo (não clicável)

### Feedback PRÓPRIO (< 1 hora)
```
┌──────────────┬──────────┬──────────┬──────────┐
│   Situação   │  Editar  │ Remover  │ Bloqueio │
├──────────────┼──────────┼──────────┼──────────┤
│ Meu feedback │    ✅    │    ✅    │    ❌    │
│ (recente)    │  (azul)  │ (vermelho)│          │
└──────────────┴──────────┴──────────┴──────────┘
```

### Feedback PRÓPRIO (> 1 hora)
```
┌──────────────┬──────────┬──────────┬──────────┐
│   Situação   │  Editar  │ Remover  │ Bloqueio │
├──────────────┼──────────┼──────────┼──────────┤
│ Meu feedback │    ✅    │    ⚠️    │    ❌    │
│ (antigo)     │  (azul)  │  (cinza) │          │
│              │          │ "Só pode │          │
│              │          │ remover  │          │
│              │          │ até 1h"  │          │
└──────────────┴──────────┴──────────┴──────────┘
```

### Feedback de OUTRO (usuário comum)
```
┌──────────────┬──────────┬──────────┬──────────┐
│   Situação   │  Editar  │ Remover  │ Bloqueio │
├──────────────┼──────────┼──────────┼──────────┤
│ De outro     │    ❌    │    ⚠️    │    ℹ️    │
│ utilizador   │          │  (cinza) │  (cinza) │
│              │          │ "Apenas  │ "Não pode│
│              │          │ criador  │ editar..." │
│              │          │ ou ADMIN"│          │
└──────────────┴──────────┴──────────┴──────────┘
```

### Feedback de OUTRO (ADMIN < 1 hora)
```
┌──────────────┬──────────┬──────────┬──────────┐
│   Situação   │  Editar  │ Remover  │ Bloqueio │
├──────────────┼──────────┼──────────┼──────────┤
│ Sou ADMIN    │    ❌    │    ✅    │    ℹ️    │
│ feedback     │          │ (vermelho)│  (cinza) │
│ recente      │          │          │          │
└──────────────┴──────────┴──────────┴──────────┘
```

### Feedback de OUTRO (ADMIN > 1 hora)
```
┌──────────────┬──────────┬──────────┬──────────┐
│   Situação   │  Editar  │ Remover  │ Bloqueio │
├──────────────┼──────────┼──────────┼──────────┤
│ Sou ADMIN    │    ❌    │    ⚠️    │    ℹ️    │
│ feedback     │          │  (cinza) │  (cinza) │
│ antigo       │          │ "Só pode │          │
│              │          │ remover  │          │
│              │          │ até 1h"  │          │
└──────────────┴──────────┴──────────┴──────────┘
```

## Regras Resumidas

### EDITAR ✏️
```typescript
Pode editar SE:
  ✓ É o criador do feedback
  
Não pode editar:
  ✗ Feedback de outro usuário (mesmo ADMIN)
```

### REMOVER 🗑️
```typescript
Pode remover SE:
  ✓ É o criador do feedback
  ✓ OU é ADMIN
  E
  ✓ Feedback criado há menos de 1 hora
  
Não pode remover:
  ✗ Passou mais de 1 hora desde criação
  ✗ Não é criador nem ADMIN
```

### BLOQUEIO 🔒
```typescript
Ícone aparece quando:
  - Não é o criador
  - Apenas visual (não clicável)
  - Tooltip: "Não pode editar feedback de outro utilizador"
```

## Cálculo do Tempo (1 hora)

```typescript
const createdAt = new Date(feedback.createdAt);
const now = new Date();
const milliseconds = now.getTime() - createdAt.getTime();
const hours = milliseconds / (1000 * 60 * 60);

const canDelete = hours < 1;
```

### Exemplos
```
Criado às:  10:00
Agora:      10:30  → 0.5h  → ✅ PODE remover
Agora:      10:59  → 0.98h → ✅ PODE remover
Agora:      11:00  → 1.0h  → ❌ NÃO pode remover
Agora:      11:01  → 1.01h → ❌ NÃO pode remover
```

## Tooltips dos Botões

### Botão Editar (ativo)
```
title="Editar feedback"
```

### Botão Remover (ativo)
```
title="Remover feedback"
```

### Botão Remover (desabilitado - tempo)
```
title="Só pode remover até 1 hora após criação"
```

### Botão Remover (desabilitado - permissão)
```
title="Apenas o criador ou administrador pode remover"
```

### Ícone Bloqueio
```
title="Não pode editar feedback de outro utilizador"
```

## Confirmação de Remoção

Antes de remover, aparece uma confirmação:

```
┌─────────────────────────────────────────────┐
│  Tem a certeza que deseja remover este      │
│  feedback?                                   │
│                                              │
│  "Este é o texto do feedback que será       │
│  removido. Se for muito longo, mostra só    │
│  os primeiros 100 caracteres..."            │
│                                              │
│           [ Cancelar ]  [ OK ]              │
└─────────────────────────────────────────────┘
```

## Cores e Estilos

### Botão Editar
```css
/* Normal */
variant="ghost"
className="hover:bg-[#003168]/10"

/* Cores */
Hover: Fundo azul muito claro
Ícone: Azul escuro corporativo
```

### Botão Remover (Ativo)
```css
/* Normal */
variant="ghost"
className="hover:bg-red-50 text-red-600"

/* Cores */
Hover: Fundo vermelho claro
Ícone: Vermelho (#dc2626)
```

### Botão Remover (Desabilitado)
```css
/* Desabilitado */
className="text-gray-300 px-2 py-1"

/* Cores */
Ícone: Cinza muito claro
Cursor: default (não clicável)
```

### Ícone Bloqueio
```css
className="text-gray-400 px-2 py-1"

/* Cores */
Ícone: Cinza médio
Cursor: default
```

## Fluxo de Interação

### Remover Feedback (Sucesso)
```
1. Usuário clica em 🗑️ (vermelho)
   ↓
2. Aparece confirmação com preview
   ↓
3. Usuário clica "OK"
   ↓
4. Validação de permissões
   ↓
5. API DELETE /feedbacks
   ↓
6. Feedback removido da lista
   ↓
7. Toast verde: "Feedback removido com sucesso!"
   ↓
8. Lista atualizada automaticamente
```

### Remover Feedback (Erro - Tempo Expirado)
```
1. Usuário clica em 🗑️ (cinza, desabilitado)
   ↓
2. Tooltip: "Só pode remover até 1 hora após criação"
   ↓
3. Nada acontece (botão não clicável)
```

### Remover Feedback (Erro - Sem Permissão)
```
1. Usuário clica em 🗑️ (cinza, desabilitado)
   ↓
2. Tooltip: "Apenas o criador ou administrador pode remover"
   ↓
3. Nada acontece (botão não clicável)
```

## Estados Visuais Completos

### Exemplo 1: Meu Feedback Recente
```
┌─────────────────────────────────────────────────────┐
│  👤 Lazaro Mbaila  [Você] (azul)                    │
│  📅 07/11/2025 14:30                                │
│                                      [✏️] [🗑️]      │
│                                      azul vermelho   │
│  "Problema identificado no servidor..."             │
└─────────────────────────────────────────────────────┘
```

### Exemplo 2: Meu Feedback Antigo
```
┌─────────────────────────────────────────────────────┐
│  👤 Lazaro Mbaila  [Você] (azul)                    │
│  📅 06/11/2025 10:00                                │
│  [Editado em 06/11/2025 11:00] (amarelo)           │
│                                      [✏️] [🗑️]      │
│                                      azul cinza      │
│  "Problema resolvido após investigação..."          │
└─────────────────────────────────────────────────────┘
```

### Exemplo 3: Feedback de Outro (Usuário Comum)
```
┌─────────────────────────────────────────────────────┐
│  👤 João Silva                                      │
│  📅 07/11/2025 14:45                                │
│                                      [🗑️] [🔒]      │
│                                      cinza cinza     │
│  "Validando solução implementada..."                │
└─────────────────────────────────────────────────────┘
```

### Exemplo 4: Feedback de Outro (ADMIN Recente)
```
┌─────────────────────────────────────────────────────┐
│  👤 João Silva                                      │
│  📅 07/11/2025 14:50                                │
│                                      [🗑️] [🔒]      │
│                                    vermelho cinza    │
│  "Tudo operacional novamente..."                    │
└─────────────────────────────────────────────────────┘
```

## Checklist de Implementação

- [x] Serviço delete com eventId e feedbackId
- [x] Tratamento de erros 404, 400, 403
- [x] Handler no App.tsx
- [x] Validação de permissão (criador ou ADMIN)
- [x] Validação de tempo (< 1 hora)
- [x] Botão remover com cores corretas
- [x] Tooltips informativos
- [x] Confirmação antes de remover
- [x] Toast de sucesso/erro
- [x] Atualização da lista após remoção
- [x] Modo offline com fallback
- [x] Ícone de bloqueio para feedbacks de outros
- [x] Badge "Você" para identificar próprios feedbacks
- [x] Badge "Editado" para feedbacks modificados

## Atalhos de Desenvolvimento

### Testar Permissões
```typescript
// No console do browser
const user = JSON.parse(localStorage.getItem('user'));
console.log('User ID:', user.id);
console.log('User Role:', user.role);

// Verificar feedback
const feedback = { createdById: 1, createdAt: new Date().toISOString() };
console.log('Can delete:', user.id === feedback.createdById || user.role === 'ADMIN');
```

### Simular Feedback Antigo
```typescript
// Criar feedback com data antiga para teste
const oldFeedback = {
  ...feedback,
  createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() // 2 horas atrás
};
```

### Verificar Tempo
```typescript
const createdAt = new Date(feedback.createdAt);
const now = new Date();
const hours = (now - createdAt) / (1000 * 60 * 60);
console.log(`Criado há ${hours.toFixed(2)} horas`);
console.log(`Pode deletar: ${hours < 1}`);
```
