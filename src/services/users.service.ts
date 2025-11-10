import api from '../utils/api';
import { User, ApiUser, PaginatedResponse, UsersFilterParams } from '../types';
import offlineStore from '../utils/offlineStore';

class UsersService {

  // Converter usuário da API para formato do frontend
  private convertApiUserToUser(apiUser: ApiUser): User {
    return {
      id: apiUser.id.toString(),
      username: apiUser.username,
      firstname: apiUser.firstname,
      lastname: apiUser.lastname,
      email: apiUser.email,
      role: apiUser.role as 'ADMIN' | 'COMMANDCENTRE' | 'VIEWER',
      createdAt: apiUser.createdAt,
      updatedAt: apiUser.updatedAt,
    };
  }

  // Filtrar usuários do offlineStore localmente
  private filterOfflineUsers(params?: UsersFilterParams): User[] {
    let filtered = offlineStore.getUsers();

    // Filtro por pesquisa (username, firstname, lastname, email)
    if (params?.search) {
      const searchLower = params.search.toLowerCase();
      filtered = filtered.filter(user =>
        user.username.toLowerCase().includes(searchLower) ||
        user.firstname.toLowerCase().includes(searchLower) ||
        user.lastname.toLowerCase().includes(searchLower) ||
        user.email.toLowerCase().includes(searchLower)
      );
    }

    // Filtro por role
    if (params?.role) {
      filtered = filtered.filter(user => user.role === params.role);
    }

    return filtered;
  }

  // Listar usuários com paginação e filtros
  async getAllPaginated(params?: UsersFilterParams): Promise<PaginatedResponse<User>> {
    try {
      const response = await api.get<{
        data: ApiUser[];
        total: number;
        page: number;
        limit: number;
      }>('/users', { params });
      
      this.isOfflineMode = false;
      
      return {
        page: response.data.page,
        limit: response.data.limit,
        total: response.data.total,
        totalPages: Math.ceil(response.data.total / response.data.limit),
        data: response.data.data.map(apiUser => this.convertApiUserToUser(apiUser)),
      };
    } catch (error: any) {
      // Modo offline: filtrar e paginar dados do offlineStore
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        const filtered = this.filterOfflineUsers(params);
      const page = params?.page || 1;
      const limit = params?.limit || 10;
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
        const paginatedData = filtered.slice(startIndex, endIndex);

        return {
          page,
          limit,
          total: filtered.length,
          totalPages: Math.ceil(filtered.length / limit),
          data: paginatedData,
        };
      }
      throw error;
    }
  }

  // Buscar usuário por ID
  async getById(id: string): Promise<User> {
    try {
      const response = await api.get<ApiUser>(`/users/${id}`);
      return this.convertApiUserToUser(response.data);
    } catch (error: any) {
      // Modo offline: buscar no offlineStore
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        const user = offlineStore.getUserById(id);
        if (user) {
          return user;
        }
        throw new Error('Usuário não encontrado.');
      }
      
      if (error.response?.status === 404) {
        throw new Error('Usuário não encontrado.');
      }
      throw error;
    }
  }

  // Criar novo usuário
  async create(user: Omit<User, 'id' | 'createdAt' | 'updatedAt'> & { password: string }): Promise<User> {
    try {
      const payload = {
        username: user.username,
        firstname: user.firstname,
        lastname: user.lastname,
        email: user.email,
        password: user.password,
        role: user.role,
      };

      const response = await api.post<ApiUser>('/users', payload);
      return this.convertApiUserToUser(response.data);
    } catch (error: any) {
      // Modo offline: criar no offlineStore
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        const newUser: User = {
          id: `mock-${Date.now()}`,
          username: user.username,
          firstname: user.firstname,
          lastname: user.lastname,
          email: user.email,
          role: user.role,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        return offlineStore.createUser(newUser);
      }

      // Tratar erro 400 - Validação
      if (error.response?.status === 400) {
        const errorMessage = error.response?.data?.message || 'Erro de validação';
        
        // Username ou email duplicado
        if (errorMessage.includes('username') || errorMessage.includes('email')) {
          throw new Error('Já existe um usuário com este username ou email.');
        }
        
        throw new Error(errorMessage);
      }
      throw error;
    }
  }

  // Atualizar usuário
  async update(id: string, user: Partial<User> & { password?: string }): Promise<User> {
    try {
      const payload: any = {};
      
      if (user.username !== undefined) payload.username = user.username;
      if (user.firstname !== undefined) payload.firstname = user.firstname;
      if (user.lastname !== undefined) payload.lastname = user.lastname;
      if (user.email !== undefined) payload.email = user.email;
      if (user.role !== undefined) payload.role = user.role;
      if (user.password !== undefined) payload.password = user.password;

      const response = await api.patch<ApiUser>(`/users/${id}`, payload);
      return this.convertApiUserToUser(response.data);
    } catch (error: any) {
      // Modo offline: atualizar no offlineStore
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        const updatedUser = offlineStore.updateUser(id, user);
        if (updatedUser) {
          return updatedUser;
        }
        throw new Error('Usuário não encontrado.');
      }

      // Tratar erro 404 - Usuário não encontrado
      if (error.response?.status === 404) {
        throw new Error('Usuário não encontrado.');
      }
      
      // Tratar erro 400 - Validação
      if (error.response?.status === 400) {
        const errorMessage = error.response?.data?.message || 'Erro de validação';
        
        // Username ou email duplicado
        if (errorMessage.includes('username') || errorMessage.includes('email')) {
          throw new Error('Já existe outro usuário com este username ou email.');
        }
        
        throw new Error(errorMessage);
      }
      throw error;
    }
  }

  // Deletar usuário
  async delete(id: string): Promise<void> {
    try {
      await api.delete(`/users/${id}`);
    } catch (error: any) {
      // Modo offline: deletar do offlineStore
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        offlineStore.deleteUser(id);
        return;
      }

      // Tratar erro 404 - Usuário não encontrado
      if (error.response?.status === 404) {
        throw new Error('Usuário não encontrado.');
      }
      
      // Tratar erro 400 - Não pode deletar a si mesmo
      if (error.response?.status === 400) {
        const errorMessage = error.response?.data?.message || 'Erro ao eliminar usuário';
        throw new Error(errorMessage);
      }
      throw error;
    }
  }
}

export default new UsersService();
