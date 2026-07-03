'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { getInitials } from '@/utils/get-initials';
import { logout } from '@/utils/logout';
import { useQueryClient } from '@tanstack/react-query';
import { LogOutIcon } from 'lucide-react';

interface AvatarDropdownProps {
    name: string;
    username: string;
}

export function AvatarDropdown({ name, username }: AvatarDropdownProps) {
    const queryClient = useQueryClient();

    async function handleLogout() {
        await queryClient.invalidateQueries();
        queryClient.clear();
        await logout();
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 rounded-md p-1 outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring">
                    <Avatar className="size-8 shrink-0 rounded-md">
                        <AvatarImage alt={name} />
                        <AvatarFallback className="rounded-md text-xs">
                            {getInitials(name)}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex min-w-0 flex-col items-start gap-0.5 sm:hidden">
                        <span className="truncate text-sm font-medium leading-none">{name}</span>
                        <span className="truncate text-xs text-muted-foreground">@{username}</span>
                    </div>
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="bottom" align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col gap-1">
                        <p className="font-medium">{name}</p>
                        <p className="text-xs text-muted-foreground">@{username}</p>
                    </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={handleLogout}>
                    <LogOutIcon />
                    Sair
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
