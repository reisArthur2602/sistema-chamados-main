'use server';

import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/utils/require-auth';
import { revalidatePath } from 'next/cache';

export async function updateTicket(id: string, data: { title: string; description: string }) {
    await requireAuth();
    await prisma.ticket.update({ where: { id }, data: { title: data.title, description: data.description } });
    revalidatePath('/tickets');
    revalidatePath(`/tickets/${id}`);
}
