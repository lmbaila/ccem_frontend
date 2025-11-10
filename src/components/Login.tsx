import { useState } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { toast } from "sonner@2.0.3";
import { Loader2, Search, BarChart3 } from "lucide-react";
import authService from "../services/auth.service";

interface LoginProps {
  onLogin: (username: string) => void;
  onConsultaPublica?: () => void;
  onMetricsDashboard?: () => void;
}

export function Login({ onLogin, onConsultaPublica, onMetricsDashboard }: LoginProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username.trim() || !password.trim()) {
      toast.error("Por favor, preencha todos os campos");
      return;
    }

    setIsLoading(true);
    
    try {
      const response = await authService.login({ username, password });
      
      // Verificar se está usando autenticação mock
      const isMockAuth = response.access_token.startsWith('mock_token_');
      
      if (isMockAuth) {
        toast.warning(`Bem-vindo, ${response.user.firstname}! (Modo offline - sem conexão com servidor)`);
      } else {
        toast.success(`Bem-vindo, ${response.user.firstname}!`);
      }
      
      onLogin(response.user.username);
    } catch (error: any) {
      if (error.message === 'Credenciais inválidas') {
        toast.error("Credenciais inválidas. Verifique seu nome de utilizador e palavra-passe.");
      } else if (error.response?.status === 401) {
        toast.error("Credenciais inválidas. Verifique seu nome de utilizador e palavra-passe.");
      } else {
        toast.error("Erro ao fazer login. Tente novamente.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#003168] via-[#004080] to-[#0050a0] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-2xl shadow-xl mb-4">
            <div className="w-16 h-16 bg-[#003168] rounded-xl flex items-center justify-center">
              <span className="text-white text-2xl">SB</span>
            </div>
          </div>
          <h1 className="text-white mb-2">Standard Bank</h1>
          <p className="text-blue-100">Sistema de Gestão de Eventos</p>
        </div>

        <Card className="p-8 shadow-2xl border-0">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <Label htmlFor="username" className="text-gray-700">
                Nome de Utilizador
              </Label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Digite seu nome de utilizador"
                className="mt-1.5 h-11"
                disabled={isLoading}
              />
            </div>

            <div>
              <Label htmlFor="password" className="text-gray-700">
                Palavra-passe
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Digite sua palavra-passe"
                className="mt-1.5 h-11"
                disabled={isLoading}
              />
            </div>

            <Button
              type="submit"
              className="w-full h-11 bg-[#003168] hover:bg-[#002a56] text-white shadow-lg"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  A entrar...
                </>
              ) : (
                "Entrar"
              )}
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-gray-600 text-center">
              Credenciais de demonstração:
            </p>
            <p className="text-gray-500 text-center mt-1">
              Utilizador: <span className="text-gray-700">a830919</span> | Palavra-passe: <span className="text-gray-700">admin123</span>
            </p>
          </div>
        </Card>

        <div className="space-y-4 mt-4">
          {onMetricsDashboard && (
            <Card className="p-6 shadow-2xl border-0">
              <div className="text-center">
                <p className="text-gray-700 mb-3">Visualizar métricas em tempo real</p>
                <Button
                  onClick={onMetricsDashboard}
                  variant="outline"
                  className="w-full h-11 border-[#003168] text-[#003168] hover:bg-[#003168] hover:text-white"
                >
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Dashboard de Métricas
                </Button>
              </div>
            </Card>
          )}

          {onConsultaPublica && (
            <Card className="p-6 shadow-2xl border-0">
              <div className="text-center">
                <p className="text-gray-700 mb-3">Não tem acesso ao sistema?</p>
                <Button
                  onClick={onConsultaPublica}
                  variant="outline"
                  className="w-full h-11 border-[#003168] text-[#003168] hover:bg-[#003168] hover:text-white"
                >
                  <Search className="w-4 h-4 mr-2" />
                  Consultar Estado de Evento
                </Button>
              </div>
            </Card>
          )}
        </div>

        <p className="text-blue-100 text-center mt-6">
          © 2025 Standard Bank. Todos os direitos reservados.
        </p>
      </div>
    </div>
  );
}
