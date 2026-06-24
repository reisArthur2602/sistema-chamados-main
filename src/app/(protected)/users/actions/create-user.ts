'use server';

import type { Role } from '@/app/generated/enums';
import { prisma } from '@/lib/prisma';
import { requirePermission } from '@/utils/require-permission';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';
import { revalidatePath } from 'next/cache';

export async function createUser(data: {
    name: string;
    username: string;
    role: Role;
    password: string;
}) {
    await requirePermission(['Admin']);

    const passwordHash = await bcrypt.hash(data.password, 12);

    await prisma.user.create({
        data: {
            id: randomUUID(),
            name: data.name,
            username: data.username,
            passwordHash,
            role: data.role,
        },
    });

    revalidatePath('/users');
}
