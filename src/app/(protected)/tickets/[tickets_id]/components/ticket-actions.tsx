'use client';

import type { TicketStatus } from '@/app/generated/enums';
import { Button } from '@/components/ui/button';
import { useQueryClient } from '@tanstack/react-query';
import { CheckIcon, XIcon } from 'lucide-react';
import { useTransition } from 'react';
import { toast } from 'sonner';
import { updateTicketStatus } from '../actions/update-ticket-status';

interface TicketActionsProps {
    id: string;
    status: TicketStatus;
    openedById: string;
    assignedToId: string;
    currentUserId: string;
}

export function TicketActions({
    id,
    status,
    openedById,
    assignedToId,
    currentUserId,
}: TicketActionsProps) {
    const [isPending, startTransition] = useTransition();
    const queryClient = useQueryClient();

    function handleAction(next: TicketStatus) {
        startTransition(async () => {
            try {
                await updateTicketStatus(id, next);
                queryClient.invalidateQueries({ queryKey: ['tickets'] });
                toast.success('Chamado atualizado.');
            } catch {
                toast.error('Erro ao atualizar status.');
            }
        });
    }

    const isOwner = currentUserId === openedById;
    const isAssigned = currentUserId === assignedToId;

    if (isOwner && (status === 'open' || status === 'in_progress')) {
        return (
            <Button disabled={isPending} onClick={() => handleAction('finished')}>
                <CheckIcon className="size-4" />
                Finalizar
            </Button>
        );
    }

    if (status === 'open' && isAssigned) {
        return (
            <div className="flex gap-2">
                <Button
                    variant="outline"
                    disabled={isPending}
                    onClick={() => handleAction('closed')}
                    className="border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20"
                >
                    <XIcon className="size-4" />
                    Cancelar
                </Button>
                <Button disabled={isPending} onClick={() => handleAction('in_progress')}>
                    <CheckIcon className="size-4" />
                    Aceitar chamado
                </Button>
            </div>
        );
    }

    if (status === 'in_progress' && isAssigned) {
        return (
            <div className="flex gap-2">
                <Button
                    variant="outline"
                    disabled={isPending}
                    onClick={() => handleAction('closed')}
                    className="border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20"
                >
                    <XIcon className="size-4" />
                    Cancelar
                </Button>
                <Button disabled={isPending} onClick={() => handleAction('finished')}>
                    <CheckIcon className="size-4" />
                    Finalizar
                </Button>
            </div>
        );
    }

    return null;
}
