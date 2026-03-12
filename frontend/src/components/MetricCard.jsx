import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const MetricCard = ({ title, value, caption, icon: Icon, testId }) => {
  return (
    <Card className="border-border/90 shadow-sm transition-shadow duration-200 hover:shadow-md" data-testid={testId}>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between text-sm font-medium text-muted-foreground">
          <span data-testid={`${testId}-title`}>{title}</span>
          <Icon className="h-4 w-4 text-primary" />
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-3xl font-bold" data-testid={`${testId}-value`}>
          {value}
        </p>
        <p className="mt-1 text-xs text-muted-foreground" data-testid={`${testId}-caption`}>
          {caption}
        </p>
      </CardContent>
    </Card>
  );
};
