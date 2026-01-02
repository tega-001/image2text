import { FileText, Clock, ChevronRight } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface Document {
  id: string;
  image_path: string;
  extracted_text: string | null;
  created_at: string;
}

interface DocumentHistoryProps {
  documents: Document[];
  onSelect: (doc: Document) => void;
  selectedId?: string;
}

export function DocumentHistory({ documents, onSelect, selectedId }: DocumentHistoryProps) {
  if (documents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-muted mb-3">
          <Clock className="w-6 h-6 text-muted-foreground" />
        </div>
        <p className="text-sm text-muted-foreground">No documents yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {documents.map((doc) => {
        const fileName = doc.image_path.split("/").pop() || "Document";
        const preview = doc.extracted_text?.slice(0, 60) || "Processing...";
        const isSelected = doc.id === selectedId;

        return (
          <button
            key={doc.id}
            onClick={() => onSelect(doc)}
            className={`w-full flex items-center gap-3 p-3 rounded-lg border transition-all text-left ${
              isSelected
                ? "bg-primary/5 border-primary/20"
                : "bg-card border-border hover:bg-muted/50"
            }`}
          >
            <div className={`flex items-center justify-center w-10 h-10 rounded-lg ${
              isSelected ? "bg-primary/10" : "bg-muted"
            }`}>
              <FileText className={`w-5 h-5 ${
                isSelected ? "text-primary" : "text-muted-foreground"
              }`} />
            </div>
            
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm text-foreground truncate">
                {fileName}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {doc.extracted_text ? preview + "..." : "No text extracted"}
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground whitespace-nowrap">
                {formatDistanceToNow(new Date(doc.created_at), { addSuffix: true })}
              </span>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </div>
          </button>
        );
      })}
    </div>
  );
}