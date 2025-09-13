import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Briefcase, CheckCircle, Clock, DollarSign, Star } from "lucide-react";
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://gpljcollaoxzlkefitxd.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdwbGpjb2xsYW94emxrZWZpdHhkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTcwOTU4NDIsImV4cCI6MjA3MjY3MTg0Mn0.SdCEZSb47rSq04IgDbraYreIcAUeyE2991MCKQeg-bs'
);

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
  const [metrics, setMetrics] = useState([
    {
      title: "Total Employees",
      value: "12",
      change: "Active workforce",
      changeType: "positive" as const,
      icon: Users,
    },
    {
      title: "Active Projects",
      value: "98",
      change: "Currently running",
      changeType: "positive" as const,
      icon: Briefcase,
    },
    {
      title: "Completed Projects",
      value: "162",
      change: "Successfully delivered",
      changeType: "positive" as const,
      icon: CheckCircle,
    },
    {
      title: "Pending Reviews",
      value: "51",
      change: "Awaiting feedback",
      changeType: "neutral" as const,
      icon: Clock,
    },
    {
      title: "Monthly Revenue",
      value: "£22.4K",
      change: "Average per month",
      changeType: "positive" as const,
      icon: DollarSign,
    },
    {
      title: "Client Rating",
      value: "3.7",
      change: "Overall satisfaction",
      changeType: "positive" as const,
      icon: Star,
    },
  ]);

  const fetchMetrics = async () => {
    try {
      // Try analytics table first, fallback to company_metrics
      let { data, error } = await supabase
        .from('analytics')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(1);
      
      if (error && error.code === 'PGRST116') {
        // Table doesn't exist, try company_metrics
        const result = await supabase
          .from('company_metrics')
          .select('*')
          .order('last_updated', { ascending: false })
          .limit(1);
        data = result.data;
        error = result.error;
      }
      
      if (error) {
        console.error('Error fetching metrics:', error);
        return;
      }
      
      if (data && data.length > 0) {
        const companyData = data[0];
        setMetrics([
          {
            title: "Total Employees",
            value: companyData.total_employees?.toString() || "0",
            change: "Active workforce",
            changeType: "positive" as const,
            icon: Users,
          },
          {
            title: "Active Projects",
            value: companyData.active_projects?.toString() || "0",
            change: "Currently running",
            changeType: "positive" as const,
            icon: Briefcase,
          },
          {
            title: "Completed Projects",
            value: companyData.completed_projects?.toString() || "0",
            change: "Successfully delivered",
            changeType: "positive" as const,
            icon: CheckCircle,
          },
          {
            title: "Pending Reviews",
            value: companyData.pending_reviews?.toString() || "0",
            change: "Awaiting feedback",
            changeType: "neutral" as const,
            icon: Clock,
          },
          {
            title: "Monthly Revenue",
            value: companyData.monthly_revenue || "£0K",
            change: "Average per month",
            changeType: "positive" as const,
            icon: DollarSign,
          },
          {
            title: "Client Rating",
            value: companyData.client_rating?.toFixed(1) || "0.0",
            change: "Overall satisfaction",
            changeType: "positive" as const,
            icon: Star,
          },
        ]);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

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