import { useState, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, FileSpreadsheet, CheckCircle, X, Download } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface UploadedFile {
  name: string;
  size: string;
  type: string;
  uploadDate: Date;
  status: "processing" | "completed" | "error";
}

const FileUpload = () => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([
    {
      name: "employees_data.xlsx",
      size: "2.3 MB",
      type: "Excel",
      uploadDate: new Date("2024-01-15"),
      status: "completed"
    },
    {
      name: "projects_q4.xlsx", 
      size: "1.8 MB",
      type: "Excel",
      uploadDate: new Date("2024-01-10"),
      status: "completed"
    }
  ]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    handleFileUpload(files);
  }, []);

  const handleFileUpload = (files: File[]) => {
    if (files.length === 0) return;
    
    setIsUploading(true);
    setUploadProgress(0);

    // Simulate upload progress
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          
          // Add uploaded files to list
          const newFiles: UploadedFile[] = files.map(file => ({
            name: file.name,
            size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
            type: file.name.endsWith('.xlsx') ? 'Excel' : 'File',
            uploadDate: new Date(),
            status: 'completed'
          }));
          
          setUploadedFiles(prev => [...newFiles, ...prev]);
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-success" />;
      case "error":
        return <X className="h-4 w-4 text-destructive" />;
      default:
        return <div className="h-4 w-4 rounded-full bg-warning animate-pulse" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <Card className="bg-gradient-card border-border shadow-card">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Excel Data Upload</h3>
          
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-all duration-300 ${
              isDragOver 
                ? "border-primary bg-primary/5 shadow-glow" 
                : "border-border hover:border-primary/50 hover:bg-muted/30"
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            {isUploading ? (
              <div className="space-y-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-primary mx-auto">
                  <Upload className="h-6 w-6 text-primary-foreground animate-pulse" />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium text-foreground">Uploading files...</p>
                  <Progress value={uploadProgress} className="w-full max-w-xs mx-auto" />
                  <p className="text-xs text-muted-foreground">{uploadProgress}% complete</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted mx-auto">
                  <FileSpreadsheet className="h-6 w-6 text-muted-foreground" />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium text-foreground">
                    Drop your Excel files here, or{" "}
                    <Button 
                      variant="link" 
                      className="p-0 h-auto text-primary hover:text-primary-hover"
                      onClick={() => document.getElementById('file-input')?.click()}
                    >
                      browse
                    </Button>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Supports .xlsx, .xls files up to 10MB
                  </p>
                </div>
                <input
                  id="file-input"
                  type="file"
                  multiple
                  accept=".xlsx,.xls"
                  className="hidden"
                  onChange={(e) => e.target.files && handleFileUpload(Array.from(e.target.files))}
                />
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Uploaded Files */}
      <Card className="bg-gradient-card border-border shadow-card">
        <div className="p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Recent Uploads</h3>
          
          <div className="space-y-3">
            {uploadedFiles.map((file, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                    <FileSpreadsheet className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {file.size} • Uploaded {file.uploadDate.toLocaleDateString()}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  {getStatusIcon(file.status)}
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
};

export default FileUpload;