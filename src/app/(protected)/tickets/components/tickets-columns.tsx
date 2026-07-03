import type { TicketStatus } from '@/app/generated/enums';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { formatDate } from '@/utils/format-date';
import { statusConfig } from '@/utils/status-config';
import type { QueryClient } from '@tanstack/react-query';
import type { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDownIcon, ArrowUpRightIcon, MoreHorizontalIcon, Trash2Icon } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { deleteTicket } from '../actions/delete-ticket';

export type TicketRow = {
    id: string;
    title: string;
    status: TicketStatus;
    createdAt: Date;
    openedBy: { id: string; name: string };
    assignedTo: { id: string; name: string };
};

export const ticketColumns = (
    currentUserId: string,
    queryClient: QueryClient
): ColumnDef<TicketRow>[] => [
    {
        accessorKey: 'title',
        header: ({ column }) => (
            <Button
                variant="ghost"
                size="sm"
                className="-ml-3"
                onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            >
                Título
                <ArrowUpDownIcon className="size-3.5" />
            </Button>
        ),
        cell: ({ row }) => (
            <Link href={`/tickets/${row.original.id}`} className="font-medium hover:underline">
                {row.getValue('title')}
            </Link>
        ),
    },
    {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => {
            const { label, className } = statusConfig[row.getValue<TicketStatus>('status')];
            return (
                <Badge variant="outline" className={className}>
                    {label}
                </Badge>
            );
        },
    },
    {
        id: 'openedBy',
        header: 'Aberto por',
        cell: ({ row }) => {
            const { id, name } = row.original.openedBy;
            return (
                <div className="flex items-center gap-2">
                    {id === currentUserId ? (
                        <Badge variant="secondary" className="text-xs">
                            Você
                        </Badge>
                    ) : (
                        <span className="text-sm text-muted-foreground">{name}</span>
                    )}
                </div>
            );
        },
    },
    {
        id: 'assignedTo',
        header: 'Atribuído para',
        cell: ({ row }) => {
            const assigned = row.original.assignedTo;
            return (
                <div className="flex items-center gap-2">
                    {assigned.id === currentUserId ? (
                        <Badge variant="secondary" className="text-xs">
                            Você
                        </Badge>
                    ) : (
                        <span className="text-sm text-muted-foreground">{assigned.name}</span>
                    )}
                </div>
            );
        },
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
            <span className="text-sm text-muted-foreground">
                {formatDate(row.getValue<string>('createdAt'))}
            </span>
        ),
    },
    {
        id: 'actions',
        size: 48,
        cell: ({ row }) => {
            const ticket = row.original;
            const canDelete = ticket.openedBy.id === currentUserId && ticket.assignedTo.id === currentUserId;

            if (canDelete) {
                return (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon-sm">
                                <MoreHorizontalIcon className="size-4" />
                                <span className="sr-only">Ações</span>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                                <Link href={`/tickets/${ticket.id}`}>
                                    <ArrowUpRightIcon className="size-4" />
                                    Ver chamado
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                variant="destructive"
                                onClick={async () => {
                                    try {
                                        await deleteTicket(ticket.id);
                                        queryClient.invalidateQueries({ queryKey: ['tickets'] });
                                        toast.success('Chamado excluído.');
                                    } catch (e) {
                                        toast.error(e instanceof Error ? e.message : 'Erro ao excluir chamado.');
                                    }
                                }}
                            >
                                <Trash2Icon className="size-4" />
                                Excluir
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                );
            }

            return (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon-sm" asChild>
                            <Link href={`/tickets/${ticket.id}`}>
                                <ArrowUpRightIcon className="size-4" />
                                <span className="sr-only">Ver chamado</span>
                            </Link>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>Ver chamado</TooltipContent>
                </Tooltip>
            );
        },
    },
];
