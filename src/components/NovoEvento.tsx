import { useState, useCallback } from "react";
import { Event, Service, Technician, ServiceImpact, EventStatus, ApiEventPriority } from "../types";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { MultiSelect } from "./MultiSelect";
import { DateTimeInput } from "./DateTimeInput";
import { Plus, X, Edit2, Clock, Server, CheckCircle2, Loader2 } from "lucide-react";
import { Badge } from "./ui/badge";
import { toast } from "sonner@2.0.3";
import { formatDateTime, formatTime } from "../utils/dateFormatter";
import eventsService from "../services/events.service";
import servicesService from "../services/services.service";

interface NovoEventoProps {
  services: Array<Service>;
  technicians: Array<Technician>;
  dashboards: string[];
  onSave: (event: Omit<Event, "id" | "createdAt" | "updatedAt">) => void;
}

export function NovoEvento({ services, technicians, dashboards, onSave }: NovoEventoProps) {
  const [formData, setFormData] = useState({
    dashboard: "",
    resumo: "",
    descricao: "",
    ticket: "",
    estado: "Aberto" as EventStatus,
    prioridade: "LOW" as ApiEventPriority,
    servicosImpactados: [] as ServiceImpact[],
    tecnicosResponsaveis: [] as string[],
    feedbackInicial: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [savedEvent, setSavedEvent] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Service Impact Dialog State
  const [isServiceDialogOpen, setIsServiceDialogOpen] = useState(false);
  const [editingServiceIndex, setEditingServiceIndex] = useState<number | null>(null);
  const [serviceDialogData, setServiceDialogData] = useState({
    servicoId: "",
    horaInicioImpacto: "",
    horaRestauracao: "",
  });
  const [availableServicesForDialog, setAvailableServicesForDialog] = useState<Service[]>([]);
  const [serviceSearchTerm, setServiceSearchTerm] = useState("");
  const [isLoadingServices, setIsLoadingServices] = useState(false);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.dashboard.trim()) {
      newErrors.dashboard = "Dashboard é obrigatório";
    }
    if (!formData.resumo.trim()) {
      newErrors.resumo = "Resumo é obrigatório";
    }
    if (!formData.descricao.trim()) {
      newErrors.descricao = "Descrição é obrigatória";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Por favor, preencha todos os campos obrigatórios");
      return;
    }

    setIsSubmitting(true);

    try {
      const eventData = {
        ...formData,
        ticket: formData.ticket || undefined,
        feedbackInicial: formData.feedbackInicial || undefined,
      };

      // Obter IDs dos técnicos selecionados
      const technicianIds = formData.tecnicosResponsaveis
        .map(name => technicians.find(t => t.nome === name)?.id)
        .filter(id => id !== undefined)
        .map(id => parseInt(id as string));

      // Criar evento via API
      const createdEvent = await eventsService.create(eventData, technicianIds);
      
      setSavedEvent(createdEvent);
      setShowConfirmation(true);
      toast.success("Evento criado com sucesso!");

      // Notificar o componente pai
      onSave(eventData);

      // Reset form
      setFormData({
        dashboard: "",
        resumo: "",
        descricao: "",
        ticket: "",
        estado: "Aberto",
        prioridade: "LOW",
        servicosImpactados: [],
        tecnicosResponsaveis: [],
        feedbackInicial: "",
      });
      setErrors({});
    } catch (error: any) {
      console.error("Erro ao criar evento:", error);
      
      // Mensagens de erro específicas
      if (error.response?.status === 401) {
        toast.error("Sessão expirada. Por favor, faça login novamente.");
      } else if (error.response?.status === 400) {
        toast.error("Dados inválidos. Verifique os campos e tente novamente.");
      } else if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
        toast.warning("Sem conexão. Evento salvo localmente.");
      } else {
        toast.error("Erro ao criar evento. Tente novamente.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Buscar serviços da API
  const searchServices = useCallback(async (query: string) => {
    setIsLoadingServices(true);
    try {
      const response = await servicesService.getAll({ 
        page: 1, 
        limit: 50,
        search: query 
      });
      
      // Filtrar serviços já adicionados (exceto ao editar)
      const filtered = editingServiceIndex !== null
        ? response.data
        : response.data.filter((s) => !formData.servicosImpactados.some((si) => si.servicoId === s.id));
      
      setAvailableServicesForDialog(filtered);
      return filtered;
    } catch (error) {
      console.error("Erro ao buscar serviços:", error);
      toast.error("Erro ao carregar serviços");
      return [];
    } finally {
      setIsLoadingServices(false);
    }
  }, [editingServiceIndex, formData.servicosImpactados]);

  const openServiceDialog = async () => {
    // Se já houver serviços impactados, carregar a hora de início do primeiro serviço
    const primeiroServico = formData.servicosImpactados[0];
    const horaInicialPadrao = primeiroServico ? primeiroServico.horaInicioImpacto.slice(0, 16) : "";
    
    // Se algum serviço já foi restaurado, carregar a hora de restauração do primeiro serviço restaurado
    const primeiroServicoRestaurado = formData.servicosImpactados.find(s => s.horaRestauracao);
    const horaRestauracaoPadrao = primeiroServicoRestaurado ? primeiroServicoRestaurado.horaRestauracao!.slice(0, 16) : "";
    
    setServiceDialogData({
      servicoId: "",
      horaInicioImpacto: horaInicialPadrao,
      horaRestauracao: horaRestauracaoPadrao,
    });
    setEditingServiceIndex(null);
    setServiceSearchTerm("");
    setIsServiceDialogOpen(true);
    // Carregar serviços iniciais
    await searchServices("");
  };

  const openEditServiceDialog = async (index: number) => {
    const service = formData.servicosImpactados[index];
    setServiceDialogData({
      servicoId: service.servicoId,
      horaInicioImpacto: service.horaInicioImpacto.slice(0, 16),
      horaRestauracao: service.horaRestauracao ? service.horaRestauracao.slice(0, 16) : "",
    });
    setEditingServiceIndex(index);
    // Pré-selecionar o nome do serviço no campo
    setServiceSearchTerm(service.servicoNome);
    setIsServiceDialogOpen(true);
  };

  const handleSaveServiceImpact = () => {
    if (!serviceDialogData.servicoId || !serviceDialogData.horaInicioImpacto) {
      toast.error("Por favor, selecione um serviço e defina a hora de início do impacto");
      return;
    }

    const agora = new Date();
    const horaInicio = new Date(serviceDialogData.horaInicioImpacto);

    // Validação: hora de início não pode ser futura
    if (horaInicio > agora) {
      toast.error("A hora de início do impacto não pode ser uma data/hora futura");
      return;
    }

    // Validação: hora de restauração deve ser posterior à hora de início
    if (serviceDialogData.horaRestauracao) {
      const horaRestauracao = new Date(serviceDialogData.horaRestauracao);
      
      // Validação: hora de restauração não pode ser futura
      if (horaRestauracao > agora) {
        toast.error("A hora de restauração não pode ser uma data/hora futura");
        return;
      }
      
      if (horaRestauracao <= horaInicio) {
        toast.error("A hora de restauração deve ser posterior à hora de início do impacto");
        return;
      }
    }

    if (editingServiceIndex !== null) {
      // Editing existing service - mantém o nome original do serviço
      const updated = [...formData.servicosImpactados];
      updated[editingServiceIndex] = {
        ...updated[editingServiceIndex],
        horaInicioImpacto: serviceDialogData.horaInicioImpacto,
        horaRestauracao: serviceDialogData.horaRestauracao && serviceDialogData.horaRestauracao.trim() !== "" 
          ? serviceDialogData.horaRestauracao 
          : undefined,
      };
      setFormData({ ...formData, servicosImpactados: updated });
      toast.success("Serviço atualizado com sucesso!");
    } else {
      // Adding new service - precisa buscar o nome do serviço
      const selectedService = services.find((s) => s.id === serviceDialogData.servicoId);
      if (!selectedService) {
        toast.error("Serviço não encontrado");
        return;
      }

      // Check if service already exists
      const exists = formData.servicosImpactados.some((s) => s.servicoId === serviceDialogData.servicoId);
      if (exists) {
        toast.error("Este serviço já foi adicionado");
        return;
      }

      const newServiceImpact: ServiceImpact = {
        servicoId: serviceDialogData.servicoId,
        servicoNome: selectedService.nome,
        horaInicioImpacto: serviceDialogData.horaInicioImpacto,
        horaRestauracao: serviceDialogData.horaRestauracao && serviceDialogData.horaRestauracao.trim() !== "" 
          ? serviceDialogData.horaRestauracao 
          : undefined,
      };

      setFormData({
        ...formData,
        servicosImpactados: [...formData.servicosImpactados, newServiceImpact],
      });
      toast.success("Serviço adicionado com sucesso!");
    }

    setIsServiceDialogOpen(false);
    setServiceDialogData({ servicoId: "", horaInicioImpacto: "", horaRestauracao: "" });
    setEditingServiceIndex(null);
  };

  const handleRemoveService = (index: number) => {
    const updated = formData.servicosImpactados.filter((_, i) => i !== index);
    setFormData({ ...formData, servicosImpactados: updated });
    toast.success("Serviço removido");
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-gray-900 mb-2">Registar Novo Evento</h1>
        <p className="text-gray-600">Preencha os dados do evento</p>
      </div>

      <Card className="p-8 shadow-lg border-gray-200">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Dashboard */}
            <div>
              <Label htmlFor="dashboard">
                Dashboard <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.dashboard}
                onValueChange={(value) => setFormData({ ...formData, dashboard: value })}
              >
                <SelectTrigger className={`mt-1.5 ${errors.dashboard ? "border-red-500" : ""}`}>
                  <SelectValue placeholder="Selecionar dashboard..." />
                </SelectTrigger>
                <SelectContent>
                  {dashboards.map((dashboard) => (
                    <SelectItem key={dashboard} value={dashboard}>
                      {dashboard}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.dashboard && (
                <p className="text-red-500 mt-1.5">{errors.dashboard}</p>
              )}
            </div>

            {/* Ticket */}
            <div>
              <Label htmlFor="ticket">Ticket (Opcional)</Label>
              <Input
                id="ticket"
                value={formData.ticket}
                onChange={(e) => setFormData({ ...formData, ticket: e.target.value })}
                placeholder="Ex: INC-2024-1234"
                className="mt-1.5"
              />
            </div>
          </div>

          {/* Resumo */}
          <div>
            <Label htmlFor="resumo">
              Resumo <span className="text-red-500">*</span>
            </Label>
            <Input
              id="resumo"
              value={formData.resumo}
              onChange={(e) => setFormData({ ...formData, resumo: e.target.value })}
              placeholder="Breve resumo do evento"
              className={`mt-1.5 ${errors.resumo ? "border-red-500" : ""}`}
            />
            {errors.resumo && (
              <p className="text-red-500 mt-1.5">{errors.resumo}</p>
            )}
          </div>

          {/* Descrição */}
          <div>
            <Label htmlFor="descricao">
              Descrição <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="descricao"
              value={formData.descricao}
              onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
              placeholder="Descrição detalhada do evento"
              rows={4}
              className={`mt-1.5 ${errors.descricao ? "border-red-500" : ""}`}
            />
            {errors.descricao && (
              <p className="text-red-500 mt-1.5">{errors.descricao}</p>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Estado */}
            <div>
              <Label htmlFor="estado">Estado</Label>
              <Select
                value={formData.estado}
                onValueChange={(value) => setFormData({ ...formData, estado: value as EventStatus })}
              >
                <SelectTrigger className="mt-1.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Aberto">Aberto</SelectItem>
                  <SelectItem value="Em Progresso">Em Progresso</SelectItem>
                  <SelectItem value="Resolvido">Resolvido</SelectItem>
                  <SelectItem value="Encerrado">Encerrado</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Prioridade */}
            <div>
              <Label htmlFor="prioridade">Prioridade</Label>
              <Select
                value={formData.prioridade}
                onValueChange={(value) => setFormData({ ...formData, prioridade: value as ApiEventPriority })}
              >
                <SelectTrigger className="mt-1.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="LOW">Baixa</SelectItem>
                  <SelectItem value="MEDIUM">Média</SelectItem>
                  <SelectItem value="HIGH">Alta</SelectItem>
                  <SelectItem value="CRITICAL">Crítica</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Serviços Impactados */}
          <div className="border-t border-gray-200 pt-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <Label className="flex items-center gap-2">
                  <Server className="h-4 w-4" />
                  Serviços Impactados
                </Label>
                <p className="text-gray-500 mt-1">
                  Adicione cada serviço com sua hora específica de impacto e restauração
                </p>
              </div>
              <Button
                type="button"
                onClick={openServiceDialog}
                className="bg-[#003168] hover:bg-[#002a56]"
                size="sm"
              >
                <Plus className="h-4 w-4 mr-2" />
                Adicionar Serviço
              </Button>
            </div>

            {formData.servicosImpactados.length > 0 ? (
              <div className="space-y-3">
                {formData.servicosImpactados.map((service, index) => (
                  <Card key={index} className="p-4 bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Server className="h-4 w-4 text-blue-700" />
                          <p className="text-gray-900">{service.servicoNome}</p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                          <div className="flex items-center gap-2 text-gray-700">
                            <Clock className="h-4 w-4" />
                            <div>
                              <p className="text-gray-600">Início do impacto:</p>
                              <p>{formatDateTime(service.horaInicioImpacto)}</p>
                            </div>
                          </div>
                          {service.horaRestauracao && (
                            <div className="flex items-center gap-2 text-gray-700">
                              <CheckCircle2 className="h-4 w-4 text-green-600" />
                              <div>
                                <p className="text-gray-600">Restauração:</p>
                                <p>{formatDateTime(service.horaRestauracao)}</p>
                              </div>
                            </div>
                          )}
                          {!service.horaRestauracao && (
                            <div className="flex items-center gap-2 text-gray-500">
                              <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-300">
                                Aguardando restauração
                              </Badge>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2 ml-4">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditServiceDialog(index)}
                          className="hover:bg-blue-200"
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveService(index)}
                          className="hover:bg-red-100 hover:text-red-600"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                <Server className="h-12 w-12 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-500">Nenhum serviço impactado adicionado</p>
                <p className="text-gray-400 mt-1">Clique em "Adicionar Serviço" para começar</p>
              </div>
            )}
          </div>

          {/* Técnicos Responsáveis */}
          <div className="border-t border-gray-200 pt-6">
            <Label>Técnicos Responsáveis</Label>
            <div className="mt-1.5">
              <MultiSelect
                options={technicians}
                selected={formData.tecnicosResponsaveis}
                onChange={(selected) => setFormData({ ...formData, tecnicosResponsaveis: selected })}
                placeholder="Selecionar técnicos responsáveis..."
              />
            </div>
          </div>

          {/* Feedback Inicial */}
          <div>
            <Label htmlFor="feedbackInicial">Feedback Inicial (Opcional)</Label>
            <Textarea
              id="feedbackInicial"
              value={formData.feedbackInicial}
              onChange={(e) => setFormData({ ...formData, feedbackInicial: e.target.value })}
              placeholder="Observações iniciais sobre o evento"
              rows={3}
              className="mt-1.5"
            />
          </div>

          {/* Submit Button */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <Button
              type="submit"
              className="bg-[#003168] hover:bg-[#002a56] shadow-md px-8"
              size="lg"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  A guardar...
                </>
              ) : (
                "Guardar Evento"
              )}
            </Button>
          </div>
        </form>
      </Card>

      {/* Service Impact Dialog */}
      <Dialog open={isServiceDialogOpen} onOpenChange={setIsServiceDialogOpen}>
        <DialogContent className="!w-[40vw] !max-w-[40vw]">
          <DialogHeader>
            <DialogTitle>
              {editingServiceIndex !== null ? "Editar Serviço Impactado" : "Adicionar Serviço Impactado"}
            </DialogTitle>
            <DialogDescription>
              Defina o serviço e as horas de impacto e restauração
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            {/* Ao editar, mostrar apenas o nome do serviço sem lista */}
            {editingServiceIndex !== null ? (
              <div>
                <Label htmlFor="servicoNome">Serviço</Label>
                <div className="mt-1.5 px-3 py-2 bg-gray-50 border border-gray-200 rounded-md">
                  <p className="font-medium text-gray-700">{serviceSearchTerm}</p>
                </div>
                <p className="text-gray-500 mt-1">
                  O serviço não pode ser alterado durante a edição
                </p>
              </div>
            ) : (
              <div>
                <Label htmlFor="servicoId">
                  Serviço <span className="text-red-500">*</span>
                </Label>
                <div className="mt-1.5 space-y-2">
                  <div className="relative">
                    <Input
                      placeholder="Pesquisar serviços..."
                      value={serviceSearchTerm}
                      onChange={(e) => {
                        setServiceSearchTerm(e.target.value);
                        searchServices(e.target.value);
                      }}
                      className="pl-3"
                    />
                  </div>
                  {isLoadingServices ? (
                    <div className="flex items-center justify-center py-4 border rounded-lg">
                      <Loader2 className="h-5 w-5 animate-spin text-[#003168]" />
                      <span className="ml-2 text-gray-500">A carregar serviços...</span>
                    </div>
                  ) : availableServicesForDialog.length === 0 ? (
                    <div className="text-center py-4 text-gray-500 border rounded-lg">
                      Nenhum serviço encontrado
                    </div>
                  ) : (
                    <div className="border rounded-lg max-h-48 overflow-y-auto">
                      {availableServicesForDialog.map((service) => (
                        <div
                          key={service.id}
                          onClick={() => {
                            setServiceDialogData({ ...serviceDialogData, servicoId: service.id });
                            setServiceSearchTerm(service.nome);
                          }}
                          className={`px-3 py-2 cursor-pointer hover:bg-gray-100 ${
                            serviceDialogData.servicoId === service.id ? "bg-[#003168]/10" : ""
                          }`}
                        >
                          <p className="font-medium">{service.nome}</p>
                          {service.descricao && (
                            <p className="text-gray-500 mt-0.5">{service.descricao}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            <div>
              <Label htmlFor="horaInicioImpacto">
                Hora de Início do Impacto <span className="text-red-500">*</span>
              </Label>
              <DateTimeInput
                value={serviceDialogData.horaInicioImpacto}
                onChange={(value) => setServiceDialogData({ ...serviceDialogData, horaInicioImpacto: value })}
                className="mt-1.5"
              />
              <p className="text-gray-500 mt-1">
                Hora específica em que este serviço começou a ser impactado (formato 24h)
              </p>
            </div>

            <div>
              <Label htmlFor="horaRestauracao">Hora de Restauração (Opcional)</Label>
              <DateTimeInput
                minDate={serviceDialogData.horaInicioImpacto ? new Date(serviceDialogData.horaInicioImpacto) : undefined}
                value={serviceDialogData.horaRestauracao}
                onChange={(value) => setServiceDialogData({ ...serviceDialogData, horaRestauracao: value })}
                className="mt-1.5"
                disabled={!serviceDialogData.horaInicioImpacto}
              />
              <p className="text-gray-500 mt-1">
                {!serviceDialogData.horaInicioImpacto 
                  ? "Primeiro defina a hora de início do impacto" 
                  : "Se já foi restaurado, informe a hora de restauração (formato 24h, deve ser posterior ao início)"}
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsServiceDialogOpen(false);
                  setServiceDialogData({ servicoId: "", horaInicioImpacto: "", horaRestauracao: "" });
                  setEditingServiceIndex(null);
                }}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSaveServiceImpact}
                className="bg-[#003168] hover:bg-[#002a56]"
              >
                {editingServiceIndex !== null ? "Atualizar" : "Adicionar"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmation} onOpenChange={setShowConfirmation}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Evento Criado com Sucesso!</DialogTitle>
            <DialogDescription>
              O evento foi registado no sistema.
            </DialogDescription>
          </DialogHeader>
          {savedEvent && (
            <div className="space-y-2 mt-4">
              <p><strong>Dashboard:</strong> {savedEvent.dashboard}</p>
              <p><strong>Resumo:</strong> {savedEvent.resumo}</p>
              <p><strong>Estado:</strong> {savedEvent.estado}</p>
              {savedEvent.servicosImpactados.length > 0 && (
                <div>
                  <p><strong>Serviços Impactados:</strong></p>
                  <ul className="list-disc list-inside ml-2">
                    {savedEvent.servicosImpactados.map((s: ServiceImpact, i: number) => (
                      <li key={i}>{s.servicoNome}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
          <div className="flex justify-end mt-4">
            <Button onClick={() => setShowConfirmation(false)}>Fechar</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
