# 🛠️ Comandos Úteis para Desenvolvimento

## 📦 Gestão de Pacotes

### Instalação
```bash
# Instalar todas as dependências
npm install

# Instalar dependência específica
npm install axios

# Instalar dependência de desenvolvimento
npm install -D @types/node

# Instalar versão específica
npm install react@18.2.0
```

### Limpeza
```bash
# Remover node_modules
rm -rf node_modules

# Limpar cache do npm
npm cache clean --force

# Reinstalar tudo do zero
rm -rf node_modules package-lock.json && npm install
```

### Atualização
```bash
# Verificar pacotes desatualizados
npm outdated

# Atualizar todos os pacotes
npm update

# Atualizar pacote específico
npm update axios
```

## 🚀 Servidor de Desenvolvimento

### Iniciar
```bash
# Iniciar servidor de desenvolvimento
npm run dev

# Iniciar em porta específica
npm run dev -- --port 3001

# Iniciar com host exposto (acessível na rede local)
npm run dev -- --host
```

### Build
```bash
# Build de produção
npm run build

# Build com análise de bundle
npm run build -- --mode analyze

# Limpar e fazer build
rm -rf dist && npm run build
```

### Preview
```bash
# Visualizar build de produção
npm run preview

# Preview em porta específica
npm run preview -- --port 4000
```

## 🧪 Testes de API

### Testar Backend (com curl)

```bash
# Verificar se backend está rodando
curl http://localhost:3000/events

# Fazer login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"a830919","password":"admin123"}'

# Listar eventos (sem autenticação)
curl http://localhost:3000/events

# Listar eventos (com token)
TOKEN="seu_token_aqui"
curl http://localhost:3000/events \
  -H "Authorization: Bearer $TOKEN"

# Criar evento
curl -X POST http://localhost:3000/events \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "summary": "Teste via curl",
    "description": "Descrição do teste",
    "ticket": "TEST001",
    "dashboardId": 1,
    "status": "PENDING",
    "priority": "LOW",
    "technicianIds": [1],
    "services": [{
      "serviceId": 1,
      "startAt": "2025-11-07T10:00:00.000Z"
    }]
  }'

# Buscar evento específico
EVENT_ID="uuid-do-evento"
curl http://localhost:3000/events/$EVENT_ID \
  -H "Authorization: Bearer $TOKEN"

# Atualizar evento
curl -X PUT http://localhost:3000/events/$EVENT_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"status": "IN_PROGRESS"}'

# Deletar evento
curl -X DELETE http://localhost:3000/events/$EVENT_ID \
  -H "Authorization: Bearer $TOKEN"
```

### Testar Paginação

```bash
# Primeira página (10 itens)
curl "http://localhost:3000/events?page=1&limit=10"

# Segunda página (10 itens)
curl "http://localhost:3000/events?page=2&limit=10"

# Primeira página (5 itens)
curl "http://localhost:3000/events?page=1&limit=5"

# Com filtros
curl "http://localhost:3000/events?page=1&limit=10&status=PENDING&priority=HIGH"

# Com pesquisa
curl "http://localhost:3000/events?page=1&limit=10&search=indisponível"
```

### Testar Outros Endpoints

```bash
# Listar dashboards
curl http://localhost:3000/dashboards

# Listar serviços
curl http://localhost:3000/services

# Listar técnicos
curl http://localhost:3000/technicians

# Listar equipas
curl http://localhost:3000/teams
```

## 🔍 Debugging

### Verificar Configuração

```bash
# Verificar versão do Node
node --version

# Verificar versão do npm
npm --version

# Ver variáveis de ambiente
cat .env

# Ver configuração do projeto
cat package.json

# Ver estrutura de pastas
tree -L 2
# ou
ls -la
```

### Logs e Monitoramento

```bash
# Ver logs do npm em tempo real
npm run dev 2>&1 | tee dev.log

# Filtrar erros
npm run dev 2>&1 | grep -i error

# Monitorar uso de porta
lsof -i :5173  # Frontend
lsof -i :3000  # Backend

# Matar processo em porta específica (se necessário)
kill -9 $(lsof -t -i:5173)
```

### Análise de Performance

```bash
# Build com relatório de tamanho
npm run build -- --report

# Analisar bundle (se tiver plugin configurado)
npm run build && npm run analyze

# Verificar tamanho dos arquivos gerados
du -sh dist/*
ls -lh dist/assets/
```

## 🌐 Rede e Conectividade

### Testar Conectividade

```bash
# Testar se porta está acessível
telnet localhost 3000
# ou
nc -zv localhost 3000

# Testar DNS/Host
ping localhost

# Ver todas as portas em uso
netstat -an | grep LISTEN

# Ver processos usando porta específica
lsof -i :3000
```

### Teste de CORS

```bash
# Testar CORS com curl
curl -H "Origin: http://localhost:5173" \
     -H "Access-Control-Request-Method: GET" \
     -H "Access-Control-Request-Headers: Content-Type" \
     -X OPTIONS \
     http://localhost:3000/events -v
```

## 📱 Testes Responsivos

### Usando Chrome DevTools

```bash
# Iniciar Chrome com remote debugging
google-chrome --remote-debugging-port=9222 http://localhost:5173

# Ou Firefox
firefox -P dev -devtools http://localhost:5173
```

### Dispositivos na Rede Local

```bash
# Descobrir seu IP local
# Linux/Mac:
ifconfig | grep "inet "
# ou
hostname -I

# Windows:
ipconfig

# Iniciar dev server acessível na rede
npm run dev -- --host

# Acessar de outro dispositivo:
# http://SEU_IP:5173
```

## 🗄️ Gestão de Dados

### localStorage (Browser)

```javascript
// No console do navegador (F12):

// Ver token
localStorage.getItem('access_token')

// Ver usuário
JSON.parse(localStorage.getItem('user'))

// Limpar tudo
localStorage.clear()

// Remover apenas token
localStorage.removeItem('access_token')
```

### Backup de Configuração

```bash
# Fazer backup do .env
cp .env .env.backup

# Fazer backup de node_modules (lista de pacotes)
npm list --depth=0 > packages.txt

# Exportar package.json e package-lock.json
tar -czf dependencies.tar.gz package.json package-lock.json
```

## 🔧 Manutenção

### Limpeza Geral

```bash
# Limpar tudo (cache, builds, node_modules)
rm -rf node_modules dist .vite package-lock.json
npm cache clean --force
npm install

# Apenas limpar builds
rm -rf dist .vite
```

### Git (se usar controle de versão)

```bash
# Inicializar repositório
git init

# Adicionar tudo
git add .

# Commit
git commit -m "Initial commit"

# Ver status
git status

# Ver diferenças
git diff

# Criar branch de desenvolvimento
git checkout -b desenvolvimento

# Voltar para main
git checkout main

# Merge
git merge desenvolvimento
```

### .gitignore Recomendado

```bash
# Criar .gitignore
cat > .gitignore << 'EOF'
# Dependencies
node_modules/
.pnp
.pnp.js

# Testing
coverage/

# Production
dist/
build/

# Misc
.DS_Store
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# Logs
npm-debug.log*
yarn-debug.log*
yarn-error.log*
lerna-debug.log*

# Editor
.vscode/
.idea/
*.swp
*.swo
*~

# Vite
.vite/
EOF
```

## 📊 Monitoramento de Recursos

### Uso de Memória/CPU

```bash
# Ver uso de recursos do Node
top -p $(pgrep -f "vite")

# Ou com htop (se instalado)
htop

# Monitorar uso de disco
df -h

# Ver tamanho de pastas
du -sh node_modules dist
```

### Profiling

```bash
# Executar com profiling
node --inspect npm run dev

# Abrir Chrome DevTools
# chrome://inspect
```

## 🚢 Preparação para Deploy

### Checklist Rápido

```bash
# 1. Atualizar versão
npm version patch  # ou minor, ou major

# 2. Testar build
npm run build

# 3. Testar preview
npm run preview

# 4. Verificar tamanho
ls -lh dist/

# 5. Verificar .env de produção
cat .env

# 6. Criar arquivo zip
tar -czf eventos-frontend-v1.0.0.tar.gz dist/

# 7. Ou criar apenas dist
zip -r eventos-frontend.zip dist/
```

## 🔐 Segurança

### Verificar Vulnerabilidades

```bash
# Audit de segurança
npm audit

# Corrigir automaticamente
npm audit fix

# Ver detalhes
npm audit --json

# Verificar pacotes desatualizados
npm outdated
```

### Análise de Código

```bash
# Lint (se configurado)
npm run lint

# Fix automático
npm run lint -- --fix

# Type checking
npx tsc --noEmit
```

## 📝 Documentação

### Gerar Documentação

```bash
# Listar todos os componentes
find components -name "*.tsx" -type f

# Contar linhas de código
find . -name "*.tsx" -o -name "*.ts" | xargs wc -l

# Gerar árvore de arquivos
tree -I 'node_modules|dist' > STRUCTURE.txt
```

## ⚡ Atalhos e Aliases

### Adicionar ao ~/.bashrc ou ~/.zshrc

```bash
# Aliases úteis para o projeto
alias dev="npm run dev"
alias build="npm run build"
alias preview="npm run preview"
alias clean="rm -rf node_modules dist .vite && npm install"
alias backend="curl http://localhost:3000/events"
alias logs="tail -f ~/eventos.log"

# Função para fazer login rápido via API
login() {
  curl -X POST http://localhost:3000/auth/login \
    -H "Content-Type: application/json" \
    -d '{"username":"a830919","password":"admin123"}' | jq
}
```

## 🎯 Comandos Mais Usados

```bash
# Top 5 comandos diários:
npm run dev              # Iniciar desenvolvimento
npm run build            # Build de produção
curl http://localhost:3000/events  # Testar backend
cat .env                 # Ver configuração
rm -rf node_modules && npm install  # Reset completo
```

---

**Dica:** Adicione seus próprios comandos úteis aqui conforme desenvolve!

**Standard Bank - Sistema de Gestão de Eventos**
**Última atualização:** Novembro 2025
