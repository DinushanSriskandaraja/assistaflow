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
      return NextResponse.json({ business: null }, { status: 200 });
    }

    const business = await prisma.business.findUnique({
      where: { id: user.businessId },
    });

    return NextResponse.json({ business }, { status: 200 });
  } catch (error) {
    console.error('Business GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const userId = await getUserId();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const user = await prisma.user.findUnique({ where: { id: userId } });
    const data = await req.json();

    if (user?.businessId) {
      // Update existing business
      const updatedBusiness = await prisma.business.update({
        where: { id: user.businessId },
        data: {
          name: data.name,
          tagline: data.tagline,
          industry: data.industry,
          targetAudience: data.targetAudience,
          tone: data.tone,
          brandVision: data.brandVision,
          brandDescription: data.brandDescription,
          productDetails: data.productDetails,
          brandingWordings: data.brandingWordings,
        },
      });
      return NextResponse.json({ business: updatedBusiness }, { status: 200 });
    } else {
      // Create new business
      const newBusiness = await prisma.business.create({
        data: {
          name: data.name,
          tagline: data.tagline,
          industry: data.industry,
          targetAudience: data.targetAudience,
          tone: data.tone,
          brandVision: data.brandVision,
          brandDescription: data.brandDescription,
          productDetails: data.productDetails,
          brandingWordings: data.brandingWordings,
          ownerId: userId,
        },
      });

      // Assign user to this business
      await prisma.user.update({
        where: { id: userId },
        data: { businessId: newBusiness.id, role: "Admin" },
      });

      return NextResponse.json({ business: newBusiness }, { status: 201 });
    }
  } catch (error) {
    console.error('Business POST error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
