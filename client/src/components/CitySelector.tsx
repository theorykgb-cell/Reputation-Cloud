import { useState } from "react";
import { useCities, useUserPreferences, useUpdateUserPreferences } from "@/hooks/use-cities";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MapPin, Search, Check, X } from "lucide-react";
import type { City } from "@shared/schema";

interface CitySelectorProps {
  variant?: "header" | "compact";
}

export function CitySelector({ variant = "header" }: CitySelectorProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const { user } = useAuth();
  const { data: preferences } = useUserPreferences();
  const { data: cities, isLoading } = useCities(search);
  const updatePreferences = useUpdateUserPreferences();

  const selectedCity = preferences?.city;

  const handleSelectCity = (city: City | null) => {
    updatePreferences.mutate(city?.id ?? null, {
      onSuccess: () => setOpen(false),
    });
  };

  const popularCities = [
    "Москва", "Санкт-Петербург", "Новосибирск", "Екатеринбург", 
    "Казань", "Нижний Новгород", "Красноярск", "Самара"
  ];

  const filteredPopular = cities?.filter(c => popularCities.includes(c.name)) || [];
  const otherCities = cities?.filter(c => !popularCities.includes(c.name)) || [];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size={variant === "compact" ? "sm" : "default"}
          className="gap-2"
          data-testid="button-city-selector"
        >
          <MapPin className="w-4 h-4" />
          <span className="max-w-32 truncate">
            {selectedCity?.name || "Выбрать город"}
          </span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Выберите город</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Поиск города..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
              data-testid="input-city-search"
            />
          </div>

          {selectedCity && (
            <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary" />
                <span className="font-medium">{selectedCity.name}</span>
                <span className="text-sm text-muted-foreground">{selectedCity.region}</span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleSelectCity(null)}
                data-testid="button-clear-city"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          )}

          <ScrollArea className="h-80">
            {isLoading ? (
              <div className="flex items-center justify-center h-20">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
              </div>
            ) : (
              <div className="space-y-4">
                {!search && filteredPopular.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-muted-foreground mb-2">
                      Популярные города
                    </h4>
                    <div className="grid grid-cols-2 gap-2">
                      {filteredPopular.map((city) => (
                        <CityItem
                          key={city.id}
                          city={city}
                          isSelected={selectedCity?.id === city.id}
                          onSelect={handleSelectCity}
                        />
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  {!search && <h4 className="text-sm font-medium text-muted-foreground mb-2">
                    Все города
                  </h4>}
                  <div className="space-y-1">
                    {(search ? cities : otherCities)?.map((city) => (
                      <CityItem
                        key={city.id}
                        city={city}
                        isSelected={selectedCity?.id === city.id}
                        onSelect={handleSelectCity}
                        showRegion
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface CityItemProps {
  city: City;
  isSelected: boolean;
  onSelect: (city: City) => void;
  showRegion?: boolean;
}

function CityItem({ city, isSelected, onSelect, showRegion }: CityItemProps) {
  return (
    <button
      onClick={() => onSelect(city)}
      className={`w-full flex items-center justify-between p-2 rounded-lg text-left hover-elevate ${
        isSelected ? "bg-primary/10" : ""
      }`}
      data-testid={`button-city-${city.id}`}
    >
      <div>
        <span className="font-medium">{city.name}</span>
        {showRegion && (
          <span className="text-sm text-muted-foreground ml-2">{city.region}</span>
        )}
      </div>
      {isSelected && <Check className="w-4 h-4 text-primary" />}
    </button>
  );
}
