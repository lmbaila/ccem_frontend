import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { MessageSquare, Star, X } from "lucide-react";
import { formatDateTime } from "../utils/dateFormatter";

interface Feedback {
  id: string;
  eventId: string;
  eventCode: string;
  message: string;
  rating?: number;
  createdAt: string;
  userName?: string;
}

interface FeedbackNotificationsProps {
  feedbacks: Feedback[];
}

export function FeedbackNotifications({ feedbacks }: FeedbackNotificationsProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    if (!feedbacks || feedbacks.length === 0) return;

    // Mostrar notificação de 5 em 5 minutos
    const interval = setInterval(() => {
      setIsDismissed(false);
      setIsVisible(true);
      
      // Avançar para o próximo feedback
      setCurrentIndex((prev) => (prev + 1) % feedbacks.length);

      // Esconder depois de 10 segundos (se não for dismissado)
      setTimeout(() => {
        setIsVisible(false);
      }, 10000);
    }, 5 * 60 * 1000); // 5 minutos

    // Mostrar a primeira notificação imediatamente
    setIsVisible(true);
    setTimeout(() => {
      if (!isDismissed) {
        setIsVisible(false);
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [feedbacks, isDismissed]);

  if (!feedbacks || feedbacks.length === 0 || isDismissed) return null;

  const currentFeedback = feedbacks[currentIndex];

  const handleDismiss = () => {
    setIsVisible(false);
    setIsDismissed(true);
  };

  return (
    <AnimatePresence>
      {isVisible && currentFeedback && (
        <motion.div
          initial={{ opacity: 0, x: 400, y: 0 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, x: 400, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="fixed top-20 right-6 z-50 w-96 max-w-[90vw]"
          onMouseMove={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
        >
          <Card className="bg-white border-[#003168] border-2 shadow-2xl p-4">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-blue-50">
                  <MessageSquare className="h-5 w-5 text-[#003168]" />
                </div>
                <div>
                  <p className="text-sm">Novo Feedback</p>
                  <p className="text-xs text-gray-500">
                    Evento {currentFeedback.eventCode}
                  </p>
                </div>
              </div>
              <button
                onClick={handleDismiss}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2">
              {currentFeedback.rating && (
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < currentFeedback.rating!
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-gray-300"
                      }`}
                    />
                  ))}
                </div>
              )}

              <p className="text-sm text-gray-700 line-clamp-3">
                {currentFeedback.message}
              </p>

              <div className="flex items-center justify-between pt-2 border-t">
                <p className="text-xs text-gray-500">
                  {currentFeedback.userName || "Anónimo"}
                </p>
                <p className="text-xs text-gray-400">
                  {formatDateTime(currentFeedback.createdAt)}
                </p>
              </div>
            </div>

            {feedbacks.length > 1 && (
              <div className="flex gap-1 justify-center mt-3 pt-3 border-t">
                {feedbacks.slice(0, 5).map((_, idx) => (
                  <div
                    key={idx}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === currentIndex % 5
                        ? "w-6 bg-[#003168]"
                        : "w-1.5 bg-gray-300"
                    }`}
                  />
                ))}
              </div>
            )}
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
