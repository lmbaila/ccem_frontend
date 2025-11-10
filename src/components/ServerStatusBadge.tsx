import { useState, useEffect } from 'react';
import { Badge } from './ui/badge';
import { Wifi, WifiOff } from 'lucide-react';
import authService from '../services/auth.service';

export function ServerStatusBadge() {
  const [isOfflineMode, setIsOfflineMode] = useState(false);

  useEffect(() => {
    // Verificar se está usando token mock (modo offline)
    const checkOfflineMode = () => {
      const token = authService.getToken();
      setIsOfflineMode(token?.startsWith('mock_token_') || false);
    };

    // Verificar status imediatamente
    checkOfflineMode();

    // Verificar status a cada 5 segundos
    const interval = setInterval(checkOfflineMode, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <Badge 
      variant={isOfflineMode ? "secondary" : "default"}
      className={`
        flex items-center gap-1.5 
        ${isOfflineMode 
          ? 'bg-blue-50 text-blue-700 hover:bg-blue-50 border-blue-300' 
          : 'bg-green-100 text-green-800 hover:bg-green-100 border-green-300'
        }
      `}
      title={isOfflineMode ? "Sistema operando com dados locais" : "Conectado ao servidor backend"}
    >
      {isOfflineMode ? (
        <>
          <WifiOff className="h-3 w-3" />
          Modo Local
        </>
      ) : (
        <>
          <Wifi className="h-3 w-3" />
          Online
        </>
      )}
    </Badge>
  );
}
