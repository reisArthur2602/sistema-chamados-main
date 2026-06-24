import { notFound } from 'next/navigation';

import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/utils/require-auth';

export type TicketDetail = NonNullable<Awaited<ReturnType<typeof getTicket>>>;

export async function getTicket(id: string) {
    const session = await requireAuth();

    const ticket = await prisma.ticket.findUnique({
        where: { id, active: true },
        select: {
            id: true,
            title: true,
            description: true,
            status: true,
            createdAt: true,
            updatedAt: true,
            openedBy: { select: { id: true, name: true, username: true } },
            assignedTo: { select: { id: true, name: true, username: true } },
            attachments: {
                select: {
                    id: true,
                    fileName: true,
                    filePath: true,
                    createdAt: true,
                    uploadedBy: { select: { id: true, name: true } },
                },
                orderBy: { createdAt: 'asc' },
            },
        },
    });

    if (!ticket) notFound();

    if (
        session.role === 'Member' &&
        ticket.openedBy.id !== session.id &&
        ticket.assignedTo?.id !== session.id
    ) {
        notFound();
    }

    return ticket;
}
