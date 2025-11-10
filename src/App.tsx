import { useState, useEffect } from "react";
import { Layout } from "./components/Layout";
import { Login } from "./components/Login";
import { ConsultaPublica } from "./components/ConsultaPublica";
import { MetricsDashboard } from "./components/MetricsDashboard";
import { Dashboard } from "./components/Dashboard";
import { NovoEvento } from "./components/NovoEvento";
import { ListaEventos } from "./components/ListaEventos";
import { DetalhesEvento } from "./components/DetalhesEvento";
import { EditarEvento } from "./components/EditarEvento";
import { GerirServicos } from "./components/GerirServicos";
import { GerirTecnicos } from "./components/GerirTecnicos";
import { GerirEquipas } from "./components/GerirEquipas";
import { GerirUsuarios } from "./components/GerirUsuarios";
import { AdminOnly } from "./components/AdminOnly";
import { Placeholder } from "./components/Placeholder";
import { Event, Feedback, Service, Technician, Team } from "./types";
import { mockEvents, mockFeedbacks, mockServices, mockTechnicians, mockTeams, mockDashboards } from "./data/mockData";
import { Toaster } from "./components/ui/sonner";
import { toast } from "sonner@2.0.3";
import authService from "./services/auth.service";
import eventsService from "./services/events.service";
import servicesService from "./services/services.service";
import tecnicosService from "./services/tecnicos.service";
import equipasService from "./services/equipas.service";
import dashboardsService from "./services/dashboards.service";
import feedbacksService from "./services/feedbacks.service";

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showConsultaPublica, setShowConsultaPublica] = useState(false);
  const [showMetricsDashboard, setShowMetricsDashboard] = useState(false);
  const [username, setUsername] = useState("");
  const [currentPage, setCurrentPage] = useState("dashboard");
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>(mockFeedbacks);
  const [services, setServices] = useState<Service[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [dashboards, setDashboards] = useState<string[]>(mockDashboards);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [isLoadingData, setIsLoadingData] = useState(false);

  // Configurar idioma e formato de data/hora para Moçambique
  useEffect(() => {
    // Define o idioma do documento para pt-MZ (Português de Moçambique)
    // Isso garante que os inputs datetime-local usem o formato de 24 horas
    document.documentElement.lang = 'pt-MZ';
  }, []);



  // Verificar se o usuário já está logado ao carregar a aplicação
  useEffect(() => {
    const token = authService.getToken();
    const user = authService.getCurrentUser();
    if (token && user) {
      setUsername(user.username);
      setIsLoggedIn(true);
      loadAllData();
    }
  }, []);

  // Carregar todos os dados da API
  const loadAllData = async () => {
    setIsLoadingData(true);
    try {
      const [eventsResponse, servicesData, tecnicosData, equipasData, dashboardsData] = await Promise.all([
        eventsService.getAll({ limit: 100 }).catch(() => ({ data: mockEvents, page: 1, limit: 100, total: mockEvents.length, totalPages: 1 })),
        servicesService.getAllSimple().catch(() => mockServices),
        tecnicosService.getAll().catch(() => mockTechnicians),
        equipasService.getAllSimple().catch(() => mockTeams),
        dashboardsService.getAll().catch(() => mockDashboards),
      ]);

      setEvents(eventsResponse.data);
      setServices(servicesData);
      setTechnicians(tecnicosData);
      setTeams(equipasData);
      setDashboards(dashboardsData);
    } catch (error) {
      // Erro inesperado ao carregar dados
      toast.error('Erro ao carregar dados. Usando dados de demonstração.');
      // Fallback para dados mock em caso de erro
      setEvents(mockEvents);
      setServices(mockServices);
      setTechnicians(mockTechnicians);
      setTeams(mockTeams);
      setDashboards(mockDashboards);
    } finally {
      setIsLoadingData(false);
    }
  };

  const handleLogin = (user: string) => {
    setUsername(user);
    setIsLoggedIn(true);
    loadAllData();
  };

  const handleLogout = () => {
    authService.logout();
    setIsLoggedIn(false);
    setUsername("");
    setCurrentPage("dashboard");
    setEvents([]);
    setServices([]);
    setTechnicians([]);
    setTeams([]);
    toast.success("Sessão encerrada com sucesso");
  };

  const handleNavigate = async (page: string, eventId?: string) => {
    setCurrentPage(page);
    if (eventId) {
      setSelectedEventId(eventId);
      
      // Se estamos navegando para detalhes do evento, carregar feedbacks da API
      if (page === "detalhes-evento") {
        await loadEventWithFeedbacks(eventId);
      }
    }
  };

  const loadEventWithFeedbacks = async (eventId: string) => {
    try {
      const { event, feedbacks: eventFeedbacks } = await eventsService.getByIdWithFeedbacks(eventId);
      
      // Atualizar o evento na lista se ele mudou
      setEvents(prevEvents => 
        prevEvents.map(e => e.id === eventId ? event : e)
      );
      
      // Substituir feedbacks deste evento mantendo os de outros eventos
      setFeedbacks(prevFeedbacks => [
        ...prevFeedbacks.filter(f => f.eventoId !== eventId),
        ...eventFeedbacks
      ]);
    } catch (error) {
      console.error("Erro ao carregar evento com feedbacks:", error);
      // Manter dados existentes em caso de erro
    }
  };

  const handleSaveNewEvent = async (eventData: Omit<Event, "id" | "createdAt" | "updatedAt">) => {
    // Este método é chamado como callback do NovoEvento
    // A lógica de criação agora está dentro do próprio componente NovoEvento
    // Apenas recarregar a lista de eventos
    loadAllData();
  };

  const handleEditEvent = (eventId: string) => {
    setEditingEventId(eventId);
  };

  const handleSaveEditedEvent = async (
    eventId: string, 
    updatedData: Partial<Event>, 
    technicianIds?: number[]
  ) => {
    try {
      const updatedEvent = await eventsService.update(eventId, updatedData, technicianIds);
      
      // Atualizar o evento na lista com os dados completos da API
      setEvents(
        events.map((event) =>
          event.id === eventId ? updatedEvent : event
        )
      );
      
      toast.success("Evento atualizado com sucesso!");
      
      // Recarregar dados para garantir sincronização
      loadAllData();
    } catch (error: any) {
      // Fallback para atualizar localmente
      setEvents(
        events.map((event) =>
          event.id === eventId
            ? { ...event, ...updatedData, updatedAt: new Date().toISOString() }
            : event
        )
      );
      
      const errorMessage = error?.response?.data?.message || error?.message || 'Erro ao atualizar evento';
      toast.warning(`Evento atualizado localmente: ${errorMessage}`);
    }
  };

  const handleUpdateEvent = (eventId: string, updates: Partial<Event>) => {
    setEvents(
      events.map((event) =>
        event.id === eventId
          ? { ...event, ...updates, updatedAt: new Date().toISOString() }
          : event
      )
    );
  };

  const handleAddFeedback = async (eventoId: string, texto: string) => {
    try {
      const newFeedback = await feedbacksService.create({
        comment: texto,
        eventId: eventoId,
      });
      
      setFeedbacks([...feedbacks, newFeedback]);
      
      // Verificar se é um mock (offline) ou dados reais da API
      if (newFeedback.id.startsWith('mock-')) {
        toast.warning("Feedback adicionado localmente (servidor offline)");
      } else {
        toast.success("Feedback adicionado com sucesso!");
        // Recarregar evento com feedbacks atualizados da API
        await loadEventWithFeedbacks(eventoId);
      }
    } catch (error: any) {
      // Fallback adicional caso o serviço não consiga retornar nem mock
      const currentUser = authService.getCurrentUser();
      const newFeedback: Feedback = {
        id: `FB-${String(feedbacks.length + 1).padStart(3, "0")}`,
        eventoId,
        autor: username || "Utilizador",
        texto,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        createdById: currentUser?.id || 0,
      };
      setFeedbacks([...feedbacks, newFeedback]);
      toast.error("Erro ao adicionar feedback. Tentando localmente...");
    }
  };

  const handleUpdateFeedback = async (feedbackId: string, texto: string) => {
    try {
      // Encontrar o feedback para obter o eventId
      const feedback = feedbacks.find(f => f.id === feedbackId);
      if (!feedback) {
        toast.error("Feedback não encontrado");
        return;
      }

      const updatedFeedback = await feedbacksService.update(feedbackId, texto, feedback.eventoId);
      
      setFeedbacks(
        feedbacks.map((f) =>
          f.id === feedbackId ? updatedFeedback : f
        )
      );
      toast.success("Feedback atualizado com sucesso!");
      
      // Recarregar feedbacks atualizados se estivermos nos detalhes
      if (selectedEventId) {
        await loadEventWithFeedbacks(selectedEventId);
      }
    } catch (error: any) {
      // Fallback offline
      setFeedbacks(
        feedbacks.map((feedback) =>
          feedback.id === feedbackId
            ? { ...feedback, texto, updatedAt: new Date().toISOString() }
            : feedback
        )
      );
      toast.warning("Feedback atualizado localmente (sem conexão com servidor)");
    }
  };

  const handleDeleteFeedback = async (feedbackId: string) => {
    try {
      // Encontrar o feedback para obter o eventId
      const feedback = feedbacks.find(f => f.id === feedbackId);
      if (!feedback) {
        toast.error("Feedback não encontrado");
        return;
      }

      const result = await feedbacksService.delete(feedbackId, feedback.eventoId);
      
      // Remover feedback da lista
      setFeedbacks(feedbacks.filter(f => f.id !== feedbackId));
      
      // Verificar se foi offline ou online
      if (result.message.includes('offline')) {
        toast.warning(result.message);
      } else {
        toast.success("Feedback removido com sucesso!");
      }
      
      // Recarregar feedbacks atualizados se estivermos nos detalhes
      if (selectedEventId) {
        await loadEventWithFeedbacks(selectedEventId);
      }
    } catch (error: any) {
      // Mostrar mensagem de erro específica
      const errorMessage = error.message || 'Erro ao remover feedback';
      toast.error(errorMessage);
    }
  };

  const handleOpenAddFeedback = async (eventId: string) => {
    setSelectedEventId(eventId);
    setCurrentPage("detalhes-evento");
    await loadEventWithFeedbacks(eventId);
  };

  // Service handlers
  const handleAddService = async (serviceData: Omit<Service, "id" | "createdAt" | "updatedAt">) => {
    try {
      const newService = await servicesService.create(serviceData);
      setServices([...services, newService]);
      toast.success("Serviço criado com sucesso!");
    } catch (error) {
      // Fallback offline
      const newService: Service = {
        ...serviceData,
        id: String(services.length + 1),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setServices([...services, newService]);
      toast.warning("Serviço criado localmente (sem conexão com servidor)");
    }
  };

  const handleUpdateService = async (id: string, updatedData: Partial<Service>) => {
    try {
      await servicesService.update(id, updatedData);
      setServices(
        services.map((service) =>
          service.id === id
            ? { ...service, ...updatedData, updatedAt: new Date().toISOString() }
            : service
        )
      );
      toast.success("Serviço atualizado com sucesso!");
    } catch (error) {
      // Fallback offline
      setServices(
        services.map((service) =>
          service.id === id
            ? { ...service, ...updatedData, updatedAt: new Date().toISOString() }
            : service
        )
      );
      toast.warning("Serviço atualizado localmente (sem conexão com servidor)");
    }
  };

  const handleDeleteService = async (id: string) => {
    try {
      await servicesService.delete(id);
      setServices(services.filter((service) => service.id !== id));
      toast.success("Serviço eliminado com sucesso!");
    } catch (error) {
      // Fallback offline
      setServices(services.filter((service) => service.id !== id));
      toast.warning("Serviço eliminado localmente (sem conexão com servidor)");
    }
  };



  if (!isLoggedIn) {
    if (showMetricsDashboard) {
      return (
        <>
          <MetricsDashboard />
          <Toaster position="top-right" />
        </>
      );
    }
    
    if (showConsultaPublica) {
      return (
        <>
          <ConsultaPublica onBack={() => setShowConsultaPublica(false)} />
          <Toaster position="top-right" />
        </>
      );
    }
    
    return (
      <>
        <Login 
          onLogin={handleLogin} 
          onConsultaPublica={() => setShowConsultaPublica(true)}
          onMetricsDashboard={() => setShowMetricsDashboard(true)}
        />
        <Toaster position="top-right" />
      </>
    );
  }

  const selectedEvent = events.find((e) => e.id === selectedEventId);
  const eventFeedbacks = feedbacks.filter((f) => f.eventoId === selectedEventId);
  const editingEvent = events.find((e) => e.id === editingEventId);

  return (
    <>
      <Layout currentPage={currentPage} onNavigate={handleNavigate} onLogout={handleLogout}>
        {currentPage === "dashboard" && (
          <Dashboard events={events} onNavigate={handleNavigate} />
        )}

        {currentPage === "novo-evento" && (
          <NovoEvento
            services={services}
            technicians={technicians}
            dashboards={dashboards}
            onSave={handleSaveNewEvent}
          />
        )}

        {currentPage === "eventos" && (
          <ListaEventos
            onNavigate={handleNavigate}
            onEdit={handleEditEvent}
            onAddFeedback={handleOpenAddFeedback}
          />
        )}

        {currentPage === "detalhes-evento" && selectedEvent && (
          <DetalhesEvento
            event={selectedEvent}
            feedbacks={eventFeedbacks}
            services={services}
            onBack={() => setCurrentPage("eventos")}
            onEdit={handleEditEvent}
            onAddFeedback={handleAddFeedback}
            onUpdateFeedback={handleUpdateFeedback}
            onDeleteFeedback={handleDeleteFeedback}
            onUpdateEvent={handleUpdateEvent}
          />
        )}

        {currentPage === "servicos" && (
          <AdminOnly>
            <GerirServicos />
          </AdminOnly>
        )}

        {currentPage === "tecnicos" && (
          <AdminOnly>
            <GerirTecnicos />
          </AdminOnly>
        )}

        {currentPage === "equipas" && (
          <AdminOnly>
            <GerirEquipas />
          </AdminOnly>
        )}

        {/* Gestão de Usuários - SOMENTE ADMIN */}
        {currentPage === "usuarios" && (
          <AdminOnly>
            <GerirUsuarios />
          </AdminOnly>
        )}

        {currentPage === "relatorios" && <Placeholder type="relatorios" />}
      </Layout>

      <EditarEvento
        event={editingEvent || null}
        isOpen={editingEventId !== null}
        onClose={() => setEditingEventId(null)}
        onSave={handleSaveEditedEvent}
        services={services}
        technicians={technicians}
        dashboards={dashboards}
      />

      <Toaster position="top-right" />
    </>
  );
}