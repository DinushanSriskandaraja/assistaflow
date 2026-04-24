import { HfInference } from "@huggingface/inference";
import { NextResponse } from "next/server";

const hf = new HfInference(process.env.HF_ACCESS_TOKEN);
const MODEL = "Qwen/Qwen2.5-72B-Instruct";

function safeJsonParse(text: string, fallback: any = {}) {
  try {
    // Attempt to extract JSON from markdown code blocks
    const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/```\s*([\s\S]*?)\s*```/);
    const content = jsonMatch ? jsonMatch[1] : text;
    
    // Clean up any remaining whitespace or non-JSON characters
    const cleanContent = content.trim();
    if (!cleanContent) return fallback;
    
    return JSON.parse(cleanContent);
  } catch (e) {
    console.error("JSON Parse Error:", e, "Original text:", text);
    return fallback;
  }
}

interface CampaignResult {
  name: string;
  strategy: {
    audience: string;
    hook: string;
    tone: string;
  };
  posts: Array<{
    platform: string;
    caption: string;
    hashtags: string;
    contentType: "Carousel" | "Reel" | "Photo" | "Long Video" | "Podcast";
    postingDate: string;
    description: string;
  }>;
  editReview: {
    score: number;
    suggestion: string;
  };
  generatedAt: string;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, platforms, pillars, instructions, startDate } = body;

    if (!process.env.HF_ACCESS_TOKEN) {
      return NextResponse.json({ error: "HF_ACCESS_TOKEN is not set" }, { status: 500 });
    }

    // --- AGENT 1: STRATEGIST ---
    const strategistResponse = await hf.chatCompletion({
      model: MODEL,
      messages: [
        {
          role: "system",
          content: "You are a Senior Marketing Strategist. Analyze the campaign and provide a JSON strategy. Return ONLY valid JSON with keys: 'audience', 'hook', 'tone'."
        },
        {
          role: "user",
          content: `Campaign Name: ${name}\nPlatforms: ${platforms.join(", ")}\nContent Pillars: ${pillars.join(", ")}\nInstructions: ${instructions}`
        }
      ],
      max_tokens: 500,
      max_tokens: 500,
    });

    const strategy = safeJsonParse(strategistResponse.choices[0].message.content || "{}");

    // --- AGENT 2: COPYWRITER ---
    const copywriterResponse = await hf.chatCompletion({
      model: MODEL,
      messages: [
        {
          role: "system",
          content: `You are a Creative Content Planner & Writer. Based on the strategy, generate 3 specialized posts. 
          Return ONLY a valid JSON array of 3 objects with keys: 
          'platform', 'caption', 'hashtags', 'contentType', 'postingDate', 'description'.
          
          Guidelines:
          - platform: choose from ${platforms.join(", ")}
          - contentType: choose from 'Carousel', 'Reel', 'Photo', 'Long Video', 'Podcast'
          - postingDate: distribute these across 1 week starting from ${startDate || "today"} (YYYY-MM-DD)
          - description: detailed internal instructions for the production team (video editor, designer, etc.)
          `
        },
        {
          role: "user",
          content: `Strategy: ${JSON.stringify(strategy)}\nPlatforms: ${platforms.join(", ")}\nPillars: ${pillars.join(", ")}`
        }
      ],
      max_tokens: 1000,
      max_tokens: 1000,
    });

    // Qwen might return the array directly or wrapped in an object. We'll handle basic JSON array.
    const contentText = copywriterResponse.choices[0].message.content || "[]";
    const parsed = safeJsonParse(contentText, []);
    const posts = Array.isArray(parsed) ? parsed : parsed.posts || [];

    // --- AGENT 3: EDITOR ---
    const editorResponse = await hf.chatCompletion({
      model: MODEL,
      messages: [
        {
          role: "system",
          content: "You are a Brand Editor. Review these posts. Provide a JSON object with keys: 'score' (number 0-100) and 'suggestion' (string)."
        },
        {
          role: "user",
          content: `Posts to review: ${JSON.stringify(posts)}`
        }
      ],
      max_tokens: 500,
      max_tokens: 500,
    });

    const editReview = safeJsonParse(editorResponse.choices[0].message.content || "{}");

    const finalResult = {
      name,
      strategy,
      posts,
      editReview,
      generatedAt: new Date().toISOString(),
    };

    return NextResponse.json(finalResult);

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
    console.error("AI Generation Error:", error);
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
