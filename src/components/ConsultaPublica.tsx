import { useState } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
import { toast } from "sonner@2.0.3";
import { Search, ArrowLeft, Clock, AlertCircle, CheckCircle2, Activity, Share2, Send, Copy, Eye } from "lucide-react";
import eventsService from "../services/events.service";
import { Event, Feedback } from "../types";
import { formatDateTime } from "../utils/dateFormatter";

interface ConsultaPublicaProps {
  onBack: () => void;
}

export function ConsultaPublica({ onBack }: ConsultaPublicaProps) {
  const [searchCode, setSearchCode] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [event, setEvent] = useState<Event | null>(null);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [notFound, setNotFound] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewMessage, setPreviewMessage] = useState("");

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!searchCode.trim()) {
      toast.error("Por favor, digite o código do evento");
      return;
    }

    setIsSearching(true);
    setNotFound(false);
    setEvent(null);
    setFeedbacks([]);

    try {
      // Buscar evento pelo código
      const result = await eventsService.getByCode(searchCode.trim());
      
      if (result) {
        setEvent(result.event);
        setFeedbacks(result.feedbacks);
        toast.success("Evento encontrado!");
      } else {
        setNotFound(true);
        toast.error("Evento não encontrado. Verifique o código e tente novamente.");
      }
    } catch (error: any) {
      setNotFound(true);
      toast.error("Evento não encontrado. Verifique o código e tente novamente.");
    } finally {
      setIsSearching(false);
    }
  };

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
    if (!event) return;
    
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
    if (!event) return;
    
    const message = formatEventMessage(event, feedbacks);
    copyToClipboard(message, "Mensagem copiada! Cole no Teams para partilhar.");
  };

  const handleCopyEventInfo = () => {
    if (!event) return;
    
    const message = formatEventMessage(event, feedbacks);
    copyToClipboard(message, "Informação do evento copiada!");
  };

  // Função auxiliar para copiar com fallback
  const copyToClipboard = (text: string, successMessage: string) => {
    // Garantir que o texto não está vazio
    if (!text || text.trim() === "") {
      toast.error("Texto vazio, nada para copiar");
      return;
    }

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
    // Garantir que todo o texto é atribuído
    textArea.value = text;
    
    // Evitar scroll da página e tornar invisível
    textArea.style.top = "0";
    textArea.style.left = "0";
    textArea.style.position = "fixed";
    textArea.style.opacity = "0";
    textArea.style.pointerEvents = "none";
    textArea.style.width = "2em";
    textArea.style.height = "2em";
    
    document.body.appendChild(textArea);
    
    // Selecionar todo o conteúdo
    textArea.focus();
    textArea.select();
    textArea.setSelectionRange(0, text.length);
    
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

  const handlePreviewMessage = () => {
    if (!event) return;
    
    const message = formatEventMessage(event, feedbacks);
    setPreviewMessage(message);
    setShowPreview(true);
  };

  // Função para converter Markdown simples em HTML
  const renderMarkdown = (text: string) => {
    return text
      // Negrito: *texto* -> <strong>texto</strong>
      .replace(/\*([^*]+)\*/g, '<strong>$1</strong>')
      // Itálico: _texto_ -> <em>texto</em>
      .replace(/_([^_]+)_/g, '<em>$1</em>')
      // Quebras de linha
      .replace(/\n/g, '<br />');
  };

  const getStatusIcon = (estado: string) => {
    switch (estado) {
      case "Aberto":
        return <AlertCircle className="w-4 h-4" />;
      case "Em Progresso":
        return <Activity className="w-4 h-4" />;
      case "Resolvido":
      case "Encerrado":
        return <CheckCircle2 className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const getStatusColor = (estado: string) => {
    switch (estado) {
      case "Aberto":
        return "bg-red-100 text-red-800 border-red-200";
      case "Em Progresso":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "Resolvido":
      case "Encerrado":
        return "bg-green-100 text-green-800 border-green-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getPriorityColor = (prioridade: string) => {
    switch (prioridade.toLowerCase()) {
      case "critica":
      case "critical":
        return "bg-red-100 text-red-800 border-red-200";
      case "alta":
      case "high":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "media":
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "baixa":
      case "low":
        return "bg-green-100 text-green-800 border-green-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#003168] via-[#004080] to-[#0050a0] p-4">
      <div className="max-w-4xl mx-auto py-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            onClick={onBack}
            variant="ghost"
            className="text-white hover:bg-white/10 mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar ao Login
          </Button>
          
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-2xl shadow-xl mb-4">
              <div className="w-16 h-16 bg-[#003168] rounded-xl flex items-center justify-center">
                <span className="text-white text-2xl">SB</span>
              </div>
            </div>
            <h1 className="text-white mb-2">Consulta de Eventos</h1>
            <p className="text-blue-100">Acompanhe o andamento do seu evento</p>
          </div>
        </div>

        {/* Search Form */}
        <Card className="p-6 shadow-2xl border-0 mb-6">
          <form onSubmit={handleSearch} className="space-y-4">
            <div>
              <Label htmlFor="searchCode" className="text-gray-700">
                Código do Evento
              </Label>
              <div className="flex gap-2 mt-1.5">
                <Input
                  id="searchCode"
                  type="text"
                  value={searchCode}
                  onChange={(e) => setSearchCode(e.target.value)}
                  placeholder="Ex: A1B2C3D4"
                  className="h-11"
                  disabled={isSearching}
                />
                <Button
                  type="submit"
                  className="bg-[#003168] hover:bg-[#002a56] h-11 px-6"
                  disabled={isSearching}
                >
                  {isSearching ? (
                    <>
                      <Clock className="w-4 h-4 mr-2 animate-spin" />
                      A pesquisar...
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4 mr-2" />
                      Pesquisar
                    </>
                  )}
                </Button>
              </div>
            </div>
          </form>
        </Card>

        {/* Info Card - shown when no search performed */}
        {!event && !notFound && !isSearching && (
          <Card className="p-6 shadow-2xl border-0 mb-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <Search className="w-5 h-5 text-[#003168]" />
                </div>
                <div className="flex-1">
                  <h3 className="text-gray-900 mb-2">Como consultar um evento?</h3>
                  <p className="text-gray-600 mb-3">
                    Digite o código do evento no campo acima e clique em "Pesquisar" para visualizar 
                    todas as informações e atualizações relacionadas.
                  </p>
                </div>
              </div>

              <Separator />

              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                  <Share2 className="w-5 h-5 text-green-700" />
                </div>
                <div className="flex-1">
                  <h3 className="text-gray-900 mb-2">Partilhar informações</h3>
                  <p className="text-gray-600 mb-3">
                    Após pesquisar um evento, poderá partilhar as informações diretamente no 
                    Telegram ou Microsoft Teams, ou copiar para outros usos.
                  </p>
                </div>
              </div>

              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <p className="text-sm text-gray-700">
                  <strong>Exemplos de códigos:</strong> A1B2C3D4, E5F6G7H8, I9J0K1L2, Y5Z6A7B8
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Not Found Message */}
        {notFound && (
          <Card className="p-6 shadow-2xl border-0 mb-6">
            <div className="text-center py-8">
              <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-gray-900 mb-2">Evento não encontrado</h3>
              <p className="text-gray-600">
                Verifique se o código está correto e tente novamente.
              </p>
            </div>
          </Card>
        )}

        {/* Event Details */}
        {event && (
          <div className="space-y-6">
            {/* Event Info Card */}
            <Card className="p-6 shadow-2xl border-0">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h2 className="text-gray-900 mb-1">{event.code}</h2>
                  <p className="text-gray-600">{event.resumo}</p>
                </div>
                <div className="flex gap-2">
                  <Badge className={`${getStatusColor(event.estado)} border`}>
                    {getStatusIcon(event.estado)}
                    <span className="ml-1.5">{event.estado}</span>
                  </Badge>
                  <Badge className={`${getPriorityColor(event.prioridade)} border`}>
                    {event.prioridade}
                  </Badge>
                </div>
              </div>

              {/* Share Buttons */}
              <div className="flex flex-wrap gap-2 mb-4">
                <Button
                  onClick={handlePreviewMessage}
                  variant="outline"
                  size="sm"
                  className="border-[#003168] text-[#003168] hover:bg-blue-50"
                >
                  <Eye className="w-4 h-4 mr-2" />
                  Pré-visualizar
                </Button>
                <Button
                  onClick={handleShareTelegram}
                  variant="outline"
                  size="sm"
                  className="border-blue-500 text-blue-600 hover:bg-blue-50"
                >
                  <Send className="w-4 h-4 mr-2" />
                  Telegram
                </Button>
                <Button
                  onClick={handleShareTeams}
                  variant="outline"
                  size="sm"
                  className="border-purple-500 text-purple-600 hover:bg-purple-50"
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Teams
                </Button>
                <Button
                  onClick={handleCopyEventInfo}
                  variant="outline"
                  size="sm"
                  className="border-gray-500 text-gray-600 hover:bg-gray-50"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Copiar
                </Button>
              </div>

              <Separator className="my-4" />

              <div className="grid gap-4">
                <div>
                  <Label className="text-gray-600">Descrição</Label>
                  <p className="text-gray-900 mt-1">{event.descricao}</p>
                </div>

                {event.ticket && (
                  <div>
                    <Label className="text-gray-600">Ticket</Label>
                    <p className="text-gray-900 mt-1">{event.ticket}</p>
                  </div>
                )}

                <div>
                  <Label className="text-gray-600">Dashboard</Label>
                  <p className="text-gray-900 mt-1">{event.dashboard}</p>
                </div>

                {event.servicosImpactados && event.servicosImpactados.length > 0 && (
                  <div>
                    <Label className="text-gray-600 mb-2 block">Serviços Impactados</Label>
                    <div className="space-y-3">
                      {event.servicosImpactados.map((servico, index) => {
                        const isRestored = !!servico.horaRestauracao;
                        const bgColor = isRestored ? "bg-green-50" : "bg-red-50";
                        const borderColor = isRestored ? "border-green-200" : "border-red-200";
                        
                        return (
                          <div key={index} className={`${bgColor} rounded-lg p-3 border ${borderColor}`}>
                            <div className="flex items-start justify-between mb-2">
                              <p className="text-gray-900 flex-1">{servico.servicoNome}</p>
                              <Badge 
                                className={`ml-2 text-xs ${
                                  isRestored 
                                    ? "bg-green-100 text-green-700 border-green-300" 
                                    : "bg-red-100 text-red-700 border-red-300"
                                } border`}
                              >
                                {isRestored ? "Restaurado" : "Sem Restauração"}
                              </Badge>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-sm">
                              <div>
                                <span className="text-gray-600">Início do Impacto:</span>
                                <p className="text-gray-900">
                                  {formatDateTime(servico.horaInicioImpacto)}
                                </p>
                              </div>
                              {servico.horaRestauracao && (
                                <div>
                                  <span className="text-gray-600">Restauração:</span>
                                  <p className="text-gray-900">
                                    {formatDateTime(servico.horaRestauracao)}
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {event.tecnicosResponsaveis && event.tecnicosResponsaveis.length > 0 && (
                  <div>
                    <Label className="text-gray-600">Técnicos Responsáveis</Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {event.tecnicosResponsaveis.map((tecnico, index) => (
                        <Badge key={index} variant="outline" className="bg-blue-50">
                          {tecnico}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div>
                    <Label className="text-gray-600">Criado em</Label>
                    <p className="text-gray-900 mt-1">
                      {formatDateTime(event.createdAt)}
                    </p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Última atualização</Label>
                    <p className="text-gray-900 mt-1">
                      {formatDateTime(event.updatedAt)}
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Feedbacks Timeline */}
            <Card className="p-6 shadow-2xl border-0">
              <h3 className="text-gray-900 mb-4">
                Timeline de Atualizações ({feedbacks.length})
              </h3>

              {feedbacks.length === 0 ? (
                <div className="text-center py-8">
                  <Clock className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600">Nenhuma atualização registrada ainda.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {feedbacks
                    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                    .map((feedback, index) => (
                      <div key={feedback.id} className="relative">
                        {index !== feedbacks.length - 1 && (
                          <div className="absolute left-3 top-8 bottom-0 w-0.5 bg-gray-200" />
                        )}
                        <div className="flex gap-3">
                          <div className="flex-shrink-0 w-6 h-6 rounded-full bg-[#003168] flex items-center justify-center mt-1">
                            <div className="w-2 h-2 rounded-full bg-white" />
                          </div>
                          <div className="flex-1 bg-gray-50 rounded-lg p-4 border border-gray-200">
                            <div className="flex items-start justify-between mb-2">
                              <p className="text-gray-900">{feedback.autor}</p>
                              <span className="text-gray-500 text-sm">
                                {formatDateTime(feedback.createdAt)}
                              </span>
                            </div>
                            <p className="text-gray-700 whitespace-pre-wrap">{feedback.texto}</p>
                            {feedback.updatedAt !== feedback.createdAt && (
                              <p className="text-gray-500 text-sm mt-2">
                                Editado em {formatDateTime(feedback.updatedAt)}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </Card>
          </div>
        )}

        {/* Footer */}
        <p className="text-blue-100 text-center mt-8">
          © 2025 Standard Bank. Todos os direitos reservados.
        </p>
      </div>

      {/* Preview Dialog */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="!w-[60vw] !max-w-[60vw] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Pré-visualização da Mensagem</DialogTitle>
            <DialogDescription>
              Esta é a mensagem que será partilhada no Telegram ou Teams
            </DialogDescription>
          </DialogHeader>
          
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <div 
              className="text-sm text-gray-700 font-sans leading-relaxed"
              dangerouslySetInnerHTML={{ __html: renderMarkdown(previewMessage) }}
            />
          </div>

          <DialogFooter className="gap-2">
            <Button
              onClick={() => {
                setShowPreview(false);
                handleShareTelegram();
              }}
              className="bg-blue-500 hover:bg-blue-600"
            >
              <Send className="w-4 h-4 mr-2" />
              Partilhar no Telegram
            </Button>
            <Button
              onClick={() => {
                setShowPreview(false);
                handleShareTeams();
              }}
              className="bg-purple-500 hover:bg-purple-600"
            >
              <Share2 className="w-4 h-4 mr-2" />
              Copiar para Teams
            </Button>
            <Button
              onClick={() => {
                if (!previewMessage) {
                  toast.error("Nenhuma mensagem para copiar");
                  return;
                }
                copyToClipboard(previewMessage, "Mensagem completa copiada para a área de transferência!");
              }}
              variant="outline"
            >
              <Copy className="w-4 h-4 mr-2" />
              Copiar Texto
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
