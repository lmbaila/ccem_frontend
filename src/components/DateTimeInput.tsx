import { forwardRef } from "react";
import DatePicker, { registerLocale } from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { pt } from "date-fns/locale/pt";
import { Calendar } from "lucide-react";
import { cn } from "./ui/utils";

// Registrar locale português
registerLocale("pt", pt);

interface DateTimeInputProps {
  value?: string;
  onChange?: (value: string) => void;
  className?: string;
  disabled?: boolean;
  placeholder?: string;
  minDate?: Date;
  maxDate?: Date;
}

/**
 * DatePicker para data e hora
 * Formatado para Moçambique (Africa/Maputo timezone)
 * Usa formato 24 horas (HH:mm) automaticamente
 */
export function DateTimeInput({ 
  value, 
  onChange, 
  className,
  disabled,
  placeholder = "Selecione data e hora",
  minDate,
  maxDate,
}: DateTimeInputProps) {
  // Converter string ISO para Date ou null
  const selectedDate = value ? new Date(value) : null;

  const handleChange = (date: Date | null) => {
    if (date && onChange) {
      // Converter para ISO string no formato esperado
      const isoString = date.toISOString();
      onChange(isoString);
    } else if (!date && onChange) {
      onChange('');
    }
  };

  // Custom Input Component
  const CustomInput = forwardRef<HTMLInputElement, any>(({ value, onClick }, ref) => (
    <div className={cn("relative", className)}>
      <input
        ref={ref}
        type="text"
        value={value || ''}
        onClick={onClick}
        placeholder={placeholder}
        disabled={disabled}
        readOnly
        className={cn(
          "flex h-9 w-full rounded-md border border-input bg-white px-3 py-2 text-sm",
          "hover:border-slate-300 cursor-pointer",
          "focus-visible:outline-none focus-visible:border-primary focus-visible:ring-primary/20 focus-visible:ring-[3px]",
          "disabled:cursor-not-allowed disabled:opacity-50",
          "shadow-sm transition-all",
          "pl-9"
        )}
      />
      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none" />
    </div>
  ));

  CustomInput.displayName = "CustomInput";

  return (
    <DatePicker
      selected={selectedDate}
      onChange={handleChange}
      showTimeSelect
      timeFormat="HH:mm"
      timeIntervals={15}
      dateFormat="dd/MM/yyyy HH:mm"
      timeCaption="Hora"
      disabled={disabled}
      minDate={minDate}
      maxDate={maxDate}
      customInput={<CustomInput />}
      locale="pt"
    />
  );
}
