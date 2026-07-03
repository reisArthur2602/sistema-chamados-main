'use server';

import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/utils/require-auth';

export async function getTickets() {
    const session = await requireAuth();

    return prisma.ticket.findMany({
        where: {
            active: true,
            OR: [{ openedById: session.id }, { assignedToId: session.id }],
        },
        select: {
            id: true,
            title: true,
            status: true,
            createdAt: true,
            openedBy: { select: { id: true, name: true } },
            assignedTo: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
    });
}
