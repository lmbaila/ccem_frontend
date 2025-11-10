import { ReactNode } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Lock, Shield } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

interface AdminOnlyProps {
  children: ReactNode;
  fallback?: ReactNode;
}

export function AdminOnly({ children, fallback }: AdminOnlyProps) {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  if (!isAdmin) {
    if (fallback) {
      return <>{fallback}</>;
    }

    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="max-w-md p-8 text-center">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 bg-[#003168]/10 rounded-full flex items-center justify-center">
              <Shield className="h-10 w-10 text-[#003168]" />
            </div>
          </div>
          
          <h2 className="text-gray-900 mb-3">Acesso Restrito</h2>
          
          <p className="text-gray-600 mb-6">
            Esta página é acessível apenas para administradores do sistema.
          </p>
          
          <div className="flex items-center justify-center gap-2 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <Lock className="h-5 w-5 text-amber-600" />
            <p className="text-amber-900">
              Entre em contato com um administrador para obter acesso.
            </p>
          </div>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
