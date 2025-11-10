import { useState, useEffect } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { 
  Wifi, 
  WifiOff, 
  RefreshCw, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  Server,
  Clock,
  Link as LinkIcon
} from "lucide-react";
import api, { BASE_URL } from "../utils/api";

interface ConnectionStatus {
  status: "online" | "offline" | "checking";
  message: string;
  details?: {
    baseURL: string;
    responseTime?: number;
    endpoint?: string;
    error?: string;
  };
}

export function ConnectionDiagnostic() {
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>({
    status: "checking",
    message: "Verificando conexão...",
  });
  const [isChecking, setIsChecking] = useState(false);

  const checkConnection = async () => {
    setIsChecking(true);
    setConnectionStatus({
      status: "checking",
      message: "Verificando conexão com o servidor...",
    });

    const startTime = Date.now();

    try {
      // Tentar fazer uma requisição simples ao backend
      await api.get("/dashboards", { timeout: 5000 });
      
      const responseTime = Date.now() - startTime;

      setConnectionStatus({
        status: "online",
        message: "Conectado ao servidor com sucesso!",
        details: {
          baseURL: BASE_URL,
          responseTime,
          endpoint: "/dashboards",
        },
      });
    } catch (error: any) {
      const responseTime = Date.now() - startTime;
      
      let errorMessage = "Não foi possível conectar ao servidor";
      let errorDetails = "";

      if (error.code === "ERR_NETWORK" || error.code === "ECONNABORTED") {
        errorMessage = "Servidor não está acessível";
        errorDetails = "Verifique se o backend está rodando";
      } else if (error.response?.status === 401) {
        errorMessage = "Servidor acessível (requer autenticação)";
        setConnectionStatus({
          status: "online",
          message: "Servidor acessível! Autenticação necessária.",
          details: {
            baseURL: BASE_URL,
            responseTime,
            endpoint: "/dashboards",
          },
        });
        setIsChecking(false);
        return;
      } else if (error.response?.status) {
        errorMessage = `Servidor respondeu com erro ${error.response.status}`;
        errorDetails = error.response.statusText;
      }

      setConnectionStatus({
        status: "offline",
        message: errorMessage,
        details: {
          baseURL: BASE_URL,
          responseTime,
          error: errorDetails || error.message,
        },
      });
    } finally {
      setIsChecking(false);
    }
  };

  useEffect(() => {
    checkConnection();
  }, []);

  const getStatusIcon = () => {
    switch (connectionStatus.status) {
      case "online":
        return <CheckCircle2 className="h-6 w-6 text-green-600" />;
      case "offline":
        return <XCircle className="h-6 w-6 text-red-600" />;
      case "checking":
        return <RefreshCw className="h-6 w-6 text-blue-600 animate-spin" />;
    }
  };

  const getStatusBadge = () => {
    switch (connectionStatus.status) {
      case "online":
        return (
          <Badge className="bg-green-100 text-green-800 border-green-200">
            <Wifi className="h-3 w-3 mr-1" />
            Online
          </Badge>
        );
      case "offline":
        return (
          <Badge className="bg-red-100 text-red-800 border-red-200">
            <WifiOff className="h-3 w-3 mr-1" />
            Offline
          </Badge>
        );
      case "checking":
        return (
          <Badge className="bg-blue-100 text-blue-800 border-blue-200">
            <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
            Verificando...
          </Badge>
        );
    }
  };

  return (
    <Card className="p-6">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          {getStatusIcon()}
          <div>
            <h3 className="text-gray-900">Diagnóstico de Conexão</h3>
            <p className="text-gray-600 text-sm">{connectionStatus.message}</p>
          </div>
        </div>
        {getStatusBadge()}
      </div>

      {connectionStatus.details && (
        <div className="space-y-3 mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <div className="flex items-center gap-2 text-sm">
            <Server className="h-4 w-4 text-gray-600" />
            <span className="text-gray-600">URL do Servidor:</span>
            <code className="bg-white px-2 py-1 rounded border text-[#003168]">
              {connectionStatus.details.baseURL}
            </code>
          </div>

          {connectionStatus.details.endpoint && (
            <div className="flex items-center gap-2 text-sm">
              <LinkIcon className="h-4 w-4 text-gray-600" />
              <span className="text-gray-600">Endpoint testado:</span>
              <code className="bg-white px-2 py-1 rounded border text-gray-900">
                {connectionStatus.details.endpoint}
              </code>
            </div>
          )}

          {connectionStatus.details.responseTime !== undefined && (
            <div className="flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 text-gray-600" />
              <span className="text-gray-600">Tempo de resposta:</span>
              <span className="font-medium text-gray-900">
                {connectionStatus.details.responseTime}ms
              </span>
            </div>
          )}

          {connectionStatus.details.error && (
            <div className="flex items-start gap-2 text-sm mt-2 pt-2 border-t border-gray-200">
              <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5" />
              <div>
                <span className="text-gray-600">Detalhes do erro:</span>
                <p className="text-red-700 mt-1">{connectionStatus.details.error}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {connectionStatus.status === "offline" && (
        <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <div className="flex items-start gap-2">
            <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5" />
            <div className="flex-1">
              <p className="text-amber-900 mb-2">
                <strong>Servidor não acessível.</strong> Verifique:
              </p>
              <ul className="space-y-1 text-sm text-amber-800">
                <li>• O backend está rodando? Execute: <code className="bg-amber-100 px-1 rounded">npm run start:dev</code></li>
                <li>• A URL está correta? Verifique o arquivo <code className="bg-amber-100 px-1 rounded">.env</code></li>
                <li>• Firewall ou antivírus bloqueando a porta 3000?</li>
                <li>• CORS configurado corretamente no backend?</li>
              </ul>
              <p className="text-amber-900 mt-3 text-sm">
                ℹ️ O sistema está usando <strong>dados mock locais</strong> temporariamente.
              </p>
            </div>
          </div>
        </div>
      )}

      {connectionStatus.status === "online" && (
        <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-green-600" />
            <p className="text-green-900">
              <strong>Conexão estabelecida!</strong> Todas as funcionalidades estão disponíveis.
            </p>
          </div>
        </div>
      )}

      <div className="mt-4 flex gap-2">
        <Button
          onClick={checkConnection}
          disabled={isChecking}
          size="sm"
          className="bg-[#003168] hover:bg-[#002654]"
        >
          {isChecking ? (
            <>
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              Verificando...
            </>
          ) : (
            <>
              <RefreshCw className="h-4 w-4 mr-2" />
              Testar Novamente
            </>
          )}
        </Button>

        {connectionStatus.status === "offline" && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open("/BACKEND_CONNECTION.md", "_blank")}
          >
            <AlertCircle className="h-4 w-4 mr-2" />
            Ver Guia de Conexão
          </Button>
        )}
      </div>
    </Card>
  );
}
