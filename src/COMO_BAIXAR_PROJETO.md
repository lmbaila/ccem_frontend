# 📥 Como Baixar e Executar o Projeto Localmente

## 🎯 Visão Geral

Este projeto foi desenvolvido no **Figma Make**, uma plataforma para criação de aplicações web com IA. Para testar localmente no seu computador, siga este guia passo a passo.

## 📋 Opções de Download

### Opção 1: Export do Figma Make (Recomendado)

1. **No Figma Make:**
   - Clique no botão **"Export"** no topo da interface
   - Selecione **"Download ZIP"**
   - Aguarde a geração do arquivo ZIP
   - Baixe o arquivo `projeto-eventos.zip` (ou nome similar)

2. **No seu computador:**
   ```bash
   # Navegue até a pasta de Downloads
   cd ~/Downloads

   # Extraia o arquivo ZIP
   unzip projeto-eventos.zip -d eventos-standardbank

   # Entre na pasta do projeto
   cd eventos-standardbank
   ```

3. **Instale e execute:**
   ```bash
   # Instalar dependências
   npm install

   # Iniciar servidor de desenvolvimento
   npm run dev
   ```

### Opção 2: Clonar do Repositório Git

Se o projeto estiver em um repositório Git:

```bash
# Clone o repositório
git clone https://github.com/standard-bank/eventos-frontend.git

# Entre na pasta
cd eventos-frontend

# Instale dependências
npm install

# Execute
npm run dev
```

### Opção 3: Copiar Código Manualmente

Se necessário copiar manualmente:

1. Crie a estrutura de pastas:
   ```bash
   mkdir -p eventos-standardbank/{components,services,utils,types,hooks,data,styles}
   cd eventos-standardbank
   ```

2. Copie os arquivos do Figma Make para as respectivas pastas

3. Crie o `package.json`:
   ```bash
   npm init -y
   ```

4. Instale as dependências principais (veja seção abaixo)

## 📦 Dependências Necessárias

### package.json Mínimo

```json
{
  "name": "eventos-standardbank",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "axios": "^1.6.0",
    "lucide-react": "latest",
    "recharts": "^2.10.0",
    "date-fns": "^3.0.0",
    "clsx": "^2.1.0",
    "tailwind-merge": "^2.2.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@vitejs/plugin-react": "^4.2.0",
    "typescript": "^5.3.0",
    "vite": "^5.0.0",
    "tailwindcss": "^4.0.0"
  }
}
```

### Instalação Rápida de Dependências

```bash
# Dependências principais
npm install react react-dom axios lucide-react recharts date-fns clsx tailwind-merge

# Dependências de desenvolvimento
npm install -D @types/react @types/react-dom @vitejs/plugin-react typescript vite tailwindcss

# Versões específicas requeridas
npm install react-hook-form@7.55.0 sonner@2.0.3
```

## ⚙️ Estrutura de Arquivos Esperada

Após download/extração, você deve ter:

```
eventos-standardbank/
├── package.json              # Configuração do projeto
├── tsconfig.json            # Configuração TypeScript
├── vite.config.ts           # Configuração Vite (opcional)
├── .env                     # Variáveis de ambiente (criar)
├── index.html               # HTML raiz
├── App.tsx                  # Componente principal
├── components/              # Componentes React
│   ├── Dashboard.tsx
│   ├── NovoEvento.tsx
│   ├── ListaEventos.tsx
│   ├── DetalhesEvento.tsx
│   ├── EditarEvento.tsx
│   ├── GerirServicos.tsx
│   ├── GerirTecnicos.tsx
│   ├── GerirEquipas.tsx
│   ├── Layout.tsx
│   ├── Login.tsx
│   └── ui/                  # Componentes UI
│       ├── button.tsx
│       ├── card.tsx
│       ├── input.tsx
│       └── ... (outros)
├── services/                # Serviços de API
│   ├── events.service.ts
│   ├── auth.service.ts
│   ├── services.service.ts
│   ├── tecnicos.service.ts
│   ├── equipas.service.ts
│   └── dashboards.service.ts
├── utils/                   # Utilitários
│   ├── api.ts
│   └── dateFormatter.ts
├── types/                   # Tipos TypeScript
│   └── index.ts
├── hooks/                   # React hooks
│   ├── useAuth.ts
│   ├── useApiData.ts
│   └── usePagination.ts
├── data/                    # Dados mock
│   └── mockData.ts
├── styles/                  # Estilos
│   └── globals.css
└── docs/                    # Documentação
    ├── README.md
    ├── QUICKSTART.md
    └── ... (outros)
```

## 🔧 Configuração Inicial

### 1. Criar arquivo .env

```bash
# Na raiz do projeto, criar .env
cat > .env << 'EOF'
VITE_API_BASE_URL=http://localhost:3000
VITE_API_TIMEOUT=10000
EOF
```

### 2. Verificar tsconfig.json

Se não existir, criar:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["**/*.ts", "**/*.tsx"],
  "exclude": ["node_modules"]
}
```

### 3. Verificar index.html

Se não existir, criar na raiz:

```html
<!DOCTYPE html>
<html lang="pt-PT">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Sistema de Gestão de Eventos - Standard Bank</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/main.tsx"></script>
  </body>
</html>
```

### 4. Verificar main.tsx

Se não existir, criar:

```tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles/globals.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
```

## ✅ Checklist de Verificação

Antes de iniciar, verifique:

- [ ] Node.js 16+ instalado (`node --version`)
- [ ] npm instalado (`npm --version`)
- [ ] Pasta do projeto criada
- [ ] Todos os arquivos extraídos
- [ ] `package.json` existe
- [ ] `.env` criado e configurado
- [ ] `tsconfig.json` existe
- [ ] `index.html` existe na raiz
- [ ] Pasta `components/` existe
- [ ] Pasta `services/` existe
- [ ] Backend API rodando em `http://localhost:3000`

## 🚀 Executar pela Primeira Vez

### Passo a Passo Completo

```bash
# 1. Navegar para a pasta do projeto
cd eventos-standardbank

# 2. Instalar dependências (pode demorar 2-5 min)
npm install

# 3. Verificar se não há erros
npm list

# 4. Criar arquivo .env
cp .env.example .env

# 5. Editar .env se necessário
nano .env  # ou use seu editor preferido

# 6. Iniciar servidor de desenvolvimento
npm run dev

# 7. Abrir navegador
# O Vite mostrará a URL, geralmente: http://localhost:5173
```

### Output Esperado

Você deve ver algo como:

```
  VITE v5.0.0  ready in 500 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: http://192.168.1.100:5173/
  ➜  press h to show help
```

## 🌐 Acessar a Aplicação

1. Abra o navegador
2. Acesse: `http://localhost:5173`
3. Você verá a tela de login
4. Use as credenciais:
   - **Username:** `a830919`
   - **Password:** `admin123`
   (Se backend estiver offline, caso contrário use credenciais reais)

## 🐛 Problemas Comuns

### Erro: "Cannot find module"

```bash
# Solução: Reinstalar dependências
rm -rf node_modules package-lock.json
npm install
```

### Erro: "Port 5173 is already in use"

```bash
# Solução 1: Usar outra porta
npm run dev -- --port 3001

# Solução 2: Matar processo na porta 5173
lsof -ti:5173 | xargs kill -9
npm run dev
```

### Erro: "Network Error" ao fazer login

**Causa:** Backend não está rodando

**Solução:**
1. Verifique se backend está em execução
2. Teste: `curl http://localhost:3000/events`
3. Ajuste URL no `.env` se necessário
4. Ou use modo offline com credenciais de teste

### Página em branco

```bash
# Solução: Verificar console do navegador
# 1. Abra F12
# 2. Vá para Console
# 3. Veja o erro específico
# 4. Limpe cache: Ctrl + Shift + R
```

### Build falha

```bash
# Solução: Limpar tudo e reinstalar
rm -rf node_modules dist .vite package-lock.json
npm cache clean --force
npm install
npm run build
```

## 📊 Próximos Passos

Depois de rodar com sucesso:

1. **Explore a interface**
   - Dashboard
   - Lista de eventos
   - Criar novo evento

2. **Leia a documentação**
   - [QUICKSTART.md](QUICKSTART.md)
   - [README.md](README.md)
   - [BACKEND_CONNECTION.md](BACKEND_CONNECTION.md)

3. **Teste funcionalidades**
   - Criar evento
   - Filtrar e pesquisar
   - Adicionar feedback

4. **Customize**
   - Ajuste cores em `styles/globals.css`
   - Modifique componentes
   - Adicione features

## 🆘 Precisa de Ajuda?

### Recursos Disponíveis

1. **[DOCS_INDEX.md](DOCS_INDEX.md)** - Índice de toda documentação
2. **[QUICKSTART.md](QUICKSTART.md)** - Guia rápido
3. **[COMANDOS_UTEIS.md](COMANDOS_UTEIS.md)** - Comandos úteis

### Debug

```bash
# Ver logs detalhados
npm run dev -- --debug

# Ver configuração do Vite
npx vite --version

# Verificar versões
node --version
npm --version
```

## 📱 Testar em Dispositivos Móveis

```bash
# Iniciar com acesso externo
npm run dev -- --host

# Descobrir seu IP local
# Linux/Mac:
ifconfig | grep "inet "

# Windows:
ipconfig

# Acessar de outro dispositivo:
# http://SEU_IP:5173
```

## 🎉 Sucesso!

Se tudo funcionou, você verá:
- ✅ Aplicação rodando em `http://localhost:5173`
- ✅ Tela de login carregada
- ✅ Console sem erros críticos
- ✅ Assets carregando corretamente

**Pronto para desenvolver! 🚀**

---

**Standard Bank - Sistema de Gestão de Eventos**
**Versão:** 1.0.0
**Última atualização:** Novembro 2025
