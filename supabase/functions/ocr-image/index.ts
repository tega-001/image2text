import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface OcrRequest {
  imagePath: string;
  documentId: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("OCR Function invoked");

    // Parse request body
    const body: OcrRequest = await req.json();
    const { imagePath, documentId } = body;

    console.log(`Processing document ${documentId} with image path: ${imagePath}`);

    if (!imagePath || !documentId) {
      console.error("Missing required parameters");
      return new Response(
        JSON.stringify({ success: false, error: "Missing imagePath or documentId" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    console.log("Downloading image from storage...");

    // Download image from storage
    const { data: imageData, error: downloadError } = await supabase.storage
      .from("documents")
      .download(imagePath);

    if (downloadError) {
      console.error("Failed to download image:", downloadError);
      return new Response(
        JSON.stringify({ success: false, error: `Failed to download image: ${downloadError.message}` }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Image downloaded, size:", imageData.size);

    // Convert blob to base64 for OCR processing
    const arrayBuffer = await imageData.arrayBuffer();
    const base64Image = btoa(
      new Uint8Array(arrayBuffer).reduce((data, byte) => data + String.fromCharCode(byte), "")
    );

    console.log("Image converted to base64, starting OCR...");

    // Use Lovable AI Gateway for OCR with vision model
    const lovableApiKey = Deno.env.get("LOVABLE_API_KEY");
    
    if (!lovableApiKey) {
      console.error("LOVABLE_API_KEY not configured");
      return new Response(
        JSON.stringify({ success: false, error: "OCR service not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Determine image MIME type from extension
    const extension = imagePath.split(".").pop()?.toLowerCase() || "png";
    const mimeType = extension === "jpg" || extension === "jpeg" 
      ? "image/jpeg" 
      : extension === "webp" 
        ? "image/webp" 
        : "image/png";

    console.log(`Using vision model for OCR with MIME type: ${mimeType}`);

    // Call Lovable AI Gateway with vision capabilities
    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${lovableApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Extract ALL text from this image. Return ONLY the extracted text, exactly as it appears in the image. Do not add any explanations, commentary, or formatting. If there is no text, return an empty string. Preserve the original layout and line breaks as much as possible."
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:${mimeType};base64,${base64Image}`
                }
              }
            ]
          }
        ],
        max_tokens: 4096,
        temperature: 0
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error("AI Gateway error:", errorText);
      return new Response(
        JSON.stringify({ success: false, error: "OCR processing failed" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const aiResult = await aiResponse.json();
    const extractedText = aiResult.choices?.[0]?.message?.content || "";

    console.log("OCR completed, extracted text length:", extractedText.length);

    // Update document with extracted text
    const { error: updateError } = await supabase
      .from("documents")
      .update({ extracted_text: extractedText })
      .eq("id", documentId);

    if (updateError) {
      console.error("Failed to update document:", updateError);
      return new Response(
        JSON.stringify({ success: false, error: `Failed to save extracted text: ${updateError.message}` }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Document updated successfully");

    return new Response(
      JSON.stringify({ success: true, extractedText }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("OCR function error:", error);
    const errorMessage = error instanceof Error ? error.message : "Internal server error";
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});