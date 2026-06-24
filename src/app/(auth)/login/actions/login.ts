'use server';

import { SESSION_COOKIE } from '@/constants';
import { env } from '@/env';
import { prisma } from '@/lib/prisma';
import { checkRateLimit } from '@/lib/rate-limit';
import { compare } from 'bcryptjs';
import { sign } from 'jsonwebtoken';
import { cookies, headers } from 'next/headers';

interface LoginInput {
    username: string;
    password: string;
}

export async function login(input: LoginInput) {
    const headersList = await headers();
    const ip =
        headersList.get('x-forwarded-for')?.split(',')[0] ??
        headersList.get('x-real-ip') ??
        'unknown';

    const allowed = checkRateLimit(`login:${ip}`, 5, 15 * 60 * 1000);
    if (!allowed) {
        return { ok: false, message: 'Muitas tentativas. Tente novamente em 15 minutos.' };
    }

    const user = await prisma.user.findUnique({
        where: { username: input.username },
        select: { id: true, passwordHash: true, active: true },
    });

    if (!user || !user.active) {
        return { ok: false, message: 'Credenciais inválidas' };
    }

    const validPassword = await compare(input.password, user.passwordHash);
    if (!validPassword) {
        return { ok: false, message: 'Credenciais inválidas' };
    }

    const token = sign({ id: user.id }, env.JWT_SECRET, {
        expiresIn: '8h',
    });

    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE, token, {
        httpOnly: true,
        secure: env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 30, // 30 dias
        path: '/',
    });

    return { ok: true, message: 'Login realizado com sucesso!' };
}
