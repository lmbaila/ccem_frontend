import { useState, useRef, useEffect } from "react";
import { Check, X, ChevronDown, Search, Loader2 } from "lucide-react";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";

interface MultiSelectWithSearchProps {
  selected: string[];
  onChange: (selected: string[]) => void;
  placeholder?: string;
  onSearch: (query: string) => Promise<Array<{ id: string; nome: string }>>;
}

export function MultiSelectWithSearch({ 
  selected, 
  onChange, 
  placeholder = "Selecionar...",
  onSearch 
}: MultiSelectWithSearchProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [options, setOptions] = useState<Array<{ id: string; nome: string }>>([]);
  const [isLoading, setIsLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch options when debounced search changes
  useEffect(() => {
    if (!isOpen) return;

    const fetchOptions = async () => {
      setIsLoading(true);
      try {
        const results = await onSearch(debouncedSearch);
        setOptions(results);
      } catch (error) {
        console.error("Erro ao buscar opções:", error);
        setOptions([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchOptions();
  }, [debouncedSearch, onSearch, isOpen]);

  // Load initial options when opening
  useEffect(() => {
    if (isOpen && options.length === 0 && !searchTerm) {
      const fetchInitialOptions = async () => {
        setIsLoading(true);
        try {
          const results = await onSearch("");
          setOptions(results);
        } catch (error) {
          console.error("Erro ao buscar opções iniciais:", error);
          setOptions([]);
        } finally {
          setIsLoading(false);
        }
      };

      fetchInitialOptions();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleOption = (optionName: string) => {
    if (selected.includes(optionName)) {
      onChange(selected.filter((s) => s !== optionName));
    } else {
      onChange([...selected, optionName]);
    }
  };

  const removeOption = (optionName: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(selected.filter((s) => s !== optionName));
  };

  return (
    <div ref={containerRef} className="relative">
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="min-h-[42px] w-full px-3 py-2 border border-gray-300 rounded-lg bg-white cursor-pointer hover:border-[#003168] transition-colors flex items-center justify-between gap-2"
      >
        <div className="flex-1 flex flex-wrap gap-1.5">
          {selected.length === 0 ? (
            <span className="text-gray-500">{placeholder}</span>
          ) : (
            selected.map((item) => (
              <Badge
                key={item}
                variant="secondary"
                className="bg-[#003168] text-white hover:bg-[#003168]"
              >
                {item}
                <button
                  onClick={(e) => removeOption(item, e)}
                  className="ml-1 hover:bg-white/20 rounded-full p-0.5"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))
          )}
        </div>
        <ChevronDown
          className={`h-4 w-4 text-gray-500 transition-transform ${
            isOpen ? "transform rotate-180" : ""
          }`}
        />
      </div>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-64 overflow-hidden">
          <div className="p-2 border-b border-gray-200">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Pesquisar serviços..."
                className="pl-9"
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          </div>
          <div className="max-h-48 overflow-y-auto p-1">
            {isLoading ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="h-5 w-5 animate-spin text-[#003168]" />
                <span className="ml-2 text-gray-500">A carregar...</span>
              </div>
            ) : options.length === 0 ? (
              <div className="px-3 py-2 text-gray-500 text-center">
                Nenhum resultado encontrado
              </div>
            ) : (
              options.map((option) => {
                const isSelected = selected.includes(option.nome);
                return (
                  <div
                    key={option.id}
                    onClick={() => toggleOption(option.nome)}
                    className={`flex items-center gap-2 px-3 py-2 rounded cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-[#003168]/10 text-[#003168]"
                        : "hover:bg-gray-100"
                    }`}
                  >
                    <div
                      className={`w-4 h-4 border rounded flex items-center justify-center ${
                        isSelected
                          ? "bg-[#003168] border-[#003168]"
                          : "border-gray-300"
                      }`}
                    >
                      {isSelected && <Check className="h-3 w-3 text-white" />}
                    </div>
                    <span>{option.nome}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
