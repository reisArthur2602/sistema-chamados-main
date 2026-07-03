'use server';

import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/utils/require-auth';

export async function createComment(ticketId: string, message: string) {
    const session = await requireAuth();

    const ticket = await prisma.ticket.findUniqueOrThrow({
        where: { id: ticketId },
        select: { status: true, openedById: true },
    });

    const isOwner = ticket.openedById === session.id;
    const canComment = ticket.status === 'in_progress' || (ticket.status === 'open' && isOwner);
    if (!canComment) {
        throw new Error('Não é possível comentar neste chamado.');
    }

    await prisma.comment.create({
        data: { ticketId, userId: session.id, message },
    });
}
