# Sistema de Gestão de Eventos - Standard Bank

Sistema frontend moderno de gestão de eventos para o Standard Bank, com interface corporativa e responsiva usando React, TypeScript e Tailwind CSS.

## 📋 Requisitos

- Node.js 16.x ou superior
- npm ou yarn
- Backend API rodando em `http://localhost:3000` (ou configurável)

## ⚠️ Erro "Servidor offline"? Leia isto primeiro!

Se você está vendo o erro **"Servidor offline. Usando dados locais"**, isso significa que o backend não está rodando.

### ✅ Solução Rápida:

1. **Abra um novo terminal** e navegue até a pasta do backend:
   ```bash
   cd ../standard-bank-event-backend
   ```

2. **Inicie o backend:**
   ```bash
   npm run dev
   ```

3. **Aguarde até ver:**
   ```
   🚀 Server is running on http://localhost:3000
   ```

4. **Volte ao navegador e recarregue a página (F5)**

**📖 Guia completo:** [RESOLVER_ERRO_SERVIDOR_OFFLINE.md](./RESOLVER_ERRO_SERVIDOR_OFFLINE.md)

---

## 🚀 Instalação e Configuração

### 1. Download do Projeto

Este projeto foi desenvolvido no Figma Make. Para testar localmente:

1. Clique no botão "Export" no Figma Make
2. Baixe o arquivo ZIP do projeto
3. Extraia o arquivo ZIP para uma pasta local

**OU** clone o repositório (se disponível):

```bash
git clone [url-do-repositorio]
cd [nome-do-projeto]
```

### 2. Instalar Dependências

```bash
npm install
```

**OU** se preferir yarn:

```bash
yarn install
```

### 3. Configurar Variáveis de Ambiente (Opcional)

O sistema funciona sem configuração adicional. Mas se o backend estiver em outra porta:

Crie um arquivo `.env` na raiz do projeto:

```bash
# URL da API Backend (padrão: http://localhost:3000)
VITE_API_BASE_URL=http://localhost:3001

# Timeout das requisições (padrão: 10000ms)
VITE_API_TIMEOUT=10000
```

**Nota:** Se o arquivo `.env` não for criado, o sistema usará `http://localhost:3000` como URL padrão.

### 4. Iniciar o Servidor de Desenvolvimento

```bash
npm run dev
```

**OU**

```bash
yarn dev
```

O projeto estará disponível em: `http://localhost:5173` (ou outra porta indicada no terminal)

### 5. Build para Produção

```bash
npm run build
```

**OU**

```bash
yarn build
```

Os arquivos de produção serão gerados na pasta `dist/`.

## 🔧 Configuração da API Backend

### Endpoints Esperados

O frontend espera que a API backend esteja rodando e forneça os seguintes endpoints:

#### Autenticação
- `POST /auth/login` - Login de usuário

#### Eventos
- `GET /events?page=1&limit=10` - Listar eventos (com paginação)
- `GET /events/:id` - Detalhes de um evento
- `POST /events` - Criar novo evento
- `PUT /events/:id` - Atualizar evento
- `DELETE /events/:id` - Deletar evento

#### Dashboards
- `GET /dashboards` - Listar dashboards disponíveis

#### Serviços
- `GET /services` - Listar serviços

#### Técnicos
- `GET /technicians` - Listar técnicos

#### Equipas
- `GET /teams` - Listar equipas

### Formato de Resposta Esperado

#### Login (`POST /auth/login`)
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "username": "a830919",
    "role": "ADMIN",
    "firstname": "Lazaro",
    "lastname": "Mbaila",
    "email": "lazaro@sb.co.mz"
  }
}
```

#### Eventos Paginados (`GET /events`)
```json
{
  "page": 1,
  "limit": 10,
  "total": 100,
  "totalPages": 10,
  "data": [
    {
      "id": "944ad284-1aab-4bd9-a559-ef07b5745db2",
      "code": "F2NZ7B27",
      "summary": "Servico indisponível",
      "description": "O sistema de pagamentos encontra-se fora do ar.",
      "ticket": "021913822891M",
      "dashboardId": 1,
      "status": "PENDING",
      "priority": "LOW",
      "createdAt": "2025-11-07T07:42:23.448Z",
      "updatedAt": "2025-11-07T07:42:23.448Z",
      "createdById": 1,
      "services": [
        {
          "eventId": "944ad284-1aab-4bd9-a559-ef07b5745db2",
          "serviceId": 1,
          "startAt": "2025-11-06T06:01:09.753Z",
          "endAt": "2025-11-06T07:00:00.000Z",
          "service": {
            "id": 1,
            "name": "OIC Transfer",
            "description": "Interbank transfers"
          }
        }
      ],
      "technicians": [
        {
          "eventId": "944ad284-1aab-4bd9-a559-ef07b5745db2",
          "technicianId": 2,
          "technician": {
            "id": 2,
            "name": "Ana Tome",
            "code": "T002",
            "email": "ana@sb.co.mz",
            "teamId": 2
          }
        }
      ],
      "feedbacks": []
    }
  ]
}
```

## 🔑 Credenciais de Teste

### Modo Online (com backend)
Use as credenciais configuradas no seu backend.

### Modo Offline (sem backend)
O sistema possui fallback offline com dados mock:

- **Username:** `a830919`
- **Password:** `admin123`

**Nota:** Em modo offline, o sistema usa dados de demonstração locais.

## 🎨 Cores Corporativas

O sistema usa as cores corporativas do Standard Bank:

- **Azul Escuro (Primary):** `#003168`
- **Azul Hover:** `#002a56`
- **Cinza Claro (Backgrounds):** `#F5F5F5`
- **Branco:** `#FFFFFF`

## 📱 Funcionalidades

### Principais Módulos

1. **Dashboard**
   - Estatísticas gerais de eventos
   - Gráficos de distribuição por status e prioridade
   - Eventos recentes

2. **Gestão de Eventos**
   - Lista completa com paginação server-side
   - Filtros por status, prioridade, datas e pesquisa
   - Criação de novos eventos
   - Edição e visualização de detalhes
   - Sistema de feedbacks com timeline

3. **Gestão de Serviços**
   - CRUD completo de serviços
   - Controle de horas individuais de impacto por serviço

4. **Gestão de Técnicos**
   - CRUD completo de técnicos
   - Vinculação com equipas

5. **Gestão de Equipas**
   - CRUD completo de equipas
   - Visualização de técnicos por equipa

### Características Técnicas

- ✅ Paginação server-side
- ✅ Fallback offline completo
- ✅ Autenticação com JWT
- ✅ Timezone Moçambique (Africa/Maputo)
- ✅ Formato de data: dd/MM/yyyy HH:mm
- ✅ Formato 24 horas (sem AM/PM)
- ✅ Validação de formulários
- ✅ Loading states e feedback visual
- ✅ Design responsivo
- ✅ Tema corporativo Standard Bank

## 🔄 Modo Offline

O sistema possui um sistema robusto de fallback offline:

- Quando a API não está disponível, o sistema usa dados mock locais
- Login offline com credenciais de teste
- Operações CRUD simuladas localmente
- Notificações discretas sobre o modo offline

## 🛠️ Estrutura do Projeto

```
├── components/          # Componentes React
│   ├── ui/             # Componentes UI (Shadcn)
│   └── ...             # Componentes de páginas
├── services/           # Serviços de API
├── hooks/              # React hooks customizados
├── utils/              # Utilitários
├── types/              # Definições TypeScript
├── data/               # Dados mock para fallback
└── styles/             # Estilos globais
```

## 📝 Scripts Disponíveis

```bash
# Desenvolvimento
npm run dev

# Build de produção
npm run build

# Preview do build
npm run preview

# Lint
npm run lint
```

## 🐛 Troubleshooting

### Erro de conexão com API

**Problema:** `Network Error` ou `ECONNABORTED`

**Solução:**
1. Verifique se o backend está rodando em `http://localhost:3000`
2. Verifique o arquivo `.env` e confirme a URL correta
3. Verifique se há firewall bloqueando a porta 3000
4. O sistema continuará funcionando em modo offline com dados mock

### Token expirado

**Problema:** Redirecionamento constante para login

**Solução:**
1. Limpe o localStorage do navegador
2. Faça logout e login novamente
3. Verifique a validade do token no backend

### Build falha

**Problema:** Erro durante `npm run build`

**Solução:**
1. Limpe a pasta `node_modules`: `rm -rf node_modules`
2. Limpe o cache do npm: `npm cache clean --force`
3. Reinstale as dependências: `npm install`
4. Tente o build novamente: `npm run build`

## 📞 Suporte

Para questões técnicas ou bugs, consulte:
- Documentação da API: `API_INTEGRATION.md`
- Guidelines do projeto: `guidelines/Guidelines.md`

## 📄 Licença

© 2025 Standard Bank. Todos os direitos reservados.
