'use server';

import { sendPushToUser } from '@/lib/web-push';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/utils/require-auth';
import { revalidatePath } from 'next/cache';

interface CreateTicketInput {
    title: string;
    description: string;
    assignedToId?: string;
}

export async function createTicket(input: CreateTicketInput) {
    const session = await requireAuth();

    const ticket = await prisma.ticket.create({
        data: {
            title: input.title,
            description: input.description,
            openedById: session.id,
            assignedToId: input.assignedToId ?? null,
        },
        select: { id: true, title: true, assignedToId: true },
    });

    revalidatePath('/tickets');

    if (ticket.assignedToId) {
        await sendPushToUser(ticket.assignedToId, {
            title: 'Novo chamado atribuído a você',
            body: ticket.title,
            url: `/tickets/${ticket.id}`,
        });
    }
}
