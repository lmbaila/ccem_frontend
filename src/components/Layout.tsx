import { ReactNode, useState } from "react";
import { 
  LayoutDashboard, 
  Calendar, 
  Server, 
  Users, 
  UsersRound,
  FileText, 
  LogOut,
  Menu,
  X,
  Lock
} from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { ServerStatusBadge } from "./ServerStatusBadge";
import authService from "../services/auth.service";

interface LayoutProps {
  children: ReactNode;
  currentPage: string;
  onNavigate: (page: string) => void;
  onLogout?: () => void;
}

export function Layout({ children, currentPage, onNavigate, onLogout }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const user = authService.getCurrentUser();
  const isAdmin = user?.role === 'ADMIN';

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, adminOnly: false },
    { id: "eventos", label: "Eventos", icon: Calendar, adminOnly: false },
    { id: "servicos", label: "Serviços", icon: Server, adminOnly: true },
    { id: "equipas", label: "Equipas", icon: UsersRound, adminOnly: true },
    { id: "tecnicos", label: "Técnicos", icon: Users, adminOnly: true },
    { id: "usuarios", label: "Usuários", icon: Lock, adminOnly: true },
    { id: "relatorios", label: "Relatórios", icon: FileText, adminOnly: false },
  ];

  const handleLogout = () => {
    authService.logout();
    if (onLogout) {
      onLogout();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Topbar */}
      <header className="bg-white border-b border-gray-200 fixed top-0 left-0 right-0 z-30 h-16 shadow-sm">
        <div className="flex items-center justify-between h-full px-4 lg:px-6">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-[#003168] to-[#004080] rounded-lg flex items-center justify-center shadow-md">
                <span className="text-white">SB</span>
              </div>
              <div className="hidden sm:block">
                <p className="text-gray-900">Sistema de Eventos</p>
                <p className="text-gray-500">Standard Bank</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden md:block">
              <ServerStatusBadge />
            </div>
            <div className="text-right hidden sm:block">
              <p className="text-gray-900">{user?.firstname} {user?.lastname}</p>
              <p className="text-gray-500">{user?.role}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleLogout}
              className="text-gray-600 hover:text-gray-900"
              title="Sair"
            >
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Sidebar */}
      <aside
        className={`fixed top-16 left-0 bottom-0 w-64 bg-gradient-to-b from-[#003168] to-[#002550] text-white transition-transform duration-300 z-20 shadow-xl ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <nav className="p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            const isDisabled = item.adminOnly && !isAdmin;
            
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (!isDisabled) {
                    onNavigate(item.id);
                    setSidebarOpen(false);
                  }
                }}
                disabled={isDisabled}
                title={isDisabled ? "Apenas para administradores" : ""}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  isDisabled
                    ? "opacity-50 cursor-not-allowed text-white/50"
                    : isActive
                    ? "bg-white/20 text-white shadow-md"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="flex-1 text-left">{item.label}</span>
                {isDisabled && <Lock className="h-4 w-4 text-white/50" />}
              </button>
            );
          })}
          <div className="pt-4 border-t border-white/20">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-white/80 hover:bg-white/10 hover:text-white transition-all"
            >
              <LogOut className="h-5 w-5" />
              <span>Sair</span>
            </button>
          </div>
        </nav>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-10 lg:hidden top-16"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="pt-16 lg:pl-64">
        <div className="p-4 lg:p-6">{children}</div>
      </main>
    </div>
  );
}
