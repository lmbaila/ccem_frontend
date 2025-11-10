import api from '../utils/api';
import { Feedback, ApiFeedback } from '../types';
import offlineStore from '../utils/offlineStore';

interface CreateFeedbackPayload {
  comment: string;
  eventId: string;
}

class FeedbacksService {
  // Converter feedback da API para formato do frontend
  private convertApiFeedbackToFeedback(apiFeedback: ApiFeedback): Feedback {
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
  }

  // Criar novo feedback
  async create(payload: CreateFeedbackPayload): Promise<Feedback> {
    try {
      const response = await api.post<ApiFeedback>('/feedbacks', payload);
      return this.convertApiFeedbackToFeedback(response.data);
    } catch (error: any) {
      // Fallback: simular criação local em modo offline
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        // Modo offline silencioso - não registrar no console
        const mockFeedback: Feedback = {
          id: `FB-${Date.now()}`,
          eventoId: payload.eventId,
          autor: 'Utilizador Offline',
          texto: payload.comment,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          createdById: 0, // Mock ID para modo offline
        };
        
        // Armazenar no offlineStore
        offlineStore.createFeedback(mockFeedback);
        
        return mockFeedback;
      }
      
      console.error('Erro ao criar feedback:', error);
      throw error;
    }
  }

  // Listar feedbacks de um evento
  // Nota: Os feedbacks já vêm junto com o evento quando buscamos eventos da API
  // Este método está aqui para casos onde precisamos buscar feedbacks separadamente no futuro
  async getByEventId(eventId: string): Promise<Feedback[]> {
    try {
      // Endpoint pode não existir - os feedbacks vêm com o evento
      const response = await api.get<ApiFeedback[]>(`/events/${eventId}/feedbacks`);
      return response.data.map(apiFeedback => this.convertApiFeedbackToFeedback(apiFeedback));
    } catch (error: any) {
      console.error('Erro ao buscar feedbacks:', error);
      
      // Fallback: retornar feedbacks do offlineStore
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED' || error.response?.status === 404) {
        return offlineStore.getFeedbacksByEventId(eventId);
      }
      
      throw error;
    }
  }

  // Atualizar feedback
  async update(id: string, comment: string, eventId: string): Promise<Feedback> {
    try {
      const response = await api.patch<ApiFeedback>(`/feedbacks/${id}`, { 
        comment,
        eventId 
      });
      return this.convertApiFeedbackToFeedback(response.data);
    } catch (error: any) {
      // Fallback: retornar feedback atualizado localmente em modo offline
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        // Modo offline silencioso
        const updatedFeedback = offlineStore.updateFeedback(id, { texto: comment });
        
        if (updatedFeedback) {
          return updatedFeedback;
        }
        
        // Se não existe, criar novo (fallback)
        const mockFeedback: Feedback = {
          id: id,
          eventoId: eventId,
          autor: 'Utilizador Offline',
          texto: comment,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          createdById: 0,
        };
        offlineStore.createFeedback(mockFeedback);
        return mockFeedback;
      }
      
      console.error('Erro ao atualizar feedback:', error);
      throw error;
    }
  }

  // Deletar feedback
  async delete(feedbackId: string, eventId: string): Promise<{ message: string }> {
    try {
      const response = await api.delete<{ message: string }>('/feedbacks', {
        data: {
          eventId,
          feedbackId: parseInt(feedbackId),
        }
      });
      return response.data;
    } catch (error: any) {
      // Tratamento específico de erros
      if (error.response) {
        const status = error.response.status;
        const message = error.response.data?.message || 'Erro ao deletar feedback';
        
        // 404: Feedback não encontrado
        if (status === 404) {
          throw new Error('Feedback não encontrado');
        }
        
        // 400: Feedback não pertence ao evento
        if (status === 400) {
          throw new Error('Feedback não pertence a este evento');
        }
        
        // 403: Sem permissão ou expirado (mais de 1 hora)
        if (status === 403) {
          if (message.includes('1 hora') || message.includes('expirado')) {
            throw new Error('Não é possível remover feedback após 1 hora da criação');
          }
          throw new Error('Não tem permissão para remover este feedback');
        }
        
        throw new Error(message);
      }
      
      // Fallback: simular deleção em modo offline
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error' || error.code === 'ECONNABORTED') {
        const deleted = offlineStore.deleteFeedback(feedbackId);
        if (deleted) {
          return { message: 'Feedback removido localmente (servidor offline)' };
        }
        throw new Error('Feedback não encontrado');
      }
      
      console.error('Erro ao deletar feedback:', error);
      throw error;
    }
  }
}

export default new FeedbacksService();
