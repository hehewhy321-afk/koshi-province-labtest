import { Plus, Check, Clock, FlaskConical } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useCart, type LabTest } from '@/contexts/CartContext';

interface TestCardProps {
  test: LabTest;
}

export function TestCard({ test }: TestCardProps) {
  const { items, addItem, removeItem } = useCart();
  const isInCart = items.some((item) => item.id === test.id);

  const formatPrice = (price: number) => {
    return `Rs. ${price.toLocaleString()}/-`;
  };

  return (
    <Card className="group relative overflow-hidden border-border/50 shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1">
      <CardContent className="p-4 sm:p-5">
        {/* Category Badge */}
        <Badge
          variant="secondary"
          className="mb-3 text-xs font-medium rounded-lg bg-accent/50"
        >
          {test.category}
        </Badge>

        {/* Test Name */}
        <h3 className="font-semibold text-foreground mb-3 line-clamp-2 min-h-[3rem]">
          {test.test_name}
        </h3>

        {/* Info Grid */}
        <div className="space-y-2 mb-4">
          {test.sample_type && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <FlaskConical className="h-4 w-4 shrink-0" />
              <span className="truncate">{test.sample_type}</span>
            </div>
          )}
          {test.reporting_time && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4 shrink-0" />
              <span>{test.reporting_time}</span>
            </div>
          )}
        </div>

        {/* Price & Action */}
        <div className="flex items-center justify-between pt-3 border-t border-border/50">
          <span className="text-lg font-bold text-primary">
            {formatPrice(test.rate)}
          </span>
          <Button
            size="sm"
            variant={isInCart ? 'secondary' : 'default'}
            className="rounded-lg transition-all"
            onClick={() => (isInCart ? removeItem(test.id) : addItem(test))}
          >
            {isInCart ? (
              <>
                <Check className="mr-1 h-4 w-4" />
                Added
              </>
            ) : (
              <>
                <Plus className="mr-1 h-4 w-4" />
                Add
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
