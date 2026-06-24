'use server';

import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/utils/require-auth';
import { revalidatePath } from 'next/cache';

export async function deleteTicket(id: string) {
    const session = await requireAuth();
    const ticket = await prisma.ticket.findUniqueOrThrow({
        where: { id },
        select: { openedById: true, assignedToId: true }
    });
    if (ticket.openedById !== session.id || ticket.assignedToId !== session.id) {
        throw new Error('Sem permissão para excluir este chamado.');
    }
    await prisma.ticket.update({ where: { id }, data: { active: false } });
    revalidatePath('/tickets');
}
