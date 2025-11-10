# Métricas de Equipas e Técnicos

## Implementação

### Descrição
Implementação de métricas detalhadas na **página de Gestão de Equipas** para visualização de estatísticas sobre equipas e técnicos do sistema.

### Métricas Implementadas

As seguintes métricas são exibidas na página de Gestão de Equipas:

1. **Total de Equipas**
   - Número total de equipas cadastradas no sistema
   - Ícone: Users (azul corporativo #003168)
   - Fonte: API endpoint `/teams`

2. **Total de Técnicos**
   - Número total de técnicos cadastrados no sistema
   - Ícone: Users (verde)
   - Calculado pela soma de técnicos em todas as equipas

3. **Média por Equipa**
   - Média calculada do número de técnicos por equipa
   - Ícone: Users (azul)
   - Formato: número decimal com 1 casa (ex: 2.5)

4. **Maior Equipa**
   - Nome da equipa com maior número de técnicos
   - Exibe também o número de técnicos dessa equipa
   - Ícone: Users (roxo)

### Arquitetura

#### Serviço (`equipas.service.ts`)
- Método `getAll()` retorna métricas junto com os dados paginados
- Endpoint: `GET /teams?limit={limit}&page={page}`
- As métricas vêm na resposta da API no campo `metrics`
- Fallback para dados mock em modo offline

#### Componente (`GerirEquipas.tsx`)
- As métricas são carregadas automaticamente junto com a lista de equipas
- Estado `metrics` armazenado na resposta da API
- Exibição:
  - Cards coloridos com métricas quando disponíveis
  - Ocultos quando não há dados (`{metrics && (...))}`)
- Atualização automática:
  - Sempre que a lista de equipas é recarregada
  - Após criar nova equipa
  - Após editar equipa existente
  - Após eliminar equipa
  - Após pesquisar ou mudar de página

### Layout

As métricas são exibidas logo abaixo do header na página de Gestão de Equipas:

```
[Header: Gestão de Equipas + Botão Nova Equipa]
↓
[4 Cards de Métricas em Grid] ← Métricas aqui
↓
[Campo de Pesquisa]
↓
[Tabela de Equipas]
```

- Grid responsivo: 1 coluna (mobile), 2 colunas (tablet), 4 colunas (desktop)
- Cards com bordas coloridas à esquerda (border-l-4)
- Efeito hover com elevação de sombra

### Cores das Métricas

| Métrica | Cor | Código | Border |
|---------|-----|--------|--------|
| Total de Equipas | Azul Corporativo | #003168 | border-l-[#003168] |
| Total de Técnicos | Verde | green-500 | border-l-green-500 |
| Média por Equipa | Azul | blue-500 | border-l-blue-500 |
| Maior Equipa | Roxo | purple-500 | border-l-purple-500 |

### Mock Data

Os dados mock foram atualizados para incluir o campo `totalTechnicians` nas equipas:
- Desktop Support: 1 técnico
- Application Support: 3 técnicos
- Database: 2 técnicos
- Infrastructure: 2 técnicos
- **Total**: 8 técnicos em 4 equipas
- **Média**: 2.0 técnicos por equipa
- **Maior Equipa**: Application Support (3 técnicos)

### Resposta da API

```json
{
  "pagination": {
    "totalTeams": 4,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  },
  "metrics": {
    "totalTeams": 4,
    "totalTechnicians": 8,
    "avgTechniciansPerTeam": 2.0,
    "largestTeam": {
      "id": 2,
      "name": "Application Support",
      "totalTechnicians": 3
    }
  },
  "data": [...]
}
```

### Características

- ✅ Carregamento automático junto com a lista de equipas
- ✅ Fallback para dados mock em modo offline
- ✅ Design consistente com identidade visual Standard Bank
- ✅ Responsivo e acessível
- ✅ Atualização automática após operações CRUD
- ✅ Exibição condicional (só mostra quando há métricas disponíveis)

### Testes

Para testar as métricas:

1. **Modo Online**: As métricas são carregadas diretamente da API
2. **Modo Offline**: Fallback para cálculo com dados mock
3. **CRUD**: Métricas atualizam após criar, editar ou eliminar equipas
4. **Pesquisa/Paginação**: Métricas permanecem consistentes ao filtrar

### Localização

As métricas estão localizadas na **página de Gestão de Equipas** (`/components/GerirEquipas.tsx`), onde fazem mais sentido contextualmente, pois são específicas da gestão de equipas e seus técnicos.

**Histórico de Localização:**
- ❌ Dashboard (removido - focado apenas em eventos)
- ❌ Gestão de Técnicos (removido - métricas são sobre equipas)
- ✅ Gestão de Equipas (atual - localização correta)

### Próximos Passos (Sugestões)

- [ ] Adicionar refresh manual das métricas (botão de atualizar)
- [ ] Implementar gráficos de tendência ao longo do tempo
- [ ] Exportar métricas para relatórios
- [ ] Adicionar métricas por período (mensal, anual)
- [ ] Adicionar filtros de métricas (por departamento, região, etc)
- [ ] Adicionar comparação de períodos
