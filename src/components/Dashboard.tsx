import { Event } from "../types";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { TrendingUp, AlertCircle, CheckCircle, Clock, Plus, List, FileText } from "lucide-react";
import { formatDate, formatDateTime } from "../utils/dateFormatter";

interface DashboardProps {
  events: Event[];
  onNavigate: (page: string, eventId?: string) => void;
}

export function Dashboard({ events, onNavigate }: DashboardProps) {
  const statusCounts = {
    total: events.length,
    aberto: events.filter((e) => e.estado === "Aberto").length,
    resolvido: events.filter((e) => e.estado === "Resolvido").length,
    encerrado: events.filter((e) => e.estado === "Encerrado").length,
  };

  const recentEvents = [...events]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: "default" | "secondary" | "destructive" | "outline", className: string }> = {
      Aberto: { variant: "destructive", className: "bg-red-100 text-red-800 hover:bg-red-100" },
      "Em Progresso": { variant: "default", className: "bg-blue-100 text-blue-800 hover:bg-blue-100" },
      Resolvido: { variant: "secondary", className: "bg-green-100 text-green-800 hover:bg-green-100" },
      Encerrado: { variant: "outline", className: "bg-gray-100 text-gray-800 hover:bg-gray-100" },
    };
    const config = variants[status] || variants.Aberto;
    return <Badge variant={config.variant} className={config.className}>{status}</Badge>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Visão geral do Sistema de Eventos</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-6 border-l-4 border-l-[#003168] shadow-md hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 mb-1">Total de Eventos</p>
              <p className="text-gray-900">{statusCounts.total}</p>
            </div>
            <div className="w-12 h-12 bg-[#003168]/10 rounded-full flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-[#003168]" />
            </div>
          </div>
        </Card>

        <Card className="p-6 border-l-4 border-l-red-500 shadow-md hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 mb-1">Em Aberto</p>
              <p className="text-gray-900">{statusCounts.aberto}</p>
            </div>
            <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center">
              <AlertCircle className="h-6 w-6 text-red-500" />
            </div>
          </div>
        </Card>

        <Card className="p-6 border-l-4 border-l-green-500 shadow-md hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 mb-1">Resolvidos</p>
              <p className="text-gray-900">{statusCounts.resolvido}</p>
            </div>
            <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center">
              <CheckCircle className="h-6 w-6 text-green-500" />
            </div>
          </div>
        </Card>

        <Card className="p-6 border-l-4 border-l-gray-500 shadow-md hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 mb-1">Encerrados</p>
              <p className="text-gray-900">{statusCounts.encerrado}</p>
            </div>
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
              <Clock className="h-6 w-6 text-gray-500" />
            </div>
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="p-6 shadow-md">
        <h2 className="text-gray-900 mb-4">Ações Rápidas</h2>
        <div className="flex flex-wrap gap-3">
          <Button
            onClick={() => onNavigate("novo-evento")}
            className="bg-[#003168] hover:bg-[#002a56] shadow-md"
            size="lg"
          >
            <Plus className="h-4 w-4 mr-2" />
            Criar Novo Evento
          </Button>
          <Button
            variant="outline"
            onClick={() => onNavigate("eventos")}
            size="lg"
            className="shadow-sm"
          >
            <List className="h-4 w-4 mr-2" />
            Ver Lista Completa
          </Button>
          <Button
            variant="outline"
            onClick={() => onNavigate("relatorios")}
            size="lg"
            className="shadow-sm"
          >
            <FileText className="h-4 w-4 mr-2" />
            Gerar Relatório
          </Button>
        </div>
      </Card>

      {/* Recent Events */}
      <Card className="p-6 shadow-md">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-gray-900">Eventos Recentes</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigate("eventos")}
          >
            Ver Todos
          </Button>
        </div>
        <div className="space-y-3">
          {recentEvents.map((event) => (
            <div
              key={event.id}
              className="p-4 border border-gray-200 rounded-lg hover:border-[#003168] hover:shadow-md transition-all cursor-pointer bg-white"
              onClick={() => onNavigate("detalhes-evento", event.id)}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-gray-900">{event.code}</span>
                    {getStatusBadge(event.estado)}
                  </div>
                  <p className="text-gray-700 mb-1">{event.resumo}</p>
                  <div className="flex flex-wrap gap-4 text-gray-600">
                    <span>Dashboard: {event.dashboard}</span>
                    <span>
                      Início: {formatDate(event.dataInicio)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {recentEvents.length === 0 && (
            <p className="text-gray-500 text-center py-8">
              Nenhum evento registado
            </p>
          )}
        </div>
      </Card>
    </div>
  );
}