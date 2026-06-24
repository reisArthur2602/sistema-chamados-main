import { prisma } from '@/lib/prisma';

export async function getTicketTitle(id: string): Promise<string> {
    const ticket = await prisma.ticket.findUnique({
        where: { id },
        select: { title: true },
    });
    return ticket?.title ?? 'Chamado';
}
