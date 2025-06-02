import { useState } from "react";
import { Search, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface TopBarProps {
  title: string;
  breadcrumb?: string[];
  onSearch?: (query: string) => void;
  onAddNew?: () => void;
  showAddButton?: boolean;
}

export default function TopBar({ 
  title, 
  breadcrumb = [], 
  onSearch, 
  onAddNew, 
  showAddButton = true 
}: TopBarProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    onSearch?.(value);
  };

  return (
    <header className="bg-card border-b border-border px-8 py-4">
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <h2 className="text-2xl font-semibold text-foreground">{title}</h2>
          {breadcrumb.length > 0 && (
            <nav className="text-sm text-muted-foreground">
              <span>Home</span>
              {breadcrumb.map((item, index) => (
                <span key={index}>
                  <span className="mx-2">•</span>
                  <span className={index === breadcrumb.length - 1 ? "text-foreground" : ""}>
                    {item}
                  </span>
                </span>
              ))}
            </nav>
          )}
        </div>
        
        <div className="flex items-center space-x-4">
          {onSearch && (
            <div className="relative">
              <Input
                type="text"
                placeholder="Search books, authors..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="w-80 pl-10"
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            </div>
          )}
          
          {showAddButton && onAddNew && (
            <Button onClick={onAddNew} className="bg-primary hover:bg-primary/90">
              <Plus className="w-4 h-4 mr-2" />
              Add New
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
