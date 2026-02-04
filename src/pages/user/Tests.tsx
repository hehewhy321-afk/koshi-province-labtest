import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Package, FlaskConical, ChevronLeft, ChevronRight } from 'lucide-react';
import { UserLayout } from '@/components/layout/UserLayout';
import { TestFilters } from '@/components/TestFilters';
import { TestCard } from '@/components/TestCard';
import { PackageCard } from '@/components/PackageCard';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useLabTests } from '@/hooks/useLabTests';
import { usePackages } from '@/hooks/usePackages';

export default function UserTests() {
  const [searchParams] = useSearchParams();
  const { data: tests = [], isLoading: testsLoading } = useLabTests();
  const { data: packages = [], isLoading: packagesLoading } = usePackages();

  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  const [priceRange, setPriceRange] = useState('all');
  const [activeTab, setActiveTab] = useState('tests');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(45); // 45 items per page

  useEffect(() => {
    const search = searchParams.get('search');
    const category = searchParams.get('category');
    if (search) setSearchQuery(search);
    if (category) setSelectedCategory(category);
  }, [searchParams]);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory, priceRange, activeTab]);

  const categories = useMemo(() => {
    const cats = new Set(tests.map((t) => t.category));
    return Array.from(cats).sort();
  }, [tests]);

  const packageCategories = useMemo(() => {
    const cats = new Set(packages.map((p) => p.category));
    return Array.from(cats).sort();
  }, [packages]);

  const filteredPackages = useMemo(() => {
    return packages.filter((pkg) => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesName = pkg.name.toLowerCase().includes(query);
        const matchesCategory = pkg.category.toLowerCase().includes(query);
        const matchesDescription = pkg.description?.toLowerCase().includes(query);
        if (!matchesName && !matchesCategory && !matchesDescription) return false;
      }

      // Category filter
      if (selectedCategory !== 'all' && pkg.category !== selectedCategory) {
        return false;
      }

      // Price filter
      if (priceRange !== 'all') {
        const price = pkg.price;
        switch (priceRange) {
          case 'free':
            if (price !== 0) return false;
            break;
          case '0-100':
            if (price >= 100) return false;
            break;
          case '100-500':
            if (price < 100 || price >= 500) return false;
            break;
          case '500-1000':
            if (price < 500 || price >= 1000) return false;
            break;
          case '1000+':
            if (price < 1000) return false;
            break;
        }
      }

      return true;
    });
  }, [packages, searchQuery, selectedCategory, priceRange]);

  // Group packages by category
  const groupedPackages = useMemo(() => {
    return filteredPackages.reduce(
      (acc, pkg) => {
        if (!acc[pkg.category]) {
          acc[pkg.category] = [];
        }
        acc[pkg.category].push(pkg);
        return acc;
      },
      {} as Record<string, typeof packages>
    );
  }, [filteredPackages]);

  const filteredTests = useMemo(() => {
    return tests.filter((test) => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesName = test.test_name.toLowerCase().includes(query);
        const matchesCategory = test.category.toLowerCase().includes(query);
        if (!matchesName && !matchesCategory) return false;
      }

      // Category filter
      if (selectedCategory !== 'all' && test.category !== selectedCategory) {
        return false;
      }

      // Price filter
      if (priceRange !== 'all') {
        const rate = test.rate;
        switch (priceRange) {
          case 'free':
            if (rate !== 0) return false;
            break;
          case '0-100':
            if (rate >= 100) return false;
            break;
          case '100-500':
            if (rate < 100 || rate >= 500) return false;
            break;
          case '500-1000':
            if (rate < 500 || rate >= 1000) return false;
            break;
          case '1000+':
            if (rate < 1000) return false;
            break;
        }
      }

      return true;
    });
  }, [tests, searchQuery, selectedCategory, priceRange]);

  // Group tests by category
  const groupedTests = useMemo(() => {
    return filteredTests.reduce(
      (acc, test) => {
        if (!acc[test.category]) {
          acc[test.category] = [];
        }
        acc[test.category].push(test);
        return acc;
      },
      {} as Record<string, typeof tests>
    );
  }, [filteredTests]);

  // Pagination logic
  const totalItems = activeTab === 'tests' ? filteredTests.length : filteredPackages.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  
  const paginatedTests = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredTests.slice(startIndex, endIndex);
  }, [filteredTests, currentPage, itemsPerPage]);

  const paginatedPackages = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredPackages.slice(startIndex, endIndex);
  }, [filteredPackages, currentPage, itemsPerPage]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    // Scroll to top when page changes
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderPagination = () => {
    if (totalPages <= 1) return null;

    const pages = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    return (
      <div className="flex items-center justify-center gap-2 mt-8">
        <Button
          variant="outline"
          size="sm"
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>

        {startPage > 1 && (
          <>
            <Button
              variant={1 === currentPage ? "default" : "outline"}
              size="sm"
              onClick={() => handlePageChange(1)}
            >
              1
            </Button>
            {startPage > 2 && <span className="px-2">...</span>}
          </>
        )}

        {Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i).map((page) => (
          <Button
            key={page}
            variant={page === currentPage ? "default" : "outline"}
            size="sm"
            onClick={() => handlePageChange(page)}
          >
            {page}
          </Button>
        ))}

        {endPage < totalPages && (
          <>
            {endPage < totalPages - 1 && <span className="px-2">...</span>}
            <Button
              variant={totalPages === currentPage ? "default" : "outline"}
              size="sm"
              onClick={() => handlePageChange(totalPages)}
            >
              {totalPages}
            </Button>
          </>
        )}

        <Button
          variant="outline"
          size="sm"
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    );
  };

  return (
    <UserLayout>
      <div className="space-y-8">
        <div className="mb-8">
          <h1 className="text-3xl font-display font-bold mb-2">Lab Tests & Packages</h1>
          <p className="text-muted-foreground">
            Browse individual tests or choose from our curated health packages
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="tests" className="flex items-center gap-2">
              <FlaskConical className="h-4 w-4" />
              Individual Tests
            </TabsTrigger>
            <TabsTrigger value="packages" className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              Health Packages
            </TabsTrigger>
          </TabsList>

          {/* Filters */}
          <div className="mt-6">
            <TestFilters
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              categories={activeTab === 'tests' ? categories : packageCategories}
              priceRange={priceRange}
              onPriceRangeChange={setPriceRange}
              resultCount={activeTab === 'tests' ? filteredTests.length : filteredPackages.length}
            />
          </div>

          <TabsContent value="tests" className="mt-8">
            {testsLoading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {[...Array(8)].map((_, i) => (
                  <Card key={i} className="h-48 animate-pulse bg-muted" />
                ))}
              </div>
            ) : filteredTests.length === 0 ? (
              <div className="text-center py-16">
                <FlaskConical className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                <p className="text-lg text-muted-foreground mb-2">No tests found</p>
                <p className="text-sm text-muted-foreground">
                  Try adjusting your search or filters
                </p>
              </div>
            ) : (
              // Show flat grid with pagination
              <>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {paginatedTests.map((test) => (
                    <TestCard key={test.id} test={test} />
                  ))}
                </div>
                {renderPagination()}
              </>
            )}
          </TabsContent>

          <TabsContent value="packages" className="mt-8">
            {packagesLoading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="h-64 animate-pulse bg-muted" />
                ))}
              </div>
            ) : filteredPackages.length === 0 ? (
              <div className="text-center py-16">
                <Package className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                <p className="text-lg text-muted-foreground mb-2">No packages found</p>
                <p className="text-sm text-muted-foreground">
                  Try adjusting your search or filters
                </p>
              </div>
            ) : (
              // Show flat grid with pagination
              <>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {paginatedPackages.map((pkg) => (
                    <PackageCard key={pkg.id} package={pkg} />
                  ))}
                </div>
                {renderPagination()}
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </UserLayout>
  );
}