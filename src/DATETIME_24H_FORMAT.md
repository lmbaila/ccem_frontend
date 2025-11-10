# Formato de 24 Horas para Inputs DateTime

## Problema

Os inputs HTML5 `datetime-local` podem exibir AM/PM dependendo:
1. **Configuração do Sistema Operacional** - idioma e região
2. **Configuração do Navegador** - preferências de idioma
3. **Implementação do Navegador** - cada navegador interpreta diferente

## Solução Implementada

### 1. Componente DateTimeInput (`/components/DateTimeInput.tsx`)

Criamos um componente customizado (não um wrapper) que renderiza um input nativo com:
- Define `lang="pt-MZ"` (Português de Moçambique)
- Adiciona `data-hour-format="24"` para controle via CSS
- Força `colorScheme: 'light'`
- Configura `step="60"` (intervalos de 1 minuto)
- Usa as mesmas classes do componente Input do ShadCN para manter consistência visual

**Uso:**
```tsx
import { DateTimeInput } from "./components/DateTimeInput";

<DateTimeInput
  value={formData.hora}
  onChange={(e) => setFormData({ ...formData, hora: e.target.value })}
  className="mt-1.5"
/>
```

**Nota:** O componente não usa `forwardRef` para evitar problemas de compatibilidade com refs.

### 2. CSS Multi-Camadas (`/styles/globals.css`)

Implementamos 8 camadas de proteção para remover AM/PM:

1. **Webkit/Blink** - Oculta campo AM/PM com `display: none !important`
2. **Separadores** - Remove textos após hora
3. **Firefox** - Define `moz-appearance: textfield`
4. **Color Scheme** - Força `light` (alguns navegadores mudam formato)
5. **Ícone Calendário** - Ajusta opacidade
6. **Lang Attributes** - Define `hour-cycle: h23` para português
7. **Data Attributes** - Respeita `data-hour-format="24"`
8. **Contexto Lang** - Força em elementos pais com `lang="pt-MZ"`

### 3. Configuração Global (`/App.tsx`)

No início da aplicação, definimos:
```tsx
useEffect(() => {
  document.documentElement.lang = 'pt-MZ';
}, []);
```

Isso configura todo o documento para usar o formato de Moçambique.

## Limitações Conhecidas

⚠️ **IMPORTANTE:** Alguns navegadores (especialmente Safari e Chrome em certas versões/SOs) podem ignorar completamente as configurações CSS e respeitar apenas as configurações do sistema operacional.

### Quando o formato AM/PM ainda aparece:

1. **Windows com região US** - Pode forçar AM/PM independente do HTML/CSS
2. **macOS com preferências US** - Similar ao Windows
3. **Navegadores mobile** - Podem usar teclado nativo do SO

### Soluções Alternativas (se necessário):

Se o problema persistir em ambientes específicos, considere:

1. **Inputs Separados**:
   ```tsx
   <Input type="date" />
   <Input type="time" />
   ```

2. **Biblioteca de Date Picker**:
   - `react-datepicker` com configuração forceTime24Hour
   - `date-fns` para formatação manual
   - `@mui/x-date-pickers` com formato customizado

3. **Input Manual com Máscara**:
   - Usar `react-input-mask` com formato "99/99/9999 99:99"

## Validação

O sistema valida que:
- ✅ Hora de início não pode ser futura
- ✅ Hora de restauração não pode ser futura
- ✅ Hora de restauração > Hora de início

## Testes

Para testar se o formato 24h está funcionando:

1. Abra o formulário de Novo Evento
2. Clique em "Adicionar Serviço"
3. Verifique os campos "Hora de Início do Impacto" e "Hora de Restauração"
4. O formato deve ser: `dd/MM/yyyy HH:mm` (exemplo: `07/11/2025 14:30`)

Se aparecer AM/PM:
- Verifique as configurações de região do SO
- Teste em outro navegador
- Verifique o console do navegador para erros CSS

## Manutenção

### Arquivos Relacionados:
- `/components/DateTimeInput.tsx` - Componente wrapper
- `/components/NovoEvento.tsx` - Usa DateTimeInput
- `/components/EditarEvento.tsx` - Usa DateTimeInput
- `/styles/globals.css` - CSS de 24h (linhas 195-282)
- `/App.tsx` - Configuração global de idioma

### Para adicionar novo campo datetime:

```tsx
import { DateTimeInput } from "./components/DateTimeInput";

<DateTimeInput
  id="meuCampo"
  value={valor}
  onChange={(e) => setValor(e.target.value)}
  min={dataMinima} // opcional
  max={dataMaxima} // opcional
  disabled={condicao} // opcional
/>
```

## Referências

- [MDN - datetime-local](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/datetime-local)
- [CSS hour-cycle](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion)
- [HTML lang attribute](https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/lang)
