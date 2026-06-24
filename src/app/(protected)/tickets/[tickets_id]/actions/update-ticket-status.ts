'use server';

import type { TicketStatus } from '@/app/generated/enums';
import { prisma } from '@/lib/prisma';
import { sendPushToUser } from '@/lib/web-push';
import { requireAuth } from '@/utils/require-auth';
import { statusConfig } from '@/utils/status-config';
import { revalidatePath } from 'next/cache';

export async function updateTicketStatus(id: string, status: TicketStatus) {
    const session = await requireAuth();

    const ticket = await prisma.ticket.update({
        where: { id },
        data: { status },
        select: { title: true, openedById: true, assignedToId: true },
    });

    revalidatePath('/tickets');
    revalidatePath(`/tickets/${id}`);

    const targets = new Set<string>();
    if (ticket.openedById !== session.id) targets.add(ticket.openedById);
    if (ticket.assignedToId && ticket.assignedToId !== session.id) {
        targets.add(ticket.assignedToId);
    }

    await Promise.allSettled(
        [...targets].map((userId) =>
            sendPushToUser(userId, {
                title: 'Chamado atualizado',
                body: `"${ticket.title}" — ${statusConfig[status].label}`,
                url: `/tickets/${id}`,
            }),
        ),
    );
}
