'use server';

import type { Role } from '@/app/generated/enums';
import { prisma } from '@/lib/prisma';
import { requirePermission } from '@/utils/require-permission';
import { revalidatePath } from 'next/cache';

export async function updateUser(id: string, data: { name: string; role: Role }) {
    await requirePermission(['Admin']);

    await prisma.user.update({
        where: { id },
        data: { name: data.name, role: data.role },
    });

    revalidatePath('/users');
}
