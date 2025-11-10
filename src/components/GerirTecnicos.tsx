import { useState, useEffect } from "react";
import { Technician, Team } from "../types";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "./ui/alert-dialog";
import { 
  Pagination, 
  PaginationContent, 
  PaginationItem, 
  PaginationLink, 
  PaginationNext, 
  PaginationPrevious,
  PaginationEllipsis 
} from "./ui/pagination";
import { Badge } from "./ui/badge";
import { Plus, Edit, Trash2, Search, Users, Loader2, ChevronLeft, ChevronRight, Lock } from "lucide-react";
import { toast } from "sonner@2.0.3";
import tecnicosService from "../services/tecnicos.service";
import equipasService from "../services/equipas.service";
import { useAuth } from "../hooks/useAuth";

export function GerirTecnicos() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  
  const [teams, setTeams] = useState<Team[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [teamFilter, setTeamFilter] = useState("todos");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingTechnician, setEditingTechnician] = useState<Technician | null>(null);
  const [deletingTechnicianId, setDeletingTechnicianId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    nome: "",
    codigo: "",
    email: "",
    equipaId: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Server-side pagination states
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const itemsPerPage = 10;

  // Load teams
  useEffect(() => {
    loadTeams();
  }, []);

  const loadTeams = async () => {
    try {
      const teamsData = await equipasService.getAllSimple();
      setTeams(teamsData);
    } catch (error) {
      console.error("Erro ao carregar equipas:", error);
    }
  };

  // Load technicians from API with pagination
  const loadTechnicians = async (page: number = 1, search: string = "") => {
    setLoading(true);
    try {
      const response = await tecnicosService.getAllPaginated({
        page,
        limit: itemsPerPage,
        search: search || undefined,
      });
      
      setTechnicians(response.data);
      setCurrentPage(response.page);
      setTotalPages(response.totalPages);
      setTotal(response.total);
    } catch (error) {
      console.error("Erro ao carregar técnicos:", error);
      toast.error("Erro ao carregar técnicos");
    } finally {
      setLoading(false);
    }
  };

  // Load on mount and when filters change
  useEffect(() => {
    const timer = setTimeout(() => {
      loadTechnicians(1, searchTerm);
    }, 300); // Debounce search

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const getTeamById = (teamId: string) => {
    return teams.find((t) => t.id === teamId);
  };

  // Client-side team filtering
  const filteredTechnicians = teamFilter === "todos" 
    ? technicians 
    : technicians.filter(tech => tech.equipaId === teamFilter);

  const getTeamBadge = (teamId: string, teamName?: string) => {
    const team = getTeamById(teamId);
    const displayName = teamName || team?.nome || "N/A";

    const colors: Record<string, string> = {
      "1": "bg-blue-100 text-blue-800",
      "2": "bg-green-100 text-green-800",
      "3": "bg-purple-100 text-purple-800",
      "4": "bg-orange-100 text-orange-800",
    };
    const color = colors[teamId] || "bg-gray-100 text-gray-800";
    return (
      <Badge className={`${color} hover:${color}`}>
        {displayName}
      </Badge>
    );
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.nome.trim()) {
      newErrors.nome = "Nome é obrigatório";
    }
    if (!formData.email.trim()) {
      newErrors.email = "Email é obrigatório";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Email inválido";
    }
    if (!formData.equipaId) {
      newErrors.equipaId = "Equipa é obrigatória";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleOpenDialog = (technician?: Technician) => {
    if (technician) {
      setEditingTechnician(technician);
      setFormData({
        nome: technician.nome,
        codigo: technician.codigo || "",
        email: technician.email,
        equipaId: technician.equipaId,
      });
    } else {
      setEditingTechnician(null);
      setFormData({ 
        nome: "", 
        codigo: "",
        email: "", 
        equipaId: teams.length > 0 ? teams[0].id : "" 
      });
    }
    setErrors({});
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingTechnician(null);
    setFormData({ nome: "", codigo: "", email: "", equipaId: "" });
    setErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Por favor, preencha todos os campos corretamente");
      return;
    }

    if (!isAdmin) {
      toast.error("Apenas administradores podem realizar esta ação");
      return;
    }

    setIsSaving(true);
    try {
      if (editingTechnician) {
        await tecnicosService.update(editingTechnician.id, formData);
        toast.success("Técnico atualizado com sucesso!");
      } else {
        await tecnicosService.create(formData);
        toast.success("Técnico criado com sucesso!");
      }

      handleCloseDialog();
      // Reload to show updated data
      loadTechnicians(currentPage, searchTerm);
    } catch (error: any) {
      console.error("Erro ao salvar técnico:", error);
      const errorMessage = error.message || "Erro ao salvar técnico";
      toast.error(errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenDeleteDialog = (id: string) => {
    setDeletingTechnicianId(id);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!isAdmin) {
      toast.error("Apenas administradores podem realizar esta ação");
      setIsDeleteDialogOpen(false);
      return;
    }

    if (deletingTechnicianId) {
      setIsDeleting(true);
      try {
        await tecnicosService.delete(deletingTechnicianId);
        toast.success("Técnico eliminado com sucesso!");
        setIsDeleteDialogOpen(false);
        setDeletingTechnicianId(null);
        // Reload to show updated data
        loadTechnicians(currentPage, searchTerm);
      } catch (error: any) {
        console.error("Erro ao eliminar técnico:", error);
        const errorMessage = error.message || "Erro ao eliminar técnico";
        toast.error(errorMessage);
      } finally {
        setIsDeleting(false);
      }
    }
  };

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      loadTechnicians(page, searchTerm);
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

    if (startPage > 1) {
      items.push(
        <PaginationItem key="1">
          <PaginationLink onClick={() => goToPage(1)}>1</PaginationLink>
        </PaginationItem>
      );
      if (startPage > 2) {
        items.push(
          <PaginationItem key="ellipsis-start">
            <PaginationEllipsis />
          </PaginationItem>
        );
      }
    }

    for (let i = startPage; i <= endPage; i++) {
      items.push(
        <PaginationItem key={i}>
          <PaginationLink 
            onClick={() => goToPage(i)}
            isActive={i === currentPage}
          >
            {i}
          </PaginationLink>
        </PaginationItem>
      );
    }

    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        items.push(
          <PaginationItem key="ellipsis-end">
            <PaginationEllipsis />
          </PaginationItem>
        );
      }
      items.push(
        <PaginationItem key={totalPages}>
          <PaginationLink onClick={() => goToPage(totalPages)}>{totalPages}</PaginationLink>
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
          <h1 className="text-gray-900 mb-2">Gestão de Técnicos</h1>
          <p className="text-gray-600">
            {total} técnico(s) encontrado(s)
          </p>
        </div>
        <Button
          onClick={() => handleOpenDialog()}
          className="bg-[#003168] hover:bg-[#002a56] shadow-md"
          size="lg"
          disabled={!isAdmin}
          title={!isAdmin ? "Apenas administradores podem criar técnicos" : ""}
        >
          {!isAdmin ? (
            <Lock className="h-4 w-4 mr-2" />
          ) : (
            <Plus className="h-4 w-4 mr-2" />
          )}
          Novo Técnico
        </Button>
      </div>

      {/* Admin Warning */}
      {!isAdmin && (
        <Card className="p-4 bg-amber-50 border-amber-200">
          <div className="flex items-start gap-3">
            <Lock className="h-5 w-5 text-amber-600 mt-0.5" />
            <div>
              <p className="text-amber-900">
                <strong>Acesso Limitado:</strong> Apenas administradores podem criar, editar ou eliminar técnicos.
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Filters */}
      <Card className="p-4 shadow-md">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Pesquisar por nome, email ou código..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <Select value={teamFilter} onValueChange={setTeamFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Filtrar por equipa" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todas as Equipas</SelectItem>
              {teams.map((team) => (
                <SelectItem key={team.id} value={team.id}>
                  {team.nome}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Table */}
      <Card className="shadow-md">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Código</TableHead>
                <TableHead>Nome</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Equipa</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="h-5 w-5 animate-spin text-[#003168]" />
                      <span className="text-gray-500">A carregar técnicos...</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : filteredTechnicians.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                    Nenhum técnico encontrado
                  </TableCell>
                </TableRow>
              ) : (
                filteredTechnicians.map((tech) => (
                  <TableRow key={tech.id} className="hover:bg-gray-50">
                    <TableCell className="font-medium">
                      {tech.codigo || "—"}
                    </TableCell>
                    <TableCell className="font-medium">{tech.nome}</TableCell>
                    <TableCell>{tech.email}</TableCell>
                    <TableCell>{getTeamBadge(tech.equipaId, tech.equipaNome)}</TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenDialog(tech)}
                          className="hover:bg-[#003168]/10"
                          disabled={!isAdmin}
                          title={!isAdmin ? "Apenas administradores podem editar" : ""}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenDeleteDialog(tech.id)}
                          className="hover:bg-red-100 hover:text-red-600"
                          disabled={!isAdmin}
                          title={!isAdmin ? "Apenas administradores podem eliminar" : ""}
                        >
                          <Trash2 className="h-4 w-4" />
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
      {totalPages > 1 && !loading && (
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

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={handleCloseDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingTechnician ? "Editar Técnico" : "Novo Técnico"}
            </DialogTitle>
            <DialogDescription>
              {editingTechnician
                ? "Atualize as informações do técnico"
                : "Preencha os dados do novo técnico"}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div>
              <Label htmlFor="nome">
                Nome <span className="text-red-500">*</span>
              </Label>
              <Input
                id="nome"
                value={formData.nome}
                onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                className={`mt-1.5 ${errors.nome ? "border-red-500" : ""}`}
              />
              {errors.nome && <p className="text-red-500 mt-1">{errors.nome}</p>}
            </div>

            <div>
              <Label htmlFor="codigo">Código (Opcional)</Label>
              <Input
                id="codigo"
                value={formData.codigo}
                onChange={(e) => setFormData({ ...formData, codigo: e.target.value })}
                placeholder="Ex: T001"
                className="mt-1.5"
              />
            </div>

            <div>
              <Label htmlFor="email">
                Email <span className="text-red-500">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className={`mt-1.5 ${errors.email ? "border-red-500" : ""}`}
              />
              {errors.email && <p className="text-red-500 mt-1">{errors.email}</p>}
            </div>

            <div>
              <Label htmlFor="equipaId">
                Equipa <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.equipaId}
                onValueChange={(value) => setFormData({ ...formData, equipaId: value })}
              >
                <SelectTrigger className={`mt-1.5 ${errors.equipaId ? "border-red-500" : ""}`}>
                  <SelectValue placeholder="Selecionar equipa..." />
                </SelectTrigger>
                <SelectContent>
                  {teams.map((team) => (
                    <SelectItem key={team.id} value={team.id}>
                      {team.nome}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.equipaId && <p className="text-red-500 mt-1">{errors.equipaId}</p>}
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={handleCloseDialog} disabled={isSaving}>
                Cancelar
              </Button>
              <Button type="submit" className="bg-[#003168] hover:bg-[#002a56]" disabled={isSaving}>
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    A guardar...
                  </>
                ) : (
                  <>{editingTechnician ? "Atualizar" : "Criar"}</>
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Eliminação</AlertDialogTitle>
            <AlertDialogDescription>
              Tem a certeza que deseja eliminar este técnico? Esta ação não pode ser revertida.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-red-600 hover:bg-red-700"
              disabled={isDeleting}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  A eliminar...
                </>
              ) : (
                "Eliminar"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
