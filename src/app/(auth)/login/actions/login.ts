'use server';

import { SESSION_COOKIE } from '@/constants';
import { env } from '@/env';
import { prisma } from '@/lib/prisma';
import { compare } from 'bcryptjs';
import { sign } from 'jsonwebtoken';
import { cookies } from 'next/headers';

interface LoginInput {
    username: string;
    password: string;
}

export async function login(input: LoginInput) {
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
