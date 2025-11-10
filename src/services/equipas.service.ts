import api from '../utils/api';
import { Team, TeamsResponse, TeamsFilterParams, ApiTeam } from '../types';
import offlineStore from '../utils/offlineStore';

// Alias para manter compatibilidade com nomenclatura portuguesa
type Equipa = Team;

class EquipasService {
  // Listar todas as equipas (versão simples para uso em formulários)
  async getAllSimple(): Promise<Team[]> {
    try {
      const response = await api.get<TeamsResponse>('/teams', { 
        params: { limit: 1000 } // Buscar todas
      });
      
      // Converter ApiTeam para Team
      const teams: Team[] = response.data.data.map((apiTeam: ApiTeam) => ({
        id: apiTeam.id.toString(),
        nome: apiTeam.name,
        totalTechnicians: apiTeam.totalTechnicians,
      }));
      
      return teams;
    } catch (error: any) {
      // Fallback: retornar dados do offlineStore
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        return offlineStore.getTeams();
      }
      throw error;
    }
  }

  // Listar todas as equipas com paginação e pesquisa
  async getAll(params?: TeamsFilterParams): Promise<{
    data: Team[];
    total: number;
    totalPages: number;
    metrics?: {
      totalTeams: number;
      totalTechnicians: number;
      avgTechniciansPerTeam: number;
      largestTeam: {
        id: number;
        name: string;
        totalTechnicians: number;
      };
    };
  }> {
    try {
      const response = await api.get<TeamsResponse>('/teams', { params });
      
      // Converter ApiTeam para Team
      const teams: Team[] = response.data.data.map((apiTeam: ApiTeam) => ({
        id: apiTeam.id.toString(),
        nome: apiTeam.name,
        totalTechnicians: apiTeam.totalTechnicians,
      }));
      
      return {
        data: teams,
        total: response.data.pagination.totalTeams,
        totalPages: response.data.pagination.totalPages,
        metrics: response.data.metrics,
      };
    } catch (error: any) {
      // Fallback: retornar dados do offlineStore
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        // Modo offline silencioso - simular paginação
        const { page = 1, limit = 10, search = '' } = params || {};
        let filtered = offlineStore.getTeams();
        
        if (search) {
          filtered = filtered.filter(t => 
            t.nome.toLowerCase().includes(search.toLowerCase()) ||
            (t.descricao && t.descricao.toLowerCase().includes(search.toLowerCase()))
          );
        }
        
        const total = filtered.length;
        const totalPages = Math.ceil(total / limit);
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        const data = filtered.slice(startIndex, endIndex);
        
        // Calcular métricas dos dados do offlineStore (usando todos os dados, não apenas filtrados)
        const allTeams = offlineStore.getTeams();
        const totalTeams = allTeams.length;
        const totalTechnicians = allTeams.reduce((sum, team) => sum + (team.totalTechnicians || 0), 0);
        const avgTechniciansPerTeam = totalTeams > 0 ? totalTechnicians / totalTeams : 0;
        const largestTeam = allTeams.reduce((largest, team) => {
          const techCount = team.totalTechnicians || 0;
          return techCount > (largest.totalTechnicians || 0) ? team : largest;
        }, allTeams[0]);
        
        return {
          data,
          total,
          totalPages,
          metrics: {
            totalTeams,
            totalTechnicians,
            avgTechniciansPerTeam,
            largestTeam: {
              id: parseInt(largestTeam?.id || '0'),
              name: largestTeam?.nome || '',
              totalTechnicians: largestTeam?.totalTechnicians || 0,
            },
          },
        };
      }
      throw error;
    }
  }

  // Buscar equipa por ID
  async getById(id: string): Promise<Team> {
    try {
      const response = await api.get<Equipa>(`/equipas/${id}`);
      return response.data;
    } catch (error: any) {
      // Fallback: buscar no offlineStore
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        // Modo offline silencioso
        const team = offlineStore.getTeamById(id);
        if (team) {
          return team;
        }
        throw new Error('Equipa não encontrada');
      }
      throw error;
    }
  }

  // Criar nova equipa
  async create(equipa: Omit<Team, 'id'>): Promise<Team> {
    try {
      const response = await api.post<Equipa>('/equipas', equipa);
      return response.data;
    } catch (error: any) {
      // Fallback: criar no offlineStore
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        // Modo offline silencioso
        const newTeam: Team = {
          id: `mock-${Date.now()}`,
          ...equipa,
          totalTechnicians: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        return offlineStore.createTeam(newTeam);
      }
      throw error;
    }
  }

  // Atualizar equipa
  async update(id: string, equipa: Partial<Team>): Promise<Team> {
    try {
      const response = await api.put<Equipa>(`/equipas/${id}`, equipa);
      return response.data;
    } catch (error: any) {
      // Fallback: atualizar no offlineStore
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        // Modo offline silencioso
        const updatedTeam = offlineStore.updateTeam(id, equipa);
        if (updatedTeam) {
          return updatedTeam;
        }
        throw new Error('Equipa não encontrada');
      }
      throw error;
    }
  }

  // Deletar equipa
  async delete(id: string): Promise<void> {
    try {
      await api.delete(`/equipas/${id}`);
    } catch (error: any) {
      // Fallback: deletar do offlineStore
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        // Modo offline silencioso
        offlineStore.deleteTeam(id);
        return;
      }
      throw error;
    }
  }

  // Buscar métricas das equipas para o dashboard
  async getMetrics(): Promise<{
    totalTeams: number;
    totalTechnicians: number;
    avgTechniciansPerTeam: number;
    largestTeam: {
      id: number;
      name: string;
      totalTechnicians: number;
    };
  } | null> {
    try {
      // Fazer uma chamada à API com limite de 1 item apenas para obter as métricas
      const response = await api.get<TeamsResponse>('/teams', { 
        params: { limit: 1, page: 1 } 
      });
      
      return response.data.metrics;
    } catch (error: any) {
      // Fallback: calcular métricas do offlineStore
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        // Modo offline silencioso - calcular métricas do offlineStore
        const allTeams = offlineStore.getTeams();
        const totalTeams = allTeams.length;
        const totalTechnicians = allTeams.reduce((sum, team) => sum + (team.totalTechnicians || 0), 0);
        const avgTechniciansPerTeam = totalTeams > 0 ? Math.round(totalTechnicians / totalTeams) : 0;
        const largestTeam = allTeams.reduce((largest, team) => {
          const techCount = team.totalTechnicians || 0;
          return techCount > (largest.totalTechnicians || 0) ? team : largest;
        }, allTeams[0]);
        
        return {
          totalTeams,
          totalTechnicians,
          avgTechniciansPerTeam,
          largestTeam: {
            id: parseInt(largestTeam?.id || '0'),
            name: largestTeam?.nome || '',
            totalTechnicians: largestTeam?.totalTechnicians || 0,
          },
        };
      }
      
      // Em caso de erro não relacionado à rede, retornar null
      console.error('Erro ao buscar métricas:', error);
      return null;
    }
  }
}

export default new EquipasService();
