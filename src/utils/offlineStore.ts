import { Event, Feedback, Service, Technician, Team, User } from '../types';
import { 
  mockEvents as initialEvents, 
  mockFeedbacks as initialFeedbacks, 
  mockServices as initialServices,
  mockTechnicians as initialTechnicians,
  mockTeams as initialTeams,
  mockUsers as initialUsers,
  mockDashboards
} from '../data/mockData';

/**
 * OfflineStore - Gerenciador centralizado de dados mockados para modo offline
 * 
 * Esta classe mantém cópias mutáveis dos dados mockados em memória,
 * permitindo operações CRUD completas quando o backend está offline.
 * 
 * IMPORTANTE: Os dados são resetados ao recarregar a página.
 */
class OfflineStore {
  // Estado em memória (mutável)
  private events: Event[] = [];
  private feedbacks: Feedback[] = [];
  private services: Service[] = [];
  private technicians: Technician[] = [];
  private teams: Team[] = [];
  private users: User[] = [];
  private isInitialized = false;

  constructor() {
    this.reset();
  }

  // ============================================================
  // INICIALIZAÇÃO
  // ============================================================

  /**
   * Reinicia o armazenamento com dados mock originais
   */
  reset(): void {
    this.events = JSON.parse(JSON.stringify(initialEvents));
    this.feedbacks = JSON.parse(JSON.stringify(initialFeedbacks));
    this.services = JSON.parse(JSON.stringify(initialServices));
    this.technicians = JSON.parse(JSON.stringify(initialTechnicians));
    this.teams = JSON.parse(JSON.stringify(initialTeams));
    this.users = JSON.parse(JSON.stringify(initialUsers));
    this.isInitialized = true;
  }

  // ============================================================
  // EVENTOS
  // ============================================================

  getEvents(): Event[] {
    return [...this.events];
  }

  getEventById(id: string): Event | undefined {
    return this.events.find(e => e.id === id);
  }

  getEventByCode(code: string): Event | undefined {
    return this.events.find(e => e.code === code);
  }

  createEvent(event: Event): Event {
    this.events.push(event);
    return event;
  }

  updateEvent(id: string, updates: Partial<Event>): Event | null {
    const index = this.events.findIndex(e => e.id === id);
    if (index === -1) return null;
    
    this.events[index] = { ...this.events[index], ...updates, updatedAt: new Date().toISOString() };
    return this.events[index];
  }

  deleteEvent(id: string): boolean {
    const index = this.events.findIndex(e => e.id === id);
    if (index === -1) return false;
    
    this.events.splice(index, 1);
    // Remover feedbacks associados
    this.feedbacks = this.feedbacks.filter(f => f.eventoId !== id);
    return true;
  }

  // ============================================================
  // FEEDBACKS
  // ============================================================

  getFeedbacks(): Feedback[] {
    return [...this.feedbacks];
  }

  getFeedbacksByEventId(eventId: string): Feedback[] {
    return this.feedbacks.filter(f => f.eventoId === eventId);
  }

  getFeedbackById(id: string): Feedback | undefined {
    return this.feedbacks.find(f => f.id === id);
  }

  createFeedback(feedback: Feedback): Feedback {
    this.feedbacks.push(feedback);
    return feedback;
  }

  updateFeedback(id: string, updates: Partial<Feedback>): Feedback | null {
    const index = this.feedbacks.findIndex(f => f.id === id);
    if (index === -1) return null;
    
    this.feedbacks[index] = { ...this.feedbacks[index], ...updates, updatedAt: new Date().toISOString() };
    return this.feedbacks[index];
  }

  deleteFeedback(id: string): boolean {
    const index = this.feedbacks.findIndex(f => f.id === id);
    if (index === -1) return false;
    
    this.feedbacks.splice(index, 1);
    return true;
  }

  // ============================================================
  // SERVIÇOS
  // ============================================================

  getServices(): Service[] {
    return [...this.services];
  }

  getServiceById(id: string): Service | undefined {
    return this.services.find(s => s.id === id);
  }

  createService(service: Service): Service {
    this.services.push(service);
    return service;
  }

  updateService(id: string, updates: Partial<Service>): Service | null {
    const index = this.services.findIndex(s => s.id === id);
    if (index === -1) return null;
    
    this.services[index] = { ...this.services[index], ...updates, updatedAt: new Date().toISOString() };
    return this.services[index];
  }

  deleteService(id: string): boolean {
    const index = this.services.findIndex(s => s.id === id);
    if (index === -1) return false;
    
    this.services.splice(index, 1);
    return true;
  }

  // ============================================================
  // TÉCNICOS
  // ============================================================

  getTechnicians(): Technician[] {
    return [...this.technicians];
  }

  getTechnicianById(id: string): Technician | undefined {
    return this.technicians.find(t => t.id === id);
  }

  createTechnician(technician: Technician): Technician {
    this.technicians.push(technician);
    
    // Atualizar contador de técnicos da equipa
    const team = this.teams.find(t => t.id === technician.equipaId);
    if (team) {
      team.totalTechnicians = (team.totalTechnicians || 0) + 1;
    }
    
    return technician;
  }

  updateTechnician(id: string, updates: Partial<Technician>): Technician | null {
    const index = this.technicians.findIndex(t => t.id === id);
    if (index === -1) return null;
    
    const oldTechnician = this.technicians[index];
    const newTechnician = { ...oldTechnician, ...updates, updatedAt: new Date().toISOString() };
    
    // Se mudou de equipa, atualizar contadores
    if (updates.equipaId && oldTechnician.equipaId !== updates.equipaId) {
      // Decrementar equipa antiga
      const oldTeam = this.teams.find(t => t.id === oldTechnician.equipaId);
      if (oldTeam && oldTeam.totalTechnicians) {
        oldTeam.totalTechnicians -= 1;
      }
      
      // Incrementar nova equipa
      const newTeam = this.teams.find(t => t.id === updates.equipaId);
      if (newTeam) {
        newTeam.totalTechnicians = (newTeam.totalTechnicians || 0) + 1;
      }
    }
    
    this.technicians[index] = newTechnician;
    return newTechnician;
  }

  deleteTechnician(id: string): boolean {
    const index = this.technicians.findIndex(t => t.id === id);
    if (index === -1) return false;
    
    const technician = this.technicians[index];
    
    // Atualizar contador de técnicos da equipa
    const team = this.teams.find(t => t.id === technician.equipaId);
    if (team && team.totalTechnicians) {
      team.totalTechnicians -= 1;
    }
    
    this.technicians.splice(index, 1);
    return true;
  }

  // ============================================================
  // EQUIPAS
  // ============================================================

  getTeams(): Team[] {
    return [...this.teams];
  }

  getTeamById(id: string): Team | undefined {
    return this.teams.find(t => t.id === id);
  }

  createTeam(team: Team): Team {
    this.teams.push(team);
    return team;
  }

  updateTeam(id: string, updates: Partial<Team>): Team | null {
    const index = this.teams.findIndex(t => t.id === id);
    if (index === -1) return null;
    
    this.teams[index] = { ...this.teams[index], ...updates, updatedAt: new Date().toISOString() };
    return this.teams[index];
  }

  deleteTeam(id: string): boolean {
    const index = this.teams.findIndex(t => t.id === id);
    if (index === -1) return false;
    
    // Verificar se há técnicos associados
    const hasTechnicians = this.technicians.some(tech => tech.equipaId === id);
    if (hasTechnicians) {
      throw new Error('Não é possível eliminar uma equipa com técnicos associados.');
    }
    
    this.teams.splice(index, 1);
    return true;
  }

  // ============================================================
  // USUÁRIOS
  // ============================================================

  getUsers(): User[] {
    return [...this.users];
  }

  getUserById(id: string): User | undefined {
    return this.users.find(u => u.id === id);
  }

  createUser(user: User): User {
    // Verificar duplicados
    const duplicateUsername = this.users.find(u => u.username === user.username);
    const duplicateEmail = this.users.find(u => u.email === user.email);
    
    if (duplicateUsername || duplicateEmail) {
      throw new Error('Já existe um usuário com este username ou email.');
    }
    
    this.users.push(user);
    return user;
  }

  updateUser(id: string, updates: Partial<User>): User | null {
    const index = this.users.findIndex(u => u.id === id);
    if (index === -1) return null;
    
    // Verificar duplicados (exceto o próprio usuário)
    if (updates.username) {
      const duplicate = this.users.find(u => u.username === updates.username && u.id !== id);
      if (duplicate) {
        throw new Error('Já existe outro usuário com este username.');
      }
    }
    
    if (updates.email) {
      const duplicate = this.users.find(u => u.email === updates.email && u.id !== id);
      if (duplicate) {
        throw new Error('Já existe outro usuário com este email.');
      }
    }
    
    this.users[index] = { ...this.users[index], ...updates, updatedAt: new Date().toISOString() };
    return this.users[index];
  }

  deleteUser(id: string): boolean {
    const index = this.users.findIndex(u => u.id === id);
    if (index === -1) return false;
    
    this.users.splice(index, 1);
    return true;
  }

  // ============================================================
  // DASHBOARDS
  // ============================================================

  getDashboards(): string[] {
    return [...mockDashboards];
  }

  // ============================================================
  // MÉTRICAS (OFFLINE)
  // ============================================================

  /**
   * Gera métricas overview baseado nos dados offline
   */
  getMetricsOverview(range: string) {
    const now = new Date();
    const filterDate = this.getFilterDate(now, range);
    
    const filteredEvents = this.events.filter(e => new Date(e.createdAt) >= filterDate);
    const activeEvents = filteredEvents.filter(e => e.estado === 'Em Progresso' || e.estado === 'Aberto').length;
    const resolvedEvents = filteredEvents.filter(e => e.estado === 'Resolvido').length;
    
    const filteredFeedbacks = this.feedbacks.filter(f => new Date(f.createdAt) >= filterDate);
    const positiveFeedbacks = filteredFeedbacks.filter(f => (f.rating || 0) >= 4).length;
    const positiveFeedbackPercent = filteredFeedbacks.length > 0 
      ? Math.round((positiveFeedbacks / filteredFeedbacks.length) * 100) 
      : 0;

    // Calcular tempo médio de resolução
    const resolvedEventsWithTime = filteredEvents.filter(e => 
      e.estado === 'Resolvido' && e.servicosImpactados && e.servicosImpactados.length > 0 && e.servicosImpactados.every(s => s.horaRestauracao)
    );
    
    let avgResolutionMs = 0;
    if (resolvedEventsWithTime.length > 0) {
      const totalMs = resolvedEventsWithTime.reduce((sum, event) => {
        const maxRestoration = Math.max(...event.servicosImpactados.map(s => 
          s.horaRestauracao ? new Date(s.horaRestauracao).getTime() : 0
        ));
        const created = new Date(event.createdAt).getTime();
        return sum + (maxRestoration - created);
      }, 0);
      avgResolutionMs = totalMs / resolvedEventsWithTime.length;
    }

    const hours = Math.floor(avgResolutionMs / (1000 * 60 * 60));
    const minutes = Math.floor((avgResolutionMs % (1000 * 60 * 60)) / (1000 * 60));
    const avgResolutionHuman = `${hours}h ${minutes}m`;

    return {
      range,
      totalEvents: filteredEvents.length,
      activeEvents,
      resolvedEvents,
      totalFeedbacks: filteredFeedbacks.length,
      positiveFeedbackPercent,
      averageResolutionTimeMs: avgResolutionMs,
      averageResolutionTimeHuman: avgResolutionHuman,
      averageAvailabilityPercent: 98.5,
      generatedAt: now.toISOString()
    };
  }

  /**
   * Retorna top serviços impactados
   */
  getTopServices(range: string) {
    const now = new Date();
    const filterDate = this.getFilterDate(now, range);
    const filteredEvents = this.events.filter(e => new Date(e.createdAt) >= filterDate);

    const serviceImpacts = new Map<string, { incidents: number; downtimeMs: number }>();
    
    filteredEvents.forEach(event => {
      if (!event.servicosImpactados || event.servicosImpactados.length === 0) return;
      
      event.servicosImpactados.forEach(impactedService => {
        const serviceName = this.services.find(s => s.id === impactedService.servicoId)?.nome || 'Desconhecido';
        const current = serviceImpacts.get(serviceName) || { incidents: 0, downtimeMs: 0 };
        
        current.incidents += 1;
        
        if (impactedService.horaInicioImpacto && impactedService.horaRestauracao) {
          const downtime = new Date(impactedService.horaRestauracao).getTime() - new Date(impactedService.horaInicioImpacto).getTime();
          current.downtimeMs += downtime;
        }
        
        serviceImpacts.set(serviceName, current);
      });
    });

    const topImpactedServices = Array.from(serviceImpacts.entries())
      .map(([service, data]) => ({
        service,
        incidents: data.incidents,
        totalDowntimeMinutes: Math.floor(data.downtimeMs / (1000 * 60)),
        totalDowntimeHuman: `${Math.floor(data.downtimeMs / (1000 * 60 * 60))}h ${Math.floor((data.downtimeMs % (1000 * 60 * 60)) / (1000 * 60))}m`
      }))
      .sort((a, b) => b.incidents - a.incidents)
      .slice(0, 10);

    return {
      range,
      generatedAt: now.toISOString(),
      topImpactedServices
    };
  }

  /**
   * Retorna serviços indisponíveis
   */
  getUnavailableServices(range: string) {
    const now = new Date();
    const filterDate = this.getFilterDate(now, range);
    const filteredEvents = this.events.filter(e => new Date(e.createdAt) >= filterDate);

    const serviceMetrics = new Map<string, { incidents: number; downtimeMinutes: number }>();
    
    filteredEvents.forEach(event => {
      if (!event.servicosImpactados || event.servicosImpactados.length === 0) return;
      
      event.servicosImpactados.forEach(impactedService => {
        const serviceName = this.services.find(s => s.id === impactedService.servicoId)?.nome || 'Desconhecido';
        const current = serviceMetrics.get(serviceName) || { incidents: 0, downtimeMinutes: 0 };
        
        current.incidents += 1;
        
        if (impactedService.horaInicioImpacto && impactedService.horaRestauracao) {
          const downtime = new Date(impactedService.horaRestauracao).getTime() - new Date(impactedService.horaInicioImpacto).getTime();
          current.downtimeMinutes += Math.floor(downtime / (1000 * 60));
        }
        
        serviceMetrics.set(serviceName, current);
      });
    });

    const totalMinutesInPeriod = this.getPeriodMinutes(range);
    
    const servicesByMonth = Array.from(serviceMetrics.entries())
      .map(([service, data]) => ({
        service,
        month: now.getMonth() + 1,
        year: now.getFullYear(),
        incidents: data.incidents,
        downtimeMinutes: data.downtimeMinutes,
        uptimePercentage: Math.max(0, 100 - (data.downtimeMinutes / totalMinutesInPeriod * 100))
      }))
      .sort((a, b) => a.uptimePercentage - b.uptimePercentage);

    return {
      range,
      month: now.getMonth() + 1,
      year: now.getFullYear(),
      generatedAt: now.toISOString(),
      totalUnavailable: servicesByMonth.length,
      averageDowntimeMinutes: servicesByMonth.reduce((sum, s) => sum + s.downtimeMinutes, 0) / Math.max(1, servicesByMonth.length),
      servicesByMonth
    };
  }

  /**
   * Retorna feedbacks recentes
   */
  getLiveFeedbacks(limit: number = 5) {
    const recentFeedbacks = this.feedbacks
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, limit)
      .map(f => {
        const event = this.events.find(e => e.id === f.eventoId);
        return {
          eventCode: event?.code || 'N/A',
          eventSummary: event?.resumo || 'Evento desconhecido',
          comment: f.texto,
          rating: null, // Feedbacks mockados não têm rating
          author: f.autor,
          createdAt: f.createdAt
        };
      });

    return { recentFeedbacks };
  }

  /**
   * Retorna métricas de dashboards
   */
  getMonitoringTools(range: string) {
    const now = new Date();
    const filterDate = this.getFilterDate(now, range);
    const filteredEvents = this.events.filter(e => new Date(e.createdAt) >= filterDate);

    const dashboardMetrics = new Map<string, { events: number; active: number; completed: number; critical: number }>();
    
    filteredEvents.forEach(event => {
      const dashboard = event.dashboard || 'Sem Dashboard';
      const current = dashboardMetrics.get(dashboard) || { events: 0, active: 0, completed: 0, critical: 0 };
      
      current.events += 1;
      if (event.estado === 'Em Progresso' || event.estado === 'Aberto') current.active += 1;
      if (event.estado === 'Resolvido') current.completed += 1;
      if (event.prioridade === 'CRITICAL') current.critical += 1;
      
      dashboardMetrics.set(dashboard, current);
    });

    const dashboards = Array.from(dashboardMetrics.entries()).map(([name, data]) => ({
      name,
      ...data
    }));

    return {
      range,
      totalEvents: filteredEvents.length,
      dashboards
    };
  }

  /**
   * Retorna timeline de eventos
   */
  getTimeline(range: string) {
    const now = new Date();
    const filterDate = this.getFilterDate(now, range);
    const filteredEvents = this.events.filter(e => new Date(e.createdAt) >= filterDate);

    const labels: string[] = [];
    const createdEvents: number[] = [];
    const resolvedEvents: number[] = [];

    // Gerar labels baseado no range
    if (range === 'daily') {
      for (let i = 0; i < 24; i += 3) {
        labels.push(`${i}:00`);
        createdEvents.push(0);
        resolvedEvents.push(0);
      }
    } else if (range === 'weekly') {
      const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
      days.forEach(day => {
        labels.push(day);
        createdEvents.push(0);
        resolvedEvents.push(0);
      });
    } else if (range === 'monthly') {
      for (let i = 1; i <= 30; i += 5) {
        labels.push(`Dia ${i}`);
        createdEvents.push(0);
        resolvedEvents.push(0);
      }
    } else {
      const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
      months.forEach(month => {
        labels.push(month);
        createdEvents.push(0);
        resolvedEvents.push(0);
      });
    }

    // Distribuir eventos nos buckets (simplificado)
    filteredEvents.forEach(event => {
      const randomIndex = Math.floor(Math.random() * labels.length);
      createdEvents[randomIndex] += 1;
      if (event.estado === 'Resolvido') {
        resolvedEvents[randomIndex] += 1;
      }
    });

    return {
      range,
      labels,
      createdEvents,
      resolvedEvents
    };
  }

  private getFilterDate(now: Date, range: string): Date {
    const date = new Date(now);
    switch (range) {
      case 'daily':
        date.setHours(0, 0, 0, 0);
        break;
      case 'weekly':
        date.setDate(date.getDate() - 7);
        break;
      case 'monthly':
        date.setMonth(date.getMonth() - 1);
        break;
      case 'yearly':
        date.setFullYear(date.getFullYear() - 1);
        break;
    }
    return date;
  }

  private getPeriodMinutes(range: string): number {
    switch (range) {
      case 'daily':
        return 24 * 60;
      case 'weekly':
        return 7 * 24 * 60;
      case 'monthly':
        return 30 * 24 * 60;
      case 'yearly':
        return 365 * 24 * 60;
      default:
        return 30 * 24 * 60;
    }
  }

  // ============================================================
  // UTILITÁRIOS
  // ============================================================

  /**
   * Obtém estatísticas gerais do armazenamento
   */
  getStats() {
    return {
      events: this.events.length,
      feedbacks: this.feedbacks.length,
      services: this.services.length,
      technicians: this.technicians.length,
      teams: this.teams.length,
      users: this.users.length,
      isInitialized: this.isInitialized,
    };
  }
}

// Exportar instância singleton
export default new OfflineStore();
