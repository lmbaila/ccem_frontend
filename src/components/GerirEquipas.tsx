import { useState, useEffect } from "react";
import { Team } from "../types";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "./ui/alert-dialog";
import { 
  Pagination, 
  PaginationContent, 
  PaginationItem, 
  PaginationLink, 
  PaginationNext, 
  PaginationPrevious 
} from "./ui/pagination";
import { Plus, Edit, Trash2, Search, Users, Loader2 } from "lucide-react";
import { toast } from "sonner@2.0.3";
import { formatDate } from "../utils/dateFormatter";
import equipasService from "../services/equipas.service";

export function GerirEquipas() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [metrics, setMetrics] = useState<any>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [deletingTeamId, setDeletingTeamId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    nome: "",
    descricao: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const limit = 10;

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(1); // Reset para primeira página ao pesquisar
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Carregar equipas
  useEffect(() => {
    loadTeams();
  }, [currentPage, debouncedSearch]);

  const loadTeams = async () => {
    setLoading(true);
    try {
      const response = await equipasService.getAll({
        page: currentPage,
        limit,
        search: debouncedSearch || undefined,
      });
      
      setTeams(response.data);
      setTotal(response.total);
      setTotalPages(response.totalPages);
      setMetrics(response.metrics);
    } catch (error: any) {
      console.error('Erro ao carregar equipas:', error);
      toast.error('Erro ao carregar equipas');
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.nome.trim()) {
      newErrors.nome = "Nome é obrigatório";
    }
    if (!formData.descricao.trim()) {
      newErrors.descricao = "Descrição é obrigatória";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleOpenDialog = (team?: Team) => {
    if (team) {
      setEditingTeam(team);
      setFormData({
        nome: team.nome,
        descricao: team.descricao,
      });
    } else {
      setEditingTeam(null);
      setFormData({ nome: "", descricao: "" });
    }
    setErrors({});
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingTeam(null);
    setFormData({ nome: "", descricao: "" });
    setErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Por favor, preencha todos os campos obrigatórios");
      return;
    }

    setIsSaving(true);
    try {
      if (editingTeam) {
        await equipasService.update(editingTeam.id, formData);
        toast.success("Equipa atualizada com sucesso!");
      } else {
        await equipasService.create(formData);
        toast.success("Equipa criada com sucesso!");
      }
      
      handleCloseDialog();
      loadTeams(); // Recarregar lista
    } catch (error: any) {
      console.error('Erro ao salvar equipa:', error);
      toast.error('Erro ao salvar equipa');
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenDeleteDialog = (id: string, memberCount: number) => {
    if (memberCount > 0) {
      toast.error(`Não é possível eliminar esta equipa porque tem ${memberCount} técnico(s) alocado(s).`);
      return;
    }
    setDeletingTeamId(id);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (deletingTeamId) {
      setIsDeleting(true);
      try {
        await equipasService.delete(deletingTeamId);
        toast.success("Equipa eliminada com sucesso!");
        setIsDeleteDialogOpen(false);
        setDeletingTeamId(null);
        loadTeams(); // Recarregar lista
      } catch (error: any) {
        console.error('Erro ao eliminar equipa:', error);
        toast.error('Erro ao eliminar equipa');
      } finally {
        setIsDeleting(false);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-gray-900 mb-2">Gestão de Equipas</h1>
          <p className="text-gray-600">
            {total} equipa(s) encontrada(s)
          </p>
        </div>
        <Button
          onClick={() => handleOpenDialog()}
          className="bg-[#003168] hover:bg-[#002a56] shadow-md"
          size="lg"
        >
          <Plus className="h-4 w-4 mr-2" />
          Nova Equipa
        </Button>
      </div>

      {/* Statistics Cards */}
      {metrics && metrics.totalTeams !== undefined && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-4 shadow-md hover:shadow-lg transition-shadow border-l-4 border-l-[#003168]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 mb-1">Total de Equipas</p>
                <p className="text-gray-900">{metrics.totalTeams || 0}</p>
              </div>
              <div className="w-10 h-10 bg-[#003168]/10 rounded-full flex items-center justify-center">
                <Users className="h-5 w-5 text-[#003168]" />
              </div>
            </div>
          </Card>

          <Card className="p-4 shadow-md hover:shadow-lg transition-shadow border-l-4 border-l-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 mb-1">Total de Técnicos</p>
                <p className="text-gray-900">{metrics.totalTechnicians || 0}</p>
              </div>
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <Users className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </Card>

          <Card className="p-4 shadow-md hover:shadow-lg transition-shadow border-l-4 border-l-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 mb-1">Média por Equipa</p>
                <p className="text-gray-900">
                  {(metrics.avgTechniciansPerTeam || 0).toFixed(1)}
                </p>
              </div>
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </Card>

          <Card className="p-4 shadow-md hover:shadow-lg transition-shadow border-l-4 border-l-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 mb-1">Maior Equipa</p>
                <p className="text-gray-900">
                  {metrics.largestTeam?.totalTechnicians || 0} técnicos
                </p>
                <p className="text-gray-500 mt-1">
                  {metrics.largestTeam?.name || 'N/A'}
                </p>
              </div>
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                <Users className="h-5 w-5 text-purple-600" />
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Search */}
      <Card className="p-4 shadow-md">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Pesquisar equipas..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </Card>

      {/* Table */}
      <Card className="shadow-md">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Técnicos</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-12">
                    <div className="flex items-center justify-center">
                      <Loader2 className="h-6 w-6 animate-spin text-[#003168]" />
                      <span className="ml-2 text-gray-500">A carregar equipas...</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : teams.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-8 text-gray-500">
                    Nenhuma equipa encontrada
                  </TableCell>
                </TableRow>
              ) : (
                teams.map((team) => (
                  <TableRow key={team.id} className="hover:bg-gray-50">
                    <TableCell className="font-medium">{team.nome}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-[#003168]/10 rounded-full flex items-center justify-center">
                          <Users className="h-4 w-4 text-[#003168]" />
                        </div>
                        <span className="text-gray-700">{team.totalTechnicians || 0}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenDialog(team)}
                          className="hover:bg-[#003168]/10"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenDeleteDialog(team.id, team.totalTechnicians || 0)}
                          className="hover:bg-red-50 text-red-600"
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

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={handleCloseDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingTeam ? "Editar Equipa" : "Nova Equipa"}
            </DialogTitle>
            <DialogDescription>
              {editingTeam
                ? "Atualize as informações da equipa."
                : "Preencha os dados da nova equipa."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div>
              <Label htmlFor="nome">
                Nome da Equipa <span className="text-red-500">*</span>
              </Label>
              <Input
                id="nome"
                value={formData.nome}
                onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                placeholder="Ex: Application Support"
                className={`mt-1.5 ${errors.nome ? "border-red-500" : ""}`}
              />
              {errors.nome && (
                <p className="text-red-500 mt-1">{errors.nome}</p>
              )}
            </div>

            <div>
              <Label htmlFor="descricao">
                Descrição <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="descricao"
                value={formData.descricao}
                onChange={(e) =>
                  setFormData({ ...formData, descricao: e.target.value })
                }
                placeholder="Breve descrição da equipa e suas responsabilidades"
                rows={4}
                className={`mt-1.5 ${errors.descricao ? "border-red-500" : ""}`}
              />
              {errors.descricao && (
                <p className="text-red-500 mt-1">{errors.descricao}</p>
              )}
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
                  <>{editingTeam ? "Atualizar" : "Criar"} Equipa</>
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
              Tem a certeza que deseja eliminar esta equipa? Esta ação não pode ser
              desfeita.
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

      {/* Pagination */}
      {totalPages > 1 && (
        <Pagination className="mt-4">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                onClick={() => currentPage > 1 && setCurrentPage(currentPage - 1)}
                className={`hover:bg-[#003168]/10 cursor-pointer ${currentPage === 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
              />
            </PaginationItem>
            {Array.from({ length: totalPages }, (_, index) => (
              <PaginationItem key={index}>
                <PaginationLink
                  onClick={() => setCurrentPage(index + 1)}
                  isActive={currentPage === index + 1}
                  className="hover:bg-[#003168]/10 cursor-pointer"
                >
                  {index + 1}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext
                onClick={() => currentPage < totalPages && setCurrentPage(currentPage + 1)}
                className={`hover:bg-[#003168]/10 cursor-pointer ${currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : ''}`}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
}