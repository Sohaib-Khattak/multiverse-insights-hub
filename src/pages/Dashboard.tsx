import { useState } from "react";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import MetricsCards from "@/components/dashboard/MetricsCards";
import DataTable from "@/components/dashboard/DataTable";
import ChatInterface from "@/components/dashboard/ChatInterface";
import FileUpload from "@/components/dashboard/FileUpload";
import AnalyticsView from "@/components/dashboard/AnalyticsView";
import ClientsView from "@/components/dashboard/ClientsView";
import ReviewsView from "@/components/dashboard/ReviewsView";
import SettingsView from "@/components/dashboard/SettingsView";

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState("overview");

  const renderContent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Dashboard Overview</h2>
              <p className="text-muted-foreground">Welcome back! Here's what's happening at Multiverse today.</p>
            </div>
            <MetricsCards />
            <div className="grid gap-6 lg:grid-cols-2">
              <DataTable type="employees" />
              <DataTable type="projects" />
            </div>
          </div>
        );
      
      case "employees":
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Employee Management</h2>
              <p className="text-muted-foreground">Manage your team members, salaries, and assignments.</p>
            </div>
            <DataTable type="employees" />
          </div>
        );
      
      case "projects":
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Project Management</h2>
              <p className="text-muted-foreground">Track project progress and client deliverables.</p>
            </div>
            <DataTable type="projects" />
          </div>
        );
      
      case "clients":
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Client Management</h2>
              <p className="text-muted-foreground">Manage client relationships and project assignments.</p>
            </div>
            <ClientsView />
          </div>
        );
      
      case "analytics":
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Analytics Dashboard</h2>
              <p className="text-muted-foreground">Detailed insights and analytics for your business.</p>
            </div>
            <AnalyticsView />
          </div>
        );
      
      case "data":
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Data Management</h2>
              <p className="text-muted-foreground">Upload and manage your Excel data files.</p>
            </div>
            <FileUpload />
          </div>
        );
      
      case "chat":
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Chat Assistant</h2>
              <p className="text-muted-foreground">Use AI to manage your data through natural language commands.</p>
            </div>
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <ChatInterface />
              </div>
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-gradient-card border border-border">
                  <h4 className="font-medium text-foreground mb-2">Quick Commands</h4>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p>• "Add employee [name]"</p>
                    <p>• "Update salary for [name]"</p>
                    <p>• "Delete project [name]"</p>
                    <p>• "Show all employees"</p>
                    <p>• "List completed projects"</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      
      case "reviews":
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Client Reviews</h2>
              <p className="text-muted-foreground">Manage and monitor client feedback and ratings.</p>
            </div>
            <ReviewsView />
          </div>
        );
      
      case "settings":
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Settings</h2>
              <p className="text-muted-foreground">Configure your webhook URL and integration settings.</p>
            </div>
            <SettingsView />
          </div>
        );
      
      default:
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Coming Soon</h2>
              <p className="text-muted-foreground">This section is under development.</p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />
      
      <div className="flex">
        <DashboardSidebar activeTab={activeTab} onTabChange={setActiveTab} />
        
        <main className="flex-1 p-6 overflow-y-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;