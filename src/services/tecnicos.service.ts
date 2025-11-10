import api from '../utils/api';
import { Technician, ApiTechnician, PaginatedResponse, TechniciansFilterParams } from '../types';
import offlineStore from '../utils/offlineStore';

// Alias para manter compatibilidade com nomenclatura portuguesa
type Tecnico = Technician;

class TecnicosService {
  // Converter técnico da API para formato do frontend
  private convertApiTechnicianToTechnician(apiTech: ApiTechnician): Technician {
    return {
      id: apiTech.id.toString(),
      nome: apiTech.name,
      email: apiTech.email,
      equipaId: apiTech.teamId.toString(),
      equipaNome: apiTech.team?.name,
      codigo: apiTech.code,
      createdAt: new Date().toISOString(), // API não retorna essas datas
      updatedAt: new Date().toISOString(),
    };
  }

  // Listar todos os técnicos (sem paginação - para compatibilidade)
  async getAll(): Promise<Technician[]> {
    try {
      const response = await this.getAllPaginated({ limit: 1000 });
      return response.data;
    } catch (error: any) {
      // Fallback: retornar dados mock
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        return offlineStore.getTechnicians();
      }
      throw error;
    }
  }

  // Listar técnicos com paginação
  async getAllPaginated(params?: TechniciansFilterParams): Promise<PaginatedResponse<Technician>> {
    try {
      const response = await api.get<PaginatedResponse<ApiTechnician>>('/technicians', { params });
      
      return {
        page: response.data.page,
        limit: response.data.limit,
        total: response.data.total,
        totalPages: response.data.totalPages,
        data: response.data.data.map(apiTech => this.convertApiTechnicianToTechnician(apiTech)),
      };
    } catch (error: any) {
      // Fallback: retornar dados mock em modo offline
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        let filteredTechs = offlineStore.getTechnicians();
        
        // Aplicar filtro de pesquisa
        if (params?.search) {
          const searchLower = params.search.toLowerCase();
          filteredTechs = filteredTechs.filter(tech => 
            tech.nome.toLowerCase().includes(searchLower) ||
            tech.email.toLowerCase().includes(searchLower) ||
            tech.codigo?.toLowerCase().includes(searchLower)
          );
        }
        
        // Calcular paginação
        const page = params?.page || 1;
        const limit = params?.limit || 10;
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        const paginatedData = filteredTechs.slice(startIndex, endIndex);
        
        return {
          page,
          limit,
          total: filteredTechs.length,
          totalPages: Math.ceil(filteredTechs.length / limit),
          data: paginatedData,
        };
      }
      
      console.error('Erro ao buscar técnicos:', error);
      throw error;
    }
  }

  // Buscar técnico por ID
  async getById(id: string): Promise<Technician> {
    try {
      const response = await api.get<ApiTechnician>(`/technicians/${id}`);
      return this.convertApiTechnicianToTechnician(response.data);
    } catch (error: any) {
      // Fallback: buscar nos dados mock
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        const mockTech = offlineStore.getTechnicianById(id);
        if (mockTech) {
          return mockTech;
        }
        throw new Error('Técnico não encontrado');
      }
      throw error;
    }
  }

  // Criar novo técnico
  async create(tecnico: Omit<Technician, 'id' | 'createdAt' | 'updatedAt'>): Promise<Technician> {
    try {
      // Converter dados do frontend para formato da API
      const payload = {
        name: tecnico.nome,
        email: tecnico.email,
        code: tecnico.codigo || `T${Date.now().toString().slice(-3)}`,
        teamId: parseInt(tecnico.equipaId),
      };

      const response = await api.post<ApiTechnician>('/technicians', payload);
      return this.convertApiTechnicianToTechnician(response.data);
    } catch (error: any) {
      // Tratar erro 400 - Validação
      if (error.response?.status === 400) {
        const errorMessage = error.response?.data?.message || 'Erro de validação';
        
        // Equipa não existe
        if (errorMessage.includes('equipa') && errorMessage.includes('nao existe')) {
          throw new Error('A equipa selecionada não existe.');
        }
        
        // Email ou código duplicado
        if (errorMessage.includes('email') || errorMessage.includes('codigo')) {
          throw new Error('Já existe um técnico com este email ou código.');
        }
        
        throw new Error(errorMessage);
      }
      
      // Fallback: simular criação local
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        const newTech: Technician = {
          id: `TECH-${Date.now()}`,
          ...tecnico,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        offlineStore.createTechnician(newTech);
        return newTech;
      }
      throw error;
    }
  }

  // Atualizar técnico
  async update(id: string, tecnico: Partial<Technician>): Promise<Technician> {
    try {
      // Converter dados do frontend para formato da API
      const payload: any = {};
      
      if (tecnico.nome !== undefined) payload.name = tecnico.nome;
      if (tecnico.email !== undefined) payload.email = tecnico.email;
      if (tecnico.codigo !== undefined) payload.code = tecnico.codigo;
      if (tecnico.equipaId !== undefined) payload.teamId = parseInt(tecnico.equipaId);

      const response = await api.patch<ApiTechnician>(`/technicians/${id}`, payload);
      return this.convertApiTechnicianToTechnician(response.data);
    } catch (error: any) {
      // Tratar erro 404 - Técnico não encontrado
      if (error.response?.status === 404) {
        throw new Error('Técnico não encontrado.');
      }
      
      // Tratar erro 400 - Validação
      if (error.response?.status === 400) {
        const errorMessage = error.response?.data?.message || 'Erro de validação';
        
        // Equipa não existe
        if (errorMessage.includes('equipa') && errorMessage.includes('nao existe')) {
          throw new Error('A equipa selecionada não existe.');
        }
        
        // Email ou código duplicado
        if (errorMessage.includes('email') || errorMessage.includes('codigo')) {
          throw new Error('Já existe outro técnico com este email ou código.');
        }
        
        throw new Error(errorMessage);
      }
      
      // Fallback: simular atualização local
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        const existingTech = mockTechnicians.find(t => t.id === id);
        if (existingTech) {
          return {
            ...existingTech,
            ...tecnico,
            updatedAt: new Date().toISOString(),
          };
        }
        throw new Error('Técnico não encontrado');
      }
      throw error;
    }
  }

  // Deletar técnico
  async delete(id: string): Promise<void> {
    try {
      await api.delete(`/technicians/${id}`);
    } catch (error: any) {
      // Tratar erro 404 - Técnico não encontrado
      if (error.response?.status === 404) {
        throw new Error('Técnico não encontrado.');
      }
      
      // Fallback: simular deleção local
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        return;
      }
      throw error;
    }
  }
}

export default new TecnicosService();
