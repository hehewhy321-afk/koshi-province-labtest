import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    label: string;
  };
  variant?: 'default' | 'primary' | 'success' | 'warning';
}

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  variant = 'default',
}: StatCardProps) {
  const variantStyles = {
    default: 'bg-card',
    primary: 'bg-gradient-medical text-primary-foreground',
    success: 'bg-success text-success-foreground',
    warning: 'bg-warning text-warning-foreground',
  };

  const iconBgStyles = {
    default: 'bg-accent text-accent-foreground',
    primary: 'bg-primary-foreground/20 text-primary-foreground',
    success: 'bg-success-foreground/20 text-success-foreground',
    warning: 'bg-warning-foreground/20 text-warning-foreground',
  };

  return (
    <Card className={`${variantStyles[variant]} shadow-card border-border/50 overflow-hidden`}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p
              className={`text-sm font-medium ${
                variant === 'default' ? 'text-muted-foreground' : 'opacity-80'
              }`}
            >
              {title}
            </p>
            <p className="text-3xl font-bold tracking-tight">{value}</p>
            {subtitle && (
              <p
                className={`text-xs ${
                  variant === 'default' ? 'text-muted-foreground' : 'opacity-70'
                }`}
              >
                {subtitle}
              </p>
            )}
            {trend && (
              <div
                className={`flex items-center gap-1 text-xs ${
                  variant === 'default'
                    ? trend.value >= 0
                      ? 'text-success'
                      : 'text-destructive'
                    : 'opacity-80'
                }`}
              >
                <span>{trend.value >= 0 ? '↑' : '↓'}</span>
                <span>
                  {Math.abs(trend.value)}% {trend.label}
                </span>
              </div>
            )}
          </div>
          <div className={`p-3 rounded-xl ${iconBgStyles[variant]}`}>
            <Icon className="h-6 w-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
