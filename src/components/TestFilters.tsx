import { Search, Filter, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface TestFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: string;
  onCategoryChange: (value: string) => void;
  categories: string[];
  priceRange: string;
  onPriceRangeChange: (value: string) => void;
  resultCount: number;
}

export function TestFilters({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  categories,
  priceRange,
  onPriceRangeChange,
  resultCount,
}: TestFiltersProps) {
  const hasActiveFilters = searchQuery || selectedCategory !== 'all' || priceRange !== 'all';

  const clearFilters = () => {
    onSearchChange('');
    onCategoryChange('all');
    onPriceRangeChange('all');
  };

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search tests by name, category..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10 h-12 text-base rounded-xl border-border/50 focus:border-primary"
        />
      </div>

      {/* Filter Row */}
      <div className="flex flex-wrap gap-3">
        <Select value={selectedCategory} onValueChange={onCategoryChange}>
          <SelectTrigger className="w-[180px] rounded-xl">
            <Filter className="mr-2 h-4 w-4" />
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={priceRange} onValueChange={onPriceRangeChange}>
          <SelectTrigger className="w-[160px] rounded-xl">
            <SelectValue placeholder="Price Range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Prices</SelectItem>
            <SelectItem value="free">Free (Rs. 0)</SelectItem>
            <SelectItem value="0-100">Under Rs. 100</SelectItem>
            <SelectItem value="100-500">Rs. 100 - 500</SelectItem>
            <SelectItem value="500-1000">Rs. 500 - 1000</SelectItem>
            <SelectItem value="1000+">Rs. 1000+</SelectItem>
          </SelectContent>
        </Select>

        {hasActiveFilters && (
          <Button
            variant="outline"
            size="sm"
            onClick={clearFilters}
            className="rounded-xl h-10"
          >
            <X className="mr-1 h-4 w-4" />
            Clear
          </Button>
        )}

        <Badge variant="secondary" className="h-10 px-4 flex items-center rounded-xl">
          {resultCount} tests found
        </Badge>
      </div>
    </div>
  );
}
