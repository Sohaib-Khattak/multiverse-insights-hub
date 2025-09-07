import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Users, DollarSign, Clock, Star } from "lucide-react";
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://gpljcollaoxzlkefitxd.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdwbGpjb2xsYW94emxrZWZpdHhkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTcwOTU4NDIsImV4cCI6MjA3MjY3MTg0Mn0.SdCEZSb47rSq04IgDbraYreIcAUeyE2991MCKQeg-bs'
);

interface AnalyticsData {
  totalEmployees: number;
  activeProjects: number;
  completedProjects: number;
  totalRevenue: string;
  avgSalary: number;
  topPerformers: Array<{ name: string; projects: number; position: string }>;
  departmentBreakdown: Array<{ department: string; count: number; avgSalary: number }>;
}

const AnalyticsView = () => {
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    totalEmployees: 0,
    activeProjects: 0,
    completedProjects: 0,
    totalRevenue: "£0K",
    avgSalary: 0,
    topPerformers: [],
    departmentBreakdown: []
  });
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);

      // Fetch employees data
      const { data: employees, error: empError } = await supabase
        .from('employees')
        .select('*');

      // Fetch company metrics
      const { data: metrics, error: metricsError } = await supabase
        .from('company_metrics')
        .select('*')
        .order('last_updated', { ascending: false })
        .limit(1);

      if (empError || metricsError) {
        console.error('Error fetching analytics:', empError || metricsError);
        return;
      }

      // Process employee data for analytics
      const totalEmployees = employees?.length || 0;
      const avgSalary = employees?.length ? 
        employees.reduce((sum, emp) => sum + (parseFloat(emp.salary.replace(/[£,]/g, '')) || 0), 0) / employees.length : 0;

      // Get top performers (employees with most projects)
      const topPerformers = employees
        ?.sort((a, b) => (b.projects || 0) - (a.projects || 0))
        .slice(0, 3)
        .map(emp => ({
          name: emp.name,
          projects: emp.projects || 0,
          position: emp.position
        })) || [];

      // Get department breakdown
      const departmentMap = new Map();
      employees?.forEach(emp => {
        const dept = emp.position || 'Unknown';
        if (!departmentMap.has(dept)) {
          departmentMap.set(dept, { count: 0, totalSalary: 0 });
        }
        const deptData = departmentMap.get(dept);
        deptData.count += 1;
        deptData.totalSalary += parseFloat(emp.salary.replace(/[£,]/g, '')) || 0;
      });

      const departmentBreakdown = Array.from(departmentMap.entries()).map(([dept, data]) => ({
        department: dept,
        count: data.count,
        avgSalary: Math.round(data.totalSalary / data.count)
      }));

      const metricsData = metrics?.[0];

      setAnalytics({
        totalEmployees,
        activeProjects: metricsData?.active_projects || 0,
        completedProjects: metricsData?.completed_projects || 0,
        totalRevenue: metricsData?.monthly_revenue || "£0K",
        avgSalary: Math.round(avgSalary),
        topPerformers,
        departmentBreakdown
      });

    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-muted-foreground">Loading analytics...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Employees</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{analytics.totalEmployees}</div>
            <p className="text-xs text-success flex items-center gap-1">
              <TrendingUp className="h-3 w-3" />
              Active workforce
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg Salary</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">£{analytics.avgSalary.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Per employee</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Projects</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{analytics.activeProjects}</div>
            <p className="text-xs text-success flex items-center gap-1">
              <TrendingUp className="h-3 w-3" />
              In progress
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Monthly Revenue</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{analytics.totalRevenue}</div>
            <p className="text-xs text-success flex items-center gap-1">
              <TrendingUp className="h-3 w-3" />
              Revenue stream
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Top Performers */}
      <Card className="bg-gradient-card border-border shadow-card">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-foreground">Top Performers</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analytics.topPerformers.map((performer, index) => (
              <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                <div>
                  <p className="font-medium text-foreground">{performer.name}</p>
                  <p className="text-sm text-muted-foreground">{performer.position}</p>
                </div>
                <Badge variant="secondary" className="bg-primary/10 text-primary">
                  {performer.projects} projects
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Department Breakdown */}
      <Card className="bg-gradient-card border-border shadow-card">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-foreground">Department Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analytics.departmentBreakdown.map((dept, index) => (
              <div key={index} className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground">{dept.department}</p>
                  <p className="text-sm text-muted-foreground">{dept.count} employees</p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-foreground">£{dept.avgSalary.toLocaleString()}</p>
                  <p className="text-sm text-muted-foreground">avg salary</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AnalyticsView;