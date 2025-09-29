import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Users, DollarSign, Clock, Star } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, LineChart, Line, AreaChart, Area } from "recharts";
import { toast } from "sonner";

interface AnalyticsData {
  totalEmployees: number;
  activeProjects: number;
  completedProjects: number;
  totalRevenue: string;
  avgSalary: number;
  topPerformers: Array<{ name: string; projects: number; position: string }>;
  departmentBreakdown: Array<{ department: string; count: number; avgSalary: number }>;
}

// Mock data for charts
const mockRevenueData = [
  { month: 'Jan', revenue: 45000, projects: 12 },
  { month: 'Feb', revenue: 52000, projects: 14 },
  { month: 'Mar', revenue: 48000, projects: 13 },
  { month: 'Apr', revenue: 61000, projects: 16 },
  { month: 'May', revenue: 55000, projects: 15 },
  { month: 'Jun', revenue: 67000, projects: 18 }
];

const mockEmployeeGrowthData = [
  { month: 'Jan', employees: 45 },
  { month: 'Feb', employees: 47 },
  { month: 'Mar', employees: 50 },
  { month: 'Apr', employees: 52 },
  { month: 'May', employees: 55 },
  { month: 'Jun', employees: 58 }
];

const mockDepartmentData = [
  { name: 'Engineering', value: 35 },
  { name: 'Design', value: 20 },
  { name: 'Marketing', value: 15 },
  { name: 'Sales', value: 20 },
  { name: 'HR', value: 10 }
];

const mockProjectStatusData = [
  { month: 'Jan', completed: 8, active: 12, pending: 3 },
  { month: 'Feb', completed: 12, active: 14, pending: 4 },
  { month: 'Mar', completed: 10, active: 13, pending: 2 },
  { month: 'Apr', completed: 15, active: 16, pending: 5 },
  { month: 'May', completed: 13, active: 15, pending: 3 },
  { month: 'Jun', completed: 18, active: 18, pending: 6 }
];

const mockAnalyticsData: AnalyticsData = {
  totalEmployees: 58,
  activeProjects: 18,
  completedProjects: 142,
  totalRevenue: "£67K",
  avgSalary: 52000,
  topPerformers: [
    { name: "John Smith", projects: 8, position: "Senior Engineer" },
    { name: "Sarah Johnson", projects: 7, position: "Lead Designer" },
    { name: "Mike Wilson", projects: 6, position: "Project Manager" }
  ],
  departmentBreakdown: [
    { department: "Engineering", count: 20, avgSalary: 65000 },
    { department: "Design", count: 12, avgSalary: 55000 },
    { department: "Marketing", count: 9, avgSalary: 45000 },
    { department: "Sales", count: 12, avgSalary: 48000 },
    { department: "HR", count: 5, avgSalary: 50000 }
  ]
};

const AnalyticsView = () => {
  const [analytics, setAnalytics] = useState<AnalyticsData>(mockAnalyticsData);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      
      // Fetch company metrics
      const { data: metricsData, error: metricsError } = await supabase
        .from('company_metrics')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      // Fetch employees for additional calculations
      const { data: employeesData, error: employeesError } = await supabase
        .from('employees')
        .select('*');

      let next = { ...mockAnalyticsData };
      
      if (!metricsError && metricsData) {
        next.totalEmployees = metricsData.total_employees || 0;
        next.activeProjects = metricsData.active_projects || 0;
        next.completedProjects = metricsData.completed_projects || 0;
        next.totalRevenue = metricsData.monthly_revenue || '£0K';
      }
      
      if (!employeesError && employeesData) {
        // Calculate average salary from employees
        const salaries = employeesData
          .map(emp => parseInt(emp.salary.replace(/[£,K]/g, '')) * (emp.salary.includes('K') ? 1000 : 1))
          .filter(s => !isNaN(s));
        next.avgSalary = salaries.length > 0 ? Math.round(salaries.reduce((a, b) => a + b, 0) / salaries.length) : 0;
        
        // Update total employees from actual data
        next.totalEmployees = employeesData.length;
        
        // Get top performers
        next.topPerformers = employeesData
          .sort((a, b) => b.projects - a.projects)
          .slice(0, 3)
          .map(emp => ({
            name: emp.name,
            projects: emp.projects,
            position: emp.position
          }));
      }
      
      setAnalytics(next);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
    
    // Listen for refresh events
    const onRefresh = () => {
      console.log('AnalyticsView: Refreshing analytics due to manual refresh');
      fetchAnalytics();
    };
    
    const onDataUpdate = () => {
      console.log('AnalyticsView: Refreshing analytics due to data update');
      fetchAnalytics();
    };
    
    window.addEventListener('dashboard-refresh', onRefresh as any);
    window.addEventListener('data-updated', onDataUpdate as any);
    
    return () => {
      window.removeEventListener('dashboard-refresh', onRefresh as any);
      window.removeEventListener('data-updated', onDataUpdate as any);
    };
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

      {/* Charts Row */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Revenue Trend Chart */}
        <Card className="bg-gradient-card border-border shadow-card hover:shadow-glow transition-all duration-300">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Revenue Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                revenue: { label: "Revenue (£)", color: "hsl(var(--chart-1))" },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={mockRevenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="hsl(var(--chart-1))" 
                    strokeWidth={3}
                    dot={{ fill: 'hsl(var(--chart-1))', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, fill: 'hsl(var(--chart-1))', stroke: 'hsl(var(--background))', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Employee Growth Chart */}
        <Card className="bg-gradient-card border-border shadow-card hover:shadow-glow transition-all duration-300">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Users className="h-5 w-5 text-secondary" />
              Employee Growth
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                employees: { label: "Employees", color: "hsl(var(--chart-2))" },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={mockEmployeeGrowthData}>
                  <defs>
                    <linearGradient id="employeeGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area 
                    type="monotone" 
                    dataKey="employees" 
                    stroke="hsl(var(--chart-2))" 
                    strokeWidth={3}
                    fill="url(#employeeGradient)"
                    dot={{ fill: 'hsl(var(--chart-2))', strokeWidth: 2, r: 4 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Project Status Chart */}
      <Card className="bg-gradient-card border-border shadow-card hover:shadow-glow transition-all duration-300">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-foreground flex items-center gap-2">
            <Clock className="h-5 w-5 text-chart-3" />
            Project Status Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={{
              completed: { label: "Completed", color: "hsl(var(--chart-3))" },
              active: { label: "Active", color: "hsl(var(--chart-1))" },
              pending: { label: "Pending", color: "hsl(var(--chart-4))" },
            }}
            className="h-[300px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockProjectStatusData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="completed" fill="hsl(var(--chart-3))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="active" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pending" fill="hsl(var(--chart-4))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Department Distribution and Breakdown */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Department Distribution Pie Chart */}
        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-foreground">Department Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                engineering: { label: "Engineering", color: "hsl(var(--chart-1))" },
                design: { label: "Design", color: "hsl(var(--chart-2))" },
                marketing: { label: "Marketing", color: "hsl(var(--chart-3))" },
                sales: { label: "Sales", color: "hsl(var(--chart-4))" },
                hr: { label: "HR", color: "hsl(var(--chart-5))" },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={mockDepartmentData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {mockDepartmentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={`hsl(var(--chart-${index + 1}))`} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Department Breakdown Table */}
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
    </div>
  );
};

export default AnalyticsView;