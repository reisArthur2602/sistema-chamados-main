'use server';

import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/utils/require-auth';

export async function deleteComment(commentId: string) {
    const session = await requireAuth();

    const comment = await prisma.comment.findUniqueOrThrow({
        where: { id: commentId },
        select: { userId: true },
    });

    if (comment.userId !== session.id) {
        throw new Error('Sem permissão para apagar este comentário.');
    }

    await prisma.comment.update({
        where: { id: commentId },
        data: { deleted: true },
    });
}
