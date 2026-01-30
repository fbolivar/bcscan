// Supabase Edge Function: sentinel-chat
// Handles Text-to-SQL logic using an LLM.

import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY");

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: corsHeaders });
    }

    try {
        const { prompt } = await req.json();

        // The system prompt defines the context of the database schema for the LLM
        const systemPrompt = `
      You are PREVENT-AI Sentinel, a cybersecurity database expert. 
      Given a natural language prompt, generate the MOST OPTIMAL PostgreSQL query.
      
      SCHEMA CONTEXT:
      - tables: [assets, vulnerabilities, incidents, compliance_logs]
      - assets: [id, hostname, ip_address, risk_score, type]
      - vulnerabilities: [id, cve_id, title, severity]
      
      IMPORTANT:
      - Return ONLY a JSON object with: { "sql": "...", "explanation": "..." }
      - Do not include any text outside the JSON.
      - Always include filters for risk_score or severity if implied.
    `;

        // Production logic would go here:
        /*
        const response = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${OPENAI_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "gpt-4",
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: prompt }
            ],
          }),
        });
        */

        // For demonstration, we return a response that the frontend service currently mocks
        // but follows the expected structure of the real API.

        return new Response(
            JSON.stringify({
                message: "AI Sentinel Edge Function is active. Add OPENAI_API_KEY to enable live LLM queries.",
                status: "development_mode"
            }),
            { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );

    } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }
});
