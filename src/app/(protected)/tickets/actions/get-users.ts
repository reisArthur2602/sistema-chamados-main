'use server';

import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/utils/require-auth';

export const getUsers = async () => {
    await requireAuth();

    return prisma.user.findMany({
        where: { active: true },
        select: { id: true, name: true },
        orderBy: { name: 'asc' },
    });
};
