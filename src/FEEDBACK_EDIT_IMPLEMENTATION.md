# Implementação de Edição de Feedbacks

## Visão Geral
Implementação completa da funcionalidade de atualização de feedbacks com controle de permissões, onde cada usuário pode editar apenas os seus próprios comentários.

## Endpoint da API
```bash
PATCH /feedbacks/{id}
```

### Payload
```json
{
  "eventId": "string (UUID do evento)",
  "comment": "string (novo comentário)"
}
```

### Resposta Esperada (200 OK)
```json
{
  "id": 2,
  "comment": "Problema parcialmente resolvido, aguardando monitoria final.",
  "rating": 5,
  "eventId": "52e8bdcf-5b24-4650-8703-ef8d570e49b9",
  "createdById": 1,
  "createdAt": "2025-11-06T13:15:05.162Z",
  "updatedAt": "2025-11-07T14:58:34.993Z"
}
```

## Implementação

### 1. Tipos Atualizados
**Arquivo:** `/types/index.ts`

Adicionado campo `createdById` ao tipo `Feedback`:
```typescript
export interface Feedback {
  id: string;
  eventoId: string;
  autor: string;
  texto: string;
  createdAt: string;
  updatedAt: string;
  createdById: number; // ID do usuário que criou o feedback
}
```

### 2. Serviço de Feedbacks
**Arquivo:** `/services/feedbacks.service.ts`

#### Método `update` atualizado:
- Inclui `eventId` no payload conforme especificação da API
- Retorna `createdById` no objeto convertido
- Implementa fallback offline com mock data

```typescript
async update(id: string, comment: string, eventId: string): Promise<Feedback> {
  try {
    const response = await api.patch<ApiFeedback>(`/feedbacks/${id}`, { 
      comment,
      eventId 
    });
    return this.convertApiFeedbackToFeedback(response.data);
  } catch (error: any) {
    // Fallback offline silencioso
    if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
      const mockFeedback: Feedback = {
        id: id,
        eventoId: eventId,
        autor: 'Utilizador Offline',
        texto: comment,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdById: 0,
      };
      return mockFeedback;
    }
    
    console.error('Erro ao atualizar feedback:', error);
    throw error;
  }
}
```

### 3. Componente DetalhesEvento
**Arquivo:** `/components/DetalhesEvento.tsx`

#### Controle de Permissões:
```typescript
// Obter usuário atual
const currentUser = authService.getCurrentUser();

// Verificar se o usuário pode editar o feedback
const canEditFeedback = (feedback: Feedback): boolean => {
  if (!currentUser) return false;
  return currentUser.id === feedback.createdById;
};

const startEditingFeedback = (feedback: Feedback) => {
  if (!canEditFeedback(feedback)) {
    toast.error("Não tem permissão para editar este feedback");
    return;
  }
  setEditingFeedback(feedback.id);
  setEditText(feedback.texto);
};
```

#### Interface do Usuário:
1. **Badge "Você"**: Identifica feedbacks do usuário atual
2. **Botão de Editar**: Visível apenas para feedbacks próprios
3. **Ícone de Cadeado**: Mostra em feedbacks de outros usuários (somente visual)
4. **Badge "Editado"**: Exibe quando um feedback foi modificado, com data e hora da edição

### 4. Atualização no App.tsx
**Arquivo:** `/App.tsx`

Método `handleUpdateFeedback` atualizado para:
- Localizar o feedback e obter seu `eventId`
- Passar `eventId` para o serviço de atualização
- Recarregar feedbacks após sucesso
- Implementar fallback offline

## Funcionalidades

### ✅ Controle de Permissões
- Usuário só pode editar seus próprios feedbacks
- Validação no frontend antes de permitir edição
- Feedback visual claro (badge "Você" e ícone de cadeado)

### ✅ Interface Intuitiva
- Botão de editar apenas em feedbacks próprios
- Modo de edição inline com área de texto
- Botões "Guardar" e "Cancelar" durante edição
- Badge indicando quando feedback foi editado

### ✅ Integração com API
- Chamada PATCH para `/feedbacks/{id}`
- Payload correto com `eventId` e `comment`
- Tratamento de resposta da API

### ✅ Modo Offline
- Fallback silencioso quando servidor está offline
- Atualização local mantida
- Mensagem de aviso ao usuário sobre modo offline

### ✅ Feedback Visual
- Toast de sucesso ao atualizar
- Toast de erro se não tiver permissão
- Toast de aviso em modo offline
- Badge amarelo mostrando data/hora da última edição

## Validações

1. **Permissão de Edição**: Verifica se `currentUser.id === feedback.createdById`
2. **Texto Vazio**: Impede salvar feedback vazio
3. **Usuário Autenticado**: Requer login para editar
4. **EventId Presente**: Valida existência do feedback antes de atualizar

## Formato de Data/Hora
- Utiliza formato de Moçambique: `dd/MM/yyyy HH:mm`
- Timezone: `Africa/Maputo`
- Formato 24 horas (sem AM/PM)

## Mock Data
Todos os feedbacks mock foram atualizados com `createdById` válido para permitir testes locais da funcionalidade de permissão.

## Testes Recomendados

1. **Editar próprio feedback**: Deve permitir e salvar com sucesso
2. **Tentar editar feedback de outro**: Deve mostrar erro e impedir edição
3. **Editar em modo offline**: Deve fazer fallback local e avisar usuário
4. **Verificar badge "Você"**: Deve aparecer apenas nos próprios feedbacks
5. **Verificar badge "Editado"**: Deve aparecer após editar um feedback
6. **Recarregar página**: Dados devem persistir após atualização
