import { useState } from "react";
import { Event, Feedback, ServiceImpact } from "../types";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Textarea } from "./ui/textarea";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "./ui/alert-dialog";
import { ArrowLeft, Calendar, User, Server, Edit, Clock, CheckCircle2, AlertCircle, Lock, Trash2, Share2, MessageCircle, Copy } from "lucide-react";
import { toast } from "sonner@2.0.3";
import { formatDateTime, formatDate, formatTime } from "../utils/dateFormatter";
import authService from "../services/auth.service";

interface DetalhesEventoProps {
  event: Event;
  feedbacks: Feedback[];
  onBack: () => void;
  onEdit: (eventId: string) => void;
  onAddFeedback: (eventoId: string, texto: string) => void | Promise<void>;
  onUpdateFeedback: (feedbackId: string, texto: string) => void | Promise<void>;
  onDeleteFeedback: (feedbackId: string) => void | Promise<void>;
  services: Array<{ id: string; nome: string }>;
}

export function DetalhesEvento({
  event,
  feedbacks,
  onBack,
  onEdit,
  onAddFeedback,
  onUpdateFeedback,
  onDeleteFeedback,
  services,
}: DetalhesEventoProps) {
  const [newFeedback, setNewFeedback] = useState("");
  const [editingFeedback, setEditingFeedback] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [feedbackToDelete, setFeedbackToDelete] = useState<Feedback | null>(null);
  
  // Obter usuário atual
  const currentUser = authService.getCurrentUser();
  
  // Verificar se o usuário pode editar o feedback
  const canEditFeedback = (feedback: Feedback): boolean => {
    if (!currentUser) return false;
    return currentUser.id === feedback.createdById;
  };
  
  // Verificar se o usuário pode deletar o feedback
  const canDeleteFeedback = (feedback: Feedback): boolean => {
    if (!currentUser) return false;
    
    // Verifica se é o criador ou ADMIN
    const isCreatorOrAdmin = currentUser.id === feedback.createdById || currentUser.role === 'ADMIN';
    if (!isCreatorOrAdmin) return false;
    
    // Verifica se foi criado há menos de 1 hora
    const createdAt = new Date(feedback.createdAt);
    const now = new Date();
    const hoursSinceCreation = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60);
    
    return hoursSinceCreation < 1;
  };
  
  // Obter mensagem de por que não pode deletar
  const getDeleteDisabledReason = (feedback: Feedback): string | null => {
    if (!currentUser) return "Necessário estar autenticado";
    
    const isCreatorOrAdmin = currentUser.id === feedback.createdById || currentUser.role === 'ADMIN';
    if (!isCreatorOrAdmin) {
      return "Apenas o criador ou administrador pode remover";
    }
    
    const createdAt = new Date(feedback.createdAt);
    const now = new Date();
    const hoursSinceCreation = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60);
    
    if (hoursSinceCreation >= 1) {
      return "Só pode remover até 1 hora após criação";
    }
    
    return null;
  };

  // Formatar mensagem do evento para partilha
  const formatEventMessage = (event: Event, feedbacks: Feedback[]): string => {
    const lastFeedback = feedbacks.length > 0 
      ? feedbacks.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0]
      : null;

    // Emojis baseados no estado
    const statusEmoji = event.estado === "Resolvido" || event.estado === "Encerrado" 
      ? "✅" 
      : event.estado === "Em Progresso" 
      ? "🔄" 
      : "🔴";

    // Emojis baseados na prioridade
    const priorityEmoji = event.prioridade.toLowerCase() === "critical" 
      ? "🚨" 
      : event.prioridade.toLowerCase() === "high" 
      ? "⚠️" 
      : event.prioridade.toLowerCase() === "medium" 
      ? "📊" 
      : "ℹ️";

    let message = `🏦 *Standard Bank - Atualização de Evento*\n\n`;
    message += `📋 *Código:* ${event.code}\n`;
    message += `📌 *Resumo:* ${event.resumo}\n`;
    message += `${statusEmoji} *Estado:* ${event.estado}\n`;
    message += `${priorityEmoji} *Prioridade:* ${event.prioridade}\n`;
    
    if (event.ticket) {
      message += `🎫 *Ticket:* ${event.ticket}\n`;
    }
    
    message += `\n📝 *Descrição:*\n${event.descricao}\n`;
    
    if (event.servicosImpactados && event.servicosImpactados.length > 0) {
      message += `\n🔧 *Serviços Impactados:*\n`;
      event.servicosImpactados.forEach((servico, index) => {
        // Ícone verde para restaurado, vermelho para não restaurado
        const servicoIcon = servico.horaRestauracao ? "🟢" : "🔴";
        message += `${servicoIcon} ${index + 1}. ${servico.servicoNome}\n`;
        message += `   • Início: ${formatDateTime(servico.horaInicioImpacto)}\n`;
        if (servico.horaRestauracao) {
          message += `   • Restauração: ${formatDateTime(servico.horaRestauracao)}\n`;
        } else {
          message += `   • Restauração: Pendente\n`;
        }
      });
    }

    if (lastFeedback) {
      message += `\n💬 *Última Atualização:*\n`;
      message += `${lastFeedback.texto}\n`;
      message += `_Por ${lastFeedback.autor} em ${formatDateTime(lastFeedback.createdAt)}_\n`;
    }

    message += `\n📅 *Criado em:* ${formatDateTime(event.createdAt)}\n`;
    message += `\n_Para mais detalhes, consulte o código ${event.code} no sistema_`;

    return message;
  };

  const handleShareTelegram = () => {
    const message = formatEventMessage(event, feedbacks);
    
    // Tentar usar deep link do Telegram (funciona se app estiver instalado)
    try {
      const encodedMessage = encodeURIComponent(message);
      const telegramDeepLink = `tg://msg?text=${encodedMessage}`;
      
      // Criar um link temporário e tentar abrir
      const link = document.createElement('a');
      link.href = telegramDeepLink;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Copiar também para garantir
      copyToClipboard(message, "Abrindo Telegram... Se não abrir automaticamente, a mensagem foi copiada. Cole-a no Telegram.");
      
      // Fallback: abrir Telegram Web após um delay se o app não estiver instalado
      setTimeout(() => {
        // Detectar se ainda está na página (significa que o app não abriu)
        if (document.hasFocus()) {
          window.open('https://web.telegram.org/', '_blank');
        }
      }, 1500);
    } catch (error) {
      // Fallback: copiar e abrir Telegram Web
      copyToClipboard(message, "Mensagem copiada! Abrindo Telegram Web...");
      setTimeout(() => {
        window.open('https://web.telegram.org/', '_blank');
      }, 500);
    }
  };

  const handleShareTeams = () => {
    const message = formatEventMessage(event, feedbacks);
    copyToClipboard(message, "Mensagem copiada! Cole no Teams para partilhar.");
  };

  const handleCopyEventInfo = () => {
    const message = formatEventMessage(event, feedbacks);
    copyToClipboard(message, "Informação do evento copiada!");
  };

  // Função auxiliar para copiar com fallback
  const copyToClipboard = (text: string, successMessage: string) => {
    // Verificar se está em iframe ou tem restrições de permissão
    const isInIframe = window.self !== window.top;
    const hasClipboardAPI = navigator.clipboard && window.isSecureContext;
    
    // Se está em iframe ou sem API, usar fallback diretamente
    if (isInIframe || !hasClipboardAPI) {
      fallbackCopyTextToClipboard(text, successMessage);
      return;
    }
    
    // Tentar usar Clipboard API moderna
    navigator.clipboard.writeText(text).then(() => {
      toast.success(successMessage);
    }).catch(() => {
      // Silenciosamente usar fallback (não mostrar erro no console)
      fallbackCopyTextToClipboard(text, successMessage);
    });
  };

  // Método fallback para copiar texto (compatível com navegadores antigos)
  const fallbackCopyTextToClipboard = (text: string, successMessage: string) => {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    
    // Evitar scroll da página
    textArea.style.top = "0";
    textArea.style.left = "0";
    textArea.style.position = "fixed";
    textArea.style.opacity = "0";
    
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
      const successful = document.execCommand('copy');
      if (successful) {
        toast.success(successMessage);
      } else {
        toast.error("Não foi possível copiar. Tente selecionar e copiar manualmente (Ctrl+C).");
      }
    } catch (err) {
      console.error("Erro ao copiar:", err);
      toast.error("Erro ao copiar. Por favor, copie manualmente.");
    }
    
    document.body.removeChild(textArea);
  };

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

  const handleAddFeedback = async () => {
    if (!newFeedback.trim()) {
      toast.error("Por favor, escreva o feedback");
      return;
    }
    await onAddFeedback(event.id, newFeedback);
    setNewFeedback("");
  };

  const handleUpdateFeedback = async (feedbackId: string) => {
    if (!editText.trim()) {
      toast.error("Por favor, escreva o feedback");
      return;
    }
    await onUpdateFeedback(feedbackId, editText);
    setEditingFeedback(null);
    setEditText("");
  };

  const startEditingFeedback = (feedback: Feedback) => {
    if (!canEditFeedback(feedback)) {
      toast.error("Não tem permissão para editar este feedback");
      return;
    }
    setEditingFeedback(feedback.id);
    setEditText(feedback.texto);
  };

  const handleDeleteFeedback = (feedback: Feedback) => {
    const reason = getDeleteDisabledReason(feedback);
    if (reason) {
      toast.error(reason);
      return;
    }

    // Abrir modal de confirmação
    setFeedbackToDelete(feedback);
  };

  const confirmDeleteFeedback = async () => {
    if (feedbackToDelete) {
      await onDeleteFeedback(feedbackToDelete.id);
      setFeedbackToDelete(null);
    }
  };

  const sortedFeedbacks = [...feedbacks].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  // Separar serviços restaurados e não restaurados
  const servicosRestaurados = event.servicosImpactados.filter((s) => s.horaRestauracao);
  const servicosNaoRestaurados = event.servicosImpactados.filter((s) => !s.horaRestauracao);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onBack} className="hover:bg-gray-100">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-gray-900 mb-1">Detalhes do Evento</h1>
            <p className="text-gray-600">{event.code}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={handleShareTelegram}
            variant="outline"
            size="lg"
            className="hover:bg-blue-50 hover:border-blue-300"
          >
            <MessageCircle className="h-4 w-4 mr-2" />
            Telegram
          </Button>
          <Button
            onClick={handleShareTeams}
            variant="outline"
            size="lg"
            className="hover:bg-purple-50 hover:border-purple-300"
          >
            <Share2 className="h-4 w-4 mr-2" />
            Teams
          </Button>
          <Button
            onClick={handleCopyEventInfo}
            variant="outline"
            size="lg"
            className="hover:bg-gray-50"
          >
            <Copy className="h-4 w-4 mr-2" />
            Copiar
          </Button>
          <Button
            onClick={() => onEdit(event.id)}
            className="bg-[#003168] hover:bg-[#002a56] shadow-md"
            size="lg"
          >
            <Edit className="h-4 w-4 mr-2" />
            Editar Evento
          </Button>
        </div>
      </div>

      {/* Event Details */}
      <Card className="p-6 shadow-md">
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h2 className="text-gray-900 mb-2">{event.resumo}</h2>
              {getStatusBadge(event.estado)}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-200">
            <div>
              <p className="text-gray-600 mb-1">Dashboard</p>
              <p className="text-gray-900">{event.dashboard}</p>
            </div>

            {event.ticket && (
              <div>
                <p className="text-gray-600 mb-1">Ticket</p>
                <p className="text-gray-900">{event.ticket}</p>
              </div>
            )}

            <div>
              <p className="text-gray-600 mb-1">Data de Criação</p>
              <p className="text-gray-900 flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                {formatDateTime(event.createdAt)}
              </p>
            </div>

            <div>
              <p className="text-gray-600 mb-1">Última Atualização</p>
              <p className="text-gray-900 flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                {formatDateTime(event.updatedAt)}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-200">
            <p className="text-gray-600 mb-2">Descrição</p>
            <p className="text-gray-900">{event.descricao}</p>
          </div>

          {event.tecnicosResponsaveis.length > 0 && (
            <div className="pt-4 border-t border-gray-200">
              <p className="text-gray-600 mb-2 flex items-center gap-2">
                <User className="h-4 w-4" />
                Técnicos Responsáveis
              </p>
              <div className="flex flex-wrap gap-2">
                {event.tecnicosResponsaveis.map((tech, idx) => (
                  <Badge key={idx} variant="secondary" className="bg-[#003168]/10 text-[#003168]">
                    {tech}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {event.feedbackInicial && (
            <div className="pt-4 border-t border-gray-200">
              <p className="text-gray-600 mb-2">Feedback Inicial</p>
              <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">{event.feedbackInicial}</p>
            </div>
          )}
        </div>
      </Card>

      {/* Serviços Impactados e Restaurados */}
      {event.servicosImpactados.length > 0 && (
        <Card className="p-6 shadow-md">
          <div className="mb-4">
            <h2 className="text-gray-900 flex items-center gap-2">
              <Server className="h-5 w-5 text-blue-600" />
              Serviços Impactados
            </h2>
            <p className="text-gray-500 mt-1">
              Cada serviço com suas horas individuais de impacto e restauração
            </p>
          </div>

          <div className="space-y-4">
            {/* Serviços Restaurados */}
            {servicosRestaurados.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  <h3 className="text-gray-900">Serviços Restaurados ({servicosRestaurados.length})</h3>
                </div>
                <div className="space-y-3">
                  {servicosRestaurados.map((service, idx) => (
                    <Card
                      key={idx}
                      className="p-4 bg-gradient-to-r from-green-50 to-green-100 border-green-200"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3 flex-1">
                          <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center shadow-md">
                            <CheckCircle2 className="h-5 w-5 text-white" />
                          </div>
                          <div className="flex-1">
                            <p className="text-gray-900">{service.servicoNome}</p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                              <div>
                                <p className="text-gray-600">Início do Impacto</p>
                                <p className="text-gray-900 flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {formatDateTime(service.horaInicioImpacto)}
                                </p>
                              </div>
                              <div>
                                <p className="text-gray-600">Restaurado</p>
                                <p className="text-gray-900 flex items-center gap-1">
                                  <CheckCircle2 className="h-3 w-3 text-green-600" />
                                  {formatDateTime(service.horaRestauracao!)}
                                </p>
                              </div>
                            </div>
                            {/* Calcular tempo de indisponibilidade */}
                            {service.horaRestauracao && (
                              <div className="mt-2 pt-2 border-t border-green-300">
                                <p className="text-gray-600">
                                  Tempo de indisponibilidade:{" "}
                                  <span className="text-gray-900">
                                    {(() => {
                                      const inicio = new Date(service.horaInicioImpacto);
                                      const fim = new Date(service.horaRestauracao);
                                      const diff = fim.getTime() - inicio.getTime();
                                      const horas = Math.floor(diff / (1000 * 60 * 60));
                                      const minutos = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                                      return `${horas}h ${minutos}min`;
                                    })()}
                                  </span>
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Serviços Não Restaurados */}
            {servicosNaoRestaurados.length > 0 && (
              <div className={servicosRestaurados.length > 0 ? "pt-4 border-t border-gray-200" : ""}>
                <div className="flex items-center gap-2 mb-3">
                  <AlertCircle className="h-5 w-5 text-red-600" />
                  <h3 className="text-gray-900">Serviços Ainda Impactados ({servicosNaoRestaurados.length})</h3>
                </div>
                <div className="space-y-3">
                  {servicosNaoRestaurados.map((service, idx) => (
                    <Card
                      key={idx}
                      className="p-4 bg-gradient-to-r from-red-50 to-red-100 border-red-200"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3 flex-1">
                          <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center shadow-md">
                            <AlertCircle className="h-5 w-5 text-white" />
                          </div>
                          <div className="flex-1">
                            <p className="text-gray-900">{service.servicoNome}</p>
                            <div className="mt-2">
                              <p className="text-gray-600">Início do Impacto</p>
                              <p className="text-gray-900 flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {formatDateTime(service.horaInicioImpacto)}
                              </p>
                            </div>
                            {/* Calcular tempo de indisponibilidade atual */}
                            <div className="mt-2 pt-2 border-t border-red-300">
                              <p className="text-gray-600">
                                Tempo de indisponibilidade atual:{" "}
                                <span className="text-gray-900">
                                  {(() => {
                                    const inicio = new Date(service.horaInicioImpacto);
                                    const agora = new Date();
                                    const diff = agora.getTime() - inicio.getTime();
                                    const horas = Math.floor(diff / (1000 * 60 * 60));
                                    const minutos = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                                    return `${horas}h ${minutos}min`;
                                  })()}
                                </span>
                              </p>
                            </div>
                            <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-300 mt-2">
                              Aguardando restauração
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Feedbacks Section */}
      <Card className="p-6 shadow-md">
        <h2 className="text-gray-900 mb-4">Feedbacks</h2>

        {/* Add New Feedback */}
        <div className="mb-6 p-4 bg-gradient-to-r from-[#003168]/5 to-[#003168]/10 rounded-lg border border-[#003168]/20">
          <Textarea
            placeholder="Adicionar novo feedback..."
            value={newFeedback}
            onChange={(e) => setNewFeedback(e.target.value)}
            rows={3}
            className="mb-3 bg-white"
          />
          <Button
            onClick={handleAddFeedback}
            className="bg-[#003168] hover:bg-[#002a56] shadow-md"
          >
            Adicionar Feedback
          </Button>
        </div>

        {/* Feedbacks Timeline */}
        <div className="space-y-4">
          {sortedFeedbacks.map((feedback, index) => (
            <div key={feedback.id} className="relative">
              {index !== sortedFeedbacks.length - 1 && (
                <div className="absolute left-4 top-12 bottom-0 w-0.5 bg-gray-200" />
              )}
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-br from-[#003168] to-[#004080] rounded-full flex items-center justify-center text-white z-10 shadow-md">
                  {feedback.autor.charAt(0)}
                </div>
                <div className="flex-1 pb-6">
                  <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-gray-900">{feedback.autor}</p>
                          {currentUser && currentUser.id === feedback.createdById && (
                            <Badge variant="outline" className="text-[#003168] border-[#003168]/30 text-xs">
                              Você
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-gray-500">
                          <span>{formatDateTime(feedback.createdAt)}</span>
                          {feedback.updatedAt !== feedback.createdAt && (
                            <Badge variant="secondary" className="text-xs bg-amber-50 text-amber-700 border-amber-200">
                              Editado em {formatDateTime(feedback.updatedAt)}
                            </Badge>
                          )}
                        </div>
                      </div>
                      {editingFeedback !== feedback.id && (
                        <div className="flex gap-1">
                          {canEditFeedback(feedback) && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => startEditingFeedback(feedback)}
                              className="hover:bg-[#003168]/10"
                              title="Editar feedback"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          )}
                          {canDeleteFeedback(feedback) ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteFeedback(feedback)}
                              className="hover:bg-red-50 text-red-600"
                              title="Remover feedback"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          ) : (
                            getDeleteDisabledReason(feedback) && currentUser && (
                              <div 
                                className="text-gray-300 px-2 py-1" 
                                title={getDeleteDisabledReason(feedback) || ""}
                              >
                                <Trash2 className="h-4 w-4" />
                              </div>
                            )
                          )}
                          {!canEditFeedback(feedback) && currentUser && (
                            <div className="text-gray-400 px-2 py-1" title="Não pode editar feedback de outro utilizador">
                              <Lock className="h-4 w-4" />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    {editingFeedback === feedback.id ? (
                      <div className="space-y-2">
                        <Textarea
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          rows={3}
                        />
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleUpdateFeedback(feedback.id)}
                            className="bg-[#003168] hover:bg-[#002a56]"
                          >
                            Guardar
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setEditingFeedback(null);
                              setEditText("");
                            }}
                          >
                            Cancelar
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-gray-700">{feedback.texto}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
          {sortedFeedbacks.length === 0 && (
            <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
              <User className="h-12 w-12 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-500">Nenhum feedback registado</p>
              <p className="text-gray-400 mt-1">Seja o primeiro a adicionar um feedback!</p>
            </div>
          )}
        </div>
      </Card>

      {/* Modal de Confirmação de Remoção */}
      <AlertDialog open={!!feedbackToDelete} onOpenChange={(open) => !open && setFeedbackToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover Feedback</AlertDialogTitle>
            <AlertDialogDescription>
              Tem a certeza que deseja remover este feedback? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {feedbackToDelete && (
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 space-y-2">
              <p className="text-gray-700 italic">
                "{feedbackToDelete.texto.substring(0, 150)}{feedbackToDelete.texto.length > 150 ? '...' : ''}"
              </p>
              <p className="text-gray-500">
                Por {feedbackToDelete.autor} em {formatDateTime(feedbackToDelete.createdAt)}
              </p>
            </div>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteFeedback}
              className="bg-red-600 hover:bg-red-700"
            >
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
