import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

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
      return NextResponse.json({ team: [] }, { status: 200 });
    }

    const team = await prisma.user.findMany({
      where: { businessId: user.businessId },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
      orderBy: { createdAt: 'asc' },
    });

    return NextResponse.json({ team }, { status: 200 });
  } catch (error) {
    console.error('Team GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const userId = await getUserId();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const currentUser = await prisma.user.findUnique({ where: { id: userId } });
    if (!currentUser || currentUser.role !== 'Admin' || !currentUser.businessId) {
      return NextResponse.json({ error: 'Only Admins can invite team members.' }, { status: 403 });
    }

    const { name, email, role } = await req.json();

    if (!email || !role) {
      return NextResponse.json({ error: 'Email and role are required' }, { status: 400 });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json({ error: 'User with this email already exists' }, { status: 400 });
    }

    // Auto-generate a random 8-character password
    const generatedPassword = Math.random().toString(36).slice(-8);
    const hashedPassword = await bcrypt.hash(generatedPassword, 10);

    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role,
        businessId: currentUser.businessId,
      },
    });

    // MOCK EMAIL SENDING
    console.log(`\n======================================================`);
    console.log(`✉️ MOCK EMAIL SENT TO: ${email}`);
    console.log(`Subject: You've been invited to AssistaFlow!`);
    console.log(`Body: Hello ${name || email},\n\nYou have been invited as a ${role}.\nYour temporary password is: ${generatedPassword}\nPlease log in to get started.`);
    console.log(`======================================================\n`);

    return NextResponse.json({ 
      user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role },
      generatedPassword // Return it so the UI can show it to the admin temporarily
    }, { status: 201 });
  } catch (error) {
    console.error('Team POST error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
