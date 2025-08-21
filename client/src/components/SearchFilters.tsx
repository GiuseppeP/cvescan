import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, Dock, AlertTriangle, X } from "lucide-react";
import type { SearchFilters as SearchFiltersType } from "@/lib/types";

interface SearchFiltersProps {
  filters: SearchFiltersType;
  onSearch: (filters: SearchFiltersType) => void;
  isLoading?: boolean;
}

export default function SearchFilters({ filters, onSearch, isLoading }: SearchFiltersProps) {
  const [localFilters, setLocalFilters] = useState<SearchFiltersType>(filters);

  const handleSearch = () => {
    onSearch(localFilters);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const removeFilter = (filterType: keyof SearchFiltersType) => {
    const newFilters = { ...localFilters, [filterType]: "" };
    setLocalFilters(newFilters);
    onSearch(newFilters);
  };

  const activeFilters = Object.entries(localFilters).filter(([_, value]) => value !== "");

  return (
    <Card className="mb-6">
      <CardContent className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Search Input */}
          <div className="lg:col-span-5">
            <Label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-2">
              <Search className="w-4 h-4 inline mr-2" />
              Search CVEs
            </Label>
            <Input
              id="search"
              placeholder="Enter CVE ID or keywords..."
              value={localFilters.search}
              onChange={(e) => setLocalFilters({ ...localFilters, search: e.target.value })}
              onKeyDown={handleKeyDown}
              data-testid="input-search"
              className="w-full"
            />
          </div>

          {/* OS Filter */}
          <div className="lg:col-span-3">
            <Label htmlFor="os-filter" className="block text-sm font-medium text-gray-700 mb-2">
              <Dock className="w-4 h-4 inline mr-2" />
              Operating System
            </Label>
            <Select 
              value={localFilters.operatingSystem || "all"} 
              onValueChange={(value) => setLocalFilters({ ...localFilters, operatingSystem: value === "all" ? "" : value })}
            >
              <SelectTrigger data-testid="select-os">
                <SelectValue placeholder="All Operating Systems" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Operating Systems</SelectItem>
                <SelectItem value="windows">Windows</SelectItem>
                <SelectItem value="linux">Linux</SelectItem>
                <SelectItem value="macos">macOS</SelectItem>
                <SelectItem value="android">Android</SelectItem>
                <SelectItem value="ios">iOS</SelectItem>
                <SelectItem value="unix">Unix</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Severity Filter */}
          <div className="lg:col-span-2">
            <Label htmlFor="severity-filter" className="block text-sm font-medium text-gray-700 mb-2">
              <AlertTriangle className="w-4 h-4 inline mr-2" />
              CVSS Score
            </Label>
            <Select 
              value={localFilters.severity || "all"} 
              onValueChange={(value) => setLocalFilters({ ...localFilters, severity: value === "all" ? "" : value })}
            >
              <SelectTrigger data-testid="select-severity">
                <SelectValue placeholder="All Severities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Severities</SelectItem>
                <SelectItem value="critical">Critical (9.0-10.0)</SelectItem>
                <SelectItem value="high">High (7.0-8.9)</SelectItem>
                <SelectItem value="medium">Medium (4.0-6.9)</SelectItem>
                <SelectItem value="low">Low (0.1-3.9)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Search Button */}
          <div className="lg:col-span-2">
            <Label className="block text-sm font-medium text-gray-700 mb-2">&nbsp;</Label>
            <Button 
              onClick={handleSearch}
              disabled={isLoading}
              className="w-full"
              data-testid="button-search"
            >
              <Search className="w-4 h-4 mr-2" />
              Search
            </Button>
          </div>
        </div>

        {/* Active Filters */}
        {activeFilters.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4" data-testid="active-filters">
            {activeFilters.map(([key, value]) => (
              <Badge key={key} variant="secondary" className="flex items-center gap-1">
                {key === 'search' && `Search: ${value}`}
                {key === 'operatingSystem' && `OS: ${value}`}
                {key === 'severity' && `Severity: ${value}`}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-4 w-4 p-0 ml-1 hover:bg-transparent"
                  onClick={() => removeFilter(key as keyof SearchFiltersType)}
                  data-testid={`button-remove-${key}`}
                >
                  <X className="w-3 h-3" />
                </Button>
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
