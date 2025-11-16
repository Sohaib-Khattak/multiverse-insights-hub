import React, { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MoreHorizontal, Edit, Trash2, Eye, RefreshCw } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Employee {
  id: string;
  name: string;
  position: string;
  salary: string;
  projects: number;
  status: string; // Changed from union type to string to match database
}

interface Project {
  id: string;
  name: string;
  client: string;
  status: "completed" | "in-progress" | "planning";
  progress: number;
  deadline: string;
}

interface DataTableProps {
  type: "employees" | "projects" | "clients";
}

// Mock employee data for now until Supabase tables are set up
const mockEmployees: Employee[] = [
  {
    id: "1",
    name: "John Smith",
    position: "Senior Engineer",
    salary: "£65,000",
    projects: 8,
    status: "active"
  },
  {
    id: "2", 
    name: "Sarah Johnson",
    position: "Lead Designer", 
    salary: "£55,000",
    projects: 7,
    status: "active"
  },
  {
    id: "3",
    name: "Mike Wilson", 
    position: "Project Manager",
    salary: "£52,000", 
    projects: 6,
    status: "active"
  },
  {
    id: "4",
    name: "Emily Davis",
    position: "Marketing Specialist", 
    salary: "£42,000",
    projects: 4,
    status: "active"
  },
  {
    id: "5",
    name: "Robert Chen",
    position: "Full Stack Developer", 
    salary: "£58,000",
    projects: 5,
    status: "active"
  }
];

const mockProjects: Project[] = [
  { id: "1", name: "E-commerce Platform", client: "TechCorp", status: "in-progress", progress: 75, deadline: "2024-03-15" },
  { id: "2", name: "Mobile Banking App", client: "FinanceX", status: "completed", progress: 100, deadline: "2024-02-01" },
  { id: "3", name: "CRM Dashboard", client: "SalesForce Pro", status: "planning", progress: 25, deadline: "2024-04-30" },
];

const DataTable = ({ type }: DataTableProps) => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [projects, setProjects] = useState<Project[]>(mockProjects);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .order('name');

      if (error) throw error;
      setEmployees(data || []);
    } catch (error) {
      console.error('Error fetching employees:', error);
    } finally {
      setLoading(false);
    }
  };

  const syncWithGoogleSheets = async () => {
    try {
      setSyncing(true);
      const response = await supabase.functions.invoke('sync-google-sheets');
      
      if (response.error) {
        console.error('Sync error:', response.error);
        // Surface a helpful hint to the user
        toast.error('Sync failed. Check Settings -> Google Sheet link and sharing (Anyone with link can view).');
        return;
      }
      
      // Refresh the employee data after sync
      await fetchEmployees();
      toast.success(response.data?.message || 'Synced employees successfully');
      console.log('Sync completed successfully');
    } catch (error) {
      console.error('Sync error:', error);
      toast.error('Sync failed. Please try again.');
    } finally {
      setSyncing(false);
    }
  };

  const handleDeleteEmployee = async (employeeId: string, employeeName: string) => {
    if (!confirm(`Are you sure you want to delete ${employeeName}?`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('employees')
        .delete()
        .eq('id', employeeId);

      if (error) throw error;

      toast.success(`Deleted ${employeeName} successfully`);

      // Trigger webhook notification
      await supabase.functions.invoke('webhook-integration', {
        body: {
          action: 'send_to_webhook',
          data: {
            event: 'employee_deleted',
            employee: { id: employeeId, name: employeeName },
            timestamp: new Date().toISOString()
          }
        }
      });

      // Refresh the employee list
      await fetchEmployees();
      window.dispatchEvent(new CustomEvent('data-updated'));
      console.log('Employee deleted successfully');
    } catch (error) {
      console.error('Error deleting employee:', error);
      toast.error('Failed to delete employee');
    }
  };

  useEffect(() => {
    if (type === 'employees') {
      fetchEmployees();
    }
  }, [type]);

  useEffect(() => {
    if (type !== 'employees') return;
    
    const onUpdated = () => {
      console.log('DataTable: Refreshing employees due to data update');
      fetchEmployees();
    };
    
    const onRefresh = () => {
      console.log('DataTable: Refreshing employees due to manual refresh');
      fetchEmployees();
    };
    
    window.addEventListener('data-updated', onUpdated as any);
    window.addEventListener('dashboard-refresh', onRefresh as any);
    
    return () => {
      window.removeEventListener('data-updated', onUpdated as any);
      window.removeEventListener('dashboard-refresh', onRefresh as any);
    };
  }, [type]);

  const getStatusBadge = (status: string) => {
    const variants = {
      active: "bg-success text-success-foreground",
      inactive: "bg-muted text-muted-foreground",
      "on-leave": "bg-warning text-warning-foreground",
      completed: "bg-success text-success-foreground",
      "in-progress": "bg-primary text-primary-foreground",
      planning: "bg-muted text-muted-foreground",
    };
    
    return (
      <Badge className={variants[status as keyof typeof variants] || "bg-muted"}>
        {status.replace("-", " ")}
      </Badge>
    );
  };

  const ActionMenu = ({ employee }: { employee?: Employee }) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="bg-card border-border">
        <DropdownMenuItem className="gap-2 hover:bg-muted">
          <Eye className="h-4 w-4" />
          View Details
        </DropdownMenuItem>
        <DropdownMenuItem className="gap-2 hover:bg-muted">
          <Edit className="h-4 w-4" />
          Edit
        </DropdownMenuItem>
        {employee && (
          <DropdownMenuItem 
            className="gap-2 text-destructive hover:bg-destructive/10"
            onClick={() => handleDeleteEmployee(employee.id, employee.name)}
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );

  if (type === "employees") {
    return (
      <Card className="bg-gradient-card border-border shadow-card">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-foreground">Employee Management</h3>
            <Button 
              onClick={syncWithGoogleSheets} 
              disabled={syncing}
              variant="outline"
              size="sm"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? 'Syncing...' : 'Sync with Google Sheets'}
            </Button>
          </div>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-muted-foreground">Loading employees...</div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 text-sm font-medium text-muted-foreground">Name</th>
                    <th className="text-left py-3 text-sm font-medium text-muted-foreground">Position</th>
                    <th className="text-left py-3 text-sm font-medium text-muted-foreground">Salary</th>
                    <th className="text-left py-3 text-sm font-medium text-muted-foreground">Projects</th>
                    <th className="text-left py-3 text-sm font-medium text-muted-foreground">Status</th>
                    <th className="text-left py-3 text-sm font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((employee) => (
                    <tr key={employee.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                      <td className="py-4 text-sm font-medium text-foreground">{employee.name}</td>
                      <td className="py-4 text-sm text-muted-foreground">{employee.position}</td>
                      <td className="py-4 text-sm font-medium text-foreground">{employee.salary}</td>
                      <td className="py-4 text-sm text-muted-foreground">{employee.projects}</td>
                      <td className="py-4">{getStatusBadge(employee.status)}</td>
                      <td className="py-4"><ActionMenu /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Card>
    );
  }

  if (type === "projects") {
    return (
      <Card className="bg-gradient-card border-border shadow-card">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Project Overview</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 text-sm font-medium text-muted-foreground">Project Name</th>
                  <th className="text-left py-3 text-sm font-medium text-muted-foreground">Client</th>
                  <th className="text-left py-3 text-sm font-medium text-muted-foreground">Status</th>
                  <th className="text-left py-3 text-sm font-medium text-muted-foreground">Progress</th>
                  <th className="text-left py-3 text-sm font-medium text-muted-foreground">Deadline</th>
                  <th className="text-left py-3 text-sm font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {mockProjects.map((project) => (
                  <tr key={project.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="py-4 text-sm font-medium text-foreground">{project.name}</td>
                    <td className="py-4 text-sm text-muted-foreground">{project.client}</td>
                    <td className="py-4">{getStatusBadge(project.status)}</td>
                    <td className="py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-muted rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-primary transition-all duration-500"
                            style={{ width: `${project.progress}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground">{project.progress}%</span>
                      </div>
                    </td>
                    <td className="py-4 text-sm text-muted-foreground">{project.deadline}</td>
                    <td className="py-4"><ActionMenu /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Card>
    );
  }

  return <div>Table for {type} coming soon...</div>;
};

export default DataTable;