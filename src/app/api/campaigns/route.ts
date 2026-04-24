import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

async function getUserId() {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;
  if (!token) return null;
  const payload = await verifyToken(token);
  return payload?.userId || null;
}

export async function GET() {
  try {
    const userId = await getUserId();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.businessId) {
      return NextResponse.json({ campaigns: [] }, { status: 200 });
    }

    const campaigns = await prisma.campaign.findMany({
      where: { businessId: user.businessId },
      orderBy: { generatedAt: 'desc' },
    });

    return NextResponse.json({ campaigns }, { status: 200 });
  } catch (error) {
    console.error('Campaigns GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const userId = await getUserId();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const data = await req.json();

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.businessId) return NextResponse.json({ error: 'User does not belong to a business' }, { status: 400 });

    const newCampaign = await prisma.campaign.create({
      data: {
        name: data.name,
        platforms: JSON.stringify(data.platforms || []),
        pillars: JSON.stringify(data.pillars || []),
        instructions: data.instructions,
        strategy: JSON.stringify(data.strategy || {}),
        posts: JSON.stringify(data.posts || []),
        editReview: data.editReview ? JSON.stringify(data.editReview) : null,
        userId,
        businessId: user.businessId,
      },
    });

    // Smart Assignment Logic
    if (data.posts && Array.isArray(data.posts)) {
      const team = await prisma.user.findMany({
        where: { businessId: user.businessId }
      });

      const getAssignedUser = (contentType: string) => {
        const type = (contentType || "").toLowerCase();
        let roleTarget = "Content Creator";

        if (type.includes("video") || type.includes("reel")) {
          roleTarget = "Camera Man"; // or Editor
          const match = team.find(m => m.role === "Camera Man" || m.role === "Editor");
          if (match) return match.email;
        } else if (type.includes("carousel") || type.includes("photo")) {
          roleTarget = "Designer";
          const match = team.find(m => m.role === "Designer");
          if (match) return match.email;
        } else {
          roleTarget = "Content Creator";
          const match = team.find(m => m.role === "Content Creator");
          if (match) return match.email;
        }

        // Fallback to Admin or Creator
        return user.email;
      };

      const tasksToCreate = data.posts.map((post: any) => ({
        title: `${data.name} - ${post.platform}`,
        column: "Ideas",
        platform: post.platform,
        contentType: post.contentType,
        assignedTo: getAssignedUser(post.contentType),
        postingDate: post.postingDate,
        description: post.description || post.caption,
        campaignId: newCampaign.id,
        businessId: user.businessId,
        userId,
      }));
      
      if (tasksToCreate.length > 0) {
        await prisma.task.createMany({
          data: tasksToCreate
        });
      }
    }

    return NextResponse.json({ campaign: newCampaign }, { status: 201 });
  } catch (error) {
    console.error('Campaigns POST error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
