import { Card } from "@/components/ui/card";
import { Users, Briefcase, CheckCircle, Clock, DollarSign, Star } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string;
  change: string;
  changeType: "positive" | "negative" | "neutral";
  icon: any;
}

const MetricCard = ({ title, value, change, changeType, icon: Icon }: MetricCardProps) => {
  return (
    <Card className="bg-gradient-card hover:bg-gradient-hover border-border shadow-card hover:shadow-elevated transition-all duration-300 p-6 group">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-2xl font-bold text-foreground">{value}</p>
          <p className={`text-xs font-medium ${
            changeType === "positive" ? "text-success" : 
            changeType === "negative" ? "text-destructive" : 
            "text-muted-foreground"
          }`}>
            {change}
          </p>
        </div>
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-muted group-hover:bg-gradient-primary group-hover:shadow-glow transition-all duration-300">
          <Icon className="h-6 w-6 text-muted-foreground group-hover:text-primary-foreground transition-colors duration-300" />
        </div>
      </div>
    </Card>
  );
};

const MetricsCards = () => {
  const metrics = [
    {
      title: "Total Employees",
      value: "24",
      change: "+2 this month",
      changeType: "positive" as const,
      icon: Users,
    },
    {
      title: "Active Projects",
      value: "12",
      change: "+3 in progress",
      changeType: "positive" as const,
      icon: Briefcase,
    },
    {
      title: "Completed Projects",
      value: "48",
      change: "+5 this quarter",
      changeType: "positive" as const,
      icon: CheckCircle,
    },
    {
      title: "Pending Reviews",
      value: "8",
      change: "-2 from last week",
      changeType: "positive" as const,
      icon: Clock,
    },
    {
      title: "Monthly Revenue",
      value: "$125K",
      change: "+12% from last month",
      changeType: "positive" as const,
      icon: DollarSign,
    },
    {
      title: "Client Rating",
      value: "4.8",
      change: "+0.2 improvement",
      changeType: "positive" as const,
      icon: Star,
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {metrics.map((metric, index) => (
        <MetricCard
          key={index}
          title={metric.title}
          value={metric.value}
          change={metric.change}
          changeType={metric.changeType}
          icon={metric.icon}
        />
      ))}
    </div>
  );
};

export default MetricsCards;