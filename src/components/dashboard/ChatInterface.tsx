import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, Bot, User, Plus, Trash2, Edit3 } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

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

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);

    // Simulate bot response based on input
    setTimeout(() => {
      let botResponse = "I understand you want to: " + inputValue;
      
      if (inputValue.toLowerCase().includes("add")) {
        botResponse = "✅ I'll help you add a new record. Please specify the details like: 'Add employee John Doe, Developer, $75000'";
      } else if (inputValue.toLowerCase().includes("delete")) {
        botResponse = "⚠️ I'll help you delete a record. Please confirm the ID or name of the record to delete.";
      } else if (inputValue.toLowerCase().includes("update")) {
        botResponse = "✏️ I'll help you update a record. Please specify what you'd like to change.";
      } else if (inputValue.toLowerCase().includes("salary")) {
        botResponse = "💰 I can help with salary information. Current average salary is $79,500. What would you like to know?";
      }

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: "bot",
        content: botResponse,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMessage]);
    }, 1000);

    setInputValue("");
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