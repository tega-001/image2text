import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Scan, History, Sparkles } from "lucide-react";
import { UploadZone } from "@/components/UploadZone";
import { ProcessingStatus } from "@/components/ProcessingStatus";
import { TextResult } from "@/components/TextResult";
import { DocumentHistory } from "@/components/DocumentHistory";
import { useOcr } from "@/hooks/useOcr";
import { useDocuments } from "@/hooks/useDocuments";
import { Button } from "@/components/ui/button";

const Index = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const queryClient = useQueryClient();

  const {
    status,
    error,
    extractedText,
    currentDocument,
    processImage,
    reset,
    selectDocument,
  } = useOcr();

  const { data: documents = [], refetch: refetchDocuments } = useDocuments();

  // Refetch documents when processing completes
  useEffect(() => {
    if (status === "success") {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
    }
  }, [status, queryClient]);

  const handleFileSelect = async (file: File) => {
    setSelectedFile(file);
    await processImage(file);
  };

  const handleClear = () => {
    setSelectedFile(null);
    reset();
  };

  const handleSelectDocument = (doc: { id: string; image_path: string; extracted_text: string | null; created_at: string }) => {
    selectDocument(doc);
    setSelectedFile(null);
  };

  const isProcessing = status === "uploading" || status === "processing";

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10">
                <Scan className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="font-semibold text-foreground">Document OCR</h1>
                <p className="text-xs text-muted-foreground">Extract text from images</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Sparkles className="w-4 h-4" />
              <span>Powered by AI Vision</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Upload & Results */}
          <div className="lg:col-span-2 space-y-6">
            {/* Upload Section */}
            <section className="glass-panel rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-foreground">Upload Image</h2>
                {(selectedFile || currentDocument) && (
                  <Button variant="ghost" size="sm" onClick={handleClear}>
                    New Scan
                  </Button>
                )}
              </div>
              
              <UploadZone
                onFileSelect={handleFileSelect}
                disabled={isProcessing}
                selectedFile={selectedFile}
                onClear={handleClear}
              />
              
              {status !== "idle" && (
                <div className="mt-4">
                  <ProcessingStatus status={status} message={error || undefined} />
                </div>
              )}
            </section>

            {/* Results Section */}
            <section className="glass-panel rounded-2xl p-6">
              <TextResult text={extractedText} />
            </section>
          </div>

          {/* Right Column - History */}
          <div className="lg:col-span-1">
            <section className="glass-panel rounded-2xl p-6 lg:sticky lg:top-24">
              <div className="flex items-center gap-2 mb-4">
                <History className="w-5 h-5 text-muted-foreground" />
                <h2 className="font-semibold text-foreground">Recent Documents</h2>
              </div>
              
              <DocumentHistory
                documents={documents}
                onSelect={handleSelectDocument}
                selectedId={currentDocument?.id}
              />
            </section>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <p>Extract text from images using AI-powered OCR</p>
            <p>Max file size: 5MB · Supported: PNG, JPG, WEBP</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;