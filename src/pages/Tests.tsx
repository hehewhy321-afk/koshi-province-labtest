import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Package, FlaskConical } from 'lucide-react';
import { Header } from '@/components/Header';
import { TestFilters } from '@/components/TestFilters';
import { TestCard } from '@/components/TestCard';
import { PackageCard } from '@/components/PackageCard';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useLabTests } from '@/hooks/useLabTests';
import { usePackages } from '@/hooks/usePackages';

export default function Tests() {
  const [searchParams] = useSearchParams();
  const { data: tests = [], isLoading: testsLoading } = useLabTests();
  const { data: packages = [], isLoading: packagesLoading } = usePackages();

  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  const [priceRange, setPriceRange] = useState('all');
  const [activeTab, setActiveTab] = useState('tests');

  useEffect(() => {
    const search = searchParams.get('search');
    const category = searchParams.get('category');
    if (search) setSearchQuery(search);
    if (category) setSelectedCategory(category);
  }, [searchParams]);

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

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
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
            ) : selectedCategory === 'all' ? (
              // Show grouped by category
              <div className="space-y-10">
                {Object.entries(groupedTests).map(([category, categoryTests]) => (
                  <section key={category}>
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                      <span className="w-1 h-6 bg-primary rounded-full" />
                      {category}
                      <span className="text-sm font-normal text-muted-foreground">
                        ({categoryTests.length})
                      </span>
                    </h2>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                      {categoryTests.map((test) => (
                        <TestCard key={test.id} test={test} />
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            ) : (
              // Show flat grid
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredTests.map((test) => (
                  <TestCard key={test.id} test={test} />
                ))}
              </div>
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
            ) : selectedCategory === 'all' ? (
              // Show grouped by category
              <div className="space-y-10">
                {Object.entries(groupedPackages).map(([category, categoryPackages]) => (
                  <section key={category}>
                    <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                      <span className="w-1 h-6 bg-primary rounded-full" />
                      {category}
                      <span className="text-sm font-normal text-muted-foreground">
                        ({categoryPackages.length})
                      </span>
                    </h2>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {categoryPackages.map((pkg) => (
                        <PackageCard key={pkg.id} package={pkg} />
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            ) : (
              // Show flat grid
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPackages.map((pkg) => (
                  <PackageCard key={pkg.id} package={pkg} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
