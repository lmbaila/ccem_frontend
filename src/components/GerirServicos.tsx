import { useState, useEffect } from "react";
import { Service } from "../types";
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
import { Plus, Edit, Trash2, Search, Loader2, Lock } from "lucide-react";
import { toast } from "sonner@2.0.3";
import servicesService from "../services/services.service";
import { useAuth } from "../hooks/useAuth";

export function GerirServicos() {
  const { user } = useAuth();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [deletingServiceId, setDeletingServiceId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    nome: "",
    descricao: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const limit = 10;
  const isAdmin = user?.role === 'ADMIN';

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(1); // Reset para primeira página ao pesquisar
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Carregar serviços
  useEffect(() => {
    loadServices();
  }, [currentPage, debouncedSearch]);

  const loadServices = async () => {
    setLoading(true);
    try {
      const response = await servicesService.getAll({
        page: currentPage,
        limit,
        search: debouncedSearch || undefined,
      });
      
      setServices(response.data);
      setTotal(response.total);
      setTotalPages(response.totalPages);
    } catch (error: any) {
      console.error('Erro ao carregar serviços:', error);
      toast.error('Erro ao carregar serviços');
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

  const handleOpenDialog = (service?: Service) => {
    if (service) {
      setEditingService(service);
      setFormData({
        nome: service.nome,
        descricao: service.descricao || "",
      });
    } else {
      setEditingService(null);
      setFormData({ nome: "", descricao: "" });
    }
    setErrors({});
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingService(null);
    setFormData({ nome: "", descricao: "" });
    setErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Por favor, preencha todos os campos obrigatórios");
      return;
    }

    // Verificar se o usuário é ADMIN
    if (!isAdmin) {
      toast.error("Apenas administradores podem criar ou editar serviços");
      return;
    }

    setIsSaving(true);
    try {
      if (editingService) {
        await servicesService.update(editingService.id, formData);
        toast.success("Serviço atualizado com sucesso!");
      } else {
        await servicesService.create(formData);
        toast.success("Serviço criado com sucesso!");
      }
      
      handleCloseDialog();
      loadServices(); // Recarregar lista
    } catch (error: any) {
      console.error('Erro ao salvar serviço:', error);
      // Mostrar mensagem de erro específica
      const errorMessage = error.message || 'Erro ao salvar serviço';
      toast.error(errorMessage);
      
      // Se for erro de nome duplicado, destacar o campo
      if (errorMessage.includes('já existe')) {
        setErrors({ nome: errorMessage });
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenDeleteDialog = (id: string) => {
    setDeletingServiceId(id);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!isAdmin) {
      toast.error("Apenas administradores podem eliminar serviços");
      return;
    }

    if (deletingServiceId) {
      setIsDeleting(true);
      try {
        await servicesService.delete(deletingServiceId);
        toast.success("Serviço eliminado com sucesso!");
        setIsDeleteDialogOpen(false);
        setDeletingServiceId(null);
        loadServices(); // Recarregar lista
      } catch (error: any) {
        console.error('Erro ao eliminar serviço:', error);
        const errorMessage = error.message || 'Erro ao eliminar serviço';
        toast.error(errorMessage);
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
          <h1 className="text-gray-900 mb-2">Gestão de Serviços</h1>
          <p className="text-gray-600">
            {total} serviço(s) encontrado(s)
          </p>
        </div>
        <Button
          onClick={() => handleOpenDialog()}
          className="bg-[#003168] hover:bg-[#002a56] shadow-md"
          size="lg"
          disabled={!isAdmin}
          title={!isAdmin ? "Apenas administradores podem criar serviços" : ""}
        >
          {!isAdmin ? (
            <Lock className="h-4 w-4 mr-2" />
          ) : (
            <Plus className="h-4 w-4 mr-2" />
          )}
          Novo Serviço
        </Button>
      </div>

      {/* Admin Warning */}
      {!isAdmin && (
        <Card className="p-4 bg-amber-50 border-amber-200">
          <div className="flex items-start gap-3">
            <Lock className="h-5 w-5 text-amber-600 mt-0.5" />
            <div>
              <p className="text-amber-900">
                <strong>Acesso Limitado:</strong> Apenas administradores podem criar, editar ou eliminar serviços.
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Search */}
      <Card className="p-4 shadow-md">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Pesquisar serviços..."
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
                <TableHead>Descrição</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-8">
                    <div className="flex items-center justify-center gap-2 text-gray-500">
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span>Carregando serviços...</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : services.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-8 text-gray-500">
                    Nenhum serviço encontrado
                  </TableCell>
                </TableRow>
              ) : (
                services.map((service) => (
                  <TableRow key={service.id} className="hover:bg-gray-50">
                    <TableCell className="font-medium">{service.nome}</TableCell>
                    <TableCell className="max-w-md">
                      <div className="truncate text-gray-600">
                        {service.descricao || "-"}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenDialog(service)}
                          className="hover:bg-[#003168]/10"
                          disabled={!isAdmin}
                          title={!isAdmin ? "Apenas administradores podem editar" : ""}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenDeleteDialog(service.id)}
                          className="hover:bg-red-50 text-red-600"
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

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={handleCloseDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingService ? "Editar Serviço" : "Novo Serviço"}
            </DialogTitle>
            <DialogDescription>
              {editingService
                ? "Atualize as informações do serviço."
                : "Preencha os dados do novo serviço."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div>
              <Label htmlFor="nome">
                Nome do Serviço <span className="text-red-500">*</span>
              </Label>
              <Input
                id="nome"
                value={formData.nome}
                onChange={(e) => {
                  setFormData({ ...formData, nome: e.target.value });
                  if (errors.nome) {
                    setErrors({ ...errors, nome: "" });
                  }
                }}
                placeholder="Ex: Internet Banking"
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
                onChange={(e) => {
                  setFormData({ ...formData, descricao: e.target.value });
                  if (errors.descricao) {
                    setErrors({ ...errors, descricao: "" });
                  }
                }}
                placeholder="Breve descrição do serviço"
                rows={3}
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
                  <>{editingService ? "Atualizar" : "Criar"} Serviço</>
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
              Tem a certeza que deseja eliminar este serviço? Esta ação não pode ser desfeita.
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