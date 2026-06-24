import type { Role } from '@/app/generated/enums';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDownIcon } from 'lucide-react';
import { UserActions } from './user-actions';

export type UserRow = {
    id: string;
    name: string;
    username: string;
    role: Role;
    active: boolean;
    createdAt: Date;
};

export const roleConfig: Record<Role, { label: string; className: string }> = {
    Admin: {
        label: 'Admin',
        className:
            'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-800 dark:bg-violet-900/20 dark:text-violet-400',
    },
    Member: {
        label: 'Membro',
        className: '',
    },
};

export function createUserColumns(currentUserId: string): ColumnDef<UserRow>[] {
    return [
        {
            accessorKey: 'name',
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    size="sm"
                    className="-ml-3"
                    onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
                >
                    Usuário
                    <ArrowUpDownIcon className="size-3.5" />
                </Button>
            ),
            cell: ({ row }) => (
                <div className="flex flex-col gap-0.5">
                    <span className="font-medium">{row.getValue('name')}</span>
                    <span className="font-mono text-xs text-muted-foreground">
                        @{row.original.username}
                    </span>
                </div>
            ),
        },
        {
            accessorKey: 'role',
            header: 'Papel',
            filterFn: 'equals',
            cell: ({ row }) => {
                const { label, className } = roleConfig[row.getValue<Role>('role')];
                return (
                    <Badge variant="outline" className={className}>
                        {label}
                    </Badge>
                );
            },
        },
        {
            accessorKey: 'active',
            header: 'Status',
            filterFn: 'equals',
            cell: ({ row }) =>
                row.getValue<boolean>('active') ? (
                    <Badge
                        variant="outline"
                        className="border-green-200 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-900/20 dark:text-green-400"
                    >
                        Ativo
                    </Badge>
                ) : (
                    <Badge variant="outline" className="text-muted-foreground">
                        Inativo
                    </Badge>
                ),
        },
        {
            accessorKey: 'createdAt',
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    size="sm"
                    className="-ml-3"
                    onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
                >
                    Criado em
                    <ArrowUpDownIcon className="size-3.5" />
                </Button>
            ),
            cell: ({ row }) => (
                <span className="text-muted-foreground">
                    {new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' }).format(
                        new Date(row.getValue<string>('createdAt')),
                    )}
                </span>
            ),
        },
        {
            id: 'actions',
            cell: ({ row }) => (
                <UserActions user={row.original} currentUserId={currentUserId} />
            ),
        },
    ];
}
