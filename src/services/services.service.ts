import api from '../utils/api';
import { Service, ApiService } from '../types';
import offlineStore from '../utils/offlineStore';

interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface GetAllParams {
  page?: number;
  limit?: number;
  search?: string;
}

class ServicesService {
  // Mapear ApiService para Service
  private mapApiServiceToService(apiService: ApiService): Service {
    return {
      id: apiService.id.toString(),
      nome: apiService.name,
      name: apiService.name,
      descricao: apiService.description,
      description: apiService.description,
    };
  }

  // Listar serviços com paginação
  async getAll(params?: GetAllParams): Promise<PaginatedResponse<Service>> {
    try {
      const queryParams = new URLSearchParams();
      
      if (params?.page) queryParams.append('page', params.page.toString());
      if (params?.limit) queryParams.append('limit', params.limit.toString());
      if (params?.search) queryParams.append('search', params.search);
      
      const url = `/services${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      const response = await api.get<PaginatedResponse<ApiService>>(url);
      
      // Mapear ApiServices para Services
      return {
        ...response.data,
        data: response.data.data.map(this.mapApiServiceToService),
      };
    } catch (error: any) {
      // Fallback: retornar dados mock com estrutura paginada
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        // Modo offline silencioso
        const page = params?.page || 1;
        const limit = params?.limit || 10;
        const search = params?.search?.toLowerCase() || '';
        
        const allServices = offlineStore.getServices();
        
        // Filtrar por search se fornecido
        const filtered = search
          ? allServices.filter(s => 
              s.nome.toLowerCase().includes(search) || 
              s.descricao?.toLowerCase().includes(search)
            )
          : allServices;
        
        // Paginar
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        const paginatedData = filtered.slice(startIndex, endIndex);
        
        return {
          data: paginatedData,
          total: filtered.length,
          page,
          limit,
          totalPages: Math.ceil(filtered.length / limit),
        };
      }
      throw error;
    }
  }
  
  // Listar todos os serviços (sem paginação) - Para uso em selects/combobox
  async getAllSimple(): Promise<Service[]> {
    try {
      // Buscar todos usando paginação com limite alto
      const response = await this.getAll({ page: 1, limit: 1000 });
      return response.data;
    } catch (error: any) {
      // Fallback: retornar dados mock
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        return offlineStore.getServices();
      }
      throw error;
    }
  }

  // Buscar serviço por ID
  async getById(id: string): Promise<Service> {
    try {
      const response = await api.get<ApiService>(`/services/${id}`);
      return this.mapApiServiceToService(response.data);
    } catch (error: any) {
      // Fallback: buscar nos dados mock
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        // Modo offline silencioso
        const mockService = offlineStore.getServiceById(id);
        if (mockService) {
          return mockService;
        }
        throw new Error('Serviço não encontrado');
      }
      throw error;
    }
  }

  // Criar novo serviço
  async create(service: Omit<Service, 'id'>): Promise<Service> {
    try {
      // Mapear para formato da API
      const payload = {
        name: service.nome || service.name,
        description: service.descricao || service.description,
      };
      
      const response = await api.post<ApiService>('/services', payload);
      return this.mapApiServiceToService(response.data);
    } catch (error: any) {
      // Tratar erros específicos da API
      if (error.response?.status === 400) {
        // BadRequestException - Conflito de nome
        throw new Error('Já existe um serviço com este nome.');
      }
      if (error.response?.status === 403) {
        // Forbidden - Usuário não é ADMIN
        throw new Error('Apenas administradores podem criar serviços.');
      }
      
      // Fallback: simular criação local
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        // Modo offline silencioso
        const newService: Service = {
          id: `SRV-${Date.now()}`,
          ...service,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        offlineStore.createService(newService);
        return newService;
      }
      throw error;
    }
  }

  // Atualizar serviço
  async update(id: string, service: Partial<Service>): Promise<Service> {
    try {
      // Mapear para formato da API
      const payload: Partial<{ name: string; description?: string }> = {};
      
      if (service.nome || service.name) {
        payload.name = service.nome || service.name!;
      }
      if (service.descricao !== undefined || service.description !== undefined) {
        payload.description = service.descricao || service.description;
      }
      
      const response = await api.patch<ApiService>(`/services/${id}`, payload);
      return this.mapApiServiceToService(response.data);
    } catch (error: any) {
      // Tratar erros específicos da API
      if (error.response?.status === 400) {
        // BadRequestException - Conflito de nome
        throw new Error('Já existe um serviço com este nome.');
      }
      if (error.response?.status === 404) {
        // NotFoundException
        throw new Error('Serviço não encontrado.');
      }
      if (error.response?.status === 403) {
        // Forbidden - Usuário não é ADMIN
        throw new Error('Apenas administradores podem atualizar serviços.');
      }
      
      // Fallback: simular atualização local
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        // Modo offline silencioso
        const updatedService = offlineStore.updateService(id, service);
        if (updatedService) {
          return updatedService;
        }
        throw new Error('Serviço não encontrado');
      }
      throw error;
    }
  }

  // Deletar serviço
  async delete(id: string): Promise<void> {
    try {
      await api.delete(`/services/${id}`);
    } catch (error: any) {
      // Tratar erros específicos da API
      if (error.response?.status === 404) {
        // NotFoundException
        throw new Error('Serviço não encontrado.');
      }
      if (error.response?.status === 403) {
        // Forbidden - Usuário não é ADMIN
        throw new Error('Apenas administradores podem eliminar serviços.');
      }
      
      // Fallback: simular deleção local
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
        const deleted = offlineStore.deleteService(id);
        if (!deleted) {
          throw new Error('Serviço não encontrado');
        }
        return;
      }
      throw error;
    }
  }
}

export default new ServicesService();
