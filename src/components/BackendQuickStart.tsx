import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Alert, AlertDescription } from './ui/alert';
import { Badge } from './ui/badge';
import { CheckCircle2, XCircle, Loader2, Copy, ExternalLink, Terminal, Server, Zap } from 'lucide-react';
import { checkBackendHealth, BASE_URL } from '../utils/api';
import { toast } from 'sonner';

interface BackendQuickStartProps {
  onConnectionEstablished?: () => void;
}

export function BackendQuickStart({ onConnectionEstablished }: BackendQuickStartProps) {
  const [isChecking, setIsChecking] = useState(false);
  const [isOnline, setIsOnline] = useState(false);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);

  // Verificar conexão automaticamente ao montar
  useEffect(() => {
    checkConnection();
  }, []);

  const checkConnection = async () => {
    setIsChecking(true);
    try {
      const online = await checkBackendHealth();
      setIsOnline(online);
      setLastChecked(new Date());
      
      if (online) {
        toast.success('Backend conectado com sucesso!', {
          description: 'O sistema está operando normalmente.',
        });
        if (onConnectionEstablished) {
          setTimeout(() => {
            onConnectionEstablished();
          }, 1500);
        }
      } else {
        toast.error('Backend ainda não está acessível', {
          description: 'Siga as instruções abaixo para iniciar o servidor.',
        });
      }
    } catch (error) {
      setIsOnline(false);
      setLastChecked(new Date());
    } finally {
      setIsChecking(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copiado!`, {
      description: 'Cole no terminal para executar.',
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-12 h-12 bg-[#003168] rounded-lg flex items-center justify-center">
              <Server className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-gray-900">Standard Bank</h1>
          </div>
          <p className="text-gray-600">Sistema de Gestão de Eventos</p>
        </div>

        {/* Status Card */}
        <Card className="border-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  Status da Conexão
                  {isOnline ? (
                    <Badge className="bg-green-500">
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      Online
                    </Badge>
                  ) : (
                    <Badge variant="destructive">
                      <XCircle className="w-3 h-3 mr-1" />
                      Offline
                    </Badge>
                  )}
                </CardTitle>
                <CardDescription>
                  {lastChecked && (
                    <span className="text-xs">
                      Última verificação: {lastChecked.toLocaleTimeString('pt-MZ')}
                    </span>
                  )}
                </CardDescription>
              </div>
              <Button
                onClick={checkConnection}
                disabled={isChecking}
                variant="outline"
                size="sm"
              >
                {isChecking ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Verificando...
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 mr-2" />
                    Testar Conexão
                  </>
                )}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between py-2 border-b">
                <span className="text-gray-600">URL do Backend:</span>
                <code className="px-2 py-1 bg-gray-100 rounded text-xs">{BASE_URL}</code>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-gray-600">Status:</span>
                <span className={isOnline ? 'text-green-600' : 'text-red-600'}>
                  {isOnline ? '✅ Conectado' : '❌ Não acessível'}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Instructions Card - Only show if offline */}
        {!isOnline && (
          <Card className="border-2 border-orange-200 bg-orange-50/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-orange-900">
                <Terminal className="w-5 h-5" />
                Como Iniciar o Backend
              </CardTitle>
              <CardDescription className="text-orange-700">
                Siga os passos abaixo para iniciar o servidor backend
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Passo 1 */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#003168] text-white flex items-center justify-center text-sm">
                    1
                  </div>
                  <h3 className="text-gray-900">Abra um novo terminal</h3>
                </div>
                <Alert>
                  <AlertDescription className="text-sm text-gray-600">
                    Abra um terminal separado (não feche o terminal do frontend)
                  </AlertDescription>
                </Alert>
              </div>

              {/* Passo 2 */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#003168] text-white flex items-center justify-center text-sm">
                    2
                  </div>
                  <h3 className="text-gray-900">Navegue até a pasta do backend</h3>
                </div>
                <div className="bg-gray-900 rounded-lg p-4 flex items-center justify-between">
                  <code className="text-green-400 text-sm">
                    cd ../standard-bank-event-backend
                  </code>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-gray-400 hover:text-white"
                    onClick={() => copyToClipboard('cd ../standard-bank-event-backend', 'Comando')}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Passo 3 */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#003168] text-white flex items-center justify-center text-sm">
                    3
                  </div>
                  <h3 className="text-gray-900">Instale as dependências (se necessário)</h3>
                </div>
                <div className="bg-gray-900 rounded-lg p-4 flex items-center justify-between">
                  <code className="text-green-400 text-sm">
                    npm install
                  </code>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-gray-400 hover:text-white"
                    onClick={() => copyToClipboard('npm install', 'Comando')}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
                <Alert>
                  <AlertDescription className="text-sm text-gray-600">
                    Execute apenas se for a primeira vez ou se houver atualizações
                  </AlertDescription>
                </Alert>
              </div>

              {/* Passo 4 */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#003168] text-white flex items-center justify-center text-sm">
                    4
                  </div>
                  <h3 className="text-gray-900">Inicie o servidor</h3>
                </div>
                <div className="bg-gray-900 rounded-lg p-4 flex items-center justify-between">
                  <code className="text-green-400 text-sm">
                    npm run dev
                  </code>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-gray-400 hover:text-white"
                    onClick={() => copyToClipboard('npm run dev', 'Comando')}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
                <Alert className="bg-blue-50 border-blue-200">
                  <AlertDescription className="text-sm text-blue-900">
                    <strong>✅ Sucesso quando ver:</strong> "Server listening on http://localhost:3000"
                  </AlertDescription>
                </Alert>
              </div>

              {/* Passo 5 */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#003168] text-white flex items-center justify-center text-sm">
                    5
                  </div>
                  <h3 className="text-gray-900">Teste a conexão</h3>
                </div>
                <Button
                  onClick={checkConnection}
                  disabled={isChecking}
                  className="w-full bg-[#003168] hover:bg-[#004080]"
                  size="lg"
                >
                  {isChecking ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Testando conexão...
                    </>
                  ) : (
                    <>
                      <Zap className="w-5 h-5 mr-2" />
                      Verificar Conexão Agora
                    </>
                  )}
                </Button>
              </div>

              {/* Links úteis */}
              <div className="border-t pt-4 mt-4">
                <h4 className="text-sm text-gray-600 mb-3">📚 Documentação Útil:</h4>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="justify-start text-xs"
                    onClick={() => window.open('/INICIAR_BACKEND_RAPIDO.md', '_blank')}
                  >
                    <ExternalLink className="w-3 h-3 mr-2" />
                    Guia Rápido
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="justify-start text-xs"
                    onClick={() => window.open('/RESOLVER_ERRO_SERVIDOR_OFFLINE.md', '_blank')}
                  >
                    <ExternalLink className="w-3 h-3 mr-2" />
                    Troubleshooting
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Success Card - Show if online */}
        {isOnline && (
          <Card className="border-2 border-green-200 bg-green-50/50">
            <CardContent className="pt-6">
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h3 className="text-green-900 mb-1">Backend Conectado!</h3>
                  <p className="text-sm text-green-700">
                    O servidor está rodando e acessível. O sistema irá carregar automaticamente.
                  </p>
                </div>
                {onConnectionEstablished && (
                  <Button
                    onClick={onConnectionEstablished}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    Continuar para o Sistema
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Mode Offline Option */}
        {!isOnline && (
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-2">
              Não quer iniciar o backend agora?
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                toast.info('Modo Offline Ativado', {
                  description: 'Usando dados de demonstração locais.',
                });
                if (onConnectionEstablished) {
                  onConnectionEstablished();
                }
              }}
            >
              Continuar em Modo Offline (Dados Demo)
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
