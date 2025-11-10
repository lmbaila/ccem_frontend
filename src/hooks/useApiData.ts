import { useState, useEffect } from 'react';
import eventsService from '../services/events.service';
import servicesService from '../services/services.service';
import tecnicosService from '../services/tecnicos.service';
import equipasService from '../services/equipas.service';
import { Event, Service, Technician, Team } from '../types';
import { toast } from 'sonner@2.0.3';

export function useApiData() {
  const [events, setEvents] = useState<Event[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [tecnicos, setTecnicos] = useState<Technician[]>([]);
  const [equipas, setEquipas] = useState<Team[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [eventsResponse, servicesData, tecnicosData, equipasData] = await Promise.all([
        eventsService.getAll({ limit: 100 }).catch(() => ({ data: [], page: 1, limit: 100, total: 0, totalPages: 0 })),
        servicesService.getAll().catch(() => []),
        tecnicosService.getAll().catch(() => []),
        equipasService.getAll().catch(() => []),
      ]);

      setEvents(eventsResponse.data);
      setServices(servicesData);
      setTecnicos(tecnicosData);
      setEquipas(equipasData);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      toast.error('Erro ao carregar dados do sistema');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return {
    events,
    services,
    tecnicos,
    equipas,
    isLoading,
    refetch: loadData,
    setEvents,
    setServices,
    setTecnicos,
    setEquipas,
  };
}
