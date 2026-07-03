

import { verify } from 'jsonwebtoken';
import { cookies } from 'next/headers';

import { Role } from '@/app/generated/enums';
import { SESSION_COOKIE } from '@/constants';
import { env } from '@/env';
import { prisma } from '@/lib/prisma';

export type SessionPayload = {
    id: string;
    name: string;
    username: string;
    role: Role;
};

export const getSession = async () => {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;

    if (!token) return null;

    let payload: { id: string };
    try {
        payload = verify(token, env.JWT_SECRET) as { id: string };
    } catch {
        return null;
    }

    const user = await prisma.user.findUnique({
        where: { id: payload.id },
        select: { id: true, name: true, username: true, role: true },
    });

    if (!user) return null;

    return user;
};
