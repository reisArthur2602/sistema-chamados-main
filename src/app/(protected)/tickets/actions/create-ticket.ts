'use server';

import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/utils/require-auth';
import { revalidatePath } from 'next/cache';

interface CreateTicketInput {
    title: string;
    description: string;
    assignedToId: string;
}

export async function createTicket(input: CreateTicketInput) {
    const session = await requireAuth();

    await prisma.ticket.create({
        data: {
            title: input.title,
            description: input.description,
            openedById: session.id,
            assignedToId: input.assignedToId,
        },
    });

    revalidatePath('/tickets');
}
