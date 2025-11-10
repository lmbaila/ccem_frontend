# Relocação das Métricas de Equipas e Técnicos

## Resumo da Alteração

As métricas de equipas e técnicos foram **removidas do Dashboard** e **movidas para a página de Gestão de Equipas** (`GerirEquipas.tsx`), onde fazem mais sentido contextual.

## Motivo da Mudança

### Dashboard
O Dashboard deve focar-se exclusivamente em estatísticas de **eventos**, mantendo a visão geral do sistema limpa e focada.

### Gestão de Equipas
As métricas de recursos humanos (equipas e técnicos) pertencem logicamente à secção de gestão de equipas, pois são diretamente relacionadas com a estrutura organizacional.

## Histórico de Localização

1. **Dashboard** (inicial) ❌
   - Primeira implementação
   - Removido para focar apenas em eventos

2. **Gestão de Técnicos** (temporário) ❌
   - Relocação temporária
   - Removido pois métricas são sobre equipas, não técnicos individuais

3. **Gestão de Equipas** (atual) ✅
   - Localização correta e definitiva
   - Faz sentido contextual com a página

## Alterações Realizadas

### 1. Dashboard (`/components/Dashboard.tsx`)

**Removido:**
- Import de `useState`, `useEffect` do React
- Import de `equipasService`
- Import de ícones `Users`, `UserCheck`, `BarChart3`
- Estado `metrics` e `loadingMetrics`
- Hook `useEffect` para carregar métricas
- Secção completa "Estatísticas de Equipas e Técnicos"

**Mantido:**
- Estatísticas de eventos (Total, Em Aberto, Resolvidos, Encerrados)
- Ações rápidas
- Lista de eventos recentes

### 2. Gestão de Técnicos (`/components/GerirTecnicos.tsx`)

**Removido:**
- Import de ícones `UserCheck`, `BarChart3`
- Estado `metrics` para armazenar dados das métricas
- Estado `loadingMetrics` para controlar loading
- Função `loadMetrics()` para buscar dados da API
- Hook `useEffect` que chamava `loadMetrics()` na montagem
- Secção "Estatísticas Gerais" com 4 cards de métricas
- Chamadas de `loadMetrics()` após operações CRUD

**Mantido:**
- Lista de técnicos com filtros
- Formulários de CRUD
- Paginação

### 3. Gestão de Equipas (`/components/GerirEquipas.tsx`)

**Já implementado (mantido):**
- Estado `metrics` recebido da API junto com dados paginados
- Secção de métricas com 4 cards:
  1. **Total de Equipas** (azul corporativo #003168)
  2. **Total de Técnicos** (verde)
  3. **Média por Equipa** (azul)
  4. **Maior Equipa** (roxo)
- Atualização automática:
  - Sempre que a lista de equipas é recarregada
  - Após criar nova equipa
  - Após editar equipa existente
  - Após eliminar equipa
  - Após pesquisar ou mudar de página

### 4. Serviço (`/services/equipas.service.ts`)

**Mantido:**
- Método `getAll()` que retorna métricas junto com dados paginados
- Método `getMetrics()` (opcional, para uso futuro)
- Fallback para cálculo com dados mock em modo offline
- Tratamento de erros

### 5. Mock Data (`/data/mockData.ts`)

**Mantido:**
- Campo `totalTechnicians` em cada equipa do mockTeams
- Valores corretos:
  - Desktop Support: 1 técnico
  - Application Support: 3 técnicos
  - Database: 2 técnicos
  - Infrastructure: 2 técnicos

## Estrutura das Métricas

```typescript
{
  totalTeams: number;              // Total de equipas cadastradas
  totalTechnicians: number;        // Total de técnicos no sistema
  avgTechniciansPerTeam: number;   // Média de técnicos por equipa
  largestTeam: {
    id: number;
    name: string;
    totalTechnicians: number;
  };
}
```

## Fluxo de Dados

```
API /teams?limit=10&page=1
    ↓
equipasService.getAll()
    ↓
Resposta com { data, pagination, metrics }
    ↓
GerirEquipas (estado metrics)
    ↓
Renderização condicional dos cards
```

## Visualização

### Dashboard (Final)
```
Dashboard
├── Estatísticas de Eventos (4 cards)
├── Ações Rápidas
└── Eventos Recentes
```

### Gestão de Técnicos (Final)
```
Gestão de Técnicos
├── Header + Botão "Novo Técnico"
├── Filtros (Pesquisa + Equipa)
├── Tabela de Técnicos
└── Paginação
```

### Gestão de Equipas (Final) ✅
```
Gestão de Equipas
├── Header + Botão "Nova Equipa"
├── Métricas Gerais (4 cards) ← MÉTRICAS AQUI
├── Pesquisa
├── Tabela de Equipas
└── Paginação
```

## Comparação de Cards

| Métrica | Cor | Border | Ícone |
|---------|-----|--------|-------|
| Total de Equipas | Azul #003168 | border-l-[#003168] | Users |
| Total de Técnicos | Verde | border-l-green-500 | Users |
| Média por Equipa | Azul | border-l-blue-500 | Users |
| Maior Equipa | Roxo | border-l-purple-500 | Users |

## Benefícios da Localização Final

1. **Coerência Contextual**: Métricas sobre equipas na página de equipas
2. **Separação de Responsabilidades**: 
   - Dashboard → Eventos
   - Equipas → Recursos humanos
   - Técnicos → Gestão individual
3. **Melhor UX**: Usuários veem métricas no contexto correto
4. **Performance**: Métricas carregadas junto com dados (1 request)
5. **Manutenibilidade**: Código mais organizado e lógico
6. **Escalabilidade**: Facilita adicionar mais métricas específicas

## Testes

Para verificar a implementação:

### Dashboard
- ✅ Verificar que apenas mostra estatísticas de eventos (4 cards)
- ✅ Não mostra métricas de equipas ou técnicos
- ✅ Carrega rapidamente sem chamadas extras à API

### Gestão de Técnicos
- ✅ Não mostra métricas gerais
- ✅ Mostra apenas lista de técnicos com filtros
- ✅ CRUD funciona normalmente

### Gestão de Equipas
- ✅ Mostra as 4 métricas gerais no topo
- ✅ Métricas atualizam ao criar equipa
- ✅ Métricas atualizam ao editar equipa
- ✅ Métricas atualizam ao eliminar equipa
- ✅ Métricas permanecem consistentes ao pesquisar/paginar
- ✅ Modo Offline: Fallback para dados mock funciona

## Arquivos Modificados

- ✅ `/components/Dashboard.tsx` - Removidas métricas de equipas/técnicos
- ✅ `/components/GerirTecnicos.tsx` - Removidas métricas gerais
- ✅ `/components/GerirEquipas.tsx` - Mantidas métricas (já implementadas)
- ✅ `/services/equipas.service.ts` - Mantido método getAll() com métricas
- ✅ `/data/mockData.ts` - Mantido campo totalTechnicians
- ✅ `/DASHBOARD_METRICS.md` - Atualizada documentação
- ✅ `/METRICS_RELOCATION.md` - Criada documentação da mudança

## Estado Final

✅ Dashboard limpo e focado em eventos  
✅ Gestão de Técnicos focada em gestão individual  
✅ Métricas de equipas/técnicos na página de Gestão de Equipas (correta)  
✅ Atualização automática após operações CRUD  
✅ Exibição condicional (só quando há dados)  
✅ Fallback para modo offline  
✅ Documentação atualizada  
✅ Código mais organizado e lógico
