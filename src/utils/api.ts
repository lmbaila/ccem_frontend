import axios from 'axios';

// Base URL do backend (configurável via variável de ambiente)
// Padrão: http://localhost:3000
export const BASE_URL = 
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) || 
  'http://localhost:3000';

// Timeout configurável (padrão: 10 segundos)
const API_TIMEOUT = 
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_TIMEOUT) || 
  10000;

console.log('🔧 Configuração da API:', {
  baseURL: BASE_URL,
  timeout: `${API_TIMEOUT}ms`,
});

// Flag global para controlar logs de modo offline
let offlineModeLogged = false;

// Criar instância do axios
const api = axios.create({
  baseURL: BASE_URL,
  timeout: Number(API_TIMEOUT),
  headers: {
    'Content-Type': 'application/json',
    'accept': '*/*',
  },
});

// Interceptor para adicionar token em todas as requisições
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para tratar erros de resposta
api.interceptors.response.use(
  (response) => {
    // Backend está online - resetar flag
    if (offlineModeLogged) {
      console.log('✅ Backend conectado com sucesso!');
      offlineModeLogged = false;
    }
    return response;
  },
  (error) => {
    // Erro de rede - backend offline
    if (error.code === 'ERR_NETWORK' || error.message?.includes('Network Error')) {
      // Mostrar aviso apenas uma vez
      if (!offlineModeLogged) {
        console.info('ℹ️ Sistema operando em modo local (backend não detectado)');
        console.info('💡 Para conectar ao backend: npm run dev em', BASE_URL);
        console.info('📖 Mais informações: RESOLVER_ERRO_SERVIDOR_OFFLINE.md');
        offlineModeLogged = true;
      }
      // Não logar erros individuais - os services já tratam com fallback
    } else if (error.response?.status === 401) {
      // Token expirado ou inválido - redirecionar para login
      console.warn('⚠️ Token expirado ou inválido. Redirecionando para login...');
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      window.location.href = '/';
    } else if (error.response?.status === 403) {
      // Sem permissão
      console.error('❌ Acesso negado: Você não tem permissão para esta operação.');
    } else if (error.response?.status === 404) {
      // Recurso não encontrado - não logar (normal em alguns casos)
    } else if (error.response?.status >= 500) {
      // Erro do servidor
      console.error('❌ Erro do servidor:', error.response.status, error.response.data?.message || 'Erro interno');
    } else if (error.response) {
      // Outros erros HTTP
      console.error('❌ Erro HTTP:', error.response.status, error.response.data?.message || error.response.statusText);
    }
    return Promise.reject(error);
  }
);

// Função para resetar flag de modo offline (útil para testes manuais)
export const resetOfflineMode = () => {
  offlineModeLogged = false;
};

// Função para verificar se o backend está acessível
export const checkBackendHealth = async (): Promise<boolean> => {
  try {
    await api.get('/health', { timeout: 3000 }).catch(() => {
      // Se /health não existir, tentar outro endpoint
      return api.get('/', { timeout: 3000 });
    });
    return true;
  } catch (error) {
    return false;
  }
};

export default api;
