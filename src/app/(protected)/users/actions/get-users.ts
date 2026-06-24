'use server';

import { prisma } from '@/lib/prisma';
import { requirePermission } from '@/utils/require-permission';

export async function getUsers() {
    await requirePermission(['Admin']);
    return prisma.user.findMany({
        select: {
            id: true,
            name: true,
            username: true,
            role: true,
            active: true,
            createdAt: true,
        },
        orderBy: { name: 'asc' },
    });
}
