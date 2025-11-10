# 📦 Dependências do Projeto

## Principais Bibliotecas

### Framework e Build
- **React** (^18.x) - Biblioteca JavaScript para interfaces
- **TypeScript** (^5.x) - Superset tipado de JavaScript
- **Vite** (^5.x) - Build tool e dev server

### UI e Estilização
- **Tailwind CSS** (^4.x) - Framework CSS utility-first
- **Shadcn/UI** - Componentes React reutilizáveis
- **Lucide React** - Biblioteca de ícones

### Formulários e Validação
- **React Hook Form** (^7.55.0) - Gerenciamento de formulários
- **Zod** - Validação de schemas TypeScript-first

### Requisições HTTP
- **Axios** - Cliente HTTP para requisições à API

### Visualização de Dados
- **Recharts** - Biblioteca de gráficos React
- **Date-fns** - Manipulação de datas

### Notificações
- **Sonner** (^2.0.3) - Sistema de toast notifications

### Utilitários
- **clsx** - Utilitário para classes CSS condicionais
- **tailwind-merge** - Merge de classes Tailwind

## Componentes Shadcn/UI Incluídos

O projeto usa os seguintes componentes do Shadcn/UI:

### Formulários e Inputs
- ✅ Input
- ✅ Textarea
- ✅ Select
- ✅ Checkbox
- ✅ Radio Group
- ✅ Switch
- ✅ Slider
- ✅ Calendar
- ✅ Form (com React Hook Form)

### Layout
- ✅ Card
- ✅ Separator
- ✅ Tabs
- ✅ Sheet
- ✅ Sidebar
- ✅ Resizable

### Feedback
- ✅ Alert
- ✅ Alert Dialog
- ✅ Dialog
- ✅ Drawer
- ✅ Toast (Sonner)
- ✅ Progress
- ✅ Skeleton

### Navegação
- ✅ Breadcrumb
- ✅ Navigation Menu
- ✅ Pagination
- ✅ Menubar

### Data Display
- ✅ Table
- ✅ Badge
- ✅ Avatar
- ✅ Chart
- ✅ Carousel
- ✅ Accordion
- ✅ Collapsible

### Overlay
- ✅ Popover
- ✅ Tooltip
- ✅ Hover Card
- ✅ Context Menu
- ✅ Dropdown Menu
- ✅ Command

### Outros
- ✅ Button
- ✅ Aspect Ratio
- ✅ Scroll Area
- ✅ Toggle
- ✅ Toggle Group
- ✅ Label
- ✅ Input OTP

## Estrutura de Importação

### Componentes UI
```typescript
import { Button } from "./components/ui/button";
import { Card } from "./components/ui/card";
import { Input } from "./components/ui/input";
```

### Ícones
```typescript
import { Search, Plus, Edit, Trash2 } from "lucide-react";
```

### Formulários
```typescript
import { useForm } from "react-hook-form@7.55.0";
import { z } from "zod";
```

### API
```typescript
import api from "./utils/api";
```

### Serviços
```typescript
import eventsService from "./services/events.service";
import authService from "./services/auth.service";
```

### Notificações
```typescript
import { toast } from "sonner@2.0.3";
```

## Versões Específicas Requeridas

Algumas bibliotecas requerem versões específicas:

```typescript
// ⚠️ SEMPRE usar versão específica
import { useForm } from "react-hook-form@7.55.0";
import { toast } from "sonner@2.0.3";

// ✅ Versão automática (última compatível)
import { motion } from "motion/react";
import { LineChart } from "recharts";
```

## Scripts NPM Recomendados

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "lint": "eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0"
  }
}
```

## Configuração TypeScript

O projeto usa configuração TypeScript estrita com:
- `strict: true`
- `esModuleInterop: true`
- `skipLibCheck: true`
- `jsx: "react-jsx"`

## Polyfills e Compatibilidade

- Suporte para navegadores modernos (ES2020+)
- Formato de módulos: ESM
- Target: ES2020

## Observações Importantes

1. **React Hook Form:** Sempre importar versão `7.55.0` específica
2. **Sonner:** Usar versão `2.0.3` para toast notifications
3. **Motion:** Usar `motion/react` (não `framer-motion`)
4. **Tailwind:** Versão 4.0 (sem arquivo de configuração tradicional)
5. **Vite:** Variáveis de ambiente com prefixo `VITE_`

## Atualizações de Dependências

Para atualizar dependências:

```bash
# Verificar atualizações disponíveis
npm outdated

# Atualizar dependências menores/patch
npm update

# Atualizar dependência específica
npm install package@latest
```

⚠️ **Cuidado:** Algumas versões são fixas por compatibilidade. Verifique antes de atualizar.

## Tamanho do Bundle (Estimado)

- **Development:** ~5-8 MB (com source maps)
- **Production (minified):** ~300-500 KB (gzip)
- **Chunk principal:** ~150-200 KB
- **Chunks de vendors:** ~150-250 KB

## Performance

- ✅ Code splitting automático (Vite)
- ✅ Tree shaking
- ✅ Lazy loading de componentes
- ✅ CSS optimization
- ✅ Asset optimization

## Licenças

Todas as dependências usam licenças compatíveis com projetos comerciais:
- MIT (maioria)
- Apache 2.0
- ISC

Consulte `node_modules/*/LICENSE` para detalhes específicos.

---

**Última atualização:** Novembro 2025
