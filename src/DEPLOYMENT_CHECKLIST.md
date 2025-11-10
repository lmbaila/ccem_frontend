# ✅ Checklist de Deployment e Testes

## 📋 Pré-Deployment

### 1. Ambiente de Desenvolvimento

- [ ] Node.js 16+ instalado
- [ ] npm ou yarn instalado
- [ ] Git instalado (opcional)
- [ ] Editor de código configurado

### 2. Configuração Inicial

- [ ] Dependências instaladas: `npm install`
- [ ] Arquivo `.env` criado e configurado
- [ ] URL da API validada no `.env`
- [ ] Backend API rodando e acessível

### 3. Variáveis de Ambiente

```bash
# Verificar se as variáveis estão corretas
cat .env
```

- [ ] `VITE_API_BASE_URL` aponta para o backend correto
- [ ] `VITE_API_TIMEOUT` configurado (padrão: 10000ms)

## 🧪 Testes Locais

### 1. Conectividade com Backend

```bash
# Testar se backend responde
curl http://localhost:3000/events

# Testar endpoint de login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"test","password":"test"}'
```

- [ ] Backend responde em `/events`
- [ ] Backend responde em `/auth/login`
- [ ] Backend responde em `/services`
- [ ] Backend responde em `/technicians`
- [ ] Backend responde em `/teams`
- [ ] Backend responde em `/dashboards`

### 2. Iniciar Aplicação

```bash
npm run dev
```

- [ ] Aplicação inicia sem erros
- [ ] Console não mostra erros críticos
- [ ] URL mostrada no terminal está acessível

### 3. Testes de Autenticação

- [ ] Página de login carrega corretamente
- [ ] Login com credenciais válidas funciona
- [ ] Login com credenciais inválidas mostra erro
- [ ] Token é armazenado no localStorage
- [ ] Redirecionamento após login funciona
- [ ] Logout limpa token e redireciona para login

### 4. Testes de Dashboard

- [ ] Dashboard carrega após login
- [ ] Estatísticas são exibidas
- [ ] Gráficos renderizam corretamente
- [ ] Cards de resumo mostram dados corretos
- [ ] Eventos recentes são listados

### 5. Testes de Eventos

#### Lista de Eventos
- [ ] Lista carrega com paginação
- [ ] Filtro por status funciona
- [ ] Filtro por prioridade funciona
- [ ] Filtro por data funciona
- [ ] Pesquisa por texto funciona
- [ ] Botão "Limpar Filtros" funciona
- [ ] Paginação navega entre páginas
- [ ] Contador de eventos está correto

#### Criação de Eventos
- [ ] Formulário abre corretamente
- [ ] Todos os campos são exibidos
- [ ] Validação funciona (campos obrigatórios)
- [ ] Multi-select de serviços funciona
- [ ] Multi-select de técnicos funciona
- [ ] Horas individuais por serviço funcionam
- [ ] Select de dashboard funciona
- [ ] Select de prioridade funciona
- [ ] Botão "Criar Evento" funciona
- [ ] Evento é criado e aparece na lista
- [ ] Mensagem de sucesso é exibida

#### Detalhes de Eventos
- [ ] Página de detalhes carrega
- [ ] Todas as informações são exibidas
- [ ] Timeline de feedbacks funciona
- [ ] Botão "Adicionar Feedback" funciona
- [ ] Serviços impactados são listados
- [ ] Técnicos responsáveis são listados
- [ ] Datas estão no formato correto (dd/MM/yyyy HH:mm)

#### Edição de Eventos
- [ ] Formulário de edição pré-preenche dados
- [ ] Alterações são salvas
- [ ] Validação funciona
- [ ] Evento atualizado reflete na lista

### 6. Testes de Gestão

#### Serviços
- [ ] Lista de serviços carrega
- [ ] Criação de serviço funciona
- [ ] Edição de serviço funciona
- [ ] Exclusão de serviço funciona
- [ ] Pesquisa de serviços funciona

#### Técnicos
- [ ] Lista de técnicos carrega
- [ ] Criação de técnico funciona
- [ ] Edição de técnico funciona
- [ ] Exclusão de técnico funciona
- [ ] Vinculação com equipa funciona

#### Equipas
- [ ] Lista de equipas carrega
- [ ] Criação de equipa funciona
- [ ] Edição de equipa funciona
- [ ] Exclusão de equipa funciona
- [ ] Visualização de técnicos por equipa funciona

### 7. Testes de UI/UX

- [ ] Layout responsivo funciona em desktop
- [ ] Layout responsivo funciona em tablet
- [ ] Layout responsivo funciona em mobile
- [ ] Sidebar colapsa em mobile
- [ ] Cores corporativas (azul #003168) aplicadas
- [ ] Todos os botões têm hover states
- [ ] Loading states funcionam
- [ ] Animações suaves
- [ ] Sem elementos cortados ou sobrepostos

### 8. Testes de Modo Offline

- [ ] Desconecte o backend
- [ ] Login offline funciona (a830919/admin123)
- [ ] Dados mock são carregados
- [ ] Navegação continua funcionando
- [ ] Notificação de modo offline é discreta
- [ ] Operações CRUD simuladas funcionam

## 🏗️ Build de Produção

### 1. Preparação

```bash
# Limpar builds anteriores
rm -rf dist/

# Rodar build
npm run build
```

- [ ] Build completa sem erros
- [ ] Sem warnings críticos
- [ ] Pasta `dist/` criada

### 2. Validação do Build

```bash
# Preview do build
npm run preview
```

- [ ] Aplicação inicia em modo preview
- [ ] Todas as funcionalidades funcionam
- [ ] Assets carregam corretamente
- [ ] CSS está minificado
- [ ] JS está minificado

### 3. Análise de Bundle

- [ ] Tamanho total do bundle < 1 MB
- [ ] Chunk principal < 300 KB
- [ ] Vendors separados em chunks
- [ ] Assets otimizados

## 🚀 Deployment

### Opção 1: Servidor Node.js/Express

```bash
# Copiar pasta dist/ para servidor
scp -r dist/ user@server:/var/www/eventos

# Configurar nginx/apache para servir dist/
```

- [ ] Arquivos copiados para servidor
- [ ] Servidor web configurado
- [ ] URL pública acessível
- [ ] HTTPS configurado (recomendado)

### Opção 2: Netlify/Vercel

```bash
# Conectar repositório
# Configurar build command: npm run build
# Configurar output directory: dist
```

- [ ] Build automático configurado
- [ ] Variáveis de ambiente definidas
- [ ] Deploy bem-sucedido
- [ ] URL de produção funciona

### Opção 3: Docker

```bash
# Build da imagem
docker build -t eventos-frontend .

# Rodar container
docker run -p 80:80 eventos-frontend
```

- [ ] Dockerfile criado
- [ ] Imagem build com sucesso
- [ ] Container inicia corretamente
- [ ] Aplicação acessível via localhost

## 🔒 Segurança

### Antes de ir para Produção

- [ ] Remover console.logs sensíveis
- [ ] Variáveis de ambiente não expõem segredos
- [ ] HTTPS habilitado
- [ ] CORS configurado no backend
- [ ] Headers de segurança configurados
- [ ] Sem credenciais hardcoded
- [ ] Modo offline desabilitado (opcional)
- [ ] Rate limiting no backend

### Checklist de Segurança

```bash
# Verificar se não há secrets no código
grep -r "password.*=" src/
grep -r "api.*key" src/
grep -r "secret" src/
```

- [ ] Sem senhas no código
- [ ] Sem API keys hardcoded
- [ ] Sem tokens expostos

## 📊 Monitoramento Pós-Deploy

### Métricas a Monitorar

- [ ] Tempo de carregamento inicial < 3s
- [ ] Time to Interactive < 5s
- [ ] Tempo de resposta da API < 1s
- [ ] Taxa de erro < 1%
- [ ] Uptime > 99%

### Ferramentas Recomendadas

- [ ] Google Analytics configurado
- [ ] Sentry para error tracking
- [ ] Logs do servidor acessíveis
- [ ] Monitoramento de performance

## 🐛 Troubleshooting Pós-Deploy

### Problema: Página em branco

**Verificar:**
- [ ] Console do navegador (F12)
- [ ] Network tab para requisições falhando
- [ ] Caminho base da aplicação
- [ ] Variáveis de ambiente

### Problema: API não responde

**Verificar:**
- [ ] URL da API no `.env`
- [ ] CORS no backend
- [ ] Firewall/Security groups
- [ ] Network tab mostra requisições

### Problema: 401 Unauthorized

**Verificar:**
- [ ] Token sendo enviado
- [ ] Token ainda válido
- [ ] Backend aceita o token
- [ ] Headers corretos

## 📝 Documentação

### Antes de Entregar

- [ ] README.md atualizado
- [ ] QUICKSTART.md validado
- [ ] API_INTEGRATION.md completo
- [ ] Credenciais de teste documentadas
- [ ] Contatos de suporte incluídos

## ✨ Go Live Checklist

### Dia do Deploy

- [ ] Backup do ambiente anterior
- [ ] Backend em produção rodando
- [ ] Frontend build e testado
- [ ] Variáveis de ambiente configuradas
- [ ] DNS apontando para servidor
- [ ] SSL/TLS funcionando
- [ ] Testes finais em produção
- [ ] Stakeholders notificados
- [ ] Documentação entregue
- [ ] Suporte disponível

### Pós-Deploy (Primeiras 24h)

- [ ] Monitorar logs por 1 hora
- [ ] Verificar métricas de performance
- [ ] Validar fluxos críticos
- [ ] Coletar feedback inicial
- [ ] Corrigir issues urgentes

## 🎉 Deploy Completo!

Parabéns! O sistema de gestão de eventos está no ar.

**Próximos passos:**
1. Monitorar por 24-48h
2. Coletar feedback dos usuários
3. Implementar melhorias
4. Documentar lições aprendidas

---

**Standard Bank - Sistema de Gestão de Eventos**
**Versão:** 1.0.0
**Data:** Novembro 2025
