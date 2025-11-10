# 🔌 Conexão com Servidor Backend

## Status Atual

O sistema está configurado para funcionar em **modo híbrido**: conecta-se ao servidor backend quando disponível e automaticamente entra em **modo offline** com dados mock quando o servidor não está acessível.

## 📡 Configuração do Servidor

### URL Padrão
- **Backend API**: `http://localhost:3000`
- **Timeout**: 10 segundos

### Configuração Personalizada

Para alterar a URL do backend, crie um arquivo `.env` na raiz do projeto:

```env
VITE_API_BASE_URL=http://seu-servidor:porta
VITE_API_TIMEOUT=10000
```

## 🚦 Indicador de Status

O sistema exibe um **badge de status** no canto superior direito:

- 🟢 **Servidor Online**: Conectado ao backend, dados em tempo real
- 🟡 **Modo Offline**: Usando dados locais mock, servidor indisponível

## ⚙️ Como Funciona

### Modo Online (Servidor Conectado)
1. ✅ Todas as operações são enviadas para a API
2. ✅ Dados são sincronizados em tempo real
3. ✅ Feedbacks criados são persistidos no banco de dados
4. ✅ Autenticação via JWT token

### Modo Offline (Servidor Indisponível)
1. 🔄 Sistema usa dados mock locais
2. 🔄 Operações são simuladas localmente
3. 🔄 Dados não são persistidos (serão perdidos ao recarregar)
4. 🔄 Login offline com usuário: `a830919` / senha: `qualquer`

## 🔧 Serviços Implementados

### ✅ Com Integração API
- **Autenticação**: Login com JWT
- **Eventos**: CRUD completo com paginação
- **Serviços**: CRUD completo com paginação
- **Técnicos**: CRUD completo com paginação
- **Equipas**: CRUD completo
- **Dashboards**: Listagem
- **Feedbacks**: Criação e atualização ✨ (NOVO)

### 📋 Endpoints de Feedbacks

#### Criar Feedback
```bash
POST /feedbacks
Content-Type: application/json
Authorization: Bearer {token}

{
  "comment": "Seu feedback aqui",
  "eventId": "uuid-do-evento"
}
```

**Resposta:**
```json
{
  "id": 7,
  "comment": "Seu feedback aqui",
  "rating": 5,
  "eventId": "uuid-do-evento",
  "createdById": 1,
  "createdAt": "2025-11-07T14:35:07.615Z",
  "updatedAt": "2025-11-07T14:35:07.615Z"
}
```

#### Atualizar Feedback
```bash
PATCH /feedbacks/{id}
Content-Type: application/json
Authorization: Bearer {token}

{
  "comment": "Feedback atualizado"
}
```

## 🛠️ Solução de Problemas

### Erro: "Network Error"

**Causa**: O servidor backend não está disponível ou não está rodando.

**Soluções**:
1. ✅ Verificar se o servidor backend está rodando em `http://localhost:3000`
2. ✅ Verificar firewall/antivírus que possa estar bloqueando a conexão
3. ✅ Confirmar que a URL no `.env` está correta
4. ⚠️ Continuar usando o sistema em modo offline (dados mock)

### Sistema sempre em Modo Offline

**Verificações**:
1. Servidor backend está rodando?
2. URL da API está correta?
3. Porta 3000 está disponível?
4. Há algum proxy/VPN bloqueando?

### Feedbacks não são salvos

**Se em Modo Online**: Verificar logs do servidor backend
**Se em Modo Offline**: Normal, dados mock não são persistidos

## 🔐 Autenticação

O sistema armazena o **token JWT** no localStorage após login bem-sucedido.

### Token de Exemplo
```
Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Expiração
- Tokens expiram após o tempo configurado no backend
- Ao expirar, o usuário é automaticamente redirecionado para login

## 📊 Monitoramento

Para ver as requisições sendo feitas:

1. Abrir DevTools do navegador (F12)
2. Ir na aba **Network**
3. Filtrar por **XHR** ou **Fetch**
4. Ver requisições para `localhost:3000`

## 🎯 Próximos Passos

- [ ] Implementar sincronização de dados offline→online
- [ ] Adicionar cache de dados com Service Workers
- [ ] Implementar retry automático de requisições falhadas
- [ ] Adicionar bulk operations para sincronização
