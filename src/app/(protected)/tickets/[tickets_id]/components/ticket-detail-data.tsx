import { Badge } from '@/components/ui/badge';
import { getSession } from '@/utils/session';
import { statusConfig } from '@/utils/status-config';
import { ArrowLeftIcon } from 'lucide-react';
import Link from 'next/link';
import { getTicket } from '../actions/get-ticket';
import { TicketActions } from './ticket-actions';
import { TicketComments } from './ticket-comments';
import { TicketDescription } from './ticket-description';
import { TicketEditButton } from './ticket-edit-button';
import { TicketInfo } from './ticket-info';

export async function TicketDetailData({ id }: { id: string }) {
    const [ticket, session] = await Promise.all([getTicket(id), getSession()]);
    const { label, className } = statusConfig[ticket.status];

    return (
        <div className="flex flex-col gap-6">
            <div>
                <Link
                    href="/tickets"
                    className="mb-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeftIcon className="size-3.5" />
                    Chamados
                </Link>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                    <div className="flex flex-wrap items-center gap-3">
                        <TicketEditButton
                            ticket={{
                                id: ticket.id,
                                title: ticket.title,
                                description: ticket.description,
                            }}
                        />
                        <h1 className="font-title text-2xl font-semibold tracking-tight">
                            {ticket.title}
                        </h1>
                        <Badge variant="outline" className={className}>
                            {label}
                        </Badge>
                    </div>
                    <TicketActions
                        id={ticket.id}
                        status={ticket.status}
                        openedById={ticket.openedBy.id}
                        assignedToId={ticket.assignedTo?.id ?? null}
                        currentUserId={session!.id}
                    />
                </div>
            </div>

            <div className="flex flex-col gap-6 lg:flex-row">
                <div className="flex min-w-0 flex-1 flex-col gap-6">
                    <TicketDescription description={ticket.description} />
                    <TicketComments
                        ticketId={ticket.id}
                        status={ticket.status}
                        currentUserId={session!.id}
                        openedById={ticket.openedBy.id}
                    />
                </div>
                <div className="w-full lg:w-64 lg:flex-none">
                    <TicketInfo
                        openedBy={ticket.openedBy}
                        assignedTo={ticket.assignedTo}
                        createdAt={ticket.createdAt}
                        updatedAt={ticket.updatedAt}
                    />
                </div>
            </div>
        </div>
    );
}
