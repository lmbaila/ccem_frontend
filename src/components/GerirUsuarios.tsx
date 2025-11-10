/**
 * Componente de Gestão de Usuários
 * IMPORTANTE: Acesso exclusivo para ADMIN
 * - Protegido no App.tsx com <AdminOnly>
 * - Menu visível apenas para ADMIN
 * - Todas as operações (criar/editar/deletar) verificam isAdmin
 */
import { useState, useEffect } from "react";
import { User } from "../types";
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
import { Plus, Edit, Trash2, Search, Users, Loader2, ChevronLeft, ChevronRight, Lock, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner@2.0.3";
import usersService from "../services/users.service";
import { useAuth } from "../hooks/useAuth";

export function GerirUsuarios() {
  const { user: currentUser } = useAuth();
  const isAdmin = currentUser?.role === 'ADMIN';
  
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("todos");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    firstname: "",
    lastname: "",
    email: "",
    password: "",
    role: "VIEWER" as "ADMIN" | "COMMANDCENTRE" | "VIEWER",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Server-side pagination states
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const itemsPerPage = 10;

  // Load users from API with pagination
  const loadUsers = async (page: number = 1, search: string = "", role?: string) => {
    setLoading(true);
    try {
      const response = await usersService.getAllPaginated({
        page,
        limit: itemsPerPage,
        search: search || undefined,
        role: role && role !== "todos" ? role as any : undefined,
      });
      
      setUsers(response.data);
      setCurrentPage(response.page);
      setTotalPages(response.totalPages);
      setTotal(response.total);
    } catch (error) {
      console.error("Erro ao carregar usuários:", error);
      // Não mostrar toast de erro, pois o serviço já retorna dados mock
      setUsers([]);
      setTotal(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  // Load on mount and when filters change
  useEffect(() => {
    const timer = setTimeout(() => {
      loadUsers(1, searchTerm, roleFilter);
    }, 300); // Debounce search

    return () => clearTimeout(timer);
  }, [searchTerm, roleFilter]);

  const getRoleBadge = (role: string) => {
    const roles: Record<string, { label: string; color: string }> = {
      ADMIN: { label: "Administrador", color: "bg-red-100 text-red-800" },
      COMMANDCENTRE: { label: "Command Centre", color: "bg-blue-100 text-blue-800" },
      VIEWER: { label: "Visualizador", color: "bg-gray-100 text-gray-800" },
    };
    
    const roleInfo = roles[role] || { label: role, color: "bg-gray-100 text-gray-800" };
    return (
      <Badge className={`${roleInfo.color} hover:${roleInfo.color}`}>
        {roleInfo.label}
      </Badge>
    );
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.username.trim()) {
      newErrors.username = "Username é obrigatório";
    }
    if (!formData.firstname.trim()) {
      newErrors.firstname = "Nome é obrigatório";
    }
    if (!formData.lastname.trim()) {
      newErrors.lastname = "Apelido é obrigatório";
    }
    if (!formData.email.trim()) {
      newErrors.email = "Email é obrigatório";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Email inválido";
    }
    
    // Password é obrigatório apenas na criação
    if (!editingUser && !formData.password) {
      newErrors.password = "Password é obrigatória";
    } else if (formData.password && formData.password.length < 6) {
      newErrors.password = "Password deve ter no mínimo 6 caracteres";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleOpenDialog = (user?: User) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        username: user.username,
        firstname: user.firstname,
        lastname: user.lastname,
        email: user.email,
        password: "",
        role: user.role,
      });
    } else {
      setEditingUser(null);
      setFormData({ 
        username: "",
        firstname: "",
        lastname: "",
        email: "",
        password: "",
        role: "VIEWER",
      });
    }
    setErrors({});
    setShowPassword(false);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingUser(null);
    setFormData({ 
      username: "",
      firstname: "",
      lastname: "",
      email: "",
      password: "",
      role: "VIEWER",
    });
    setErrors({});
    setShowPassword(false);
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
      if (editingUser) {
        // Se não digitou password, não envia no payload
        const updateData: any = {
          username: formData.username,
          firstname: formData.firstname,
          lastname: formData.lastname,
          email: formData.email,
          role: formData.role,
        };
        
        if (formData.password) {
          updateData.password = formData.password;
        }
        
        await usersService.update(editingUser.id, updateData);
        toast.success("Usuário atualizado com sucesso!");
      } else {
        const newUser = await usersService.create(formData);
        // Verificar se é mock (offline) ou dados reais da API
        if (newUser.id.startsWith('mock-')) {
          toast.warning("Usuário criado localmente (servidor offline)");
        } else {
          toast.success("Usuário criado com sucesso!");
        }
      }

      handleCloseDialog();
      loadUsers(currentPage, searchTerm, roleFilter);
    } catch (error: any) {
      console.error("Erro ao salvar usuário:", error);
      const errorMessage = error.message || "Erro ao salvar usuário";
      toast.error(errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenDeleteDialog = (id: string) => {
    // Não permitir deletar a si mesmo
    if (currentUser && currentUser.id === id) {
      toast.error("Você não pode eliminar a sua própria conta");
      return;
    }
    setDeletingUserId(id);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!isAdmin) {
      toast.error("Apenas administradores podem realizar esta ação");
      setIsDeleteDialogOpen(false);
      return;
    }

    if (deletingUserId) {
      setIsDeleting(true);
      try {
        await usersService.delete(deletingUserId);
        toast.success("Usuário eliminado com sucesso!");
        setIsDeleteDialogOpen(false);
        setDeletingUserId(null);
        loadUsers(currentPage, searchTerm, roleFilter);
      } catch (error: any) {
        console.error("Erro ao eliminar usuário:", error);
        const errorMessage = error.message || "Erro ao eliminar usuário";
        toast.error(errorMessage);
      } finally {
        setIsDeleting(false);
      }
    }
  };

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      loadUsers(page, searchTerm, roleFilter);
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
          <h1 className="text-gray-900 mb-2">Gestão de Usuários</h1>
          <p className="text-gray-600">
            {total} usuário(s) encontrado(s)
          </p>
        </div>
        <Button
          onClick={() => handleOpenDialog()}
          className="bg-[#003168] hover:bg-[#002a56] shadow-md"
          size="lg"
          disabled={!isAdmin}
          title={!isAdmin ? "Apenas administradores podem criar usuários" : ""}
        >
          {!isAdmin ? (
            <Lock className="h-4 w-4 mr-2" />
          ) : (
            <Plus className="h-4 w-4 mr-2" />
          )}
          Novo Usuário
        </Button>
      </div>

      {/* Admin Warning */}
      {!isAdmin && (
        <Card className="p-4 bg-amber-50 border-amber-200">
          <div className="flex items-start gap-3">
            <Lock className="h-5 w-5 text-amber-600 mt-0.5" />
            <div>
              <p className="text-amber-900">
                <strong>Acesso Limitado:</strong> Apenas administradores podem criar, editar ou eliminar usuários.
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
              placeholder="Pesquisar por username, nome ou email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Filtrar por role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os Roles</SelectItem>
              <SelectItem value="ADMIN">Administrador</SelectItem>
              <SelectItem value="COMMANDCENTRE">Command Centre</SelectItem>
              <SelectItem value="VIEWER">Visualizador</SelectItem>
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
                <TableHead>Username</TableHead>
                <TableHead>Nome Completo</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="h-5 w-5 animate-spin text-[#003168]" />
                      <span className="text-gray-500">A carregar usuários...</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                    Nenhum usuário encontrado
                  </TableCell>
                </TableRow>
              ) : (
                users.map((user) => (
                  <TableRow key={user.id} className="hover:bg-gray-50">
                    <TableCell className="font-medium">{user.username}</TableCell>
                    <TableCell>{`${user.firstname} ${user.lastname}`}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>{getRoleBadge(user.role)}</TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenDialog(user)}
                          className="hover:bg-[#003168]/10"
                          disabled={!isAdmin}
                          title={!isAdmin ? "Apenas administradores podem editar" : ""}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenDeleteDialog(user.id)}
                          className="hover:bg-red-100 hover:text-red-600"
                          disabled={!isAdmin || currentUser?.id === user.id}
                          title={
                            !isAdmin 
                              ? "Apenas administradores podem eliminar" 
                              : currentUser?.id === user.id 
                                ? "Não pode eliminar a sua própria conta"
                                : ""
                          }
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
              {editingUser ? "Editar Usuário" : "Novo Usuário"}
            </DialogTitle>
            <DialogDescription>
              {editingUser
                ? "Atualize as informações do usuário"
                : "Preencha os dados do novo usuário"}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div>
              <Label htmlFor="username">
                Username <span className="text-red-500">*</span>
              </Label>
              <Input
                id="username"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                className={`mt-1.5 ${errors.username ? "border-red-500" : ""}`}
                placeholder="Ex: a830919"
              />
              {errors.username && <p className="text-red-500 mt-1">{errors.username}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstname">
                  Nome <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="firstname"
                  value={formData.firstname}
                  onChange={(e) => setFormData({ ...formData, firstname: e.target.value })}
                  className={`mt-1.5 ${errors.firstname ? "border-red-500" : ""}`}
                />
                {errors.firstname && <p className="text-red-500 mt-1">{errors.firstname}</p>}
              </div>

              <div>
                <Label htmlFor="lastname">
                  Apelido <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="lastname"
                  value={formData.lastname}
                  onChange={(e) => setFormData({ ...formData, lastname: e.target.value })}
                  className={`mt-1.5 ${errors.lastname ? "border-red-500" : ""}`}
                />
                {errors.lastname && <p className="text-red-500 mt-1">{errors.lastname}</p>}
              </div>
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
              <Label htmlFor="password">
                Password {!editingUser && <span className="text-red-500">*</span>}
                {editingUser && <span className="text-gray-500"> (deixe vazio para não alterar)</span>}
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className={`mt-1.5 pr-10 ${errors.password ? "border-red-500" : ""}`}
                  placeholder="Mínimo 6 caracteres"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 mt-1">{errors.password}</p>}
            </div>

            <div>
              <Label htmlFor="role">
                Role <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.role}
                onValueChange={(value) => setFormData({ ...formData, role: value as any })}
              >
                <SelectTrigger className="mt-1.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ADMIN">Administrador</SelectItem>
                  <SelectItem value="COMMANDCENTRE">Command Centre</SelectItem>
                  <SelectItem value="VIEWER">Visualizador</SelectItem>
                </SelectContent>
              </Select>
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
                  <>{editingUser ? "Atualizar" : "Criar"}</>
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
              Tem a certeza que deseja eliminar este usuário? Esta ação não pode ser revertida.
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
