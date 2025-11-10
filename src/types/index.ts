export type EventStatus = "Aberto" | "Em Progresso" | "Resolvido" | "Encerrado";
export type ApiEventStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED";
export type ApiEventPriority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type TeamType = "Desktop Support" | "Application Support" | "Database" | "Infrastructure";

export interface ServiceImpact {
  servicoId: string;
  servicoNome: string;
  horaInicioImpacto: string; // ISO string - hora em que o serviço começou a ser impactado
  horaRestauracao?: string; // ISO string - hora em que o serviço foi restaurado (opcional)
}

export interface Team {
  id: string;
  nome: string;
  descricao?: string;
  totalTechnicians?: number; // Para a resposta da API de listagem
  createdAt?: string;
  updatedAt?: string;
}

export interface Event {
  id: string;
  code?: string; // Código único do evento (ex: J2I15IYW)
  dashboard: string;
  resumo: string;
  descricao: string;
  ticket?: string;
  estado: EventStatus;
  prioridade?: string;
  servicosImpactados: ServiceImpact[]; // Array com informações completas de cada serviço impactado
  tecnicosResponsaveis: string[];
  feedbackInicial?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Feedback {
  id: string;
  eventoId: string;
  autor: string;
  texto: string;
  createdAt: string;
  updatedAt: string;
  createdById: number; // ID do usuário que criou o feedback
}

export interface Service {
  id: string | number;
  nome: string;
  name?: string; // Compatibilidade com API
  descricao?: string;
  description?: string; // Compatibilidade com API
  createdAt?: string;
  updatedAt?: string;
}

export interface Technician {
  id: string;
  nome: string;
  codigo?: string; // Código do técnico (ex: T001)
  email: string;
  equipaId: string;
  equipaNome?: string; // Nome da equipa (vem da API)
  createdAt: string;
  updatedAt: string;
}

// Tipos para a resposta da API
export interface ApiService {
  id: number;
  name: string;
  description?: string;
}

export interface ApiTeam {
  id: number;
  name: string;
  totalTechnicians?: number;
}

export interface ApiTechnician {
  id: number;
  name: string;
  code: string;
  email: string;
  teamId: number;
  team?: ApiTeam;
}

export interface User {
  id: string;
  username: string;
  firstname: string;
  lastname: string;
  email: string;
  role: 'ADMIN' | 'COMMANDCENTRE' | 'VIEWER';
  createdAt: string;
  updatedAt: string;
}

export interface ApiUser {
  id: number;
  username: string;
  firstname: string;
  lastname: string;
  email: string;
  role: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiFeedback {
  id: number;
  comment: string;
  rating: number;
  eventId: string;
  createdById: number;
  createdAt: string;
  updatedAt: string;
  createdBy: ApiUser;
}

export interface ApiEventService {
  eventId: string;
  serviceId: number;
  startAt: string;
  endAt: string | null;
  service: ApiService;
}

export interface ApiEventTechnician {
  eventId: string;
  technicianId: number;
  technician: ApiTechnician;
}

export interface ApiEvent {
  id: string;
  code: string;
  summary: string;
  description: string;
  ticket?: string;
  dashboardId: number;
  status: ApiEventStatus;
  priority: ApiEventPriority;
  createdAt: string;
  updatedAt: string;
  createdById: number;
  services: ApiEventService[];
  technicians: ApiEventTechnician[];
  feedbacks: ApiFeedback[];
}

export interface PaginatedResponse<T> {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  data: T[];
}

export interface EventsFilterParams {
  search?: string;
  status?: ApiEventStatus;
  priority?: ApiEventPriority;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

// Payload para criação de evento
export interface CreateEventPayload {
  summary: string;
  description: string;
  ticket?: string;
  dashboardId: number;
  status: ApiEventStatus;
  priority: ApiEventPriority;
  technicianIds: number[];
  services: {
    serviceId: number;
    startAt: string;
    endAt?: string;
  }[];
  feedbacks?: {
    comment: string;
    rating: number;
  }[];
}

// Payload para atualização de evento (PATCH)
export interface UpdateEventPayload {
  summary?: string;
  description?: string;
  ticket?: string;
  status?: ApiEventStatus;
  priority?: ApiEventPriority;
  technicianIds?: number[];
  services?: {
    serviceId: number;
    startAt: string;
    endAt?: string;
  }[];
  feedbacks?: {
    comment: string;
    rating: number;
  }[];
}

// Filtros para técnicos
export interface TechniciansFilterParams {
  search?: string;
  page?: number;
  limit?: number;
}

// Resposta paginada de Teams
export interface TeamsResponse {
  pagination: {
    totalTeams: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  metrics: {
    totalTeams: number;
    totalTechnicians: number;
    avgTechniciansPerTeam: number;
    largestTeam: {
      id: number;
      name: string;
      totalTechnicians: number;
    };
  };
  data: ApiTeam[];
}

// Filtros para teams
export interface TeamsFilterParams {
  search?: string;
  page?: number;
  limit?: number;
}

// Filtros para usuários
export interface UsersFilterParams {
  search?: string;
  role?: 'ADMIN' | 'COMMANDCENTRE' | 'VIEWER';
  page?: number;
  limit?: number;
}