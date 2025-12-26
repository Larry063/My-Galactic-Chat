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
        const { message, systemPrompt } = await req.json();

        if (!API_KEY) {
            return NextResponse.json({ error: "Missing API Key - Check .env.local" }, { status: 500 });
        }

        // Construct the prompt with Persona
        const finalPrompt = systemPrompt
            ? `[System Instruction: ${systemPrompt}]\n\nUser Message: ${message}`
            : message;

        // Direct Fetch to Gemini API (Non-Streaming for Debugging)
        // Switching to Gemma 3 27B IT model as requested.
        const url = `${BASE_URL}/v1beta/models/gemma-3-27b-it:generateContent?key=${API_KEY}`;

        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{ parts: [{ text: finalPrompt }] }]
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
