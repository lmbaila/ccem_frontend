# 🔒 Segurança - Ocultação de IDs Internos

## 📋 Resumo

Este documento descreve a implementação de segurança que garante que os IDs internos dos eventos nunca sejam expostos aos utilizadores no frontend. Apenas os códigos de eventos (event.code) devem ser visíveis publicamente.

## 🎯 Objetivo

Proteger informações internas do sistema e evitar que utilizadores possam deduzir padrões de numeração ou enumerar eventos através de IDs sequenciais.

## ✅ Implementação

### Princípio Básico

- **ID Interno (event.id):** Usado apenas para comunicação com backend e identificação interna no React
- **Código do Evento (event.code):** Usado para exibição visual ao utilizador (ex: A1B2C3D4, Y5Z6A7B8)

### Componentes Atualizados

#### 1. DetalhesEvento.tsx
**Antes:**
```tsx
<p className="text-gray-600">{event.id}</p>
```

**Depois:**
```tsx
<p className="text-gray-600">{event.code}</p>
```

#### 2. ListaEventos.tsx
**Antes:**
```tsx
<TableCell className="font-medium">
  {event.code || event.id.substring(0, 8).toUpperCase()}
</TableCell>
```

**Depois:**
```tsx
<TableCell className="font-medium">
  {event.code}
</TableCell>
```

#### 3. Dashboard.tsx
**Antes:**
```tsx
<span className="text-gray-900">{event.code || event.id}</span>
```

**Depois:**
```tsx
<span className="text-gray-900">{event.code}</span>
```

#### 4. EditarEvento.tsx
**Antes:**
```tsx
<DialogTitle>Editar Evento - {event.code || event.id}</DialogTitle>
```

**Depois:**
```tsx
<DialogTitle>Editar Evento - {event.code}</DialogTitle>
```

#### 5. ConsultaPublica.tsx
**Antes:**
```tsx
placeholder="Ex: EVT-001"
```

**Depois:**
```tsx
placeholder="Ex: A1B2C3D4"
```

## 🔐 Uso Correto do ID

### ✅ Uso Permitido (Interno)

O ID deve ser usado apenas para:

1. **React Keys:**
```tsx
{events.map((event) => (
  <div key={event.id}>
    {/* conteúdo */}
  </div>
))}
```

2. **Navegação Interna:**
```tsx
onClick={() => onNavigate("detalhes-evento", event.id)}
```

3. **Comunicação com Backend:**
```tsx
await api.get(`/events/${event.id}`)
await eventsService.getById(event.id)
```

4. **Lógica de Atualização:**
```tsx
setEvents(events.map((event) =>
  event.id === eventId ? { ...event, ...updates } : event
))
```

### ❌ Uso Proibido (Exposição Visual)

O ID **NUNCA** deve ser usado para:

1. **Exibição Direta ao Utilizador:**
```tsx
// ❌ ERRADO
<p>{event.id}</p>
<span>ID: {event.id}</span>
<h1>Evento {event.id}</h1>

// ✅ CORRETO
<p>{event.code}</p>
<span>Código: {event.code}</span>
<h1>Evento {event.code}</h1>
```

2. **Títulos e Cabeçalhos:**
```tsx
// ❌ ERRADO
<DialogTitle>Evento {event.id}</DialogTitle>

// ✅ CORRETO
<DialogTitle>Evento {event.code}</DialogTitle>
```

3. **Tabelas e Listas:**
```tsx
// ❌ ERRADO
<TableCell>{event.id}</TableCell>

// ✅ CORRETO
<TableCell>{event.code}</TableCell>
```

4. **Fallbacks de Exibição:**
```tsx
// ❌ ERRADO
{event.code || event.id}

// ✅ CORRETO
{event.code}
```

5. **Placeholders e Exemplos:**
```tsx
// ❌ ERRADO
placeholder="Ex: EVT-001"

// ✅ CORRETO
placeholder="Ex: A1B2C3D4"
```

## 🛡️ Benefícios de Segurança

### 1. Prevenção de Enumeração
- Utilizadores não podem adivinhar IDs sequenciais
- Códigos alfanuméricos são aleatórios e não previsíveis

### 2. Obscuridade de Escala
- Não revela quantos eventos existem no sistema
- Não expõe padrões de crescimento do banco de dados

### 3. Separação de Contextos
- IDs técnicos permanecem no domínio técnico
- Códigos de negócio são usados no domínio do utilizador

### 4. Auditoria e Rastreamento
- Códigos públicos facilitam comunicação com clientes
- IDs internos facilitam debugging e logs técnicos

## 📊 Exemplos de Códigos vs IDs

| Contexto | ID Interno | Código Público | Onde Usar |
|----------|------------|----------------|-----------|
| Banco de Dados | EVT-001 | A1B2C3D4 | - |
| React Key | ✅ Sim | ❌ Não | `key={event.id}` |
| Exibição Visual | ❌ Não | ✅ Sim | `{event.code}` |
| URL/Navegação | ✅ Sim | ⚠️ Opcional | `/events/${id}` |
| API Request | ✅ Sim | ⚠️ Alternativa | `GET /events/:id` ou `GET /events/code/:code` |
| Logs Técnicos | ✅ Sim | ✅ Ambos | Console/Server logs |
| Comunicação Cliente | ❌ Não | ✅ Sim | Email, Chat, Relatórios |

## 🔍 Como Verificar

### Busca por Violações

Execute estas buscas no código para encontrar possíveis exposições:

```bash
# Buscar exibições diretas do ID
grep -r "{event.id}" components/
grep -r "{evento.id}" components/
grep -r "\${event.id}" components/

# Buscar fallbacks problemáticos
grep -r "event.code || event.id" components/
grep -r "evento.code || evento.id" components/
```

### Checklist de Revisão

Ao adicionar novos componentes ou features, verificar:

- [ ] Nenhum `{event.id}` é exibido em JSX
- [ ] Nenhum `{evento.id}` é exibido em JSX
- [ ] Todos os títulos usam `event.code`
- [ ] Todas as tabelas usam `event.code`
- [ ] Todos os cards usam `event.code`
- [ ] Placeholders usam códigos de exemplo reais
- [ ] Mensagens de erro não expõem IDs
- [ ] Console.logs em produção não expõem IDs sensíveis

## 🎓 Boas Práticas

### 1. Sempre Forneça um Code
Garanta que todos os eventos tenham um código único gerado:

```typescript
// No backend/serviço
const event = {
  id: generatedId,
  code: generateUniqueCode(), // Ex: "A1B2C3D4"
  // ... outros campos
};
```

### 2. Use IDs para Lógica, Codes para UI
```typescript
// ✅ CORRETO
const handleEdit = (eventId: string) => {
  // Usar ID para lógica interna
  const event = events.find(e => e.id === eventId);
  
  // Mostrar CODE ao utilizador
  toast.success(`Editando evento ${event.code}`);
};
```

### 3. Documentação de API
Ao documentar endpoints, prefira usar codes em exemplos:

```typescript
/**
 * Buscar evento por código
 * @example
 * const event = await getByCode('A1B2C3D4')
 * // ❌ Evite: const event = await getById('EVT-001')
 */
```

### 4. Testes
Ao escrever testes, use códigos realistas:

```typescript
// ✅ CORRETO
const mockEvent = {
  id: 'test-id-123',
  code: 'TEST1234',
  resumo: 'Teste...'
};

// ❌ EVITE expor pattern de IDs reais
const mockEvent = {
  id: 'EVT-001',
  code: 'EVT-001',
  resumo: 'Teste...'
};
```

## 🚨 Casos Especiais

### Consulta Pública
A consulta pública **sempre** usa codes:

```typescript
// ✅ CORRETO
const result = await eventsService.getByCode(searchCode);

// ❌ NUNCA use
const result = await eventsService.getById(searchId);
```

### Partilha em Telegram/Teams
Mensagens partilhadas **sempre** usam codes:

```typescript
message += `📋 *Código:* ${event.code}\n`;
// ❌ NUNCA inclua: message += `ID: ${event.id}\n`;
```

### URLs e Deep Links
Prefira codes em URLs públicas:

```typescript
// ✅ MELHOR (se implementado)
const url = `${window.location.origin}/public/${event.code}`;

// ⚠️ ACEITÁVEL (uso interno)
navigate(`/detalhes-evento/${event.id}`);
```

## 📝 Changelog

### Versão 1.0 - 08/11/2025
- ✅ Removida exibição de IDs em DetalhesEvento.tsx
- ✅ Removida exibição de IDs em ListaEventos.tsx
- ✅ Removida exibição de IDs em Dashboard.tsx
- ✅ Removida exibição de IDs em EditarEvento.tsx
- ✅ Atualizado placeholder em ConsultaPublica.tsx
- ✅ Removidos fallbacks que expunham IDs
- ✅ Documentação completa criada

## 🔗 Documentos Relacionados

- [CONSULTA_PUBLICA_PARTILHA.md](CONSULTA_PUBLICA_PARTILHA.md) - Sistema de consulta pública
- [SECURITY_USERS.md](SECURITY_USERS.md) - Segurança de utilizadores
- [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) - Sistema de design corporativo

---

**Princípio Fundamental:** O utilizador nunca deve ver informações técnicas internas. Sempre use códigos públicos (event.code) para comunicação externa e IDs internos (event.id) apenas para lógica do sistema.

**Última atualização:** 08/11/2025  
**Versão:** 1.0
