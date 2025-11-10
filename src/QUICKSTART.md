# 🚀 Guia Rápido de Início

## ⚠️ Vendo "Servidor Offline"?

**👉 [RESOLVER_ERRO_SERVIDOR_OFFLINE.md](./RESOLVER_ERRO_SERVIDOR_OFFLINE.md)** - Solução rápida!

---

## Instalação em 3 Passos

### 1️⃣ Instalar Dependências

```bash
npm install
```

### 2️⃣ Configurar API (Opcional)

Se o seu backend NÃO estiver em `http://localhost:3000`:

```bash
# Copiar arquivo de exemplo
cp .env.example .env

# Editar .env e ajustar a URL
# VITE_API_BASE_URL=http://SEU_SERVIDOR:3000
```

### 3️⃣ Iniciar Aplicação

```bash
npm run dev
```

Acesse: **http://localhost:5173**

---

## 🔐 Login

### Com Backend Conectado
Use as credenciais do seu sistema.

### Sem Backend (Modo Offline/Demo)
- **Username:** `a830919`
- **Password:** `admin123`

---

## ✅ Checklist Pré-Execução

### Backend API

Certifique-se que seu backend está rodando e responde em:

- ✅ `http://localhost:3000/events`
- ✅ `http://localhost:3000/auth/login`
- ✅ `http://localhost:3000/services`
- ✅ `http://localhost:3000/technicians`
- ✅ `http://localhost:3000/teams`
- ✅ `http://localhost:3000/dashboards`

**Testar conexão:**
```bash
# Teste rápido se o backend está rodando
curl http://localhost:3000/events
```

### Portas

- **Frontend:** `5173` (Vite default)
- **Backend:** `3000` (configurável)

Se a porta 5173 estiver ocupada, o Vite automaticamente tentará 5174, 5175, etc.

---

## 📦 Estrutura de Pastas Principal

```
├── App.tsx                 # Componente principal
├── components/             # Componentes React
│   ├── Dashboard.tsx       # Página inicial
│   ├── NovoEvento.tsx      # Criar eventos
│   ├── ListaEventos.tsx    # Lista com paginação
│   ├── DetalhesEvento.tsx  # Detalhes e timeline
│   └── ui/                 # Componentes UI
├── services/               # Integração com API
│   ├── events.service.ts
│   ├── auth.service.ts
│   └── ...
├── utils/                  # Utilitários
│   ├── api.ts              # Configuração Axios
│   └── dateFormatter.ts    # Formatação de datas
└── types/                  # TypeScript types
    └── index.ts
```

---

## 🎯 Funcionalidades Principais

### 1. Dashboard
- Visão geral de eventos
- Estatísticas e gráficos
- Eventos recentes

### 2. Eventos
- **Criar** novo evento com todos os campos
- **Listar** com paginação (10 por página)
- **Filtrar** por status, prioridade, datas
- **Pesquisar** por código, resumo, ticket
- **Visualizar** detalhes completos
- **Editar** evento existente
- **Adicionar** feedbacks com timeline

### 3. Gestão
- **Serviços:** CRUD completo
- **Técnicos:** CRUD completo
- **Equipas:** CRUD completo

---

## 🔄 Modo Offline

O sistema **funciona automaticamente em modo offline** quando:
- Backend não está disponível
- Sem conexão de rede
- Timeout de requisição

**Recursos offline:**
- ✅ Login com credenciais de teste
- ✅ Visualização de dados mock
- ✅ Navegação completa pela interface
- ✅ Simulação de operações CRUD

**Dados mock incluídos:**
- 10 eventos de exemplo
- 5 serviços
- 4 técnicos
- 3 equipas
- 8 dashboards

---

## ⚙️ Configurações Avançadas

### Mudar Porta do Frontend

Edite `vite.config.ts` (se existir) ou use:

```bash
npm run dev -- --port 3001
```

### Mudar URL da API

Edite `.env`:
```
VITE_API_BASE_URL=http://192.168.1.100:3000
```

### Timeout das Requisições

Edite `.env`:
```
VITE_API_TIMEOUT=15000  # 15 segundos
```

---

## 🐛 Problemas Comuns

### "Network Error" ao fazer login

**Causa:** Backend não está rodando ou URL incorreta

**Solução:**
1. Verifique se backend está em execução
2. Teste: `curl http://localhost:3000/events`
3. Verifique arquivo `.env`
4. Use modo offline com credenciais de teste

### Página em branco

**Causa:** Erro de JavaScript no console

**Solução:**
1. Abra DevTools (F12)
2. Verifique erros no Console
3. Limpe cache: Ctrl + Shift + R
4. Reinstale: `rm -rf node_modules && npm install`

### "401 Unauthorized"

**Causa:** Token expirado ou inválido

**Solução:**
1. Faça logout
2. Limpe localStorage (F12 > Application > Local Storage > Clear)
3. Faça login novamente

---

## 📊 Dados de Teste

### Evento de Exemplo (para POST /events)

```json
{
  "summary": "Sistema de pagamentos indisponível",
  "description": "Falha na comunicação com o gateway de pagamento",
  "ticket": "INC20251107001",
  "dashboardId": 1,
  "status": "PENDING",
  "priority": "HIGH",
  "technicianIds": [1, 2],
  "services": [
    {
      "serviceId": 1,
      "startAt": "2025-11-07T08:00:00.000Z",
      "endAt": "2025-11-07T10:30:00.000Z"
    }
  ],
  "feedbacks": [
    {
      "comment": "Evento detectado automaticamente",
      "rating": 3
    }
  ]
}
```

---

## 📞 Precisa de Ajuda?

1. **README.md** - Documentação completa
2. **API_INTEGRATION.md** - Detalhes da integração com API
3. **guidelines/Guidelines.md** - Guidelines do projeto

---

## 🎨 Personalização

### Cores Corporativas

Edite `styles/globals.css`:

```css
:root {
  --primary: #003168;        /* Azul Standard Bank */
  --primary-dark: #002a56;   /* Azul Escuro */
  /* ... */
}
```

### Logo

Substitua o logo em `components/Layout.tsx` (linha ~30)

---

## ✨ Pronto para Começar!

```bash
npm install && npm run dev
```

**Acesse:** http://localhost:5173

**Login:** `a830919` / `admin123` (modo offline)

---

**Desenvolvido para Standard Bank | © 2025**
