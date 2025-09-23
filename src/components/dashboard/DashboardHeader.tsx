import { Search, Bell, Upload, User, LogOut, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";

const DashboardHeader = () => {
  const [refreshing, setRefreshing] = useState(false);

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) {
        toast.error(`Logout failed: ${error.message}`);
      } else {
        toast.success("Logged out successfully");
      }
    } catch (error: any) {
      toast.error(`Logout error: ${error.message}`);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      // Emit a global refresh event
      window.dispatchEvent(new CustomEvent('dashboard-refresh', { 
        detail: { action: 'manual_refresh', timestamp: Date.now() } 
      }));
      
      // Also emit the data-updated event for backward compatibility
      window.dispatchEvent(new CustomEvent('data-updated', { 
        detail: { action: 'full_refresh', source: 'manual_refresh' } 
      }));
      
      toast.success("Dashboard refreshed!");
    } catch (error: any) {
      toast.error(`Refresh failed: ${error.message}`);
    } finally {
      setTimeout(() => setRefreshing(false), 1000); // Show spinner for at least 1 second
    }
  };

  return (
    <header className="border-b border-border bg-card shadow-card">
      <div className="flex h-16 items-center justify-between px-6">
        {/* Company Logo & Name */}
        <div className="flex items-center space-x-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-primary shadow-glow">
            <span className="text-lg font-bold text-primary-foreground">M</span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">Multiverse</h1>
            <p className="text-xs text-muted-foreground">IT Solutions Dashboard</p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative flex-1 max-w-md mx-8">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search employees, projects, clients..."
            className="pl-10 bg-muted border-border focus:ring-2 focus:ring-primary"
          />
        </div>

        {/* Header Actions */}
        <div className="flex items-center space-x-2">
          <Button 
            variant="outline" 
            size="sm" 
            className="gap-2"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
          
          <Button variant="outline" size="sm" className="gap-2">
            <Upload className="h-4 w-4" />
            Upload Excel
          </Button>
          
          <Button variant="ghost" size="sm" className="relative">
            <Bell className="h-4 w-4" />
            <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-secondary border border-card"></span>
          </Button>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <User className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>
                <User className="mr-2 h-4 w-4" />
                Profile
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
};

export default DashboardHeader;