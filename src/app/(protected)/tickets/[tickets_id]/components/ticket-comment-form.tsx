'use client';

import { Button } from '@/components/ui/button';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Textarea } from '@/components/ui/textarea';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { createComment } from '../actions/create-comment';

const schema = z.object({
    message: z.string().min(1, 'Digite um comentário').max(2000, 'Máximo de 2000 caracteres'),
});

type FormValues = z.infer<typeof schema>;

interface TicketCommentFormProps {
    ticketId: string;
}

export function TicketCommentForm({ ticketId }: TicketCommentFormProps) {
    const queryClient = useQueryClient();

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: { message: '' },
    });

    async function onSubmit(data: FormValues) {
        await createComment(ticketId, data.message);
        toast.success('Comentário adicionado!');
        queryClient.invalidateQueries({ queryKey: ['comments', ticketId] });
        reset();
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3">
            <Field data-invalid={!!errors.message}>
                <FieldLabel htmlFor="comment-message">Adicionar comentário</FieldLabel>
                <Textarea
                    id="comment-message"
                    placeholder="Escreva um comentário..."
                    rows={4}
                    {...register('message')}
                />
                <FieldError
                    errors={errors.message ? [{ message: errors.message.message }] : []}
                />
            </Field>
            <div className="flex justify-end">
                <Button type="submit" size="sm" disabled={isSubmitting}>
                    {isSubmitting ? 'Enviando...' : 'Comentar'}
                </Button>
            </div>
        </form>
    );
}
