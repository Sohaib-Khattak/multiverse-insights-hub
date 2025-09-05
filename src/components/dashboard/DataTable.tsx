import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MoreHorizontal, Edit, Trash2, Eye } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Employee {
  id: string;
  name: string;
  position: string;
  salary: string;
  projects: number;
  status: "active" | "inactive" | "on-leave";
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

const mockEmployees: Employee[] = [
  { id: "1", name: "David Manning", position: "Manager", salary: "£8,912.00", projects: 2, status: "inactive" },
  { id: "2", name: "Julie Herman", position: "Designer", salary: "£3,137.00", projects: 14, status: "active" },
  { id: "3", name: "Anthony Christian", position: "Team Lead", salary: "£7,702.00", projects: 13, status: "inactive" },
  { id: "4", name: "Renee Zavala", position: "Designer", salary: "£5,461.00", projects: 14, status: "active" },
  { id: "5", name: "Amanda Brown", position: "Team Lead", salary: "£7,846.00", projects: 11, status: "active" },
  { id: "6", name: "Nathan Thompson", position: "Manager", salary: "£4,997.00", projects: 7, status: "inactive" },
  { id: "7", name: "James Brown", position: "Designer", salary: "£8,347.00", projects: 4, status: "active" },
  { id: "8", name: "William Moreno", position: "Manager", salary: "£8,956.00", projects: 14, status: "inactive" },
  { id: "9", name: "Jeff Compton", position: "Manager", salary: "£6,431.00", projects: 1, status: "active" },
  { id: "10", name: "Chris Snow", position: "Manager", salary: "£3,028.00", projects: 12, status: "active" },
  { id: "11", name: "Mitchell Sweeney", position: "Developer", salary: "£3,800.00", projects: 11, status: "inactive" },
  { id: "12", name: "Nicholas Whitaker", position: "Developer", salary: "£7,279.00", projects: 11, status: "active" },
];

const mockProjects: Project[] = [
  { id: "1", name: "E-commerce Platform", client: "TechCorp", status: "in-progress", progress: 75, deadline: "2024-03-15" },
  { id: "2", name: "Mobile Banking App", client: "FinanceX", status: "completed", progress: 100, deadline: "2024-02-01" },
  { id: "3", name: "CRM Dashboard", client: "SalesForce Pro", status: "planning", progress: 25, deadline: "2024-04-30" },
];

const DataTable = ({ type }: DataTableProps) => {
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

  const ActionMenu = () => (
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
        <DropdownMenuItem className="gap-2 text-destructive hover:bg-destructive/10">
          <Trash2 className="h-4 w-4" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  if (type === "employees") {
    return (
      <Card className="bg-gradient-card border-border shadow-card">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Employee Management</h3>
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
                {mockEmployees.map((employee) => (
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