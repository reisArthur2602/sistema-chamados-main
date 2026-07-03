'use client';

import { useQuery } from '@tanstack/react-query';
import { getTickets } from '../actions/get-tickets';
import { TicketsTable } from './tickets-table';
import TicketsSuspense from './tickets-suspense';

interface TicketsDataProps {
    currentUserId: string;
}

export function TicketsData({ currentUserId }: TicketsDataProps) {
    const {
        data: tickets,
        isPending,
        isError,
    } = useQuery({
        queryKey: ['tickets', currentUserId],
        queryFn: () => getTickets(),
        refetchInterval: 60_000,
    });

    if (isPending) return <TicketsSuspense />;

    if (isError) {
        return (
            <p className="py-8 text-center text-sm text-muted-foreground">
                Erro ao carregar chamados.
            </p>
        );
    }

    return <TicketsTable data={tickets} currentUserId={currentUserId} />;
}
