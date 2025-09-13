import { useState, useRef, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, Bot, User, Plus, Trash2, Edit3, RefreshCw, Copy } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { createClient } from '@supabase/supabase-js';
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

const supabase = createClient(
  'https://gpljcollaoxzlkefitxd.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdwbGpjb2xsYW94emxrZWZpdHhkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTcwOTU4NDIsImV4cCI6MjA3MjY3MTg0Mn0.SdCEZSb47rSq04IgDbraYreIcAUeyE2991MCKQeg-bs'
);

interface Message {
  id: string;
  type: "user" | "assistant";
  content: string;
  timestamp: Date;
  status?: "sending" | "sent" | "error";
  metadata?: {
    action?: string;
    data?: any;
    success?: boolean;
  };
}

const ChatInterface = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      type: "assistant",
      content: "👋 Hello! I'm your intelligent data assistant. I can help you manage your spreadsheet data with natural language commands.\n\n**What I can do:**\n• Add/update/delete employee records\n• Search and filter data\n• Generate reports and analytics\n• Sync with Google Sheets\n• Answer questions about your data\n\nTry asking me something like: *\"Add a new employee named Sarah Johnson as Marketing Manager with £65,000 salary\"*",
      timestamp: new Date()
    }
  ]);
  
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isTyping) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: inputValue,
      timestamp: new Date(),
      status: "sent"
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue("");
    setIsTyping(true);

    // Add typing indicator
    const typingMessage: Message = {
      id: "typing",
      type: "assistant",
      content: "⏳ Processing your request...",
      timestamp: new Date(),
      status: "sending"
    };

    setMessages(prev => [...prev, typingMessage]);

    try {
      const response = await processCommand(inputValue);
      
      // Remove typing indicator and add real response
      setMessages(prev => prev.filter(m => m.id !== "typing"));
      
      const assistantMessage: Message = {
        id: Date.now().toString(),
        type: "assistant",
        content: response.content,
        timestamp: new Date(),
        status: "sent",
        metadata: response.metadata
      };

      setMessages(prev => [...prev, assistantMessage]);
      
      // Trigger dashboard refresh if data was modified
      if (response.metadata?.success && response.metadata?.action !== "search") {
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      }
      
    } catch (error) {
      setMessages(prev => prev.filter(m => m.id !== "typing"));
      const errorMessage: Message = {
        id: Date.now().toString(),
        type: "assistant",
        content: "❌ I encountered an error processing your request. Please try again or rephrase your command.",
        timestamp: new Date(),
        status: "error"
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const processCommand = async (input: string): Promise<{content: string, metadata?: any}> => {
    const command = input.toLowerCase().trim();
    
    // Enhanced command processing with better natural language understanding
    if (command.includes("add") && (command.includes("employee") || command.includes("person") || command.includes("staff"))) {
      return await handleAddEmployee(input);
    } else if (command.includes("search") || command.includes("find") || command.includes("look for") || command.includes("show me")) {
      return await handleSearchEmployee(input);
    } else if ((command.includes("update") || command.includes("change") || command.includes("modify")) && command.includes("salary")) {
      return await handleUpdateSalary(input);
    } else if (command.includes("delete") || command.includes("remove") || command.includes("fire")) {
      return await handleDeleteEmployee(input);
    } else if (command.includes("list") || command.includes("show all") || command.includes("display all")) {
      return await handleListEmployees();
    } else if (command.includes("sync") || command.includes("refresh") || command.includes("update data")) {
      return await handleSyncData();
    } else if (command.includes("help") || command.includes("what can you do")) {
      return {
        content: `🤖 **I'm your intelligent data assistant!** Here's what I can help you with:

**📊 Data Management:**
• *"Add employee Sarah Johnson as Marketing Manager with £65,000 salary"*
• *"Update John's salary to £70,000"*
• *"Delete employee Mike Smith"*
• *"Find all developers"*

**🔄 Data Sync:**
• *"Sync with Google Sheets"*
• *"Refresh dashboard data"*

**📈 Analytics:**
• *"Show me all employees"*
• *"List active projects"*

Just talk to me naturally - I understand context and can help you manage your data efficiently!`,
        metadata: { action: "help" }
      };
    } else {
      return {
        content: `🤔 I'm not sure how to help with that specific request. 

Try asking me to:
• **Add data**: "Add new employee..."
• **Search**: "Find employees in marketing..."
• **Update**: "Change Sarah's salary to..."
• **Delete**: "Remove employee..."
• **Sync**: "Refresh data from Google Sheets"

Type "help" for more examples!`,
        metadata: { action: "unknown" }
      };
    }
  };

  const handleAddEmployee = async (input: string): Promise<{content: string, metadata: any}> => {
    // Enhanced parsing for natural language input
    let name = "", position = "", salary = "";
    
    // Try different parsing patterns
    const patterns = [
      /add (?:employee|person|staff)\s+(.+?)\s+as\s+(.+?)\s+with\s+(?:salary\s+)?(.+)/i,
      /add (?:employee|person|staff)\s+(.+?),\s*(.+?),\s*(.+)/i,
      /add\s+(.+?)\s+as\s+(.+?)\s+(?:with\s+)?(.+)/i
    ];
    
    let matched = false;
    for (const pattern of patterns) {
      const match = input.match(pattern);
      if (match) {
        [, name, position, salary] = match;
        matched = true;
        break;
      }
    }
    
    if (!matched) {
      return {
        content: "❌ **I couldn't parse that request.** Try formats like:\n• *\"Add employee John Doe as Developer with £75,000 salary\"*\n• *\"Add Sarah Johnson, Marketing Manager, £65,000\"*",
        metadata: { action: "add_employee", success: false }
      };
    }
    
    try {
      const webhookUrl = "http://localhost:5678/webhook-test/goggle sheet";
      
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "add_employee",
          data: { 
            name: name.trim(), 
            position: position.trim(), 
            salary: salary.trim(),
            active_projects: 0,
            active_status: "Active"
          },
          timestamp: new Date().toISOString(),
        }),
      });

      if (response.ok) {
        toast.success(`✅ Added ${name.trim()} successfully!`);
        return {
          content: `✅ **Employee Added Successfully!**\n\n**Name:** ${name.trim()}\n**Position:** ${position.trim()}\n**Salary:** ${salary.trim()}\n\n🔄 *Your dashboard will refresh shortly to show the new data.*`,
          metadata: { action: "add_employee", success: true, data: { name: name.trim(), position: position.trim(), salary: salary.trim() } }
        };
      } else {
        throw new Error('Webhook request failed');
      }
    } catch (error) {
      console.error('Error adding employee:', error);
      toast.error("Failed to add employee");
      return {
        content: "❌ **Failed to add employee.** Please check your connection and try again.",
        metadata: { action: "add_employee", success: false, error: error.message }
      };
    }
  };

  const handleSearchEmployee = async (input: string): Promise<{content: string, metadata: any}> => {
    // Extract search term with better natural language processing
    const searchTerm = input
      .replace(/(search|find|look for|show me|display)/gi, '')
      .replace(/(employee|person|staff|all)/gi, '')
      .trim();
    
    try {
      // Direct database search for immediate results
      const { data: employees, error } = await supabase
        .from('employees')
        .select('*')
        .or(`name.ilike.%${searchTerm}%,position.ilike.%${searchTerm}%`);
      
      if (error) {
        console.error('Database search error:', error);
        throw error;
      }
      
      if (employees && employees.length > 0) {
        let resultText = `🔍 **Found ${employees.length} result(s) for "${searchTerm}":**\n\n`;
        employees.forEach((emp, index) => {
          resultText += `**${index + 1}. ${emp.name}**\n`;
          resultText += `   • Position: ${emp.position}\n`;
          resultText += `   • Salary: ${emp.salary}\n`;
          resultText += `   • Projects: ${emp.projects || 0}\n`;
          resultText += `   • Status: ${emp.status || 'Active'}\n\n`;
        });
        
        toast.success(`Found ${employees.length} employee(s)!`);
        return {
          content: resultText,
          metadata: { action: "search_employee", success: true, results: employees.length, data: employees }
        };
      } else {
        return {
          content: `🔍 **No employees found matching "${searchTerm}"**\n\nTry searching by:\n• Employee name\n• Job position\n• Department`,
          metadata: { action: "search_employee", success: true, results: 0 }
        };
      }
    } catch (error) {
      console.error('Error searching employees:', error);
      return {
        content: "❌ **Search failed.** Please try again or check your connection.",
        metadata: { action: "search_employee", success: false, error: error.message }
      };
    }
  };

  const handleUpdateSalary = async (input: string): Promise<{content: string, metadata: any}> => {
    // Enhanced parsing for salary updates
    const patterns = [
      /(?:update|change|modify)\s+salary\s+for\s+(.+?)\s+to\s+(.+)/i,
      /(?:update|change|modify)\s+(.+?)(?:'s)?\s+salary\s+to\s+(.+)/i,
      /set\s+(.+?)(?:'s)?\s+salary\s+to\s+(.+)/i
    ];
    
    let name = "", newSalary = "";
    let matched = false;
    
    for (const pattern of patterns) {
      const match = input.match(pattern);
      if (match) {
        name = match[1].trim();
        newSalary = match[2].trim();
        matched = true;
        break;
      }
    }
    
    if (!matched) {
      return {
        content: "❌ **I couldn't understand that salary update.** Try formats like:\n• *\"Update salary for John Doe to £80,000\"*\n• *\"Change Sarah's salary to £70,000\"*",
        metadata: { action: "update_salary", success: false }
      };
    }
    
    try {
      const webhookUrl = "http://localhost:5678/webhook-test/goggle sheet";
      
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "update_salary",
          data: { name: name, salary: newSalary },
          timestamp: new Date().toISOString(),
        }),
      });

      if (response.ok) {
        toast.success(`✅ Updated ${name}'s salary!`);
        return {
          content: `✅ **Salary Updated Successfully!**\n\n**Employee:** ${name}\n**New Salary:** ${newSalary}\n\n🔄 *Your dashboard will refresh shortly to show the updated data.*`,
          metadata: { action: "update_salary", success: true, data: { name, newSalary } }
        };
      } else {
        throw new Error('Webhook request failed');
      }
    } catch (error) {
      console.error('Error updating salary:', error);
      toast.error("Failed to update salary");
      return {
        content: "❌ **Failed to update salary.** Please check the employee name and try again.",
        metadata: { action: "update_salary", success: false, error: error.message }
      };
    }
  };

  const handleDeleteEmployee = async (input: string): Promise<{content: string, metadata: any}> => {
    // Extract employee name from various delete command formats
    const name = input
      .replace(/(delete|remove|fire)\s+(employee|person|staff)?/i, '')
      .trim();
    
    if (!name) {
      return {
        content: "❌ **Please specify which employee to delete.** Try:\n• *\"Delete employee John Doe\"*\n• *\"Remove Sarah Johnson\"*",
        metadata: { action: "delete_employee", success: false }
      };
    }
    
    try {
      const webhookUrl = "http://localhost:5678/webhook-test/goggle sheet";
      
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "delete_employee",
          data: { name: name },
          timestamp: new Date().toISOString(),
        }),
      });

      if (response.ok) {
        toast.success(`✅ Deleted ${name} successfully!`);
        return {
          content: `✅ **Employee Deleted Successfully!**\n\n**Removed:** ${name}\n\n🔄 *Your dashboard will refresh shortly to reflect this change.*`,
          metadata: { action: "delete_employee", success: true, data: { name } }
        };
      } else {
        throw new Error('Webhook request failed');
      }
    } catch (error) {
      console.error('Error deleting employee:', error);
      toast.error("Failed to delete employee");
      return {
        content: "❌ **Failed to delete employee.** Please check the name and try again.",
        metadata: { action: "delete_employee", success: false, error: error.message }
      };
    }
  };

  const handleListEmployees = async (): Promise<{content: string, metadata: any}> => {
    try {
      // Get employees directly from database for instant results
      const { data: employees, error } = await supabase
        .from('employees')
        .select('*')
        .order('name');
      
      if (error) {
        console.error('Database error:', error);
        throw error;
      }
      
      if (employees && employees.length > 0) {
        let listText = `👥 **All Employees (${employees.length} total):**\n\n`;
        employees.forEach((emp, index) => {
          listText += `**${index + 1}. ${emp.name}**\n`;
          listText += `   • Position: ${emp.position}\n`;
          listText += `   • Salary: ${emp.salary}\n`;
          listText += `   • Projects: ${emp.projects || 0}\n`;
          listText += `   • Status: ${emp.status || 'Active'}\n\n`;
        });
        
        return {
          content: listText,
          metadata: { action: "list_employees", success: true, count: employees.length, data: employees }
        };
      } else {
        return {
          content: "📋 **No employees found in the database.**\n\nTry adding some employees first or sync with Google Sheets.",
          metadata: { action: "list_employees", success: true, count: 0 }
        };
      }
    } catch (error) {
      console.error('Error listing employees:', error);
      return {
        content: "❌ **Failed to retrieve employee list.** Please try again.",
        metadata: { action: "list_employees", success: false, error: error.message }
      };
    }
  };

  const handleSyncData = async (): Promise<{content: string, metadata: any}> => {
    try {
      toast.info("🔄 Syncing with Google Sheets...");
      
      // Use the Supabase Edge Function for Google Sheets sync
      const { data, error } = await supabase.functions.invoke('sync-google-sheets', {
        body: { 
          action: "sync", 
          triggered_from: "chat_assistant",
          timestamp: new Date().toISOString()
        }
      });
      
      if (error) {
        console.error('Sync error:', error);
        throw error;
      }
      
      toast.success("✅ Data synced successfully!");
      return {
        content: `✅ **Google Sheets Sync Complete!**\n\n📊 **Synced Data:**\n• Employees: ${data?.employees || 0}\n• Company Metrics: Updated\n\n🔄 *Your dashboard will refresh shortly with the latest data.*`,
        metadata: { action: "sync", success: true, data: data }
      };
    } catch (error) {
      console.error('Error syncing data:', error);
      toast.error("❌ Sync failed");
      return {
        content: "❌ **Sync Failed**\n\nCouldn't connect to Google Sheets. Please check:\n• Your internet connection\n• Google Sheets permissions\n• Webhook configuration",
        metadata: { action: "sync", success: false, error: error.message }
      };
    }
  };

  const quickActions = [
    { icon: Plus, label: "Add Employee", command: "Add employee Sarah Johnson as Marketing Manager with £65,000 salary" },
    { icon: Edit3, label: "Update Salary", command: "Update John's salary to £75,000" },
    { icon: Trash2, label: "Delete Record", command: "Delete employee Mike Smith" },
    { icon: RefreshCw, label: "Sync Data", command: "Sync with Google Sheets" },
  ];

  const copyMessage = (content: string) => {
    navigator.clipboard.writeText(content);
    toast.success("Message copied to clipboard!");
  };

  return (
    <Card className="bg-gradient-card border-border shadow-card h-[600px] flex flex-col">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-primary animate-pulse">
              <Bot className="h-4 w-4 text-primary-foreground" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground">AI Data Assistant</h3>
              <p className="text-xs text-muted-foreground">Powered by OpenAI-style conversation</p>
            </div>
          </div>
          <Badge variant="secondary" className="text-xs">
            {isTyping ? "🟡 Thinking..." : "🟢 Ready"}
          </Badge>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="p-4 border-b border-border">
        <div className="flex gap-2 flex-wrap">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <Button
                key={index}
                variant="outline"
                size="sm"
                className="gap-2 text-xs hover:bg-muted"
                onClick={() => setInputValue(action.command)}
              >
                <Icon className="h-3 w-3" />
                {action.label}
              </Button>
            );
          })}
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${message.type === "user" ? "justify-end" : "justify-start"}`}
            >
              {message.type === "assistant" && (
                <div className={`flex h-8 w-8 items-center justify-center rounded-full ${
                  message.status === "sending" ? "bg-gradient-primary animate-pulse" : "bg-muted"
                }`}>
                  <Bot className={`h-4 w-4 ${
                    message.status === "sending" ? "text-primary-foreground" : "text-muted-foreground"
                  }`} />
                </div>
              )}
              <div
                className={`max-w-[85%] rounded-xl p-4 text-sm group relative ${
                  message.type === "user"
                    ? "bg-gradient-primary text-primary-foreground shadow-glow"
                    : message.status === "error"
                    ? "bg-destructive/10 text-destructive border border-destructive/20"
                    : message.status === "sending"
                    ? "bg-muted/50 text-muted-foreground animate-pulse"
                    : "bg-gradient-card text-foreground border border-border/50 shadow-card"
                }`}
              >
                <div className="whitespace-pre-wrap">{message.content}</div>
                
                {/* Message actions */}
                {message.type === "assistant" && message.status === "sent" && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0"
                    onClick={() => copyMessage(message.content)}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                )}
                
                {/* Status indicator */}
                {message.metadata && (
                  <div className="mt-2 flex items-center gap-1 text-xs opacity-70">
                    <Badge 
                      variant={message.metadata.success ? "default" : "destructive"} 
                      className="text-xs px-1 py-0"
                    >
                      {message.metadata.action}
                    </Badge>
                    {message.metadata.success && (
                      <span className="text-xs">✅</span>
                    )}
                  </div>
                )}
              </div>
              {message.type === "user" && (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-primary shadow-glow">
                  <User className="h-4 w-4 text-primary-foreground" />
                </div>
              )}
            </div>
          ))}
          {/* Invisible div for auto-scroll */}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="p-4 border-t border-border">
        <div className="flex gap-2">
          <Input
            ref={inputRef}
            placeholder={isTyping ? "Assistant is thinking..." : "Ask me anything about your data..."}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && !e.shiftKey && handleSendMessage()}
            disabled={isTyping}
            className="flex-1 bg-gradient-card border-border focus:border-primary transition-colors"
          />
          <Button 
            onClick={handleSendMessage} 
            disabled={!inputValue.trim() || isTyping}
            className="px-4 bg-gradient-primary hover:shadow-glow transition-all"
          >
            {isTyping ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
        <div className="mt-2 text-xs text-muted-foreground text-center">
          💡 Try: "Add employee John as Developer with £70k" or "Show all marketing staff"
        </div>
      </div>
    </Card>
  );
};

export default ChatInterface;