import { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Files, 
  Users, 
  LogOut, 
  Printer, 
  Trash2, 
  FileText,
  Clock,
  AlertTriangle,
  UserPlus,
  Download,
  Calendar,
  RefreshCw
} from "lucide-react";
import { useAuthStore } from "@/stores/authStore";
import { useFileStore } from "@/stores/fileStore";
import { useToast } from "@/hooks/use-toast";
import { FileData } from "@/types/file";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AIAssistant } from "@/components/AIAssistant";
import { AIFileAnalyzer } from "@/components/AIFileAnalyzer";

const AdminDashboard = () => {
  const { isAuthenticated, user, logout } = useAuthStore();
  const { files, admins, printFile, deleteFile, addAdmin, removeAdmin, extendExpiry, cleanupExpiredFiles } = useFileStore();
  const { toast } = useToast();
  const [newAdminUsername, setNewAdminUsername] = useState("");
  const [isAddingAdmin, setIsAddingAdmin] = useState(false);
  const [selectedFileForExpiry, setSelectedFileForExpiry] = useState<string | null>(null);
  const [expiryExtensionDays, setExpiryExtensionDays] = useState("30");

  // Auto-cleanup expired files on component mount
  useEffect(() => {
    const deletedCount = cleanupExpiredFiles();
    if (deletedCount > 0) {
      toast({
        title: "Expired files removed",
        description: `${deletedCount} expired file(s) have been automatically deleted`,
      });
    }
  }, [cleanupExpiredFiles, toast]);

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  const handlePrint = (file: FileData) => {
    const success = printFile(file.id);
    
    if (success) {
      toast({
        title: "Print job sent",
        description: `Printing ${file.fileName} (${file.printCount + 1}/${file.maxPrints})`,
      });
    } else {
      toast({
        title: "Print failed",
        description: "Maximum print limit reached for this file",
        variant: "destructive"
      });
    }
  };

  const handleDelete = (file: FileData) => {
    deleteFile(file.id);
    toast({
      title: "File deleted",
      description: `${file.fileName} has been removed`,
    });
  };

  const handleAddAdmin = () => {
    if (!newAdminUsername.trim()) {
      toast({
        title: "Invalid username",
        description: "Please enter a valid username",
        variant: "destructive"
      });
      return;
    }

    if (admins.some(admin => admin.username === newAdminUsername.trim())) {
      toast({
        title: "Username exists",
        description: "This username already exists",
        variant: "destructive"
      });
      return;
    }

    addAdmin(newAdminUsername.trim());
    setNewAdminUsername("");
    setIsAddingAdmin(false);
    
    toast({
      title: "Admin added",
      description: `User ${newAdminUsername} has been added as admin`,
    });
  };

  const handleRemoveAdmin = (adminId: string, username: string) => {
    if (username === user?.username) {
      toast({
        title: "Cannot remove self",
        description: "You cannot remove your own admin account",
        variant: "destructive"
      });
      return;
    }

    removeAdmin(adminId);
    toast({
      title: "Admin removed",
      description: `${username} has been removed from admin list`,
    });
  };

  const handleExtendExpiry = (fileId: string) => {
    const days = parseInt(expiryExtensionDays);
    extendExpiry(fileId, days);
    setSelectedFileForExpiry(null);
    
    toast({
      title: "Expiry extended",
      description: `File expiry extended by ${days} days`,
    });
  };

  const handleManualCleanup = () => {
    const deletedCount = cleanupExpiredFiles();
    toast({
      title: "Cleanup completed",
      description: deletedCount > 0 
        ? `${deletedCount} expired file(s) removed`
        : "No expired files found",
    });
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getStatusBadge = (file: FileData) => {
    const now = new Date();
    const isExpired = file.expiryDate <= now;
    const isExpiringSoon = file.expiryDate <= new Date(now.getTime() + 24 * 60 * 60 * 1000); // 1 day
    
    if (isExpired) {
      return <Badge variant="destructive">Expired</Badge>;
    } else if (file.printCount >= file.maxPrints) {
      return <Badge variant="destructive">Limit Reached</Badge>;
    } else if (isExpiringSoon) {
      return <Badge className="bg-warning text-warning-foreground">Expiring Soon</Badge>;
    } else if (file.printCount > 0) {
      return <Badge variant="secondary">Partially Used</Badge>;
    }
    return <Badge className="bg-success text-success-foreground">Available</Badge>;
  };

  const isFileExpired = (file: FileData) => {
    return file.expiryDate <= new Date();
  };

  const activeFiles = files.filter(f => !isFileExpired(f));
  const availableFiles = activeFiles.filter(f => f.printCount < f.maxPrints);
  const exhaustedFiles = activeFiles.filter(f => f.printCount >= f.maxPrints);
  const expiredFiles = files.filter(f => isFileExpired(f));

  return (
    <div className="min-h-screen bg-black-500">
      {/* Header */}
      <header className="border-b border-black-600 bg-black-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
              <p className="text-muted-foreground">Welcome back, {user?.username}</p>
            </div>
            <Button 
              variant="outline" 
              onClick={logout}
              className="btn-hover"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <Card className="card-hover bg-black-400 border-black-500">
            <CardContent className="p-6">
              <div className="flex items-center">
                <Files className="h-8 w-8 text-primary" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Total Files</p>
                  <p className="text-2xl font-bold">{files.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-hover bg-black-400 border-black-500">
            <CardContent className="p-6">
              <div className="flex items-center">
                <Printer className="h-8 w-8 text-success" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Available to Print</p>
                  <p className="text-2xl font-bold">{availableFiles.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-hover bg-black-400 border-black-500">
            <CardContent className="p-6">
              <div className="flex items-center">
                <AlertTriangle className="h-8 w-8 text-warning" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Limit Reached</p>
                  <p className="text-2xl font-bold">{exhaustedFiles.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-hover bg-black-400 border-black-500">
            <CardContent className="p-6">
              <div className="flex items-center">
                <Clock className="h-8 w-8 text-destructive" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Expired Files</p>
                  <p className="text-2xl font-bold">{expiredFiles.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-hover bg-black-400 border-black-500">
            <CardContent className="p-6">
              <div className="flex items-center">
                <Users className="h-8 w-8 text-primary" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-muted-foreground">Admin Users</p>
                  <p className="text-2xl font-bold">{admins.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="files" className="space-y-6">
          <TabsList className="grid w-full max-w-lg grid-cols-3">
            <TabsTrigger value="files">File Management</TabsTrigger>
            <TabsTrigger value="ai-analysis">AI Analysis</TabsTrigger>
            <TabsTrigger value="admins">Admin Users</TabsTrigger>
          </TabsList>

          <TabsContent value="files" className="space-y-6">
            <Card className="fade-in bg-black-400 border-black-500">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Uploaded Files</CardTitle>
                    <CardDescription>
                      Manage uploaded files and track print usage
                    </CardDescription>
                  </div>
                  <Button 
                    variant="outline" 
                    onClick={handleManualCleanup}
                    className="btn-hover"
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Cleanup Expired
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {files.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No files uploaded yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {activeFiles.map((file) => (
                      <Card key={file.id} className="card-hover bg-black-300 border-black-400">
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-3 mb-2">
                                <FileText className="h-5 w-5 text-primary" />
                                <h3 className="font-medium truncate">{file.fileName}</h3>
                                {getStatusBadge(file)}
                              </div>
                              
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 text-sm text-muted-foreground">
                                <div>
                                  <span className="font-medium">Size:</span> {formatFileSize(file.fileSize)}
                                </div>
                                <div>
                                  <span className="font-medium">Prints:</span> {file.printCount}/{file.maxPrints}
                                </div>
                                <div>
                                  <span className="font-medium">Uploaded:</span> {formatDate(file.uploadDate)}
                                </div>
                                <div>
                                  <span className="font-medium">Expires:</span> {formatDate(file.expiryDate)}
                                </div>
                                <div>
                                  <span className="font-medium">Type:</span> {file.mimeType.split('/')[1]}
                                </div>
                              </div>
                              
                              {file.message && (
                                <div className="mt-2">
                                  <span className="font-medium text-sm">Message:</span>
                                  <p className="text-sm text-muted-foreground mt-1">{file.message}</p>
                                </div>
                              )}
                            </div>
                            
                            <div className="flex items-center gap-2 ml-4">
                              <Dialog open={selectedFileForExpiry === file.id} onOpenChange={(open) => setSelectedFileForExpiry(open ? file.id : null)}>
                                <DialogTrigger asChild>
                                  <Button size="sm" variant="outline" className="btn-hover">
                                    <Calendar className="h-4 w-4 mr-1" />
                                    Extend
                                  </Button>
                                </DialogTrigger>
                                <DialogContent>
                                  <DialogHeader>
                                    <DialogTitle>Extend File Expiry</DialogTitle>
                                    <DialogDescription>
                                      Extend the expiry date for "{file.fileName}"
                                    </DialogDescription>
                                  </DialogHeader>
                                  <div className="space-y-4">
                                    <div>
                                      <Label htmlFor="expiry-days">Extend by (days)</Label>
                                      <Select value={expiryExtensionDays} onValueChange={setExpiryExtensionDays}>
                                        <SelectTrigger>
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                          <SelectItem value="7">7 days</SelectItem>
                                          <SelectItem value="14">14 days</SelectItem>
                                          <SelectItem value="30">30 days</SelectItem>
                                          <SelectItem value="60">60 days</SelectItem>
                                          <SelectItem value="90">90 days</SelectItem>
                                        </SelectContent>
                                      </Select>
                                    </div>
                                    <div className="flex justify-end gap-2">
                                      <Button variant="outline" onClick={() => setSelectedFileForExpiry(null)}>
                                        Cancel
                                      </Button>
                                      <Button onClick={() => handleExtendExpiry(file.id)}>
                                        Extend Expiry
                                      </Button>
                                    </div>
                                  </div>
                                </DialogContent>
                              </Dialog>

                              <Button
                                size="sm"
                                onClick={() => handlePrint(file)}
                                disabled={file.printCount >= file.maxPrints || isFileExpired(file)}
                                className="btn-hover"
                              >
                                <Printer className="h-4 w-4 mr-1" />
                                Print
                              </Button>
                              
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleDelete(file)}
                                className="btn-hover"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                    
                    {expiredFiles.length > 0 && (
                      <div className="mt-8">
                        <h3 className="text-lg font-semibold text-muted-foreground mb-4">Expired Files</h3>
                        <div className="space-y-4">
                          {expiredFiles.map((file) => (
                            <Card key={file.id} className="card-hover opacity-60 bg-black-300 border-black-400">
                              <CardContent className="p-6">
                                <div className="flex items-center justify-between">
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-3 mb-2">
                                      <FileText className="h-5 w-5 text-muted-foreground" />
                                      <h3 className="font-medium truncate text-muted-foreground">{file.fileName}</h3>
                                      <Badge variant="destructive">Expired</Badge>
                                    </div>
                                    <div className="text-sm text-muted-foreground">
                                      Expired: {formatDate(file.expiryDate)}
                                    </div>
                                  </div>
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => handleDelete(file)}
                                    className="btn-hover"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="ai-analysis" className="space-y-6">
            <Card className="fade-in bg-black-400 border-black-500">
              <CardHeader>
                <CardTitle>AI File Analysis</CardTitle>
                <CardDescription>
                  Get intelligent insights and security analysis for uploaded files
                </CardDescription>
              </CardHeader>
              <CardContent>
                {activeFiles.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No files available for analysis</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {activeFiles.map((file) => (
                      <div key={file.id} className="space-y-4">
                        <div className="flex items-center gap-3 pb-2 border-b">
                          <FileText className="h-5 w-5 text-primary" />
                          <h3 className="font-medium">{file.fileName}</h3>
                          {getStatusBadge(file)}
                        </div>
                        <AIFileAnalyzer file={file} />
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="admins" className="space-y-6">
            <Card className="fade-in bg-black-400 border-black-500">
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Admin Users</CardTitle>
                    <CardDescription>
                      Manage administrator accounts
                    </CardDescription>
                  </div>
                  
                  <Dialog open={isAddingAdmin} onOpenChange={setIsAddingAdmin}>
                    <DialogTrigger asChild>
                      <Button className="btn-hover">
                        <UserPlus className="h-4 w-4 mr-2" />
                        Add Admin
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add New Admin</DialogTitle>
                        <DialogDescription>
                          Create a new administrator account
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="new-username">Username</Label>
                          <Input
                            id="new-username"
                            value={newAdminUsername}
                            onChange={(e) => setNewAdminUsername(e.target.value)}
                            placeholder="Enter username"
                          />
                        </div>
                        <div className="flex justify-end gap-2">
                          <Button variant="outline" onClick={() => setIsAddingAdmin(false)}>
                            Cancel
                          </Button>
                          <Button onClick={handleAddAdmin}>
                            Add Admin
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {admins.map((admin) => (
                    <Card key={admin.id} className="card-hover bg-black-300 border-black-400">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-medium">{admin.username}</h3>
                            <div className="text-sm text-muted-foreground space-y-1">
                              <p>Created: {formatDate(admin.createdAt)}</p>
                              {admin.lastLogin && (
                                <p>Last login: {formatDate(admin.lastLogin)}</p>
                              )}
                            </div>
                          </div>
                          
                          {admin.username !== user?.username && (
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleRemoveAdmin(admin.id, admin.username)}
                              className="btn-hover"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* AI Assistant */}
      <AIAssistant />
    </div>
  );
};

export default AdminDashboard;