'use client';

import { Button } from '@/components/ui/button';
import { PencilIcon } from 'lucide-react';
import { useState } from 'react';
import { UpsertTicketDialog } from '../../components/upsert-ticket-dialog';

interface TicketEditButtonProps {
    ticket: { id: string; title: string; description: string };
}

export function TicketEditButton({ ticket }: TicketEditButtonProps) {
    const [editOpen, setEditOpen] = useState(false);

    return (
        <>
            <Button variant="ghost" size="icon-sm" onClick={() => setEditOpen(true)}>
                <PencilIcon className="size-4" />
                <span className="sr-only">Editar chamado</span>
            </Button>
            <UpsertTicketDialog
                ticket={ticket}
                open={editOpen}
                onOpenChange={setEditOpen}
            />
        </>
    );
}
