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
      return NextResponse.json({ tasks: [] }, { status: 200 });
    }
    
    let tasks;
    if (user.role === 'Admin') {
      // Admins see all tasks in the business
      tasks = await prisma.task.findMany({
        where: { businessId: user.businessId },
        orderBy: { createdAt: 'desc' },
      });
    } else {
      // Other roles only see tasks assigned to them
      tasks = await prisma.task.findMany({
        where: { 
          businessId: user.businessId,
          assignedTo: user.email 
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    return NextResponse.json({ tasks }, { status: 200 });
  } catch (error) {
    console.error('Tasks GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const userId = await getUserId();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const data = await req.json();

    const user = await prisma.user.findUnique({ where: { id: userId } });

    const newTask = await prisma.task.create({
      data: {
        title: data.title,
        column: data.column || 'Ideas',
        platform: data.platform,
        contentType: data.contentType,
        assignedTo: data.assignedTo,
        postingDate: data.postingDate,
        description: data.description,
        status: data.status || 'Pending',
        campaignId: data.campaignId,
        businessId: data.businessId || user?.businessId,
        userId,
      },
    });

    return NextResponse.json({ task: newTask }, { status: 201 });
  } catch (error) {
    console.error('Tasks POST error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const userId = await getUserId();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const data = await req.json();
    const { id, ...updateData } = data;

    if (!id) return NextResponse.json({ error: 'Task ID is required' }, { status: 400 });

    const task = await prisma.task.findUnique({ where: { id } });
    if (!task || task.userId !== userId) {
      return NextResponse.json({ error: 'Task not found or unauthorized' }, { status: 404 });
    }

    const updatedTask = await prisma.task.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ task: updatedTask }, { status: 200 });
  } catch (error) {
    console.error('Tasks PUT error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
