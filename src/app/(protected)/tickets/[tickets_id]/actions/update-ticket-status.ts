'use server';

import type { TicketStatus } from '@/app/generated/enums';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/utils/require-auth';
import { revalidatePath } from 'next/cache';

export async function updateTicketStatus(id: string, status: TicketStatus) {
    await requireAuth();

    await prisma.ticket.update({
        where: { id },
        data: { status },
    });

    revalidatePath('/tickets');
    revalidatePath(`/tickets/${id}`);
}
