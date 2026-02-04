import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { FlaskConical, Search, ArrowRight, Shield, Clock, Users, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Header } from '@/components/Header';
import { TestCard } from '@/components/TestCard';
import { useLabTests } from '@/hooks/useLabTests';

const features = [
  {
    icon: Clock,
    title: 'Quick Results',
    description: 'Get your test results within 24-48 hours',
  },
  {
    icon: Shield,
    title: 'Certified Lab',
    description: 'ISO certified laboratory with accurate results',
  },
  {
    icon: Users,
    title: 'Special Discounts',
    description: 'Up to 50% off for students and senior citizens',
  },
];

export default function Index() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const { data: tests = [], isLoading } = useLabTests();

  const categories = useMemo(() => {
    const cats = new Set(tests.map((t) => t.category));
    return Array.from(cats);
  }, [tests]);

  const popularTests = useMemo(() => {
    return tests.slice(0, 6);
  }, [tests]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/tests?search=${encodeURIComponent(searchQuery)}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-warm" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />

        <div className="container relative mx-auto px-4 py-16 md:py-24">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <Badge variant="secondary" className="rounded-full px-4 py-1.5">
              <Sparkles className="w-4 h-4 mr-1" />
              Trusted by 10,000+ patients
            </Badge>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold text-foreground leading-tight">
              Your Health, <br />
              <span className="text-primary">Our Priority</span>
            </h1>

            <p className="text-lg text-muted-foreground max-w-xl mx-auto">
              Book lab tests online with ease. Get accurate results from our certified laboratory
              with special discounts for students and senior citizens.
            </p>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="relative max-w-xl mx-auto mt-8">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search for lab tests..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 pr-32 h-14 text-base rounded-2xl border-border/50 shadow-lg focus:shadow-xl transition-shadow"
              />
              <Button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-xl"
              >
                Search
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </form>

            {/* Quick Categories */}
            <div className="flex flex-wrap justify-center gap-2 pt-4">
              {categories.slice(0, 5).map((cat) => (
                <Button
                  key={cat}
                  variant="outline"
                  size="sm"
                  className="rounded-full"
                  onClick={() => navigate(`/tests?category=${cat}`)}
                >
                  {cat}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-6">
            {features.map((feature) => (
              <Card
                key={feature.title}
                className="border-border/50 shadow-card hover:shadow-card-hover transition-all"
              >
                <CardContent className="p-6 flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-primary/10">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Tests */}
      <section className="py-12 md:py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-display font-bold">Popular Tests</h2>
              <p className="text-muted-foreground mt-1">Most booked lab tests</p>
            </div>
            <Button variant="outline" onClick={() => navigate('/tests')}>
              View All
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>

          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="h-48 animate-pulse bg-muted" />
              ))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {popularTests.map((test) => (
                <TestCard key={test.id} test={test} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <Card className="bg-gradient-medical text-primary-foreground overflow-hidden">
            <CardContent className="p-8 md:p-12 text-center">
              <FlaskConical className="h-12 w-12 mx-auto mb-6 opacity-80" />
              <h2 className="text-2xl md:text-3xl font-display font-bold mb-4">
                Ready to Book Your Tests?
              </h2>
              <p className="text-primary-foreground/80 mb-8 max-w-lg mx-auto">
                Browse our complete catalog of lab tests and get special discounts on your first
                booking.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  size="lg"
                  variant="secondary"
                  onClick={() => navigate('/tests')}
                  className="rounded-xl"
                >
                  Browse All Tests
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => navigate('/auth')}
                  className="rounded-xl bg-transparent border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10"
                >
                  Create Account
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>© 2026 LabTestPro. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
