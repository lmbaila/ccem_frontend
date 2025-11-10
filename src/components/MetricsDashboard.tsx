import { useState, useEffect, useRef } from "react";
import { Card } from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Badge } from "./ui/badge";
import { 
  Activity, 
  TrendingUp, 
  Clock, 
  Server, 
  BarChart3, 
  RefreshCw,
  MessageSquare,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Star,
  ArrowLeft
} from "lucide-react";
import { Button } from "./ui/button";
import { FeedbackNotifications } from "./FeedbackNotifications";
import { motion } from "motion/react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import metricsService, { MetricRange } from "../services/metrics.service";
import { formatDateTime } from "../utils/dateFormatter";

const COLORS = ['#003168', '#0066CC', '#4A90E2', '#87CEEB', '#B0D4F1'];
const REFRESH_INTERVAL = 5 * 60 * 1000; // 5 minutos

export function MetricsDashboard() {
  const [range, setRange] = useState<MetricRange>('weekly');
  const [overview, setOverview] = useState<any>(null);
  const [topServices, setTopServices] = useState<any>(null);
  const [unavailableServices, setUnavailableServices] = useState<any>(null);
  const [liveFeedbacks, setLiveFeedbacks] = useState<any>(null);
  const [monitoringTools, setMonitoringTools] = useState<any>(null);
  const [timeline, setTimeline] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [showHeader, setShowHeader] = useState(true);
  const inactivityTimerRef = useRef<NodeJS.Timeout | null>(null);

  const loadMetrics = async () => {
    try {
      setLoading(true);
      const [overviewData, topServicesData, unavailableData, feedbacksData, toolsData, timelineData] = await Promise.all([
        metricsService.getOverview(range),
        metricsService.getTopServices(range),
        metricsService.getUnavailableServices(range),
        metricsService.getLiveFeedbacks(5),
        metricsService.getMonitoringTools(range),
        metricsService.getTimeline(range),
      ]);

      setOverview(overviewData);
      setTopServices(topServicesData);
      setUnavailableServices(unavailableData);
      setLiveFeedbacks(feedbacksData);
      setMonitoringTools(toolsData);
      setTimeline(timelineData);
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Erro ao carregar métricas:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMetrics();
    const interval = setInterval(loadMetrics, REFRESH_INTERVAL);
    return () => clearInterval(interval);
  }, [range]);

  // Hook para detectar inatividade e ocultar header
  useEffect(() => {
    let lastMouseMoveTime = 0;
    const mouseMoveThrottle = 500; // Throttle de 500ms para mousemove
    
    const handleActivity = (skipThrottle = false) => {
      setShowHeader(true);
      
      // Limpar timer anterior
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
      }
      
      // Criar novo timer para ocultar header após 3 segundos de inatividade
      inactivityTimerRef.current = setTimeout(() => {
        setShowHeader(false);
      }, 3000);
    };

    const handleMouseMove = (e: MouseEvent) => {
      // Throttle para mousemove - só dispara se passou tempo suficiente
      const now = Date.now();
      if (now - lastMouseMoveTime > mouseMoveThrottle) {
        lastMouseMoveTime = now;
        handleActivity();
      }
    };

    // Eventos que detectam atividade definitiva (sem throttle)
    const handleClick = () => handleActivity(true);
    const handleKey = () => handleActivity(true);
    const handleTouch = () => handleActivity(true);

    // Adicionar event listeners
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleClick);
    window.addEventListener('keydown', handleKey);
    window.addEventListener('touchstart', handleTouch);

    // Iniciar com header visível
    handleActivity(true);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleClick);
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('touchstart', handleTouch);
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
      }
    };
  }, []);

  const getRangeLabel = (r: MetricRange) => {
    const labels = {
      daily: 'Hoje',
      weekly: 'Esta Semana',
      monthly: 'Este Mês',
      yearly: 'Este Ano'
    };
    return labels[r];
  };

  if (loading && !overview) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-12 w-12 animate-spin text-[#003168] mx-auto mb-4" />
          <p className="text-gray-600">A carregar métricas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Feedback Notifications */}
      <FeedbackNotifications 
        feedbacks={liveFeedbacks?.recentFeedbacks?.map((f: any) => ({
          id: f.id || Math.random().toString(),
          eventId: f.eventId || '',
          eventCode: f.eventCode || '',
          message: f.comment || '',
          rating: f.rating,
          createdAt: f.createdAt || new Date().toISOString(),
          userName: f.author || 'Anónimo'
        })) || []}
      />

      {/* Header */}
      <motion.div 
        className="bg-[#003168] text-white shadow-lg fixed top-0 left-0 right-0 z-40"
        initial={{ y: 0 }}
        animate={{ y: showHeader ? 0 : -200 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
      >
        <div className="max-w-[1800px] mx-auto px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                onClick={() => window.location.reload()}
                className="text-white hover:bg-[#002a56] hover:text-white"
              >
                <ArrowLeft className="h-5 w-5 mr-2" />
                Voltar ao Login
              </Button>
              <div>
                <h1 className="flex items-center gap-3 mb-1 text-white">
                  <BarChart3 className="h-7 w-7" />
                  <span>Dashboard de Métricas</span>
                </h1>
                <p className="text-blue-200">
                  Monitorização em tempo real de incidentes
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-2 text-blue-200 mb-1">
                <RefreshCw className="h-4 w-4" />
                <span>Última actualização: {formatDateTime(lastUpdate.toISOString())}</span>
              </div>
              <p className="text-blue-300">Auto-actualização a cada 5 minutos</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Dynamic spacer for fixed header */}
      <motion.div 
        animate={{ height: showHeader ? 120 : 0 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
      />

      <div className="max-w-[1800px] mx-auto px-8 py-6">
        {/* Period Selector */}
        <Tabs value={range} onValueChange={(v) => setRange(v as MetricRange)} className="mb-6">
          <TabsList className="grid w-full max-w-md grid-cols-4 bg-white shadow-md">
            <TabsTrigger value="daily">Hoje</TabsTrigger>
            <TabsTrigger value="weekly">Semana</TabsTrigger>
            <TabsTrigger value="monthly">Mês</TabsTrigger>
            <TabsTrigger value="yearly">Ano</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          <Card className="p-3 bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 shadow-lg hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between mb-2">
              <Activity className="h-5 w-5 text-[#003168]" />
              <Badge className="bg-[#003168] text-xs px-2 py-0">{getRangeLabel(range)}</Badge>
            </div>
            <div>
              <p className="text-gray-600 mb-0.5 text-sm">Total de Eventos</p>
              <p className="text-[#003168]">{overview?.totalEvents || 0}</p>
            </div>
          </Card>

          <Card className="p-3 bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200 shadow-lg hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between mb-2">
              <AlertCircle className="h-5 w-5 text-orange-600" />
              <Badge className="bg-orange-600 text-xs px-2 py-0">Activos</Badge>
            </div>
            <div>
              <p className="text-gray-600 mb-0.5 text-sm">Eventos Activos</p>
              <p className="text-orange-600">{overview?.activeEvents || 0}</p>
            </div>
          </Card>

          <Card className="p-3 bg-gradient-to-br from-green-50 to-green-100 border-green-200 shadow-lg hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between mb-2">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              <Badge className="bg-green-600 text-xs px-2 py-0">Resolvidos</Badge>
            </div>
            <div>
              <p className="text-gray-600 mb-0.5 text-sm">Eventos Resolvidos</p>
              <p className="text-green-600">{overview?.resolvedEvents || 0}</p>
            </div>
          </Card>

          <Card className="p-3 bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 shadow-lg hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between mb-2">
              <Clock className="h-5 w-5 text-purple-600" />
              <Badge className="bg-purple-600 text-xs px-2 py-0">Tempo Médio</Badge>
            </div>
            <div>
              <p className="text-gray-600 mb-0.5 text-sm">Resolução</p>
              <p className="text-purple-600">{overview?.averageResolutionTimeHuman || 'N/A'}</p>
            </div>
          </Card>
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
          {/* Timeline Chart */}
          <Card className="p-6 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <h3 className="flex items-center gap-2 text-[#003168]">
                <TrendingUp className="h-5 w-5" />
                Timeline de Eventos
              </h3>
              <Badge className="bg-[#003168]">{getRangeLabel(range)}</Badge>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={timeline?.labels?.map((label: string, index: number) => ({
                time: label,
                criados: timeline.createdEvents[index],
                resolvidos: timeline.resolvedEvents[index]
              })) || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="time" stroke="#6B7280" tick={{ fontSize: 12 }} />
                <YAxis stroke="#6B7280" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #E5E7EB',
                    borderRadius: '8px'
                  }} 
                />
                <Legend />
                <Line type="monotone" dataKey="criados" stroke="#003168" strokeWidth={2} name="Criados" />
                <Line type="monotone" dataKey="resolvidos" stroke="#10B981" strokeWidth={2} name="Resolvidos" />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          {/* Top Services Chart */}
          <Card className="p-6 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <h3 className="flex items-center gap-2 text-[#003168]">
                <Server className="h-5 w-5" />
                Serviços Mais Impactados
              </h3>
              <Badge className="bg-[#003168]">{getRangeLabel(range)}</Badge>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={topServices?.topImpactedServices || []} margin={{ bottom: 60 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis 
                  dataKey="service" 
                  stroke="#6B7280" 
                  tick={{ fontSize: 11 }}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  interval={0}
                />
                <YAxis stroke="#6B7280" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #E5E7EB',
                    borderRadius: '8px'
                  }} 
                />
                <Legend />
                <Bar dataKey="incidents" fill="#003168" name="Incidentes" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
          {/* Monitoring Tools */}
          <Card className="p-6 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <h3 className="flex items-center gap-2 text-[#003168]">
                <BarChart3 className="h-5 w-5" />
                Dashboards de Monitorização
              </h3>
              <Badge className="bg-[#003168]">{getRangeLabel(range)}</Badge>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={monitoringTools?.dashboards?.filter((d: any) => d.events > 0) || []}
                  cx="50%"
                  cy="50%"
                  labelLine={true}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={70}
                  fill="#8884d8"
                  dataKey="events"
                >
                  {monitoringTools?.dashboards?.map((_: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>

          {/* Service Availability */}
          <Card className="p-6 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <h3 className="flex items-center gap-2 text-[#003168]">
                <Activity className="h-5 w-5" />
                Disponibilidade de Serviços
              </h3>
              <Badge className="bg-[#003168]">{getRangeLabel(range)}</Badge>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={unavailableServices?.servicesByMonth || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="service" stroke="#6B7280" tick={{ fontSize: 12 }} />
                <YAxis stroke="#6B7280" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #E5E7EB',
                    borderRadius: '8px'
                  }} 
                />
                <Legend />
                <Bar dataKey="uptimePercentage" fill="#10B981" name="Uptime %" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>



        {/* Service Downtime Table */}
        <Card className="p-6 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <h3 className="flex items-center gap-2 text-[#003168]">
              <Server className="h-5 w-5" />
              Detalhes de Serviços Impactados
            </h3>
            <Badge className="bg-[#003168]">{getRangeLabel(range)}</Badge>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-gray-700">Serviço</th>
                  <th className="text-left py-3 px-4 text-gray-700">Incidentes</th>
                  <th className="text-left py-3 px-4 text-gray-700">Tempo de Inatividade</th>
                  <th className="text-left py-3 px-4 text-gray-700">Disponibilidade</th>
                </tr>
              </thead>
              <tbody>
                {unavailableServices?.servicesByMonth?.map((service: any, index: number) => (
                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-gray-900">{service.service}</td>
                    <td className="py-3 px-4">
                      <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-300">
                        {service.incidents}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-gray-700">
                      {Math.floor(service.downtimeMinutes / 60)}h {service.downtimeMinutes % 60}m
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${
                              service.uptimePercentage >= 99 ? 'bg-green-500' :
                              service.uptimePercentage >= 95 ? 'bg-yellow-500' :
                              'bg-red-500'
                            }`}
                            style={{ width: `${service.uptimePercentage}%` }}
                          />
                        </div>
                        <span className="text-gray-700 min-w-[60px]">
                          {service.uptimePercentage.toFixed(2)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
