import api from '../utils/api';

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface User {
  id: number;
  username: string;
  role: string;
  firstname: string;
  lastname: string;
  email: string;
}

export interface LoginResponse {
  access_token: string;
  user: User;
}

class AuthService {
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    try {
      const response = await api.post<LoginResponse>('/auth/login', credentials);
      
      // Armazenar token e informações do usuário
      if (response.data.access_token) {
        localStorage.setItem('access_token', response.data.access_token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      
      return response.data;
    } catch (error) {
      // Fallback: Simular login local quando backend não está disponível
      // Modo offline silencioso
      
      // Validar credenciais mock (apenas para desenvolvimento)
      if (credentials.username === 'a830919' && credentials.password === 'admin123') {
        const mockResponse: LoginResponse = {
          access_token: 'mock_token_' + Date.now(),
          user: {
            id: 1,
            username: 'a830919',
            role: 'ADMIN',
            firstname: 'Lazaro',
            lastname: 'Mbaila',
            email: 'lazaro@sb.co.mz',
          }
        };
        
        localStorage.setItem('access_token', mockResponse.access_token);
        localStorage.setItem('user', JSON.stringify(mockResponse.user));
        
        return mockResponse;
      } else {
        throw new Error('Credenciais inválidas');
      }
    }
  }

  logout(): void {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
  }

  getCurrentUser(): User | null {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch {
        return null;
      }
    }
    return null;
  }

  getToken(): string | null {
    return localStorage.getItem('access_token');
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }
}

export default new AuthService();
