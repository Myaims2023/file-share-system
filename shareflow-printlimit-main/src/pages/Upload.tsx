import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { QRCode } from "@/components/ui/qr-code";
import { Upload as UploadIcon, FileText, CheckCircle, Shield, Home, Sparkles, Zap } from "lucide-react";
import { useFileStore } from "@/stores/fileStore";
import { useToast } from "@/hooks/use-toast";
import { Link } from "react-router-dom";
import { AIAssistant } from "@/components/AIAssistant";

const Upload = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [maxPrints, setMaxPrints] = useState(1);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  
  const { uploadFile } = useFileStore();
  const { toast } = useToast();

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast({
        title: "No file selected",
        description: "Please select a file to upload",
        variant: "destructive"
      });
      return;
    }

    if (maxPrints < 1) {
      toast({
        title: "Invalid print count",
        description: "Print count must be at least 1",
        variant: "destructive"
      });
      return;
    }

    setIsUploading(true);
    
    try {
      await uploadFile(selectedFile, message, maxPrints);
      setUploadSuccess(true);
      
      toast({
        title: "File uploaded successfully",
        description: "Your file has been securely stored and is ready for printing",
      });
      
      // Reset form
      setSelectedFile(null);
      setMessage("");
      setMaxPrints(1);
      
      setTimeout(() => setUploadSuccess(false), 5000);
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "There was an error uploading your file. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsUploading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const currentUrl = window.location.origin + '/upload';

  return (
    <div className="min-h-screen bg-black-200 p-4 relative overflow-hidden">
      {/* Header with Navigation */}
      <div className="max-w-4xl mx-auto mb-6 relative z-10">
        <div className="flex justify-between items-center">
          <Button variant="outline" asChild className="btn-hover bg-black-300 border-black-400 hover:bg-black-400">
            <Link to="/">
              <Home className="h-4 w-4 mr-2" />
              Home
            </Link>
          </Button>
          <Button variant="outline" asChild className="btn-hover bg-black-300 border-black-400 hover:bg-black-400">
            <Link to="/admin/login">
              <Shield className="h-4 w-4 mr-2" />
              Admin Access
            </Link>
          </Button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto relative z-10">
        <div className="text-center mb-8">
          <Sparkles className="h-12 w-12 text-primary mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-foreground mb-2">Secure File Upload</h1>
          <p className="text-muted-foreground">Upload files securely for controlled printing</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* QR Code Section */}
          <Card className="card-hover bg-black-300 border-black-400">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Access QR Code
              </CardTitle>
              <CardDescription>
                Scan this QR code to access the upload page from any device
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center space-y-4">
              <div className="bg-black-400 p-4 rounded-lg">
                <QRCode value={currentUrl} size={200} />
              </div>
              <p className="text-sm text-muted-foreground text-center">
                QR Code for: <code className="bg-black-500 px-2 py-1 rounded text-xs">{currentUrl}</code>
              </p>
            </CardContent>
          </Card>

          {/* Upload Form */}
          <Card className="card-hover bg-black-300 border-black-400">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UploadIcon className="h-5 w-5 text-primary" />
                Upload File
              </CardTitle>
              <CardDescription>
                Select a file and configure print settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {uploadSuccess ? (
                <div className="text-center space-y-4 py-8">
                  <CheckCircle className="h-16 w-16 text-success mx-auto" />
                  <div>
                    <h3 className="text-lg font-semibold text-success">Upload Successful!</h3>
                    <p className="text-muted-foreground">Your file has been securely stored</p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="file">Select File</Label>
                    <Input
                      id="file"
                      type="file"
                      onChange={handleFileSelect}
                      accept=".pdf,.doc,.docx,.txt,.jpg,.png,.ppt,.pptx,.xls,.xlsx"
                      className="bg-black-400 border-black-500"
                    />
                    {selectedFile && (
                      <div className="text-sm text-muted-foreground">
                        Selected: {selectedFile.name} ({formatFileSize(selectedFile.size)})
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message">Message (Optional)</Label>
                    <Textarea
                      id="message"
                      placeholder="Add a note or description for this file..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      rows={3}
                      className="bg-black-400 border-black-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="prints">Maximum Print Copies</Label>
                    <Input
                      id="prints"
                      type="number"
                      min="1"
                      max="100"
                      value={maxPrints}
                      onChange={(e) => setMaxPrints(parseInt(e.target.value) || 1)}
                      className="bg-black-400 border-black-500"
                    />
                    <p className="text-xs text-muted-foreground">
                      This file can be printed up to {maxPrints} time{maxPrints !== 1 ? 's' : ''}
                    </p>
                  </div>

                  <Button 
                    onClick={handleUpload} 
                    disabled={!selectedFile || isUploading}
                    className="w-full btn-hover"
                  >
                    {isUploading ? (
                      <>
                        <Zap className="h-4 w-4 mr-2 animate-pulse" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <UploadIcon className="h-4 w-4 mr-2" />
                        Upload File
                      </>
                    )}
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Security Notice */}
        <Card className="mt-8 bg-black-300 border-black-400">
          <CardContent className="pt-6">
            <div className="text-center text-sm text-muted-foreground">
              <Shield className="h-8 w-8 text-primary mx-auto mb-4" />
              <p className="font-medium mb-2">Security Notice</p>
              <p>
                All files are stored securely and encrypted. Files cannot be downloaded and are only accessible 
                through the admin panel for printing purposes. Your files will be automatically deleted after 
                the maximum print count is reached or after 30 days.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* AI Assistant */}
      <AIAssistant />
    </div>
  );
};

export default Upload;