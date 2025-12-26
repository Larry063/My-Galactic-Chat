import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

// 1. Initialize Gemini API
// ERROR: Google's default domain is blocked in your region without VPN.
// We will switch to a direct fetch approach so you can easily change the "Base URL".
// 🟢 TIP: If you find a reverse proxy (e.g. from Cloudflare), replace this URL below.
// Example: "https://my-proxy.com/v1beta/models/gemini-1.5-flash:streamGenerateContent"
const BASE_URL = "https://generativelanguage.googleapis.com";

export async function POST(req: Request) {
    try {
        const API_KEY = process.env.GEMINI_API_KEY;
        const { message, systemPrompt, image } = await req.json();

        if (!API_KEY) {
            return NextResponse.json({ error: "Missing API Key - Check .env.local" }, { status: 500 });
        }

        // Determine Model: Use Flash for Images (Multimodal), Gemma 3 for Text (Smart)
        const model = image ? "gemini-1.5-flash" : "gemma-3-27b-it";
        const url = `${BASE_URL}/v1beta/models/${model}:generateContent?key=${API_KEY}`;

        // Construct Parts
        const parts: any[] = [];

        // 1. Add System Prompt (Simulated for stateless/image requests)
        const finalMessage = systemPrompt
            ? `[System Instruction: ${systemPrompt}]\n\nUser Message: ${message}`
            : message;

        parts.push({ text: finalMessage });

        // 2. Add Image if present
        if (image) {
            // image format expected: "data:image/jpeg;base64,..."
            // We need to strip the prefix for the API
            const base64Data = image.split(",")[1];
            const mimeType = image.split(";")[0].split(":")[1];

            parts.push({
                inline_data: {
                    mime_type: mimeType,
                    data: base64Data
                }
            });
        }

        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{ parts: parts }] // Note: Order matters, usually text then image or vice versa works
            })
        });

        if (!response.ok) {
            const errText = await response.text();
            console.error("Gemini API Error Body:", errText);
            throw new Error(`Gemini API Error: ${response.status} - ${errText}`);
        }

        const data = await response.json();
        console.log("Gemini Raw Response:", JSON.stringify(data, null, 2));
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "（AI 返回了空内容 - 请检查后台日志）";

        return NextResponse.json({ text });

    } catch (error: any) {

        console.error("❌ Error in Gemini API call:", error);
        // Check for common networking errors
        let errorMessage = error.message || "Internal Server Error";
        if (error.cause) {
            console.error("Error cause:", error.cause);
            errorMessage += ` (Cause: ${error.cause.message || error.cause})`;
        }
        return NextResponse.json({
            error: errorMessage,
            details: "Please check server logs for connectivity issues (Proxy/VPN)."
        }, { status: 500 });
    }
}
