import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";
import { COUNTRIES, type CountryData } from "@/lib/countries";

interface CountrySelectorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (country: CountryData) => void;
  selectedCountryId?: string;
}

export function CountrySelector({ open, onOpenChange, onSelect, selectedCountryId }: CountrySelectorProps) {
  const [search, setSearch] = useState("");

  const filteredCountries = COUNTRIES.filter(country =>
    country.name.toLowerCase().includes(search.toLowerCase()) ||
    country.id.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelect = (country: CountryData) => {
    onSelect(country);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl" data-testid="dialog-country-selector">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display">Select Your Country</DialogTitle>
          <div className="relative mt-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search countries..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
              data-testid="input-country-search"
            />
          </div>
        </DialogHeader>

        <ScrollArea className="h-[400px] mt-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
            {filteredCountries.map((country) => (
              <Button
                key={country.id}
                variant={selectedCountryId === country.id ? "default" : "outline"}
                className="h-auto py-3 px-4 flex flex-col items-center gap-2 hover-elevate active-elevate-2"
                onClick={() => handleSelect(country)}
                data-testid={`button-select-country-${country.id}`}
              >
                <span className="text-3xl" aria-hidden="true">{country.flag}</span>
                <span className="text-xs text-center font-medium line-clamp-2">
                  {country.name}
                </span>
              </Button>
            ))}
          </div>
          {filteredCountries.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No countries found matching "{search}"</p>
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
