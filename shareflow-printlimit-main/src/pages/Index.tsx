import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { QRCode } from "@/components/ui/qr-code";
import { FileText, Shield, Upload, ArrowRight, Sparkles, Zap, Lock } from "lucide-react";
import { Link } from "react-router-dom";
import { AIAssistant } from "@/components/AIAssistant";

const Index = () => {
  const uploadUrl = window.location.origin + '/upload';

  return (
    <div className="min-h-screen bg-black-100 relative overflow-hidden">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-black-200 to-black-100 opacity-50"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 relative">
          <div className="text-center">
            <Sparkles className="h-16 w-16 text-primary mx-auto mb-6" />
            <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6 animate-fade-in">
              Secure File Sharing
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
              Professional document management with controlled printing. Upload files securely 
              through QR code access and manage print quotas through the admin panel.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button asChild size="lg" className="btn-hover">
                <Link to="/upload">
                  <Upload className="h-5 w-5 mr-2" />
                  Upload Files
                </Link>
              </Button>
              
              <Button asChild variant="outline" size="lg" className="btn-hover">
                <Link to="/admin/login">
                  <Shield className="h-5 w-5 mr-2" />
                  Admin Access
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-24 bg-black-200 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center mb-16">
            <Zap className="h-12 w-12 text-primary mx-auto mb-6" />
            <h2 className="text-3xl font-bold text-foreground mb-4">How it Works</h2>
            <p className="text-lg text-muted-foreground">
              Simple, secure, and professional file sharing workflow
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="card-hover text-center bg-black-300 border-black-400">
              <CardHeader>
                <div className="p-3 bg-black-400 rounded-full w-fit mx-auto mb-4">
                  <FileText className="h-8 w-8 text-primary" />
                </div>
                <CardTitle>QR Code Access</CardTitle>
                <CardDescription>
                  Scan the QR code to access the upload page from any device. No registration required.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex justify-center">
                <QRCode value={uploadUrl} size={150} />
              </CardContent>
            </Card>

            <Card className="card-hover text-center bg-black-300 border-black-400">
              <CardHeader>
                <div className="p-3 bg-black-400 rounded-full w-fit mx-auto mb-4">
                  <Upload className="h-8 w-8 text-primary" />
                </div>
                <CardTitle>Secure Upload</CardTitle>
                <CardDescription>
                  Upload files with optional messages and set print limits. Files are encrypted and stored securely.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>✓ Encrypted storage</p>
                  <p>✓ Print limit control</p>
                  <p>✓ No downloads allowed</p>
                  <p>✓ Automatic cleanup</p>
                </div>
              </CardContent>
            </Card>

            <Card className="card-hover text-center bg-black-300 border-black-400">
              <CardHeader>
                <div className="p-3 bg-black-400 rounded-full w-fit mx-auto mb-4">
                  <Shield className="h-8 w-8 text-primary" />
                </div>
                <CardTitle>Admin Control</CardTitle>
                <CardDescription>
                  Administrators can view, manage, and print files with full audit trail and user management.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>✓ Print tracking</p>
                  <p>✓ User management</p>
                  <p>✓ File oversight</p>
                  <p>✓ Security controls</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Security Section */}
      <div className="py-24 bg-black-100 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="max-w-3xl mx-auto text-center">
            <Lock className="h-16 w-16 text-primary mx-auto mb-6" />
            <h2 className="text-3xl font-bold text-foreground mb-6">
              Enterprise-Grade Security
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Built with security-first principles to protect your sensitive documents
            </p>
            
            <div className="grid md:grid-cols-2 gap-6 text-left">
              <Card className="card-hover bg-black-200 border-black-300">
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-2 text-foreground">No Downloads</h3>
                  <p className="text-sm text-muted-foreground">
                    Files cannot be downloaded by anyone, including the uploader. Print-only access ensures document control.
                  </p>
                </CardContent>
              </Card>
              
              <Card className="card-hover bg-black-200 border-black-300">
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-2 text-foreground">Print Quotas</h3>
                  <p className="text-sm text-muted-foreground">
                    Set maximum print limits per file. Once reached, printing is automatically disabled.
                  </p>
                </CardContent>
              </Card>
              
              <Card className="card-hover bg-black-200 border-black-300">
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-2 text-foreground">Secure Storage</h3>
                  <p className="text-sm text-muted-foreground">
                    Files are encrypted and stored securely with metadata tracking and automatic cleanup.
                  </p>
                </CardContent>
              </Card>
              
              <Card className="card-hover bg-black-200 border-black-300">
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-2 text-foreground">Admin Only</h3>
                  <p className="text-sm text-muted-foreground">
                    Only authenticated administrators can view, manage, and print uploaded files.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-24 bg-black-300 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <Sparkles className="h-16 w-16 text-primary mx-auto mb-6" />
          <h2 className="text-3xl font-bold mb-4 text-foreground">
            Ready to Get Started?
          </h2>
          <p className="text-lg mb-8 text-muted-foreground">
            Upload your first file or access the admin panel
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="btn-hover">
              <Link to="/upload">
                Start Uploading
                <ArrowRight className="h-5 w-5 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="py-12 bg-black-100 border-t border-black-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center text-sm text-muted-foreground">
            <p>&copy; 2024 Secure File Sharing. Built KIRAN RAJ.R</p>
          </div>
        </div>
      </footer>

      {/* AI Assistant */}
      <AIAssistant />
    </div>
  );
};

export default Index;