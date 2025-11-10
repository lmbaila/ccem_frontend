# Implementação de Remoção de Feedbacks

## Visão Geral
Implementação completa da funcionalidade de remoção de feedbacks com todas as validações de segurança necessárias conforme especificação da API.

## Endpoint da API
```bash
DELETE /feedbacks
```

### Payload
```json
{
  "eventId": "string (UUID do evento)",
  "feedbackId": number (ID do feedback)
}
```

### Resposta Esperada (200 OK)
```json
{
  "message": "Feedback removido com sucesso."
}
```

### Validações e Códigos de Erro

| Validação | Código | Ação |
|-----------|--------|------|
| Feedback existe | 404 | Se não encontrado |
| Pertence ao evento | 400 | Se não pertence ao evento especificado |
| Menos de 1 hora desde criação | 403 | Se passou mais de 1 hora |
| Criador ou ADMIN | 403 | Se usuário não é criador nem administrador |

## Implementação

### 1. Serviço de Feedbacks
**Arquivo:** `/services/feedbacks.service.ts`

```typescript
async delete(feedbackId: string, eventId: string): Promise<{ message: string }> {
  try {
    const response = await api.delete<{ message: string }>('/feedbacks', {
      data: {
        eventId,
        feedbackId: parseInt(feedbackId),
      }
    });
    return response.data;
  } catch (error: any) {
    // Tratamento específico de erros
    if (error.response) {
      const status = error.response.status;
      const message = error.response.data?.message || 'Erro ao deletar feedback';
      
      // 404: Feedback não encontrado
      if (status === 404) {
        throw new Error('Feedback não encontrado');
      }
      
      // 400: Feedback não pertence ao evento
      if (status === 400) {
        throw new Error('Feedback não pertence a este evento');
      }
      
      // 403: Sem permissão ou expirado (mais de 1 hora)
      if (status === 403) {
        if (message.includes('1 hora') || message.includes('expirado')) {
          throw new Error('Não é possível remover feedback após 1 hora da criação');
        }
        throw new Error('Não tem permissão para remover este feedback');
      }
      
      throw new Error(message);
    }
    
    // Fallback: simular deleção em modo offline
    if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
      return { message: 'Feedback removido localmente (servidor offline)' };
    }
    
    throw error;
  }
}
```

### 2. Handler no App.tsx
**Arquivo:** `/App.tsx`

```typescript
const handleDeleteFeedback = async (feedbackId: string) => {
  try {
    // Encontrar o feedback para obter o eventId
    const feedback = feedbacks.find(f => f.id === feedbackId);
    if (!feedback) {
      toast.error("Feedback não encontrado");
      return;
    }

    const result = await feedbacksService.delete(feedbackId, feedback.eventoId);
    
    // Remover feedback da lista
    setFeedbacks(feedbacks.filter(f => f.id !== feedbackId));
    
    // Verificar se foi offline ou online
    if (result.message.includes('offline')) {
      toast.warning(result.message);
    } else {
      toast.success("Feedback removido com sucesso!");
    }
    
    // Recarregar feedbacks atualizados se estivermos nos detalhes
    if (selectedEventId) {
      await loadEventWithFeedbacks(selectedEventId);
    }
  } catch (error: any) {
    // Mostrar mensagem de erro específica
    const errorMessage = error.message || 'Erro ao remover feedback';
    toast.error(errorMessage);
  }
};
```

### 3. Validações no Frontend
**Arquivo:** `/components/DetalhesEvento.tsx`

#### Verificar Permissão de Deletar
```typescript
const canDeleteFeedback = (feedback: Feedback): boolean => {
  if (!currentUser) return false;
  
  // Verifica se é o criador ou ADMIN
  const isCreatorOrAdmin = currentUser.id === feedback.createdById || currentUser.role === 'ADMIN';
  if (!isCreatorOrAdmin) return false;
  
  // Verifica se foi criado há menos de 1 hora
  const createdAt = new Date(feedback.createdAt);
  const now = new Date();
  const hoursSinceCreation = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60);
  
  return hoursSinceCreation < 1;
};
```

#### Mensagem de Erro Contextual
```typescript
const getDeleteDisabledReason = (feedback: Feedback): string | null => {
  if (!currentUser) return "Necessário estar autenticado";
  
  const isCreatorOrAdmin = currentUser.id === feedback.createdById || currentUser.role === 'ADMIN';
  if (!isCreatorOrAdmin) {
    return "Apenas o criador ou administrador pode remover";
  }
  
  const createdAt = new Date(feedback.createdAt);
  const now = new Date();
  const hoursSinceCreation = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60);
  
  if (hoursSinceCreation >= 1) {
    return "Só pode remover até 1 hora após criação";
  }
  
  return null;
};
```

#### Handler com Confirmação
```typescript
const handleDeleteFeedback = async (feedback: Feedback) => {
  const reason = getDeleteDisabledReason(feedback);
  if (reason) {
    toast.error(reason);
    return;
  }

  // Confirmação antes de deletar
  if (!confirm(`Tem a certeza que deseja remover este feedback?\n\n"${feedback.texto.substring(0, 100)}${feedback.texto.length > 100 ? '...' : '"}"`)) {
    return;
  }

  await onDeleteFeedback(feedback.id);
};
```

## Interface do Usuário

### Botão de Remover
- **Visível e ativo**: Quando usuário pode deletar (criador ou ADMIN + menos de 1 hora)
- **Visível mas desabilitado**: Quando passou de 1 hora ou não é criador/ADMIN
- **Com tooltip**: Mostra motivo quando desabilitado

### Estados Visuais
1. **Botão vermelho ativo**: `hover:bg-red-50 text-red-600`
2. **Ícone cinza desabilitado**: `text-gray-300` com tooltip explicativo
3. **Ícone de lixeira**: `Trash2` do lucide-react

### Confirmação
- Modal nativo do browser com `confirm()`
- Mostra preview do feedback (100 primeiros caracteres)
- Texto em português: "Tem a certeza que deseja remover este feedback?"

## Validações de Segurança

### 1. Validação de Permissão
```typescript
// Frontend
const isCreatorOrAdmin = currentUser.id === feedback.createdById || currentUser.role === 'ADMIN';

// Backend (esperado)
- Verifica token de autenticação
- Compara userId do token com createdById do feedback
- OU verifica se role === 'ADMIN'
```

### 2. Validação de Tempo
```typescript
// Frontend
const createdAt = new Date(feedback.createdAt);
const now = new Date();
const hoursSinceCreation = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60);
const canDelete = hoursSinceCreation < 1;

// Backend (esperado)
- Compara createdAt do feedback com timestamp atual
- Retorna 403 se diferença > 1 hora
```

### 3. Validação de Pertencimento
```typescript
// Payload
{
  "eventId": "UUID do evento",
  "feedbackId": number
}

// Backend valida que feedback.eventId === payload.eventId
// Retorna 400 se não pertencer
```

## Tratamento de Erros

### Mensagens Específicas por Status
| Status | Mensagem de Erro |
|--------|------------------|
| 404 | "Feedback não encontrado" |
| 400 | "Feedback não pertence a este evento" |
| 403 (tempo) | "Não é possível remover feedback após 1 hora da criação" |
| 403 (permissão) | "Não tem permissão para remover este feedback" |
| Network Error | "Feedback removido localmente (servidor offline)" |

### Toast Notifications
- **Sucesso**: Toast verde "Feedback removido com sucesso!"
- **Aviso (offline)**: Toast amarelo com mensagem de modo offline
- **Erro**: Toast vermelho com mensagem específica do erro

## Fluxo Completo de Remoção

```
1. Usuário clica no botão de lixeira
   ↓
2. Frontend valida permissões localmente
   ↓
3. Se válido, mostra confirmação
   ↓
4. Usuário confirma
   ↓
5. Chama handleDeleteFeedback
   ↓
6. Service faz DELETE /feedbacks com eventId e feedbackId
   ↓
7. Backend valida:
   - Feedback existe (404)
   - Pertence ao evento (400)
   - Menos de 1 hora (403)
   - Criador ou ADMIN (403)
   ↓
8. Se OK, retorna 200 com mensagem
   ↓
9. Frontend remove da lista e mostra sucesso
   ↓
10. Recarrega feedbacks do evento
```

## Regras de Negócio

### Quem Pode Deletar?
1. **Criador do feedback**: Sempre (se dentro de 1 hora)
2. **Administrador (ADMIN)**: Sempre (se dentro de 1 hora)
3. **Outros usuários**: Nunca

### Limite de Tempo
- **Janela de remoção**: 1 hora após criação
- **Cálculo**: `(now - createdAt) < 1 hora`
- **Timezone**: Africa/Maputo (consistente com sistema)

### Validação de Evento
- Feedback deve pertencer ao evento especificado
- Previne remoção acidental/maliciosa de feedbacks de outros eventos

## Modo Offline

### Comportamento
1. Detecta erro de rede (`ERR_NETWORK`, `Network Error`, `ECONNABORTED`)
2. Remove feedback localmente da lista
3. Mostra toast de aviso: "Feedback removido localmente (servidor offline)"
4. Quando reconectar, dados serão re-sincronizados ao recarregar

### Limitações
- Remoção local não persiste no servidor
- Ao recarregar página, feedback pode reaparecer se servidor estava offline
- Sincronização manual necessária

## Testes Recomendados

1. **Remover próprio feedback (< 1h)**: ✅ Deve permitir e remover
2. **Remover próprio feedback (> 1h)**: ❌ Deve mostrar erro de tempo
3. **ADMIN remover feedback de outro (< 1h)**: ✅ Deve permitir
4. **ADMIN remover feedback de outro (> 1h)**: ❌ Deve mostrar erro de tempo
5. **Usuário comum remover feedback de outro**: ❌ Deve mostrar erro de permissão
6. **Remover feedback inexistente**: ❌ Deve retornar 404
7. **Remover com eventId errado**: ❌ Deve retornar 400
8. **Remover em modo offline**: ⚠️ Deve remover localmente e avisar
9. **Cancelar confirmação**: ❌ Não deve remover
10. **Verificar tooltip em botão desabilitado**: ℹ️ Deve mostrar motivo

## Considerações de UX

### Feedback Visual Claro
- Botão vermelho indica ação destrutiva
- Tooltip explica por que não pode deletar
- Confirmação previne remoção acidental
- Preview do texto ajuda a confirmar

### Estados do Botão
- **Ativo**: Vermelho, hover visível
- **Desabilitado**: Cinza claro, cursor padrão
- **Hidden**: Não mostrar se nunca poderá deletar

### Mensagens Contextuais
- Erros específicos, não genéricos
- Em português
- Ações claras para o usuário

## Segurança

### Validação Dupla
- Frontend: UX e performance
- Backend: Segurança real

### Prevenção de Ataques
- Não é possível remover feedback de outro evento
- Não é possível remover após janela de tempo
- Token de autenticação obrigatório
- Validação de role para ADMIN

### Auditoria
- Timestamp de criação preservado
- Validação de tempo server-side
- Logs de erro para investigação
