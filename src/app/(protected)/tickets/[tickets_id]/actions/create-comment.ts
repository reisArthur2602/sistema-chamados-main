'use server';

import type { PushPayload } from '@/lib/web-push';
import { sendPushToUser } from '@/lib/web-push';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/utils/require-auth';

export async function createComment(ticketId: string, message: string) {
    const session = await requireAuth();

    const ticket = await prisma.ticket.findUniqueOrThrow({
        where: { id: ticketId },
        select: { status: true, title: true, openedById: true, assignedToId: true },
    });

    const isOwner = ticket.openedById === session.id;
    const canComment = ticket.status === 'in_progress' || (ticket.status === 'open' && isOwner);
    if (!canComment) {
        throw new Error('Não é possível comentar neste chamado.');
    }

    await prisma.comment.create({
        data: { ticketId, userId: session.id, message },
    });

    const pushPayload: PushPayload = {
        title: 'Novo comentário no chamado',
        body: `"${ticket.title}" — ${message.slice(0, 100)}`,
        url: `/tickets/${ticketId}`,
    };

    const targets = new Set<string>();
    if (ticket.openedById !== session.id) targets.add(ticket.openedById);
    if (ticket.assignedToId && ticket.assignedToId !== session.id) {
        targets.add(ticket.assignedToId);
    }

    await Promise.allSettled([...targets].map((userId) => sendPushToUser(userId, pushPayload)));
}
