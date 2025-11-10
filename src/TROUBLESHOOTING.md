# 🔧 Guia de Resolução de Problemas

## 🎯 Diagnóstico Rápido

### Árvore de Decisão

```
Problema?
├── Não consigo baixar/extrair
│   └── Ver: Seção "Download e Extração"
├── Erro ao instalar dependências
│   └── Ver: Seção "Instalação"
├── Erro ao iniciar (npm run dev)
│   └── Ver: Seção "Servidor de Desenvolvimento"
├── Página em branco
│   └── Ver: Seção "Renderização"
├── Erro de conexão com API
│   └── Ver: Seção "Conectividade"
├── Erro de autenticação
│   └── Ver: Seção "Autenticação"
└── Erro ao fazer build
    └── Ver: Seção "Build e Produção"
```

## 📥 Download e Extração

### ❌ Problema: ZIP corrompido

**Sintomas:**
- Erro ao extrair arquivo
- Mensagem "arquivo corrompido"
- Extração incompleta

**Soluções:**

```bash
# 1. Verificar integridade do arquivo
ls -lh projeto-eventos.zip

# 2. Tentar extrair com verbose
unzip -v projeto-eventos.zip

# 3. Tentar ferramenta alternativa
# Mac/Linux:
tar -xzf projeto-eventos.zip

# Windows:
# Use 7-Zip em vez de WinRAR
```

**Prevenção:**
- Re-baixe o arquivo do Figma Make
- Verifique se o download completou (tamanho do arquivo)
- Desabilite antivírus temporariamente

### ❌ Problema: Arquivos faltando após extração

**Sintomas:**
- Pasta `components/` vazia
- Falta `package.json`
- Falta `App.tsx`

**Soluções:**

```bash
# 1. Listar conteúdo do ZIP antes de extrair
unzip -l projeto-eventos.zip

# 2. Extrair forçando overwrite
unzip -o projeto-eventos.zip

# 3. Verificar estrutura após extração
tree -L 2
```

## 📦 Instalação

### ❌ Problema: npm install falha

**Erro comum:**
```
npm ERR! code ERESOLVE
npm ERR! ERESOLVE unable to resolve dependency tree
```

**Soluções:**

```bash
# Solução 1: Forçar instalação
npm install --legacy-peer-deps

# Solução 2: Limpar cache
npm cache clean --force
rm -rf node_modules package-lock.json
npm install

# Solução 3: Usar versão específica do Node
nvm install 18
nvm use 18
npm install

# Solução 4: Instalar com yarn
npm install -g yarn
yarn install
```

### ❌ Problema: "Node version not supported"

**Erro:**
```
error @vitejs/plugin-react@4.2.0: The engine "node" is incompatible
```

**Soluções:**

```bash
# Verificar versão atual
node --version

# Instalar Node 18+ (recomendado)
# Via nvm (Linux/Mac):
nvm install 18
nvm use 18

# Via instalador oficial:
# Baixe de nodejs.org

# Verificar novamente
node --version
npm --version
```

### ❌ Problema: Permissões negadas

**Erro:**
```
EACCES: permission denied
```

**Soluções:**

```bash
# Linux/Mac - NÃO use sudo!
# Solução: Mudar dono da pasta global do npm
mkdir ~/.npm-global
npm config set prefix '~/.npm-global'
echo 'export PATH=~/.npm-global/bin:$PATH' >> ~/.bashrc
source ~/.bashrc

# Ou instalar nvm (recomendado)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
```

## 🚀 Servidor de Desenvolvimento

### ❌ Problema: npm run dev não inicia

**Erro:**
```
sh: vite: command not found
```

**Soluções:**

```bash
# Solução 1: Reinstalar dependências
rm -rf node_modules
npm install

# Solução 2: Instalar Vite globalmente (temporário)
npm install -g vite
npm run dev

# Solução 3: Executar diretamente
npx vite

# Solução 4: Verificar package.json
cat package.json | grep scripts
```

### ❌ Problema: Porta 5173 já em uso

**Erro:**
```
Port 5173 is already in use
```

**Soluções:**

```bash
# Solução 1: Usar porta diferente
npm run dev -- --port 3001

# Solução 2: Encontrar e matar processo
# Linux/Mac:
lsof -ti:5173 | xargs kill -9

# Windows:
netstat -ano | findstr :5173
taskkill /PID [PID_NUMBER] /F

# Solução 3: Deixar Vite escolher porta automaticamente
# Edite vite.config.ts e defina strictPort: false
```

### ❌ Problema: Mudanças não refletem (Hot Reload)

**Sintomas:**
- Edita arquivo mas página não atualiza
- Precisa dar refresh manual

**Soluções:**

```bash
# Solução 1: Limpar cache do Vite
rm -rf .vite
npm run dev

# Solução 2: Hard refresh no navegador
# Chrome/Firefox: Ctrl + Shift + R (Windows/Linux)
# Chrome/Firefox: Cmd + Shift + R (Mac)

# Solução 3: Reiniciar servidor
# Ctrl + C para parar
npm run dev

# Solução 4: Verificar se arquivo está sendo observado
# Verifique se arquivo está em .gitignore ou similar
```

## 🌐 Renderização

### ❌ Problema: Página em branco

**Sintomas:**
- Tela branca
- Console vazio ou com erros

**Diagnóstico:**

```bash
# 1. Abrir DevTools
# Chrome/Firefox: F12
# Safari: Cmd + Option + I

# 2. Verificar Console
# Deve mostrar erros JS se houver

# 3. Verificar Network
# Deve mostrar requisições HTTP

# 4. Verificar Elements
# Deve mostrar <div id="root"> vazio ou populado
```

**Soluções:**

```javascript
// Solução 1: Verificar main.tsx
// Deve ter:
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

// Solução 2: Verificar index.html
// Deve ter: <div id="root"></div>

// Solução 3: Verificar App.tsx
// Deve ter export default
export default function App() { ... }
```

### ❌ Problema: Erro "Cannot read property of undefined"

**Erro típico:**
```
TypeError: Cannot read property 'map' of undefined
```

**Causas comuns:**
- Dados ainda não carregaram (async)
- API retornou erro
- Estrutura de dados diferente

**Soluções:**

```typescript
// Solução 1: Optional chaining
events?.map(event => ...)

// Solução 2: Default value
const events = data?.events || []

// Solução 3: Conditional rendering
{events && events.map(event => ...)}

// Solução 4: Loading state
{loading ? <Spinner /> : events.map(event => ...)}

// Solução 5: Error boundary
try {
  events.map(...)
} catch (error) {
  console.error('Erro ao renderizar:', error)
  return <ErrorMessage />
}
```

### ❌ Problema: Estilos não carregam

**Sintomas:**
- Página sem cores
- Layout quebrado
- Tailwind não funciona

**Soluções:**

```bash
# Solução 1: Verificar import do CSS
# Em main.tsx deve ter:
import './styles/globals.css'

# Solução 2: Verificar se Tailwind está configurado
cat styles/globals.css | grep "@tailwind"

# Deve ter:
@tailwind base;
@tailwind components;
@tailwind utilities;

# Solução 3: Reinstalar Tailwind
npm install -D tailwindcss@4.0.0
npm run dev

# Solução 4: Limpar cache
rm -rf .vite dist
npm run dev
```

## 🔌 Conectividade

### ❌ Problema: Network Error ao chamar API

**Erro no console:**
```
Error: Network Error
    at createError (axios.js:123)
```

**Diagnóstico:**

```bash
# 1. Verificar se backend está rodando
curl http://localhost:3000/events

# 2. Verificar URL no .env
cat .env | grep VITE_API_BASE_URL

# 3. Verificar console do navegador
# Network tab deve mostrar requisições falhando
```

**Soluções:**

```bash
# Solução 1: Iniciar backend
cd ../backend
npm run start

# Solução 2: Corrigir URL no .env
echo "VITE_API_BASE_URL=http://localhost:3000" > .env
npm run dev  # Reiniciar frontend

# Solução 3: Verificar CORS
# Backend deve permitir origin do frontend

# Solução 4: Usar modo offline
# Sistema automaticamente usa dados mock
# Login: a830919 / admin123
```

### ❌ Problema: CORS Policy Error

**Erro:**
```
Access to fetch at 'http://localhost:3000/events' 
from origin 'http://localhost:5173' has been blocked by CORS policy
```

**Causa:**
Backend não configurou CORS corretamente

**Soluções:**

```javascript
// No backend (NestJS/Express):

// NestJS - main.ts
app.enableCors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});

// Express - app.js
const cors = require('cors');
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
```

**Alternativa (temporária):**

```bash
# Proxy via Vite (vite.config.ts)
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:3000',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api/, '')
    }
  }
}

# Então use /api/events em vez de http://localhost:3000/events
```

### ❌ Problema: Timeout (ECONNABORTED)

**Erro:**
```
Error: timeout of 10000ms exceeded
```

**Soluções:**

```bash
# Solução 1: Aumentar timeout
# No .env:
VITE_API_TIMEOUT=30000

# Solução 2: Otimizar backend
# Adicionar índices no banco
# Otimizar queries SQL

# Solução 3: Adicionar loading states
# Frontend deve mostrar spinner enquanto carrega

# Solução 4: Implementar paginação
# Reduzir quantidade de dados por requisição
```

## 🔐 Autenticação

### ❌ Problema: 401 Unauthorized

**Erro na requisição:**
```
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

**Diagnóstico:**

```javascript
// No console do navegador:
// 1. Verificar se token existe
localStorage.getItem('access_token')

// 2. Verificar se token é válido
// Copie o token e cole em jwt.io

// 3. Verificar se token está sendo enviado
// Network tab > Headers > Request Headers > Authorization
```

**Soluções:**

```bash
# Solução 1: Fazer logout e login novamente
# Clique em "Sair" na interface

# Solução 2: Limpar localStorage
# F12 > Application > Local Storage > Clear

# Solução 3: Verificar interceptor
# Em utils/api.ts deve ter:
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

# Solução 4: Verificar backend
# Backend deve aceitar Bearer tokens
```

### ❌ Problema: Login não funciona

**Sintomas:**
- Clica em "Entrar" mas nada acontece
- Credenciais corretas mas erro

**Soluções:**

```bash
# Solução 1: Verificar se backend /auth/login existe
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"test"}'

# Solução 2: Verificar formato da resposta
# Deve retornar: { access_token: "...", user: {...} }

# Solução 3: Usar modo offline
# Username: a830919
# Password: admin123

# Solução 4: Verificar console
# F12 > Console
# Deve mostrar erro específico
```

### ❌ Problema: Token expira muito rápido

**Sintomas:**
- Precisa fazer login a cada 5 minutos
- 401 após pouco tempo

**Soluções:**

```javascript
// No backend, aumentar expiração do JWT:

// NestJS
JwtModule.register({
  secret: 'your-secret',
  signOptions: { expiresIn: '24h' }, // Era 15m
})

// Express
jwt.sign(payload, secret, { expiresIn: '24h' })
```

## 🏗️ Build e Produção

### ❌ Problema: Build falha

**Erro:**
```
Build failed with X errors
```

**Soluções:**

```bash
# Solução 1: Ver erro específico
npm run build 2>&1 | tee build.log
cat build.log

# Solução 2: Corrigir erros TypeScript
npx tsc --noEmit

# Solução 3: Limpar e rebuildar
rm -rf dist .vite node_modules
npm install
npm run build

# Solução 4: Build sem type checking (temporário)
npx vite build --no-type-check
```

### ❌ Problema: Build muito grande

**Sintomas:**
- `dist/` > 5 MB
- Chunks individuais > 1 MB

**Soluções:**

```typescript
// vite.config.ts
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'ui-vendor': ['lucide-react'],
          'chart-vendor': ['recharts'],
        },
      },
    },
  },
})
```

```bash
# Analisar bundle
npm run build
npx vite-bundle-visualizer

# Identificar pacotes grandes
du -sh dist/assets/*
```

## 🐛 Erros Específicos

### ❌ "Module not found: Can't resolve './components/ui/button'"

**Causa:** Componente não existe ou caminho errado

**Solução:**

```bash
# Verificar se arquivo existe
ls components/ui/button.tsx

# Se não existe, criar ou ajustar import
# Correto:
import { Button } from "./components/ui/button"

# Incorreto:
import { Button } from "./components/ui/Button"  # Case sensitive!
```

### ❌ "React is not defined"

**Causa:** Falta import do React em arquivo .tsx

**Solução:**

```typescript
// No React 18+, não precisa mais importar React
// MAS se der erro, adicione:
import React from 'react'
```

### ❌ "Hydration failed"

**Causa:** Diferença entre SSR e client-side render

**Solução:**

```typescript
// Usar useEffect para código que roda apenas no cliente
useEffect(() => {
  // Código que usa window, localStorage, etc
}, [])
```

## 📊 Performance

### ❌ App muito lenta

**Diagnóstico:**

```bash
# 1. Abrir React DevTools
# 2. Aba Profiler
# 3. Gravar e analisar renders

# 4. Network tab
# Ver se há muitas requisições
# Ver tamanho das respostas
```

**Soluções:**

```typescript
// Solução 1: Memoizar componentes pesados
const MemoComponent = React.memo(HeavyComponent)

// Solução 2: useMemo para cálculos pesados
const result = useMemo(() => heavyCalculation(data), [data])

// Solução 3: useCallback para funções
const handleClick = useCallback(() => {...}, [deps])

// Solução 4: Lazy loading
const HeavyComponent = React.lazy(() => import('./HeavyComponent'))

// Solução 5: Paginação
// Já implementado em ListaEventos.tsx
```

## 🆘 Quando Tudo Falha

### Reset Completo

```bash
# 1. Backup do que for importante
cp .env .env.backup

# 2. Deletar TUDO
rm -rf node_modules dist .vite package-lock.json

# 3. Limpar cache do npm
npm cache clean --force

# 4. Reinstalar Node (opcional)
nvm install 18
nvm use 18

# 5. Reinstalar dependências
npm install

# 6. Tentar novamente
npm run dev
```

### Comparar com Versão Limpa

```bash
# 1. Baixar projeto novamente do Figma Make
# 2. Extrair em pasta diferente
# 3. Comparar arquivos
diff -r projeto-antigo projeto-novo

# 4. Copiar arquivo que funciona
cp projeto-novo/arquivo.tsx projeto-antigo/arquivo.tsx
```

## 📞 Obter Ajuda

### Informações para Reportar

Ao pedir ajuda, inclua:

```bash
# 1. Versões
node --version
npm --version

# 2. Sistema operacional
uname -a  # Linux/Mac
systeminfo  # Windows

# 3. Erro completo
# Copie/cole o erro do console

# 4. Passos para reproduzir
# 1. Fiz X
# 2. Depois Y
# 3. Erro aconteceu

# 5. O que já tentou
# - Tentei solução A
# - Tentei solução B
```

### Recursos Úteis

- **React DevTools:** Debug de componentes
- **Redux DevTools:** Debug de estado (se usar Redux)
- **Network Tab:** Análise de requisições HTTP
- **Console:** Erros JavaScript
- **Source Tab:** Debug com breakpoints

## ✅ Checklist de Saúde do Projeto

```bash
# Execute estes comandos periodicamente:

# ✅ Dependências atualizadas?
npm outdated

# ✅ Vulnerabilidades?
npm audit

# ✅ Código limpo?
npm run lint  # Se tiver

# ✅ Build funciona?
npm run build

# ✅ Testes passam?
npm test  # Se tiver

# ✅ Backend responde?
curl http://localhost:3000/events

# ✅ .env correto?
cat .env
```

---

**💡 Dica:** Sempre verifique primeiro o console do navegador (F12) - a maioria dos problemas aparece lá!

**Standard Bank - Sistema de Gestão de Eventos**
**Última atualização:** Novembro 2025
