import api from '../utils/api';
import offlineStore from '../utils/offlineStore';

interface ApiDashboard {
  id: number;
  name: string;
  description?: string;
}

class DashboardsService {
  // Converter dashboard da API para formato do frontend
  private convertApiDashboard(apiDashboard: ApiDashboard): string {
    return apiDashboard.name;
  }

  // Listar todos os dashboards
  async getAll(): Promise<string[]> {
    try {
      const response = await api.get<ApiDashboard[]>('/dashboards');
      return response.data.map(d => this.convertApiDashboard(d));
    } catch (error: any) {
      // Fallback: retornar dados do offlineStore em modo offline
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        // Modo offline silencioso
        return offlineStore.getDashboards();
      }
      
      console.error('Erro ao buscar dashboards:', error);
      // Se o endpoint não existir (404), retornar do offlineStore
      if (error.response?.status === 404) {
        return offlineStore.getDashboards();
      }
      throw error;
    }
  }
}

export default new DashboardsService();
