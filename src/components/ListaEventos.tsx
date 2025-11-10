import { useState, useEffect } from "react";
import { Event, EventsFilterParams, ApiEventStatus, ApiEventPriority } from "../types";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Badge } from "./ui/badge";
import { 
  Pagination, 
  PaginationContent, 
  PaginationItem, 
  PaginationLink, 
  PaginationNext, 
  PaginationPrevious 
} from "./ui/pagination";
import { Search, Eye, Edit, MessageSquarePlus, ChevronLeft, ChevronRight, Plus, Loader2 } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { formatDate } from "../utils/dateFormatter";
import eventsService from "../services/events.service";
import { toast } from "sonner@2.0.3";

interface ListaEventosProps {
  onNavigate: (page: string, eventId?: string) => void;
  onEdit: (eventId: string) => void;
  onAddFeedback: (eventId: string) => void;
}

export function ListaEventos({ onNavigate, onEdit, onAddFeedback }: ListaEventosProps) {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("todos");
  const [priorityFilter, setPriorityFilter] = useState<string>("todas");
  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");
  
  // Paginação do servidor
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [limit] = useState(10);

  // Debounce para pesquisa
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Carregar eventos da API
  const loadEvents = async () => {
    setLoading(true);
    try {
      const params: EventsFilterParams = {
        page: currentPage,
        limit: limit,
      };

      // Adicionar filtros se definidos
      if (debouncedSearch) {
        params.search = debouncedSearch;
      }

      if (statusFilter !== "todos") {
        params.status = statusFilter as ApiEventStatus;
      }

      if (priorityFilter !== "todas") {
        params.priority = priorityFilter as ApiEventPriority;
      }

      if (dataInicio) {
        // Converter data local para ISO (UTC)
        const startDate = new Date(dataInicio);
        startDate.setHours(0, 0, 0, 0);
        params.startDate = startDate.toISOString();
      }

      if (dataFim) {
        // Converter data local para ISO (UTC)
        const endDate = new Date(dataFim);
        endDate.setHours(23, 59, 59, 999);
        params.endDate = endDate.toISOString();
      }

      const response = await eventsService.getAll(params);
      setEvents(response.data);
      setTotalPages(response.totalPages);
      setTotal(response.total);
    } catch (error: any) {
      // Mensagem de erro mais específica
      if (error.code === 'ECONNABORTED') {
        toast.error('Timeout ao carregar eventos. Verifique sua conexão.');
      } else if (error.message === 'Network Error') {
        toast.warning('Sem conexão com o servidor. Usando dados locais.');
      } else {
        // Erro inesperado - apenas para erros que não são de conexão
        toast.error('Erro ao carregar eventos');
      }
      
      // Limpar lista em caso de erro
      setEvents([]);
      setTotalPages(0);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  // Recarregar quando filtros mudarem
  useEffect(() => {
    loadEvents();
  }, [currentPage, debouncedSearch, statusFilter, priorityFilter, dataInicio, dataFim]);

  // Reset para página 1 quando filtros mudarem
  useEffect(() => {
    if (currentPage !== 1) {
      setCurrentPage(1);
    }
  }, [debouncedSearch, statusFilter, priorityFilter, dataInicio, dataFim]);

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: "default" | "secondary" | "destructive" | "outline", className: string }> = {
      Aberto: { variant: "destructive", className: "bg-red-100 text-red-800 hover:bg-red-100" },
      "Em Progresso": { variant: "default", className: "bg-blue-100 text-blue-800 hover:bg-blue-100" },
      Resolvido: { variant: "secondary", className: "bg-green-100 text-green-800 hover:bg-green-100" },
      Encerrado: { variant: "outline", className: "bg-gray-100 text-gray-800 hover:bg-gray-100" },
    };
    const config = variants[status] || variants.Aberto;
    return <Badge variant={config.variant} className={config.className}>{status}</Badge>;
  };

  const getPriorityBadge = (priority?: string) => {
    if (!priority) return null;
    
    const variants: Record<string, { className: string, label: string }> = {
      LOW: { className: "bg-gray-100 text-gray-800", label: "Baixa" },
      MEDIUM: { className: "bg-yellow-100 text-yellow-800", label: "Média" },
      HIGH: { className: "bg-orange-100 text-orange-800", label: "Alta" },
      CRITICAL: { className: "bg-red-100 text-red-800", label: "Crítica" },
    };
    const config = variants[priority] || variants.LOW;
    return <Badge className={config.className}>{config.label}</Badge>;
  };

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const renderPaginationItems = () => {
    const items = [];
    const maxVisible = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);

    if (endPage - startPage < maxVisible - 1) {
      startPage = Math.max(1, endPage - maxVisible + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      items.push(
        <PaginationItem key={i}>
          <PaginationLink
            onClick={() => goToPage(i)}
            className={currentPage === i ? "bg-[#003168] text-white hover:bg-[#003168] hover:text-white" : ""}
          >
            {i}
          </PaginationLink>
        </PaginationItem>
      );
    }

    return items;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-gray-900 mb-2">Lista de Eventos</h1>
          <p className="text-gray-600">
            {total} evento(s) encontrado(s)
          </p>
        </div>
        <Button
          onClick={() => onNavigate("novo-evento")}
          className="bg-[#003168] hover:bg-[#002a56] shadow-md"
          size="lg"
        >
          <Plus className="h-4 w-4 mr-2" />
          Novo Evento
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-4 shadow-md">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="relative md:col-span-2 lg:col-span-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Pesquisar por código, resumo, descrição ou ticket..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Filtrar por estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os Estados</SelectItem>
              <SelectItem value="PENDING">Aberto</SelectItem>
              <SelectItem value="IN_PROGRESS">Em Progresso</SelectItem>
              <SelectItem value="COMPLETED">Resolvido</SelectItem>
            </SelectContent>
          </Select>

          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Filtrar por prioridade" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas as Prioridades</SelectItem>
              <SelectItem value="LOW">Baixa</SelectItem>
              <SelectItem value="MEDIUM">Média</SelectItem>
              <SelectItem value="HIGH">Alta</SelectItem>
              <SelectItem value="CRITICAL">Crítica</SelectItem>
            </SelectContent>
          </Select>

          <div>
            <Input
              type="date"
              placeholder="Data de Início"
              value={dataInicio}
              onChange={(e) => setDataInicio(e.target.value)}
            />
          </div>

          <div>
            <Input
              type="date"
              placeholder="Data de Fim"
              value={dataFim}
              onChange={(e) => setDataFim(e.target.value)}
            />
          </div>

          {(searchTerm || statusFilter !== "todos" || priorityFilter !== "todas" || dataInicio || dataFim) && (
            <div className="flex items-center">
              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm("");
                  setStatusFilter("todos");
                  setPriorityFilter("todas");
                  setDataInicio("");
                  setDataFim("");
                }}
              >
                Limpar Filtros
              </Button>
            </div>
          )}
        </div>
      </Card>

      {/* Table */}
      <Card className="shadow-md">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Código</TableHead>
                <TableHead>Resumo</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Prioridade</TableHead>
                <TableHead>Serviços</TableHead>
                <TableHead>Data de Criação</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="h-5 w-5 animate-spin text-[#003168]" />
                      <span className="text-gray-500">A carregar eventos...</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : events.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                    Nenhum evento encontrado
                  </TableCell>
                </TableRow>
              ) : (
                events.map((event) => (
                  <TableRow key={event.id} className="hover:bg-gray-50">
                    <TableCell className="font-medium">
                      {event.code}
                    </TableCell>
                    <TableCell className="max-w-xs">
                      <div className="truncate">{event.resumo}</div>
                    </TableCell>
                    <TableCell>{getStatusBadge(event.estado)}</TableCell>
                    <TableCell>{getPriorityBadge(event.prioridade)}</TableCell>
                    <TableCell>
                      <div className="max-w-xs truncate text-gray-600">
                        {event.servicosImpactados.map(s => s.servicoNome).join(", ") || "—"}
                      </div>
                    </TableCell>
                    <TableCell>
                      {formatDate(event.createdAt)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onNavigate("detalhes-evento", event.id)}
                          className="hover:bg-[#003168]/10"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onEdit(event.id)}
                          className="hover:bg-[#003168]/10"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onAddFeedback(event.id)}
                          className="hover:bg-[#003168]/10"
                        >
                          <MessageSquarePlus className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-gray-600">
            Página {currentPage} de {totalPages}
          </p>
          <Pagination>
            <PaginationContent>
              <PaginationPrevious
                onClick={() => goToPage(currentPage - 1)}
                className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
              >
                <ChevronLeft className="h-4 w-4" />
              </PaginationPrevious>
              
              {renderPaginationItems()}
              
              <PaginationNext
                onClick={() => goToPage(currentPage + 1)}
                className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
              >
                <ChevronRight className="h-4 w-4" />
              </PaginationNext>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  );
}
