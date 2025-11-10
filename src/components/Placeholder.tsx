import { Card } from "./ui/card";
import { FileText } from "lucide-react";

interface PlaceholderProps {
  type: "relatorios";
}

export function Placeholder({ type }: PlaceholderProps) {
  const config = {
    relatorios: {
      icon: FileText,
      title: "Relatórios",
      description: "Gerar e visualizar relatórios de eventos",
    },
  };

  const { icon: Icon, title, description } = config[type];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-gray-900 mb-2">{title}</h1>
        <p className="text-gray-600">{description}</p>
      </div>

      <Card className="p-12 shadow-md">
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-gradient-to-br from-[#003168] to-[#004080] rounded-full flex items-center justify-center shadow-lg">
              <Icon className="h-8 w-8 text-white" />
            </div>
          </div>
          <p className="text-gray-600">
            Esta funcionalidade estará disponível em breve.
          </p>
        </div>
      </Card>
    </div>
  );
}