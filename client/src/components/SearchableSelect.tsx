import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Check, ChevronDown, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchableSelectProps {
  value: string;
  onValueChange: (value: string) => void;
  options: string[];
  placeholder: string;
  searchPlaceholder?: string;
  emptyText?: string;
  className?: string;
  "data-testid"?: string;
}

export function SearchableSelect({
  value,
  onValueChange,
  options,
  placeholder,
  searchPlaceholder = "Поиск...",
  emptyText = "Ничего не найдено",
  className,
  "data-testid": testId,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filteredOptions = useMemo(() => {
    if (!search.trim()) return options.slice(0, 100);
    const searchLower = search.toLowerCase().trim();
    return options
      .filter((opt) => opt.toLowerCase().includes(searchLower))
      .slice(0, 100);
  }, [options, search]);

  const handleSelect = (selectedValue: string) => {
    onValueChange(selectedValue === value ? "" : selectedValue);
    setOpen(false);
    setSearch("");
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onValueChange("");
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            "w-full justify-between font-normal h-10",
            !value && "text-muted-foreground",
            className
          )}
          data-testid={testId}
        >
          <span className="truncate">{value || placeholder}</span>
          <div className="flex items-center gap-1 ml-2 shrink-0">
            {value && (
              <X
                className="h-4 w-4 opacity-50 hover:opacity-100"
                onClick={handleClear}
              />
            )}
            <ChevronDown className="h-4 w-4 opacity-50" />
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
        <div className="p-2 border-b">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 h-9"
              data-testid={`${testId}-search`}
            />
          </div>
        </div>
        <ScrollArea className="h-64">
          <div className="p-1">
            <button
              className={cn(
                "w-full flex items-center justify-between px-2 py-1.5 rounded-md text-sm text-left hover-elevate",
                !value && "bg-primary/10"
              )}
              onClick={() => handleSelect("")}
              data-testid={`${testId}-option-all`}
            >
              <span>{placeholder}</span>
              {!value && <Check className="h-4 w-4 text-primary" />}
            </button>
            {filteredOptions.length === 0 ? (
              <div className="py-6 text-center text-sm text-muted-foreground">
                {emptyText}
              </div>
            ) : (
              filteredOptions.map((option) => (
                <button
                  key={option}
                  className={cn(
                    "w-full flex items-center justify-between px-2 py-1.5 rounded-md text-sm text-left hover-elevate",
                    value === option && "bg-primary/10"
                  )}
                  onClick={() => handleSelect(option)}
                  data-testid={`${testId}-option-${option}`}
                >
                  <span className="truncate">{option}</span>
                  {value === option && <Check className="h-4 w-4 text-primary" />}
                </button>
              ))
            )}
            {options.length > 100 && !search && (
              <div className="py-2 text-center text-xs text-muted-foreground">
                Введите текст для поиска среди {options.length} вариантов
              </div>
            )}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
