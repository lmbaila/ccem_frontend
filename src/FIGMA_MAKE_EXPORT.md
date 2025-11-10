# 📤 Como Exportar do Figma Make

## 🎯 Guia Passo a Passo

### Opção 1: Export Direto (Recomendado)

1. **No Figma Make:**
   - Localize o botão **"Export"** no canto superior direito
   - Clique em **"Export Project"** ou **"Download"**
   - Aguarde a preparação do arquivo

2. **Escolha o formato:**
   - ✅ **ZIP** - Recomendado (contém tudo)
   - Code only - Apenas código
   - Full project - Projeto completo

3. **Download:**
   - Clique em **"Download ZIP"**
   - Salve o arquivo `eventos-standardbank.zip`
   - Verifique o tamanho (~5-10 MB esperado)

4. **No seu computador:**
   ```bash
   # Navegue até Downloads
   cd ~/Downloads
   
   # Verifique o arquivo
   ls -lh eventos-standardbank.zip
   
   # Extraia
   unzip eventos-standardbank.zip -d eventos-standardbank
   
   # Entre na pasta
   cd eventos-standardbank
   
   # Verifique a estrutura
   ls -la
   ```

### Opção 2: Copiar URL (Deploy Online)

1. **No Figma Make:**
   - Clique em **"Share"** ou **"Publish"**
   - Copie a URL pública
   - Exemplo: `https://figma-make.app/project/abc123`

2. **Compartilhe a URL com stakeholders**
   - Permite visualização online
   - Não requer download
   - Atualiza automaticamente

### Opção 3: Export para GitHub

Se disponível no Figma Make:

1. **Conecte ao GitHub:**
   - Clique em **"Connect to GitHub"**
   - Autorize o Figma Make
   - Selecione repositório ou crie novo

2. **Push automático:**
   - Código é enviado para GitHub
   - Clone o repositório:
   ```bash
   git clone https://github.com/seu-usuario/eventos-standardbank.git
   cd eventos-standardbank
   npm install
   npm run dev
   ```

## 📦 O que vem no Export?

### Estrutura Esperada

```
eventos-standardbank/
├── 📄 index.html          # HTML raiz
├── 📄 package.json        # Dependências
├── 📄 tsconfig.json       # Config TypeScript
├── 📄 vite.config.ts      # Config Vite (opcional)
├── 📄 App.tsx             # Componente principal
├── 📄 main.tsx            # Entry point
│
├── 📁 components/         # Componentes React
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
│   ├── MultiSelect.tsx
│   └── ui/                # Componentes UI
│       ├── button.tsx
│       ├── card.tsx
│       ├── input.tsx
│       └── ... (40+ componentes)
│
├── 📁 services/           # Serviços de API
│   ├── events.service.ts
│   ├── auth.service.ts
│   ├── services.service.ts
│   ├── tecnicos.service.ts
│   ├── equipas.service.ts
│   └── dashboards.service.ts
│
├── 📁 utils/              # Utilitários
│   ├── api.ts
│   └── dateFormatter.ts
│
├── 📁 types/              # Tipos TypeScript
│   └── index.ts
│
├── 📁 hooks/              # React hooks
│   ├── useAuth.ts
│   ├── useApiData.ts
│   └── usePagination.ts
│
├── 📁 data/               # Dados mock
│   └── mockData.ts
│
├── 📁 styles/             # Estilos
│   └── globals.css
│
└── 📁 docs/               # Documentação (se incluída)
    ├── README.md
    ├── QUICKSTART.md
    └── ...
```

### Arquivos Críticos

Verifique se estes arquivos existem após extração:

```bash
# Verificar arquivos essenciais
test -f package.json && echo "✅ package.json" || echo "❌ package.json FALTANDO"
test -f App.tsx && echo "✅ App.tsx" || echo "❌ App.tsx FALTANDO"
test -f index.html && echo "✅ index.html" || echo "❌ index.html FALTANDO"
test -d components && echo "✅ components/" || echo "❌ components/ FALTANDO"
test -d services && echo "✅ services/" || echo "❌ services/ FALTANDO"
```

## ⚙️ Pós-Export: Setup Inicial

### 1. Criar arquivo .env

O arquivo `.env` **NÃO vem** no export (por segurança). Crie manualmente:

```bash
# Na raiz do projeto
cat > .env << 'EOF'
VITE_API_BASE_URL=http://localhost:3000
VITE_API_TIMEOUT=10000
EOF
```

### 2. Instalar Dependências

```bash
# Instalar pacotes npm
npm install

# Se houver erro, tente:
npm install --legacy-peer-deps

# Ou com yarn:
yarn install
```

### 3. Verificar Configuração

```bash
# Verificar Node version
node --version  # Deve ser 16+

# Verificar npm version
npm --version

# Ver dependências instaladas
npm list --depth=0
```

### 4. Iniciar Aplicação

```bash
npm run dev
```

Deverá ver:
```
VITE v5.0.0  ready in 500 ms

➜  Local:   http://localhost:5173/
➜  Network: http://192.168.x.x:5173/
```

## 🔍 Verificação de Integridade

### Checklist Pós-Export

- [ ] ✅ Arquivo ZIP baixado completamente
- [ ] ✅ Extração sem erros
- [ ] ✅ `package.json` existe
- [ ] ✅ `App.tsx` existe
- [ ] ✅ `index.html` existe
- [ ] ✅ Pasta `components/` existe (50+ arquivos)
- [ ] ✅ Pasta `services/` existe (6 arquivos)
- [ ] ✅ Pasta `components/ui/` existe (40+ arquivos)
- [ ] ✅ Pasta `utils/` existe (2 arquivos)
- [ ] ✅ `styles/globals.css` existe
- [ ] ✅ Documentação incluída (opcional)

### Script de Verificação

```bash
#!/bin/bash
# verify-export.sh

echo "🔍 Verificando export do Figma Make..."

FILES=(
  "package.json"
  "App.tsx"
  "index.html"
  "components/Dashboard.tsx"
  "components/ListaEventos.tsx"
  "services/events.service.ts"
  "utils/api.ts"
  "styles/globals.css"
)

ERRORS=0

for file in "${FILES[@]}"; do
  if [ -f "$file" ]; then
    echo "✅ $file"
  else
    echo "❌ $file FALTANDO"
    ((ERRORS++))
  fi
done

if [ $ERRORS -eq 0 ]; then
  echo ""
  echo "✅ Export OK! Todos os arquivos essenciais presentes."
  echo "➡️  Próximo passo: npm install"
else
  echo ""
  echo "❌ Export incompleto! $ERRORS arquivo(s) faltando."
  echo "➡️  Re-exporte do Figma Make ou copie manualmente."
fi
```

Salve como `verify-export.sh` e execute:
```bash
chmod +x verify-export.sh
./verify-export.sh
```

## 🐛 Problemas Comuns

### ❌ ZIP não extrai

**Causa:** Arquivo corrompido ou download incompleto

**Solução:**
```bash
# Verificar tamanho
ls -lh eventos-standardbank.zip

# Tentar ferramenta alternativa
# Mac/Linux:
tar -xzf eventos-standardbank.zip

# Windows:
# Use 7-Zip em vez de WinRAR
```

### ❌ Pasta vazia após extração

**Causa:** Extração em local errado

**Solução:**
```bash
# Listar conteúdo do ZIP antes
unzip -l eventos-standardbank.zip | head -20

# Extrair com verbose
unzip -v eventos-standardbank.zip
```

### ❌ package.json não existe

**Causa:** Export incompleto

**Solução:**
1. Re-exporte do Figma Make
2. Ou crie manualmente (ver [COMO_BAIXAR_PROJETO.md](COMO_BAIXAR_PROJETO.md))

### ❌ Componentes UI faltando

**Causa:** Shadcn components não incluídos

**Solução:**
```bash
# Verificar se existe
ls components/ui/

# Se vazio, os componentes não foram exportados
# Possível bug do Figma Make
# Entre em contato com suporte Figma Make
```

## 📤 Alternativas de Export

### Se Export Direto Falhar

#### Método 1: Copiar Código Manualmente

1. **No Figma Make:**
   - Navegue por cada arquivo
   - Copie o código
   - Cole em arquivos locais

2. **Estrutura mínima:**
   ```bash
   mkdir -p eventos-standardbank/{components,services,utils,types}
   cd eventos-standardbank
   
   # Copiar código de cada arquivo
   # do Figma Make para arquivos locais
   ```

#### Método 2: Deploy e Inspecionar

1. **Deploy no Figma Make**
2. **Acesse a URL pública**
3. **Inspecione código (F12 > Sources)**
4. **Copie os arquivos**

**Nota:** Método trabalhoso, use apenas se necessário.

#### Método 3: Solicitar ao Suporte

Se nada funcionar:
- Entre em contato com suporte Figma Make
- Forneça ID do projeto
- Solicite export manual

## 📋 Checklist Final

Antes de começar desenvolvimento:

### Export
- [ ] ✅ Projeto exportado do Figma Make
- [ ] ✅ ZIP baixado e salvo
- [ ] ✅ ZIP extraído sem erros

### Setup
- [ ] ✅ Node.js 16+ instalado
- [ ] ✅ npm funcionando
- [ ] ✅ Editor de código pronto (VSCode recomendado)

### Arquivos
- [ ] ✅ package.json verificado
- [ ] ✅ Todos os componentes presentes
- [ ] ✅ Serviços presentes
- [ ] ✅ Utils presentes

### Configuração
- [ ] ✅ .env criado
- [ ] ✅ .env configurado com URL backend
- [ ] ✅ Backend API disponível

### Instalação
- [ ] ✅ npm install executado
- [ ] ✅ Sem erros de dependências
- [ ] ✅ node_modules/ criado

### Execução
- [ ] ✅ npm run dev funciona
- [ ] ✅ Aplicação abre no navegador
- [ ] ✅ Login carrega
- [ ] ✅ Sem erros no console

## 🎉 Próximos Passos

Depois do export bem-sucedido:

1. **Leia:** [QUICKSTART.md](QUICKSTART.md)
2. **Configure:** Backend connection
3. **Teste:** Todas as funcionalidades
4. **Customize:** Conforme necessário
5. **Deploy:** Quando pronto

## 📞 Suporte

### Problemas com Export do Figma Make
- **Suporte Figma Make:** support@figma.com
- **Documentação:** https://figma.com/make/docs

### Problemas Pós-Export
- **Consulte:** [TROUBLESHOOTING.md](TROUBLESHOOTING.md)
- **Ou:** [DOCS_INDEX.md](DOCS_INDEX.md)

---

**Standard Bank - Sistema de Gestão de Eventos**  
**Última atualização:** Novembro 2025

**Boa sorte com o export! 🚀**
