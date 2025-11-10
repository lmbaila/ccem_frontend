import { useState, useEffect } from 'react';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Button } from './ui/button';
import { AlertCircle, RefreshCw, CheckCircle, WifiOff, Server } from 'lucide-react';
import api, { BASE_URL } from '../utils/api';

interface ServerConnectionAlertProps {
  onDismiss?: () => void;
}

export function ServerConnectionAlert({ onDismiss }: ServerConnectionAlertProps) {
  const [isChecking, setIsChecking] = useState(false);
  const [serverStatus, setServerStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [errorDetails, setErrorDetails] = useState<string>('');

  const checkServerConnection = async () => {
    setIsChecking(true);
    setServerStatus('checking');
    setErrorDetails('');

    try {
      // Tentar fazer uma requisição simples para o health check ou auth
      const response = await api.get('/auth/health', { timeout: 5000 }).catch(() => {
        // Se /auth/health não existir, tentar /users
        return api.get('/users', { params: { limit: 1 }, timeout: 5000 });
      });
      
      if (response.status === 200) {
        setServerStatus('online');
        setTimeout(() => {
          if (onDismiss) onDismiss();
        }, 2000);
      }
    } catch (error: any) {
      setServerStatus('offline');
      
      // Diagnosticar o tipo de erro
      if (error.code === 'ERR_NETWORK' || error.message?.includes('Network Error')) {
        setErrorDetails('Erro de rede: O backend não está acessível. Verifique se está rodando.');
      } else if (error.code === 'ECONNREFUSED') {
        setErrorDetails('Conexão recusada: O servidor não está escutando na porta 3000.');
      } else if (error.response?.status === 401) {
        setServerStatus('online');
        setErrorDetails('Servidor online, mas token de autenticação inválido ou expirado.');
      } else if (error.response?.status === 404) {
        setServerStatus('online');
        setErrorDetails('Servidor online (endpoint de teste não encontrado).');
      } else {
        setErrorDetails(`Erro: ${error.message || 'Desconhecido'}`);
      }
    } finally {
      setIsChecking(false);
    }
  };

  useEffect(() => {
    checkServerConnection();
  }, []);

  // Se o servidor estiver online, não mostrar o alerta
  if (serverStatus === 'online' && !errorDetails.includes('autenticação')) {
    return null;
  }

  return (
    <Alert 
      variant={serverStatus === 'offline' ? 'destructive' : serverStatus === 'checking' ? 'default' : 'default'}
      className="mb-4"
    >
      <div className="flex items-start gap-2">
        {serverStatus === 'checking' && <RefreshCw className="h-4 w-4 animate-spin" />}
        {serverStatus === 'offline' && <WifiOff className="h-4 w-4" />}
        {serverStatus === 'online' && <CheckCircle className="h-4 w-4 text-green-600" />}
        
        <div className="flex-1">
          <AlertTitle className="flex items-center gap-2">
            {serverStatus === 'checking' && 'Verificando conexão com o servidor...'}
            {serverStatus === 'offline' && 'Servidor Offline'}
            {serverStatus === 'online' && 'Servidor Online'}
          </AlertTitle>
          
          <AlertDescription className="mt-2">
            {serverStatus === 'checking' && (
              <p>Aguarde enquanto verificamos a conexão com {BASE_URL}</p>
            )}
            
            {serverStatus === 'offline' && (
              <>
                <p className="mb-2">
                  O backend não está acessível. O sistema está usando dados locais (mock).
                </p>
                
                {errorDetails && (
                  <p className="mb-3 text-sm">
                    <strong>Detalhes:</strong> {errorDetails}
                  </p>
                )}
                
                <div className="bg-white/10 p-3 rounded-md mb-3">
                  <p className="text-sm mb-2">
                    <Server className="h-3 w-3 inline mr-1" />
                    <strong>URL do backend:</strong> {BASE_URL}
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-sm">
                    <strong>Solução rápida:</strong>
                  </p>
                  <ol className="text-sm list-decimal list-inside space-y-1 ml-2">
                    <li>Abra um novo terminal</li>
                    <li>Navegue até a pasta do backend: <code className="bg-black/20 px-1 rounded">cd ../standard-bank-event-backend</code></li>
                    <li>Execute: <code className="bg-black/20 px-1 rounded">npm run dev</code></li>
                    <li>Aguarde até ver: <code className="bg-black/20 px-1 rounded">Server is running on http://localhost:3000</code></li>
                    <li>Recarregue esta página (F5)</li>
                  </ol>
                  
                  <p className="text-sm mt-3">
                    📖 <strong>Guia completo:</strong> Consulte <code className="bg-black/20 px-1 rounded">RESOLVER_ERRO_SERVIDOR_OFFLINE.md</code>
                  </p>
                </div>

                <div className="mt-3 flex gap-2">
                  <Button
                    onClick={checkServerConnection}
                    disabled={isChecking}
                    size="sm"
                    variant="secondary"
                  >
                    <RefreshCw className={`h-3 w-3 mr-1 ${isChecking ? 'animate-spin' : ''}`} />
                    Tentar Novamente
                  </Button>
                  
                  {onDismiss && (
                    <Button
                      onClick={onDismiss}
                      size="sm"
                      variant="outline"
                    >
                      Continuar Offline
                    </Button>
                  )}
                </div>
              </>
            )}

            {serverStatus === 'online' && (
              <p className="text-green-600">
                ✅ Conectado com sucesso ao backend!
              </p>
            )}
          </AlertDescription>
        </div>
      </div>
    </Alert>
  );
}
