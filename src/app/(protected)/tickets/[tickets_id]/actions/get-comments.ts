'use server';

import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/utils/require-auth';
import { notFound } from 'next/navigation';

export type TicketComment = {
    id: string;
    message: string;
    deleted: boolean;
    createdAt: Date;
    user: { id: string; name: string; username: string };
};

export async function getComments(ticketId: string): Promise<TicketComment[]> {
    const session = await requireAuth();

    const ticket = await prisma.ticket.findUnique({
        where: { id: ticketId, active: true },
        select: { openedById: true, assignedToId: true },
    });

    if (!ticket) notFound();

    if (
        session.role === 'Member' &&
        ticket.openedById !== session.id &&
        ticket.assignedToId !== session.id
    ) {
        notFound();
    }

    return prisma.comment.findMany({
        where: { ticketId },
        select: {
            id: true,
            message: true,
            deleted: true,
            createdAt: true,
            user: { select: { id: true, name: true, username: true } },
        },
        orderBy: { createdAt: 'asc' },
    });
}
