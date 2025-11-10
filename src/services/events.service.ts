import api from '../utils/api';
import { Event, ApiEvent, PaginatedResponse, EventsFilterParams, ApiEventStatus, EventStatus, CreateEventPayload, ApiEventPriority, UpdateEventPayload, Feedback } from '../types';
import offlineStore from '../utils/offlineStore';

class EventsService {
  // Cache de dashboards para mapeamento de ID para nome
  private dashboardCache: Record<number, string> = {
    1: 'Dynatrace',
    2: 'SolarWinds',
    3: 'Grafana',
    4: 'Prometheus',
    5: 'New Relic',
    6: 'Datadog',
    7: 'Splunk',
    8: 'Nagios',
  };

  // Buscar nome do dashboard por ID
  private getDashboardName(dashboardId: number): string {
    return this.dashboardCache[dashboardId] || `Dashboard ${dashboardId}`;
  }

  // Mapear status da API para frontend
  private mapApiStatusToFrontend(apiStatus: ApiEventStatus): EventStatus {
    const statusMap: Record<ApiEventStatus, EventStatus> = {
      'PENDING': 'Aberto',
      'IN_PROGRESS': 'Em Progresso',
      'COMPLETED': 'Resolvido',
    };
    return statusMap[apiStatus] || 'Aberto';
  }

  // Mapear status do frontend para API
  private mapFrontendStatusToApi(frontendStatus: EventStatus): ApiEventStatus {
    const statusMap: Record<EventStatus, ApiEventStatus> = {
      'Aberto': 'PENDING',
      'Em Progresso': 'IN_PROGRESS',
      'Resolvido': 'COMPLETED',
      'Encerrado': 'COMPLETED',
    };
    return statusMap[frontendStatus] || 'PENDING';
  }

  // Mapear nome do dashboard para ID
  private getDashboardId(dashboardName: string): number {
    const dashboardMap: Record<string, number> = {
      'Dynatrace': 1,
      'SolarWinds': 2,
      'Grafana': 3,
      'Prometheus': 4,
      'New Relic': 5,
      'Datadog': 6,
      'Splunk': 7,
      'Nagios': 8,
    };
    return dashboardMap[dashboardName] || 1;
  }

  // Converter evento da API para formato do frontend
  private convertApiEventToEvent(apiEvent: ApiEvent, dashboardName?: string): Event {
    return {
      id: apiEvent.id,
      code: apiEvent.code,
      dashboard: dashboardName || this.getDashboardName(apiEvent.dashboardId),
      resumo: apiEvent.summary,
      descricao: apiEvent.description,
      ticket: apiEvent.ticket,
      estado: this.mapApiStatusToFrontend(apiEvent.status),
      prioridade: apiEvent.priority,
      servicosImpactados: apiEvent.services.map(s => ({
        servicoId: s.serviceId.toString(),
        servicoNome: s.service.name,
        horaInicioImpacto: s.startAt,
        horaRestauracao: s.endAt || undefined,
      })),
      tecnicosResponsaveis: apiEvent.technicians.map(t => t.technician.name),
      feedbackInicial: apiEvent.feedbacks.length > 0 ? apiEvent.feedbacks[0].comment : undefined,
      createdAt: apiEvent.createdAt,
      updatedAt: apiEvent.updatedAt,
    };
  }

  // Extrair e converter feedbacks de um evento da API
  extractFeedbacksFromApiEvent(apiEvent: ApiEvent): Feedback[] {
    return apiEvent.feedbacks.map(apiFeedback => {
      // Extrair nome do autor com fallback apropriado
      let autor = 'Desconhecido';
      if (apiFeedback.createdBy) {
        const fullName = `${apiFeedback.createdBy.firstname || ''} ${apiFeedback.createdBy.lastname || ''}`.trim();
        if (fullName) {
          autor = fullName;
        } else if (apiFeedback.createdBy.username) {
          autor = apiFeedback.createdBy.username;
        }
      }

      return {
        id: apiFeedback.id.toString(),
        eventoId: apiFeedback.eventId,
        autor,
        texto: apiFeedback.comment,
        createdAt: apiFeedback.createdAt,
        updatedAt: apiFeedback.updatedAt,
        createdById: apiFeedback.createdById,
      };
    });
  }

  // Listar eventos com filtros e paginação
  async getAll(params?: EventsFilterParams): Promise<PaginatedResponse<Event>> {
    try {
      const response = await api.get<PaginatedResponse<ApiEvent>>('/events', { params });
      
      return {
        page: response.data.page,
        limit: response.data.limit,
        total: response.data.total,
        totalPages: response.data.totalPages,
        data: response.data.data.map(apiEvent => this.convertApiEventToEvent(apiEvent)),
      };
    } catch (error: any) {
      // Fallback: retornar dados mock em modo offline
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        // Modo offline silencioso - não registrar no console para evitar poluição
        
        let filteredEvents = offlineStore.getEvents();
        
        // Aplicar filtros de pesquisa
        if (params?.search) {
          const searchLower = params.search.toLowerCase();
          filteredEvents = filteredEvents.filter(event => 
            event.resumo.toLowerCase().includes(searchLower) ||
            event.descricao.toLowerCase().includes(searchLower) ||
            event.ticket?.toLowerCase().includes(searchLower)
          );
        }
        
        // Aplicar filtro de status
        if (params?.status) {
          const frontendStatus = this.mapApiStatusToFrontend(params.status);
          filteredEvents = filteredEvents.filter(event => event.estado === frontendStatus);
        }
        
        // Calcular paginação
        const page = params?.page || 1;
        const limit = params?.limit || 10;
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        const paginatedData = filteredEvents.slice(startIndex, endIndex);
        
        return {
          page,
          limit,
          total: filteredEvents.length,
          totalPages: Math.ceil(filteredEvents.length / limit),
          data: paginatedData,
        };
      }
      
      console.error('Erro ao buscar eventos:', error);
      throw error;
    }
  }

  // Buscar evento por ID
  async getById(id: string): Promise<Event> {
    try {
      const response = await api.get<ApiEvent>(`/events/${id}`);
      return this.convertApiEventToEvent(response.data);
    } catch (error: any) {
      // Fallback: buscar nos dados mock
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        // Modo offline silencioso
        const mockEvent = offlineStore.getEventById(id);
        if (mockEvent) {
          return mockEvent;
        }
        throw new Error('Evento não encontrado');
      }
      
      console.error('Erro ao buscar evento:', error);
      throw error;
    }
  }

  // Buscar evento por ID com feedbacks
  async getByIdWithFeedbacks(id: string): Promise<{ event: Event; feedbacks: Feedback[] }> {
    try {
      const response = await api.get<ApiEvent>(`/events/${id}`);
      return {
        event: this.convertApiEventToEvent(response.data),
        feedbacks: this.extractFeedbacksFromApiEvent(response.data),
      };
    } catch (error: any) {
      // Fallback: buscar nos dados mock
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        // Modo offline silencioso
        const mockEvent = offlineStore.getEventById(id);
        if (mockEvent) {
          return {
            event: mockEvent,
            feedbacks: offlineStore.getFeedbacksByEventId(id),
          };
        }
        throw new Error('Evento não encontrado');
      }
      
      console.error('Erro ao buscar evento:', error);
      throw error;
    }
  }

  // Criar novo evento
  async create(event: Omit<Event, 'id' | 'createdAt' | 'updatedAt'>, technicianIds: number[]): Promise<Event> {
    try {
      // Converter dados do frontend para formato da API
      const payload: CreateEventPayload = {
        summary: event.resumo,
        description: event.descricao,
        ticket: event.ticket,
        dashboardId: this.getDashboardId(event.dashboard),
        status: this.mapFrontendStatusToApi(event.estado),
        priority: (event.prioridade as ApiEventPriority) || 'LOW',
        technicianIds: technicianIds,
        services: event.servicosImpactados.map(s => ({
          serviceId: parseInt(s.servicoId),
          startAt: s.horaInicioImpacto,
          endAt: s.horaRestauracao,
        })),
        feedbacks: event.feedbackInicial ? [{
          comment: event.feedbackInicial,
          rating: 3, // rating padrão
        }] : [],
      };

      const response = await api.post<ApiEvent>('/events', payload);
      return this.convertApiEventToEvent(response.data, event.dashboard);
    } catch (error: any) {
      // Fallback: modo offline - criar evento mock
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        // Simular criação em modo offline
        const mockEvent: Event = {
          id: `EVT-${Date.now()}`,
          code: `OFFLINE-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
          ...event,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        
        // Armazenar no offlineStore
        offlineStore.createEvent(mockEvent);
        
        // Se há feedback inicial, criar o feedback também
        if (event.feedbackInicial) {
          const mockFeedback: Feedback = {
            id: `FB-${Date.now()}`,
            eventoId: mockEvent.id,
            autor: 'Utilizador Offline',
            texto: event.feedbackInicial,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            createdById: 0,
          };
          offlineStore.createFeedback(mockFeedback);
        }
        
        return mockEvent;
      }
      
      console.error('Erro ao criar evento:', error);
      throw error;
    }
  }

  // Atualizar evento
  async update(id: string, event: Partial<Event>, technicianIds?: number[]): Promise<Event> {
    try {
      // Converter dados do frontend para formato da API
      const payload: UpdateEventPayload = {};
      
      if (event.resumo !== undefined) payload.summary = event.resumo;
      if (event.descricao !== undefined) payload.description = event.descricao;
      if (event.ticket !== undefined) payload.ticket = event.ticket;
      if (event.estado !== undefined) payload.status = this.mapFrontendStatusToApi(event.estado);
      if (event.prioridade !== undefined) payload.priority = event.prioridade as ApiEventPriority;
      if (technicianIds !== undefined) payload.technicianIds = technicianIds;
      
      if (event.servicosImpactados !== undefined) {
        payload.services = event.servicosImpactados.map(s => ({
          serviceId: parseInt(s.servicoId),
          startAt: s.horaInicioImpacto,
          endAt: s.horaRestauracao,
        }));
      }

      const response = await api.patch<ApiEvent>(`/events/${id}`, payload);
      return this.convertApiEventToEvent(response.data, event.dashboard);
    } catch (error: any) {
      // Fallback: modo offline
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        // Simular atualização em modo offline
        const updatedEvent = offlineStore.updateEvent(id, event);
        if (updatedEvent) {
          return updatedEvent;
        }
        throw new Error('Evento não encontrado');
      }
      
      console.error('Erro ao atualizar evento:', error);
      throw error;
    }
  }

  // Deletar evento
  async delete(id: string): Promise<void> {
    try {
      await api.delete(`/events/${id}`);
    } catch (error: any) {
      // Fallback: modo offline
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        // Simular deleção em modo offline
        const deleted = offlineStore.deleteEvent(id);
        if (!deleted) {
          throw new Error('Evento não encontrado');
        }
        return;
      }
      
      console.error('Erro ao deletar evento:', error);
      throw error;
    }
  }

  // Adicionar feedback a um evento
  async addFeedback(eventId: string, feedback: { texto: string; autor: string }): Promise<Event> {
    try {
      const response = await api.post<ApiEvent>(`/events/${eventId}/feedback`, feedback);
      return this.convertApiEventToEvent(response.data);
    } catch (error) {
      console.error('Erro ao adicionar feedback:', error);
      throw error;
    }
  }

  // Buscar eventos por filtros (método legado, mantido por compatibilidade)
  async search(params: {
    dashboard?: string;
    estado?: string;
    dataInicio?: string;
    dataFim?: string;
    searchTerm?: string;
  }): Promise<Event[]> {
    try {
      // Converter parâmetros do frontend para formato da API
      const apiParams: EventsFilterParams = {
        search: params.searchTerm,
        status: params.estado ? this.mapFrontendStatusToApi(params.estado as EventStatus) : undefined,
        startDate: params.dataInicio,
        endDate: params.dataFim,
        limit: 100, // Limite alto para simular retorno completo
      };

      const response = await this.getAll(apiParams);
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar eventos:', error);
      throw error;
    }
  }

  // Buscar evento pelo código (para consulta pública)
  async getByCode(code: string): Promise<{ event: Event; feedbacks: Feedback[] } | null> {
    try {
      // Tentar buscar na API usando o endpoint correto com query parameter
      const response = await api.get<ApiEvent>(`/events/find`, {
        params: { code }
      });
      return {
        event: this.convertApiEventToEvent(response.data),
        feedbacks: this.extractFeedbacksFromApiEvent(response.data),
      };
    } catch (error: any) {
      // Fallback: buscar nos dados offline
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED' || error.response?.status === 404) {
        // Buscar no offlineStore
        const mockEvent = offlineStore.getEventByCode(code);
        if (mockEvent) {
          return {
            event: mockEvent,
            feedbacks: offlineStore.getFeedbacksByEventId(mockEvent.id),
          };
        }
        return null;
      }
      
      console.error('Erro ao buscar evento por código:', error);
      return null;
    }
  }
}

export default new EventsService();
