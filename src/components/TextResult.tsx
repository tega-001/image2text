import { Copy, Check, FileText } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface TextResultProps {
  text: string;
}

export function TextResult({ text }: TextResultProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!text) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center slide-up">
        <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-muted mb-4">
          <FileText className="w-8 h-8 text-muted-foreground" />
        </div>
        <p className="text-muted-foreground">
          No text extracted yet. Upload an image to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3 slide-up">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-foreground">Extracted Text</h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleCopy}
          className="gap-2"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4" />
              Copied
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              Copy
            </>
          )}
        </Button>
      </div>
      
      <div className="text-result max-h-96 overflow-auto whitespace-pre-wrap">
        {text}
      </div>
      
      <p className="text-xs text-muted-foreground text-right">
        {text.length.toLocaleString()} characters
      </p>
    </div>
  );
}