'use client';

import { LogoFull } from '@/components/logo';
import { buttonVariants } from '@/components/ui/button';
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { type SessionPayload } from '@/utils/session';
import { MenuIcon, TicketIcon, UsersIcon } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { AvatarDropdown } from './avatar-dropdown';

const navItems = [
    { label: 'Chamados', href: '/tickets', icon: TicketIcon, roles: ['Admin', 'Member'] },
    { label: 'Usuários', href: '/users', icon: UsersIcon, roles: ['Admin'] },
] as const;

interface AppHeaderProps {
    session: SessionPayload;
}

export function AppHeader({ session }: AppHeaderProps) {
    const [menuOpen, setMenuOpen] = useState(false);

    const filteredNav = navItems.filter((item) =>
        (item.roles as readonly string[]).includes(session.role)
    );

    return (
        <header className="sticky top-0 z-40 border-b bg-background">
            <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-6 px-4">
                <Link href="/tickets" className="shrink-0">
                    <LogoFull size={28} />
                </Link>

                <nav className="hidden items-center gap-1 sm:flex">
                    {filteredNav.map(({ label, href, icon: Icon }) => (
                        <Link key={href} href={href} className={buttonVariants({ variant: 'ghost' })}>
                            <Icon className="size-4" />
                            <span>{label}</span>
                        </Link>
                    ))}
                </nav>

                <div className="ml-auto flex items-center gap-2">
                    <div className="hidden sm:block">
                        <AvatarDropdown name={session.name} username={session.username} />
                    </div>

                    <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
                        <SheetTrigger
                            className={cn(
                                buttonVariants({ variant: 'ghost', size: 'icon-sm' }),
                                'sm:hidden'
                            )}
                            aria-label="Abrir menu"
                        >
                            <MenuIcon className="size-5" />
                        </SheetTrigger>
                        <SheetContent side="left" className="w-72">
                            <SheetHeader>
                                <SheetTitle asChild>
                                    <LogoFull size={24} />
                                </SheetTitle>
                            </SheetHeader>
                            <nav className="flex flex-col gap-1 px-4">
                                {filteredNav.map(({ label, href, icon: Icon }) => (
                                    <SheetClose asChild key={href}>
                                        <Link
                                            href={href}
                                            className={cn(
                                                buttonVariants({ variant: 'ghost' }),
                                                'justify-start'
                                            )}
                                        >
                                            <Icon className="size-4" />
                                            <span>{label}</span>
                                        </Link>
                                    </SheetClose>
                                ))}
                            </nav>
                            <div className="mt-auto border-t px-4 py-3">
                                <AvatarDropdown name={session.name} username={session.username} />
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </header>
    );
}
