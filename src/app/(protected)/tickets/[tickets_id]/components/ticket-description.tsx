import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface TicketDescriptionProps {
    description: string;
}

export function TicketDescription({ description }: TicketDescriptionProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-base">Descrição</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                    {description}
                </p>
            </CardContent>
        </Card>
    );
}
