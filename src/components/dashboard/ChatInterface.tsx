import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, Bot, User, Plus, Trash2, Edit3 } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { createClient } from '@supabase/supabase-js';
import { toast } from "sonner";

const supabase = createClient(
  'https://gpljcollaoxzlkefitxd.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdwbGpjb2xsYW94emxrZWZpdHhkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTcwOTU4NDIsImV4cCI6MjA3MjY3MTg0Mn0.SdCEZSb47rSq04IgDbraYreIcAUeyE2991MCKQeg-bs'
);

interface Message {
  id: string;
  type: "user" | "bot";
  content: string;
  timestamp: Date;
}

const ChatInterface = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      type: "bot",
      content: "Hello! I'm your Multiverse assistant. I can help you manage your Excel data. Try commands like 'add employee', 'update salary', or 'delete project'.",
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState("");

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const command = inputValue.toLowerCase().trim();
    
    // Process the command and interact with database
    setTimeout(async () => {
      let botResponse = "";
      
      try {
        if (command.includes("add employee")) {
          botResponse = await handleAddEmployee(inputValue);
        } else if (command.includes("search") || command.includes("find")) {
          botResponse = await handleSearchEmployee(inputValue);
        } else if (command.includes("update") && command.includes("salary")) {
          botResponse = await handleUpdateSalary(inputValue);
        } else if (command.includes("delete") || command.includes("remove")) {
          botResponse = await handleDeleteEmployee(inputValue);
        } else if (command.includes("list") || command.includes("show all")) {
          botResponse = await handleListEmployees();
        } else if (command.includes("sync")) {
          botResponse = await handleSyncData();
        } else {
          botResponse = `I can help you with:
• Add employee: "Add employee John Doe, Developer, £75000"
• Search: "Find employee John" or "Search for Developer"
• Update salary: "Update salary for John Doe to £80000"
• Delete: "Delete employee John Doe"
• List all: "Show all employees"
• Sync data: "Sync with Google Sheets"`;
        }
      } catch (error) {
        console.error('Error processing command:', error);
        botResponse = "❌ Sorry, there was an error processing your request. Please try again.";
      }

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: "bot",
        content: botResponse,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMessage]);
    }, 500);

    setInputValue("");
  };

  const handleAddEmployee = async (input: string): Promise<string> => {
    // Parse input: "Add employee John Doe, Developer, £75000"
    const parts = input.replace(/add employee/i, '').split(',').map(p => p.trim());
    
    if (parts.length < 3) {
      return "❌ Please use format: 'Add employee [Name], [Position], [Salary]'";
    }
    
    const [name, position, salary] = parts;
    
    try {
      // Send to webhook for Google Sheets update
      const webhookUrl = "http://localhost:5678/webhook-test/goggle sheet";
      
      await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        mode: "no-cors",
        body: JSON.stringify({
          action: "add_employee",
          data: { name, position, salary },
          timestamp: new Date().toISOString(),
        }),
      });

      toast.success("Employee add request sent!");
      return `✅ Request sent to add ${name} as ${position} with salary ${salary} to Google Sheets`;
    } catch (error) {
      console.error('Error adding employee:', error);
      return "❌ Failed to send add employee request. Please try again.";
    }
  };

  const handleSearchEmployee = async (input: string): Promise<string> => {
    const searchTerm = input.replace(/(search|find)/i, '').replace(/employee/i, '').trim();
    
    try {
      // Send search request to webhook
      const webhookUrl = "http://localhost:5678/webhook-test/goggle sheet";
      
      await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        mode: "no-cors",
        body: JSON.stringify({
          action: "search_employee",
          data: { searchTerm },
          timestamp: new Date().toISOString(),
        }),
      });

      toast.success("Employee search request sent!");
      return `🔍 Search request sent for "${searchTerm}". Please check your Google Sheets for results.`;
    } catch (error) {
      console.error('Error searching employees:', error);
      return "❌ Failed to send search request. Please try again.";
    }
  };

  const handleUpdateSalary = async (input: string): Promise<string> => {
    // Parse: "Update salary for John Doe to £80000"
    const match = input.match(/update salary for (.+?) to (.+)/i);
    
    if (!match) {
      return "❌ Please use format: 'Update salary for [Name] to [New Salary]'";
    }
    
    const [, name, newSalary] = match;
    
    try {
      // Send update request to webhook
      const webhookUrl = "http://localhost:5678/webhook-test/goggle sheet";
      
      await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        mode: "no-cors",
        body: JSON.stringify({
          action: "update_salary",
          data: { name: name.trim(), salary: newSalary.trim() },
          timestamp: new Date().toISOString(),
        }),
      });

      toast.success("Salary update request sent!");
      return `✅ Request sent to update salary for ${name.trim()} to ${newSalary.trim()}`;
    } catch (error) {
      console.error('Error updating salary:', error);
      return "❌ Failed to send salary update request. Please try again.";
    }
  };

  const handleDeleteEmployee = async (input: string): Promise<string> => {
    const name = input.replace(/(delete|remove)/i, '').replace(/employee/i, '').trim();
    
    if (!name) {
      return "❌ Please specify the employee name to delete";
    }
    
    try {
      // Send delete request to webhook
      const webhookUrl = "http://localhost:5678/webhook-test/goggle sheet";
      
      await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        mode: "no-cors",
        body: JSON.stringify({
          action: "delete_employee",
          data: { name: name.trim() },
          timestamp: new Date().toISOString(),
        }),
      });

      toast.success("Employee delete request sent!");
      return `✅ Request sent to delete employee: ${name}`;
    } catch (error) {
      console.error('Error deleting employee:', error);
      return "❌ Failed to send delete request. Please try again.";
    }
  };

  const handleListEmployees = async (): Promise<string> => {
    try {
      // Send list request to webhook
      const webhookUrl = "http://localhost:5678/webhook-test/goggle sheet";
      
      await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        mode: "no-cors",
        body: JSON.stringify({
          action: "list_employees",
          timestamp: new Date().toISOString(),
        }),
      });

      toast.success("Employee list request sent!");
      return `👥 Request sent to retrieve all employees from Google Sheets. Please check your sheets for the complete list.`;
    } catch (error) {
      console.error('Error listing employees:', error);
      return "❌ Failed to send employee list request. Please try again.";
    }
  };

  const handleSyncData = async (): Promise<string> => {
    try {
      toast.info("Syncing with Google Sheets...");
      
      // Use webhook URL for Google Sheets integration
      const webhookUrl = "http://localhost:5678/webhook-test/goggle sheet";
      
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        mode: "no-cors",
        body: JSON.stringify({
          action: "sync",
          timestamp: new Date().toISOString(),
          triggered_from: "chat_assistant",
        }),
      });

      toast.success("Data sync request sent!");
      return `✅ Sync request sent to Google Sheets!\n📊 Please check your webhook to confirm the sync was processed.`;
    } catch (error) {
      console.error('Error syncing data:', error);
      toast.error("Failed to sync data");
      return "❌ Failed to sync with Google Sheets. Please try again.";
    }
  };

  const quickActions = [
    { icon: Plus, label: "Add Employee", command: "Add new employee" },
    { icon: Edit3, label: "Update Salary", command: "Update employee salary" },
    { icon: Trash2, label: "Delete Record", command: "Delete record from database" },
  ];

  return (
    <Card className="bg-gradient-card border-border shadow-card h-[500px] flex flex-col">
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-primary">
            <Bot className="h-4 w-4 text-primary-foreground" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground">Data Assistant</h3>
            <p className="text-xs text-muted-foreground">Excel Data Management Chat</p>
          </div>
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
              {message.type === "bot" && (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                  <Bot className="h-4 w-4 text-muted-foreground" />
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-lg p-3 text-sm ${
                  message.type === "user"
                    ? "bg-gradient-primary text-primary-foreground"
                    : "bg-muted text-foreground"
                }`}
              >
                {message.content}
              </div>
              {message.type === "user" && (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-primary">
                  <User className="h-4 w-4 text-primary-foreground" />
                </div>
              )}
            </div>
          ))}
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="p-4 border-t border-border">
        <div className="flex gap-2">
          <Input
            placeholder="Type a command to manage your data..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
            className="flex-1 bg-muted border-border"
          />
          <Button onClick={handleSendMessage} className="px-3">
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default ChatInterface;