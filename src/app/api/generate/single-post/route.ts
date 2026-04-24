import { HfInference } from "@huggingface/inference";
import { NextResponse } from "next/server";
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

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

async function getUserId() {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;
  if (!token) return null;
  const payload = await verifyToken(token);
  return payload?.userId || null;
}

// ─── Sub-task templates by content type ───────────────────────────────────────
// Returns an ordered list of { title, description, role } for each production step.
function getProductionTasks(
  contentType: string,
  platform: string,
  campaignName: string,
  postCaption: string,
  postDescription: string,
): Array<{ title: string; description: string; role: string }> {
  const ct = (contentType || "").toLowerCase();
  const postContext = `Caption: "${postCaption}"\nProduction note: "${postDescription}"`;

  const CAPTION_TASK = {
    title: `✍️ Write Caption & Hashtags — ${campaignName} (${platform})`,
    description: `Write the final caption, CTA, and hashtags for this post.\n\n${postContext}`,
    role: "Content Creator",
  };

  const DESIGN_TASK = {
    title: `🎨 Design Assets — ${campaignName} (${platform})`,
    description: `Design visuals/graphics. Ensure brand colours and style guide are followed.\n\n${postContext}`,
    role: "Designer",
  };

  const SCRIPT_TASK = {
    title: `📝 Write Script — ${campaignName} (${platform})`,
    description: `Write a short-form video script (hook, body, CTA). Keep it engaging for ${platform}.\n\n${postContext}`,
    role: "Content Creator",
  };

  const SHOOT_TASK = {
    title: `🎬 Shoot / Record — ${campaignName} (${platform})`,
    description: `Film the video content according to the script and production notes.\n\n${postContext}`,
    role: "Camera Man",
  };

  const EDIT_TASK = {
    title: `✂️ Edit Video — ${campaignName} (${platform})`,
    description: `Edit the footage, add captions, music, transitions. Export for ${platform}.\n\n${postContext}`,
    role: "Editor",
  };

  const REVIEW_TASK = {
    title: `✅ Review & Approve — ${campaignName} (${platform})`,
    description: `Final quality check: brand tone, grammar, visual quality, platform specs.\n\n${postContext}`,
    role: "Admin",
  };

  if (ct.includes("reel") || ct.includes("video") || ct.includes("long")) {
    return [SCRIPT_TASK, SHOOT_TASK, EDIT_TASK, CAPTION_TASK, REVIEW_TASK];
  }
  if (ct.includes("carousel")) {
    return [SCRIPT_TASK, DESIGN_TASK, CAPTION_TASK, REVIEW_TASK];
  }
  if (ct.includes("photo") || ct.includes("image")) {
    return [DESIGN_TASK, CAPTION_TASK, REVIEW_TASK];
  }
  if (ct.includes("podcast") || ct.includes("audio")) {
    return [SCRIPT_TASK, SHOOT_TASK, EDIT_TASK, REVIEW_TASK];
  }

  // Generic fallback
  return [CAPTION_TASK, DESIGN_TASK, REVIEW_TASK];
}

export async function POST(req: Request) {
  try {
    const userId = await getUserId();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.businessId) return NextResponse.json({ error: 'User does not belong to a business' }, { status: 400 });

    const body = await req.json();
    const { idea, campaignId, strategy, platforms, pillars, startDate, campaignName } = body;

    if (!process.env.HF_ACCESS_TOKEN) {
      return NextResponse.json({ error: "HF_ACCESS_TOKEN is not set" }, { status: 500 });
    }

    // --- AGENT 2: COPYWRITER (Single Post) ---
    const copywriterResponse = await hf.chatCompletion({
      model: MODEL,
      messages: [
        {
          role: "system",
          content: `You are a Creative Content Planner & Writer. 
          Based on the strategy and the provided 1-line idea, generate a FULL post for this specific idea.
          Return ONLY a valid JSON object with keys: 
          'platform', 'caption', 'hashtags', 'contentType', 'postingDate', 'description'.
          
          Guidelines:
          - platform: choose ONE from ${platforms.join(", ")}
          - contentType: choose ONE from 'Carousel', 'Reel', 'Photo', 'Long Video', 'Podcast'
          - postingDate: format as YYYY-MM-DD
          - description: detailed internal instructions for the production team (video editor, designer, etc.)
          `
        },
        {
          role: "user",
          content: `
            Strategy: ${JSON.stringify(strategy)}
            Platforms: ${platforms.join(", ")}
            Pillars: ${pillars.join(", ")}
            Start Date: ${startDate}
            IDEA TO DEVELOP: "${idea}"
          `
        }
      ],
      max_tokens: 1000,
    });

    const contentText = copywriterResponse.choices[0].message.content || "{}";
    const post = safeJsonParse(contentText, null);

    if (!post || !post.platform) {
      throw new Error("Failed to generate valid post structure");
    }

    // ─── Load team for smart assignment ───────────────────────────────────────
    const team = await prisma.user.findMany({
      where: { businessId: user.businessId },
      select: { id: true, email: true, name: true, role: true },
    });

    const findByRole = (role: string) => team.find(m => m.role === role)?.email ?? user.email;

    const getAssignedEmailByRole = (role: string): string => {
      switch (role) {
        case "Camera Man":     return findByRole("Camera Man");
        case "Editor":         return findByRole("Editor");
        case "Designer":       return findByRole("Designer");
        case "Content Creator": return findByRole("Content Creator");
        default:               return user.email; // Admin
      }
    };

    // ─── Create the parent "campaign post" task ────────────────────────────────
    // This is the top-level card for the post itself (represents the final deliverable).
    const parentAssignedRole =
      post.contentType?.toLowerCase().includes("video") || post.contentType?.toLowerCase().includes("reel")
        ? "Camera Man"
        : post.contentType?.toLowerCase().includes("carousel") || post.contentType?.toLowerCase().includes("photo")
        ? "Designer"
        : "Content Creator";

    const parentTask = await prisma.task.create({
      data: {
        title: `${campaignName || 'Campaign'} — ${post.platform} ${post.contentType}`,
        column: "Ideas",
        platform: post.platform,
        contentType: post.contentType,
        assignedTo: getAssignedEmailByRole(parentAssignedRole),
        postingDate: post.postingDate,
        description: post.description || post.caption,
        status: "Pending",
        campaignId: campaignId,
        businessId: user.businessId,
        userId,
      }
    });

    // ─── Create production sub-tasks ──────────────────────────────────────────
    const productionSteps = getProductionTasks(
      post.contentType,
      post.platform,
      campaignName || 'Campaign',
      post.caption || '',
      post.description || '',
    );

    const subTasksData = productionSteps.map((step, idx) => ({
      title: step.title,
      column: "Ideas",
      platform: post.platform,
      contentType: step.role,   // reuse contentType as the task "type" label
      assignedTo: getAssignedEmailByRole(step.role),
      postingDate: post.postingDate,
      description: step.description,
      status: "Pending",
      campaignId: campaignId,
      businessId: user.businessId,
      userId,
      // Use createdAt ordering by embedding index in description (Prisma doesn't have order field)
    }));

    // Use createMany for efficiency
    await prisma.task.createMany({ data: subTasksData });

    // ─── Append post to campaign record ───────────────────────────────────────
    const existingCampaign = await prisma.campaign.findUnique({ where: { id: campaignId }});
    if (existingCampaign) {
      let currentPosts: any[] = [];
      try { currentPosts = JSON.parse(existingCampaign.posts || "[]"); } catch (e) {}
      currentPosts.push(post);
      await prisma.campaign.update({
        where: { id: campaignId },
        data: { posts: JSON.stringify(currentPosts) }
      });
    }

    return NextResponse.json({ task: parentTask, post, subTasksCreated: subTasksData.length }, { status: 201 });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
    console.error("AI Single Post Generation Error:", error);
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
