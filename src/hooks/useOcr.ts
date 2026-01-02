import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Status } from "@/components/ProcessingStatus";

interface Document {
  id: string;
  image_path: string;
  extracted_text: string | null;
  created_at: string;
}

export function useOcr() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState<string>("");
  const [currentDocument, setCurrentDocument] = useState<Document | null>(null);

  const processImage = useCallback(async (file: File) => {
    setStatus("uploading");
    setError(null);
    setExtractedText("");

    try {
      // Generate unique file path
      const fileExt = file.name.split(".").pop()?.toLowerCase() || "png";
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `uploads/${fileName}`;

      console.log("Uploading file:", filePath);

      // Upload to storage
      const { error: uploadError } = await supabase.storage
        .from("documents")
        .upload(filePath, file);

      if (uploadError) {
        throw new Error(`Upload failed: ${uploadError.message}`);
      }

      console.log("File uploaded successfully");

      // Create document record
      const { data: docData, error: insertError } = await supabase
        .from("documents")
        .insert({ image_path: filePath })
        .select()
        .single();

      if (insertError) {
        throw new Error(`Failed to create document: ${insertError.message}`);
      }

      console.log("Document created:", docData.id);
      setCurrentDocument(docData);
      setStatus("processing");

      // Call OCR function
      const { data: ocrResult, error: ocrError } = await supabase.functions.invoke(
        "ocr-image",
        {
          body: {
            imagePath: filePath,
            documentId: docData.id,
          },
        }
      );

      if (ocrError) {
        throw new Error(`OCR failed: ${ocrError.message}`);
      }

      if (!ocrResult.success) {
        throw new Error(ocrResult.error || "OCR processing failed");
      }

      console.log("OCR completed successfully");
      setExtractedText(ocrResult.extractedText || "");
      setCurrentDocument((prev) =>
        prev ? { ...prev, extracted_text: ocrResult.extractedText } : null
      );
      setStatus("success");

    } catch (err) {
      console.error("OCR process error:", err);
      setError(err instanceof Error ? err.message : "An error occurred");
      setStatus("error");
    }
  }, []);

  const reset = useCallback(() => {
    setStatus("idle");
    setError(null);
    setExtractedText("");
    setCurrentDocument(null);
  }, []);

  const selectDocument = useCallback((doc: Document) => {
    setCurrentDocument(doc);
    setExtractedText(doc.extracted_text || "");
    setStatus(doc.extracted_text ? "success" : "idle");
    setError(null);
  }, []);

  return {
    status,
    error,
    extractedText,
    currentDocument,
    processImage,
    reset,
    selectDocument,
  };
}