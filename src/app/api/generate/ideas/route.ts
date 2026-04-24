import { HfInference } from "@huggingface/inference";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const hf = new HfInference(process.env.HF_ACCESS_TOKEN);
const MODEL = "Qwen/Qwen2.5-72B-Instruct";

function safeJsonParse(text: string, fallback: any = {}) {
  try {
    const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/```\s*([\s\S]*?)\s*```/);
    const content = jsonMatch ? jsonMatch[1] : text;
    const cleanContent = content.trim();
    if (!cleanContent) return fallback;
    return JSON.parse(cleanContent);
  } catch (e) {
    console.error("JSON Parse Error:", e, "Original text:", text);
    return fallback;
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, platforms, pillars, instructions } = body;

    if (!process.env.HF_ACCESS_TOKEN) {
      return NextResponse.json({ error: "HF_ACCESS_TOKEN is not set" }, { status: 500 });
    }

    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;
    let business = null;
    if (token) {
      const payload = await verifyToken(token);
      if (payload?.userId) {
        const user = await prisma.user.findUnique({ where: { id: payload.userId } });
        if (user?.businessId) {
          business = await prisma.business.findUnique({ where: { id: user.businessId } });
        }
      }
    }

    // --- AGENT 1: STRATEGIST / TREND ANALYST ---
    const strategistResponse = await hf.chatCompletion({
      model: MODEL,
      messages: [
        {
          role: "system",
          content: `You are a Senior Marketing Strategist & Trend Analyst. 
          Based on the campaign inputs and business context, generate 4-5 high-converting 1-line content ideas (hooks/concepts).
          Return ONLY valid JSON with keys: 
          'strategy' (object with 'audience', 'tone', 'coreMessage')
          'ideas' (array of strings, each being a 1-line idea).`
        },
        {
          role: "user",
          content: `
            Business Name: ${business?.name || 'Unknown'}
            Industry: ${business?.industry || 'Unknown'}
            Brand Vision: ${business?.brandVision || 'Unknown'}
            Product Details: ${business?.productDetails || 'Unknown'}
            Branding Wordings: ${business?.brandingWordings || 'Unknown'}
            
            Campaign Name: ${name}
            Platforms: ${platforms.join(", ")}
            Content Pillars: ${pillars.join(", ")}
            Instructions: ${instructions}
          `
        }
      ],
      max_tokens: 800,
    });

    const result = safeJsonParse(strategistResponse.choices[0].message.content || "{}");

    return NextResponse.json({
      strategy: result.strategy || {},
      ideas: result.ideas || [],
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
    console.error("AI Ideas Generation Error:", error);
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
