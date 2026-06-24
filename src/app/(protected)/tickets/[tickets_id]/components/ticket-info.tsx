import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { formatDateTime } from '@/utils/format-date';

interface TicketInfoProps {
    openedBy: { name: string };
    assignedTo: { name: string } | null;
    createdAt: Date;
    updatedAt: Date;
}

export function TicketInfo({ openedBy, assignedTo, createdAt, updatedAt }: TicketInfoProps) {

    return (
        <Card>
            <CardHeader className="pb-3">
                <CardTitle className="text-base">Informações</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
                <div className="space-y-1.5">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Aberto por
                    </p>
                    <p>{openedBy.name}</p>
                </div>

                <div className="space-y-1.5">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Atribuído para
                    </p>
                    <p className={assignedTo ? '' : 'text-muted-foreground'}>
                        {assignedTo?.name ?? 'Não atribuído'}
                    </p>
                </div>

                <Separator />

                <div className="space-y-1.5">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Aberto em
                    </p>
                    <p className="text-muted-foreground">{formatDateTime(createdAt)}</p>
                </div>

                <div className="space-y-1.5">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                        Atualizado em
                    </p>
                    <p className="text-muted-foreground">{formatDateTime(updatedAt)}</p>
                </div>
            </CardContent>
        </Card>
    );
}
