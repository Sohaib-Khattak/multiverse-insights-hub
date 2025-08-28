import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  UserCheck, 
  Star, 
  MessageSquare,
  FileSpreadsheet,
  BarChart3,
  Settings,
  ChevronRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface SidebarItem {
  icon: any;
  label: string;
  id: string;
  badge?: number;
}

const sidebarItems: SidebarItem[] = [
  { icon: LayoutDashboard, label: "Overview", id: "overview" },
  { icon: Users, label: "Employees", id: "employees", badge: 24 },
  { icon: Briefcase, label: "Projects", id: "projects", badge: 12 },
  { icon: UserCheck, label: "Clients", id: "clients", badge: 8 },
  { icon: Star, label: "Reviews", id: "reviews", badge: 3 },
  { icon: FileSpreadsheet, label: "Data Management", id: "data" },
  { icon: BarChart3, label: "Analytics", id: "analytics" },
  { icon: MessageSquare, label: "Chat Assistant", id: "chat", badge: 2 },
];

interface DashboardSidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const DashboardSidebar = ({ activeTab, onTabChange }: DashboardSidebarProps) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <aside className={cn(
      "bg-sidebar border-r border-sidebar-border transition-all duration-300 ease-smooth",
      isCollapsed ? "w-16" : "w-64"
    )}>
      <div className="flex h-full flex-col">
        {/* Sidebar Header */}
        <div className="flex items-center justify-between p-4 border-b border-sidebar-border">
          {!isCollapsed && (
            <span className="text-sm font-medium text-sidebar-foreground">Navigation</span>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="h-8 w-8 p-0 hover:bg-sidebar-accent"
          >
            <ChevronRight className={cn(
              "h-4 w-4 transition-transform duration-200",
              isCollapsed ? "rotate-0" : "rotate-180"
            )} />
          </Button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 p-2 space-y-1">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            
            return (
              <Button
                key={item.id}
                variant="ghost"
                className={cn(
                  "w-full justify-start gap-3 h-11 px-3 transition-all duration-200",
                  isActive 
                    ? "bg-sidebar-accent text-sidebar-primary font-medium shadow-sm" 
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                  isCollapsed && "justify-center px-0"
                )}
                onClick={() => onTabChange(item.id)}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {!isCollapsed && (
                  <>
                    <span className="truncate">{item.label}</span>
                    {item.badge && (
                      <span className="ml-auto flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </Button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="border-t border-sidebar-border p-2">
          <Button
            variant="ghost"
            className={cn(
              "w-full justify-start gap-3 h-11 px-3 text-sidebar-foreground hover:bg-sidebar-accent",
              isCollapsed && "justify-center px-0"
            )}
          >
            <Settings className="h-5 w-5 shrink-0" />
            {!isCollapsed && <span>Settings</span>}
          </Button>
        </div>
      </div>
    </aside>
  );
};

export default DashboardSidebar;