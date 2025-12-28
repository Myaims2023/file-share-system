import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileData } from "@/types/file";
import { Brain, FileText, TrendingUp, Shield, Clock, AlertTriangle } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

interface AIFileAnalyzerProps {
  file: FileData;
}

interface FileAnalysis {
  category: string;
  riskLevel: 'low' | 'medium' | 'high';
  insights: string[];
  recommendations: string[];
  securityFlags: string[];
}

export const AIFileAnalyzer = ({ file }: AIFileAnalyzerProps) => {
  const [analysis, setAnalysis] = useState<FileAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { toast } = useToast();

  const analyzeFile = async () => {
    setIsAnalyzing(true);
    
    // Simulate AI analysis
    setTimeout(() => {
      const mockAnalysis = generateFileAnalysis(file);
      setAnalysis(mockAnalysis);
      setIsAnalyzing(false);
      
      toast({
        title: "Analysis Complete",
        description: "AI has analyzed the file and provided insights.",
      });
    }, 2000);
  };

  const generateFileAnalysis = (file: FileData): FileAnalysis => {
    const fileType = file.mimeType;
    const fileSize = file.fileSize;
    const printUsage = file.printCount / file.maxPrints;
    
    let category = "Document";
    let riskLevel: 'low' | 'medium' | 'high' = 'low';
    const insights: string[] = [];
    const recommendations: string[] = [];
    const securityFlags: string[] = [];

    // File type analysis
    if (fileType.includes('pdf')) {
      category = "PDF Document";
      insights.push("PDF files are commonly used for official documents and contracts");
    } else if (fileType.includes('image')) {
      category = "Image File";
      insights.push("Image files may contain embedded metadata and should be reviewed for sensitive information");
    } else if (fileType.includes('spreadsheet') || fileType.includes('excel')) {
      category = "Spreadsheet";
      insights.push("Spreadsheet files often contain financial or analytical data");
      securityFlags.push("May contain formulas or macros - review for security");
    } else if (fileType.includes('presentation')) {
      category = "Presentation";
      insights.push("Presentation files are typically used for meetings and public sharing");
    }

    // File size analysis
    if (fileSize > 10 * 1024 * 1024) { // 10MB
      riskLevel = 'medium';
      securityFlags.push("Large file size - may contain high-resolution images or embedded content");
      recommendations.push("Consider reducing file size for faster processing");
    } else if (fileSize < 100 * 1024) { // 100KB
      insights.push("Small file size suggests text-based or simple content");
    }

    // Print usage analysis
    if (printUsage > 0.8) {
      insights.push("High print usage - popular or frequently accessed document");
      recommendations.push("Consider extending print quota if demand continues");
    } else if (printUsage === 0) {
      insights.push("No prints yet - document is awaiting first access");
    }

    // Expiry analysis
    const daysUntilExpiry = Math.ceil((file.expiryDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    if (daysUntilExpiry < 2) {
      riskLevel = 'high';
      securityFlags.push("File expires soon - urgent action may be required");
      recommendations.push("Extend expiry date if document is still needed");
    } else if (daysUntilExpiry < 7) {
      insights.push("File expires within a week");
    }

    // Message analysis
    if (file.message && file.message.toLowerCase().includes('urgent')) {
      riskLevel = riskLevel === 'low' ? 'medium' : 'high';
      insights.push("Marked as urgent by uploader");
    }
    
    if (file.message && file.message.toLowerCase().includes('confidential')) {
      riskLevel = 'high';
      securityFlags.push("Marked as confidential - ensure proper access controls");
    }

    // General recommendations
    recommendations.push("Monitor print activity for unusual patterns");
    recommendations.push("Verify file integrity before printing");
    
    if (securityFlags.length === 0) {
      securityFlags.push("No immediate security concerns detected");
    }

    return {
      category,
      riskLevel,
      insights,
      recommendations,
      securityFlags
    };
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'secondary';
    }
  };

  const getRiskIcon = (level: string) => {
    switch (level) {
      case 'high': return AlertTriangle;
      case 'medium': return Clock;
      case 'low': return Shield;
      default: return FileText;
    }
  };

  return (
    <Card className="animated-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary animate-bounce-heavy" />
            AI File Analysis
          </CardTitle>
          {!analysis && (
            <Button 
              onClick={analyzeFile}
              disabled={isAnalyzing}
              size="sm"
              className="btn-hover"
            >
              {isAnalyzing ? (
                <>
                  <div className="animate-spin h-4 w-4 border-2 border-current border-r-transparent rounded-full mr-2" />
                  Analyzing...
                </>
              ) : (
                <>
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Analyze File
                </>
              )}
            </Button>
          )}
        </div>
      </CardHeader>
      
      {analysis && (
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge variant="outline">{analysis.category}</Badge>
              <Badge variant={getRiskColor(analysis.riskLevel)}>
                {(() => {
                  const Icon = getRiskIcon(analysis.riskLevel);
                  return <Icon className="h-3 w-3 mr-1" />;
                })()}
                {analysis.riskLevel.toUpperCase()} RISK
              </Badge>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                Key Insights
              </h4>
              <ul className="space-y-1">
                {analysis.insights.map((insight, index) => (
                  <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    {insight}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                <Shield className="h-4 w-4 text-primary" />
                Security Assessment
              </h4>
              <ul className="space-y-1">
                {analysis.securityFlags.map((flag, index) => (
                  <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    {flag}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                <Brain className="h-4 w-4 text-primary" />
                AI Recommendations
              </h4>
              <ul className="space-y-1">
                {analysis.recommendations.map((rec, index) => (
                  <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    {rec}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  );
};