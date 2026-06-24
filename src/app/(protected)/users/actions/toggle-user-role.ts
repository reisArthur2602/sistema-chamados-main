'use server';

import { prisma } from '@/lib/prisma';
import { requirePermission } from '@/utils/require-permission';
import { revalidatePath } from 'next/cache';

export async function toggleUserRole(id: string) {
    await requirePermission(['Admin']);

    const user = await prisma.user.findUniqueOrThrow({
        where: { id },
        select: { role: true },
    });

    await prisma.user.update({
        where: { id },
        data: { role: user.role === 'Admin' ? 'Member' : 'Admin' },
    });

    revalidatePath('/users');
}
