# Sistema de Design - Standard Bank Event Manager

## 🎨 Paleta de Cores

### Cores Principais
- **Primary (Azul Standard Bank)**: `#003168`
- **Primary Hover**: `#00244d`
- **Background**: `#f8f9fb`
- **Foreground**: `#0f172a`
- **Card**: `#ffffff`

### Cores de Status
- **Success**: `#10b981` (Verde)
- **Warning**: `#f59e0b` (Laranja)
- **Error/Destructive**: `#dc2626` (Vermelho)
- **Info**: `#0ea5e9` (Azul claro)

### Cinzas e Neutros
- **Border**: `#e2e8f0`
- **Muted**: `#f1f5f9`
- **Muted Foreground**: `#64748b`
- **Secondary**: `#f1f5f9`

## 📝 Tipografia

### Hierarquia de Tamanhos
- **Base Font Size**: `15px`
- **H1**: `text-2xl` - Semibold, line-height 1.3, letter-spacing -0.02em
- **H2**: `text-xl` - Semibold, line-height 1.35, letter-spacing -0.01em
- **H3**: `text-lg` - Semibold, line-height 1.4
- **H4**: `text-base` - Semibold, line-height 1.5
- **Body/Paragraph**: `text-sm` - Regular, line-height 1.6
- **Label**: `text-sm` - Medium, line-height 1.5, letter-spacing -0.01em
- **Small Text**: `text-xs` - Regular/Medium

### Pesos de Fonte
- Light: 300
- Normal: 400
- Medium: 500
- Semibold: 600
- Bold: 700

## 🎯 Componentes

### Cards
- **Border Radius**: `0.5rem` (8px)
- **Shadow**: Sombra suave em repouso, elevada no hover
- **Padding**: Gap interno de `1.5rem` (24px)
- **Border**: `1px solid var(--border)`
- **Hover**: Sombra aumentada com transição suave

### Botões
- **Altura Padrão**: `36px` (h-9)
- **Small**: `32px` (h-8)
- **Large**: `40px` (h-10)
- **Padding Horizontal**: `1rem` (16px)
- **Font Size**: `text-sm`
- **Border Radius**: `0.375rem` (6px)
- **Efeitos**: 
  - Shadow suave
  - Hover com sombra elevada
  - Active com scale(0.98)
  - Transições suaves (200ms)

### Inputs e Forms
- **Altura**: `36px` (h-9)
- **Font Size**: `text-sm`
- **Padding**: `0.5rem 0.75rem`
- **Border**: `1px solid var(--border)`
- **Background**: `#ffffff`
- **Border Radius**: `0.375rem` (6px)
- **Hover**: Border `#cbd5e1`
- **Focus**: 
  - Border `var(--primary)`
  - Ring `rgba(0, 49, 104, 0.2)` 3px
- **Shadow**: `shadow-sm`

### Labels
- **Font Size**: `text-sm` (reduzido de text-base)
- **Font Weight**: Medium (500)
- **Color**: `#334155` (slate-700)
- **Margin Bottom**: `0.375rem` (6px)

### Badges
- **Font Size**: `text-xs`
- **Padding**: `0.25rem 0.625rem`
- **Font Weight**: Medium (500)
- **Border Radius**: `0.375rem` (6px)
- **Shadow**: `shadow-sm`

### Tabelas
- **Header**: 
  - Uppercase
  - Font size: `text-xs`
  - Font weight: Semibold (600)
  - Letter spacing: `0.05em`
  - Color: Muted foreground
- **Cells**: 
  - Font size: `text-sm`
  - Padding: `0.5rem`
- **Rows**: 
  - Hover com background muted
  - Border bottom `1px`

## 🌟 Efeitos e Transições

### Sombras
```css
--shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
--shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1);
--shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1);
--shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1);
```

### Transições
- **Padrão**: `150ms ease`
- **Botões e Interativos**: `200ms ease`
- **Hover Effects**: `cubic-bezier(0.4, 0, 0.2, 1)`

### Animações
- **Appear**: Fade in com translateY (300ms)
- **Pulse Subtle**: Opacidade suave (2s loop)
- **Skeleton Loading**: Gradiente animado (1.5s)

## 🎨 Classes Utilitárias

### Card Enhancements
```tsx
// Card com hover elevado
<div className="card-hover-lift">...</div>

// Stat card com gradiente
<div className="stat-card">...</div>
```

### Borders de Destaque
```tsx
// Borda esquerda com cor primária
<div className="accent-border-left">...</div>

// Borda superior com cor primária
<div className="accent-border-top">...</div>
```

### Icon Containers
```tsx
// Container de ícone padrão
<div className="icon-container">
  <Icon />
</div>

// Tamanhos
<div className="icon-container-sm">...</div>
<div className="icon-container-lg">...</div>
```

### Text Gradients
```tsx
<h1 className="text-gradient-primary">Título com Gradiente</h1>
```

### Backgrounds
```tsx
// Gradiente sutil de background
<div className="gradient-bg">...</div>

// Efeito glass
<div className="glass-effect">...</div>
```

## 📐 Espaçamento

### Sistema de Grid
- **Gap Padrão**: `1rem` (16px)
- **Gap em Forms**: `1.25rem` (20px) entre campos

### Padding em Cards
- **Horizontal**: `1.5rem` (24px)
- **Vertical**: `1.5rem` (24px)
- **Gap Interno**: `1.5rem` (24px)

### Margens
- **Section Title**: `1.25rem` margin-bottom
- **List Items**: `0.5rem` margin-bottom

## 🎯 Boas Práticas

### Typography
✅ **Use**:
- `text-sm` para labels, inputs e texto de corpo
- `text-xs` para helper text e captions
- `text-base` e acima para headings

❌ **Evite**:
- Usar `text-base` em labels (muito grande)
- Misturar weights inconsistentemente
- Esquecer letter-spacing em headings

### Colors
✅ **Use**:
- Cores do sistema de design
- Variáveis CSS (ex: `var(--primary)`)
- Classes do Tailwind predefinidas

❌ **Evite**:
- Cores hardcoded (ex: `#003168` direto no código)
- Cores sem contraste adequado
- Muitas cores diferentes na mesma interface

### Spacing
✅ **Use**:
- Sistema de espaçamento consistente (múltiplos de 4px)
- Classes utilitárias do Tailwind
- Gap em vez de margin quando possível

❌ **Evite**:
- Valores arbitrários (ex: `mt-[13px]`)
- Espaçamento inconsistente entre seções
- Padding excessivo

### Interactive Elements
✅ **Use**:
- Transições suaves
- Estados de hover/focus claros
- Feedback visual imediato
- Shadow para elevação

❌ **Evite**:
- Transições muito lentas (>300ms)
- Estados sem feedback visual
- Elementos clicáveis sem cursor pointer
- Mudanças bruscas sem transição

## 📱 Responsividade

### Breakpoints
- **Mobile**: < 640px
- **Tablet**: 640px - 1024px
- **Desktop**: > 1024px

### Ajustes Mobile
- Reduzir padding em cards (1rem em vez de 1.5rem)
- Stack layouts verticalmente
- Aumentar tamanho de botões (min-height: 44px)
- Simplificar tabelas para cards

## 🔍 Acessibilidade

### Contraste
- Texto normal: mínimo 4.5:1
- Texto grande: mínimo 3:1
- Elementos interativos: bem definidos

### Focus States
- Sempre visível
- Ring de 3px com cor primária
- Outline offset de 2px

### Tamanhos Mínimos
- Botões: min 36px altura
- Touch targets mobile: min 44px
- Inputs: min 36px altura

## 🎨 Exemplos de Uso

### Card Básico
```tsx
<Card className="shadow-sm hover:shadow-md">
  <CardHeader>
    <CardTitle>Título do Card</CardTitle>
    <CardDescription>Descrição breve</CardDescription>
  </CardHeader>
  <CardContent>
    Conteúdo principal
  </CardContent>
</Card>
```

### Formulário
```tsx
<div className="space-y-5">
  <div>
    <Label htmlFor="name">Nome</Label>
    <Input 
      id="name" 
      placeholder="Digite o nome"
      className="mt-1.5"
    />
    <p className="text-muted-foreground text-xs mt-1">
      Helper text aqui
    </p>
  </div>
</div>
```

### Stat Card
```tsx
<div className="stat-card">
  <div className="flex items-center gap-3">
    <div className="icon-container">
      <Server className="size-4" />
    </div>
    <div>
      <p className="text-muted-foreground text-xs">Total</p>
      <h3 className="text-2xl font-semibold">150</h3>
    </div>
  </div>
</div>
```

## 🔄 Changelog

### v2.0 - Refinamento Visual (Novembro 2024)
- ✨ Reduzido tamanho de fonte base para 15px
- ✨ Labels agora usam text-sm (mais compacto)
- ✨ Inputs e textareas padronizados em text-sm
- ✨ Melhorado sistema de sombras (mais suave)
- ✨ Adicionado hover states em todos inputs
- ✨ Botões com micro-interação (scale on active)
- ✨ Border radius mais suave (0.5rem)
- ✨ Focus ring com cor primária
- ✨ Tabelas com headers uppercase e tracking
- ✨ Badges com padding otimizado
- ✨ Transições globais mais suaves
- ✨ Scrollbar customizada
- ✨ Classes utilitárias adicionadas
- ✨ Sistema de cores expandido (success, warning, info)

---

**Mantido por**: Equipa de Desenvolvimento Standard Bank  
**Última atualização**: Novembro 2024
