import 'dotenv/config';

import { prisma } from '@/lib/prisma';
import { hash } from 'bcryptjs';

const users = [
    { username: 'suporte', name: 'Suporte', role: 'Admin' as const },
    { username: 'galeao', name: 'Galeão', role: 'Member' as const },
    { username: 'roma', name: 'Roma', role: 'Member' as const },
    { username: 'financeiro', name: 'Financeiro', role: 'Member' as const },
    { username: 'escritorio', name: 'Escritório', role: 'Member' as const },
    { username: 'master', name: 'Master', role: 'Member' as const },
    { username: 'leandro', name: 'Leandro', role: 'Member' as const },
    { username: 'manutencao', name: 'Manutenção', role: 'Member' as const },
    { username: 'claro', name: 'Claro', role: 'Member' as const },
    { username: 'flex', name: 'Flex', role: 'Member' as const },
];

async function main() {
    for (const u of users) {
        const passwordHash = await hash('masterccm02', 10);

        await prisma.user.upsert({
            where: { username: u.username },
            update: {},
            create: {
                name: u.name,
                username: u.username,
                passwordHash,
                role: u.role,
            },
        });

        console.log(`✓ ${u.username} (${u.role})`);
    }
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
