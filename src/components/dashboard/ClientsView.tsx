import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, Building, Mail, Phone, Calendar, MoreHorizontal } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Client {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  projects: number;
  totalValue: string;
  status: "active" | "inactive" | "potential";
  rating: number;
  lastContact: string;
}

const mockClients: Client[] = [
  {
    id: "1",
    name: "Sarah Johnson",
    company: "TechCorp Solutions",
    email: "sarah@techcorp.com",
    phone: "+44 20 7123 4567",
    projects: 3,
    totalValue: "£45,000",
    status: "active",
    rating: 4.8,
    lastContact: "2024-01-15"
  },
  {
    id: "2",
    name: "Michael Chen",
    company: "FinanceX Ltd",
    email: "michael@financex.com",
    phone: "+44 20 7234 5678",
    projects: 2,
    totalValue: "£32,000",
    status: "active",
    rating: 4.5,
    lastContact: "2024-01-12"
  },
  {
    id: "3",
    name: "Emily Rodriguez",
    company: "SalesForce Pro",
    email: "emily@salesforce.com",
    phone: "+44 20 7345 6789",
    projects: 1,
    totalValue: "£18,000",
    status: "potential",
    rating: 4.2,
    lastContact: "2024-01-10"
  },
  {
    id: "4",
    name: "David Thompson",
    company: "Marketing Plus",
    email: "david@marketingplus.com",
    phone: "+44 20 7456 7890",
    projects: 4,
    totalValue: "£58,000",
    status: "active",
    rating: 4.9,
    lastContact: "2024-01-14"
  },
  {
    id: "5",
    name: "Lisa Park",
    company: "Design Studio",
    email: "lisa@designstudio.com",
    phone: "+44 20 7567 8901",
    projects: 0,
    totalValue: "£0",
    status: "inactive",
    rating: 3.8,
    lastContact: "2023-12-20"
  }
];

const ClientsView = () => {
  const [clients] = useState<Client[]>(mockClients);

  const getStatusBadge = (status: string) => {
    const variants = {
      active: "bg-success text-success-foreground",
      inactive: "bg-muted text-muted-foreground",
      potential: "bg-warning text-warning-foreground",
    };
    
    return (
      <Badge className={variants[status as keyof typeof variants] || "bg-muted"}>
        {status}
      </Badge>
    );
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-3 w-3 ${
              star <= rating
                ? "text-yellow-400 fill-yellow-400"
                : "text-muted-foreground"
            }`}
          />
        ))}
        <span className="text-sm text-muted-foreground ml-1">{rating}</span>
      </div>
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
          <Mail className="h-4 w-4" />
          Send Email
        </DropdownMenuItem>
        <DropdownMenuItem className="gap-2 hover:bg-muted">
          <Phone className="h-4 w-4" />
          Call Client
        </DropdownMenuItem>
        <DropdownMenuItem className="gap-2 hover:bg-muted">
          <Calendar className="h-4 w-4" />
          Schedule Meeting
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  // Summary stats
  const totalClients = clients.length;
  const activeClients = clients.filter(c => c.status === "active").length;
  const totalValue = clients.reduce((sum, client) => 
    sum + parseFloat(client.totalValue.replace(/[£,]/g, "")), 0
  );
  const avgRating = clients.reduce((sum, client) => sum + client.rating, 0) / clients.length;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Clients</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{totalClients}</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Clients</CardTitle>
            <Building className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{activeClients}</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Value</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">£{totalValue.toLocaleString()}</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card border-border shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg Rating</CardTitle>
            <Star className="h-4 w-4 text-yellow-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{avgRating.toFixed(1)}</div>
          </CardContent>
        </Card>
      </div>

      {/* Clients Table */}
      <Card className="bg-gradient-card border-border shadow-card">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-foreground">Client Directory</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 text-sm font-medium text-muted-foreground">Client</th>
                  <th className="text-left py-3 text-sm font-medium text-muted-foreground">Company</th>
                  <th className="text-left py-3 text-sm font-medium text-muted-foreground">Contact</th>
                  <th className="text-left py-3 text-sm font-medium text-muted-foreground">Projects</th>
                  <th className="text-left py-3 text-sm font-medium text-muted-foreground">Value</th>
                  <th className="text-left py-3 text-sm font-medium text-muted-foreground">Rating</th>
                  <th className="text-left py-3 text-sm font-medium text-muted-foreground">Status</th>
                  <th className="text-left py-3 text-sm font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {clients.map((client) => (
                  <tr key={client.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="py-4">
                      <div>
                        <p className="text-sm font-medium text-foreground">{client.name}</p>
                        <p className="text-xs text-muted-foreground">Last contact: {client.lastContact}</p>
                      </div>
                    </td>
                    <td className="py-4 text-sm text-muted-foreground">{client.company}</td>
                    <td className="py-4">
                      <div>
                        <p className="text-sm text-foreground">{client.email}</p>
                        <p className="text-xs text-muted-foreground">{client.phone}</p>
                      </div>
                    </td>
                    <td className="py-4 text-sm text-foreground">{client.projects}</td>
                    <td className="py-4 text-sm font-medium text-foreground">{client.totalValue}</td>
                    <td className="py-4">{renderStars(client.rating)}</td>
                    <td className="py-4">{getStatusBadge(client.status)}</td>
                    <td className="py-4"><ActionMenu /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ClientsView;