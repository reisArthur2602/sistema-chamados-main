'use client';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { PlusIcon } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { createTicket } from '../actions/create-ticket';
import { updateTicket } from '../actions/update-ticket';

const createSchema = z.object({
    title: z.string().min(1, 'Título obrigatório').max(255, 'Máximo 255 caracteres'),
    description: z.string().min(1, 'Descrição obrigatória'),
    assignedToId: z.string({ message: 'Responsável obrigatório' }).min(1, 'Responsável obrigatório'),
});

const editSchema = z.object({
    title: z.string().min(1, 'Título obrigatório').max(255, 'Máximo 255 caracteres'),
    description: z.string().min(1, 'Descrição obrigatória'),
});

type CreateValues = z.infer<typeof createSchema>;
type EditValues = z.infer<typeof editSchema>;

interface UserOption {
    id: string;
    name: string;
}

interface UpsertTicketDialogProps {
    users?: UserOption[];
    ticket?: { id: string; title: string; description: string };
    open?: boolean;
    onOpenChange?: (v: boolean) => void;
}

export function UpsertTicketDialog({ users = [], ticket, open: controlledOpen, onOpenChange }: UpsertTicketDialogProps) {
    const isEdit = !!ticket;
    const [internalOpen, setInternalOpen] = useState(false);
    const queryClient = useQueryClient();

    const open = isEdit ? (controlledOpen ?? false) : internalOpen;
    const setOpen = (v: boolean) => {
        if (isEdit) onOpenChange?.(v);
        else setInternalOpen(v);
    };

    const createForm = useForm<CreateValues>({
        resolver: zodResolver(createSchema),
    });

    const editForm = useForm<EditValues>({
        resolver: zodResolver(editSchema),
        defaultValues: { title: ticket?.title ?? '', description: ticket?.description ?? '' },
    });

    async function onCreateSubmit(data: CreateValues) {
        await createTicket(data);
        queryClient.invalidateQueries({ queryKey: ['tickets'] });
        toast.success('Chamado criado com sucesso!');
        setOpen(false);
        createForm.reset();
    }

    async function onEditSubmit(data: EditValues) {
        await updateTicket(ticket!.id, data);
        queryClient.invalidateQueries({ queryKey: ['tickets'] });
        toast.success('Chamado atualizado com sucesso!');
        setOpen(false);
    }

    function handleOpenChange(value: boolean) {
        if (!value) {
            if (!isEdit) createForm.reset();
        }
        setOpen(value);
    }

    if (isEdit) {
        return (
            <Dialog open={open} onOpenChange={handleOpenChange}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="font-title text-lg">Editar chamado</DialogTitle>
                        <DialogDescription>
                            Edite o título e descrição do chamado.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={editForm.handleSubmit(onEditSubmit)} noValidate>
                        <FieldGroup>
                            <Field data-invalid={!!editForm.formState.errors.title}>
                                <FieldLabel htmlFor="edit-title">Título</FieldLabel>
                                <Input
                                    id="edit-title"
                                    placeholder="Descreva o problema brevemente"
                                    {...editForm.register('title')}
                                />
                                <FieldError
                                    errors={editForm.formState.errors.title ? [{ message: editForm.formState.errors.title.message }] : []}
                                />
                            </Field>

                            <Field data-invalid={!!editForm.formState.errors.description}>
                                <FieldLabel htmlFor="edit-description">Descrição</FieldLabel>
                                <Textarea
                                    id="edit-description"
                                    placeholder="Descreva o problema em detalhes..."
                                    rows={4}
                                    {...editForm.register('description')}
                                />
                                <FieldError
                                    errors={editForm.formState.errors.description ? [{ message: editForm.formState.errors.description.message }] : []}
                                />
                            </Field>
                        </FieldGroup>

                        <DialogFooter className="mt-6" showCloseButton>
                            <Button type="submit" disabled={editForm.formState.isSubmitting}>
                                {editForm.formState.isSubmitting ? 'Salvando...' : 'Salvar'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        );
    }

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                <Button className="w-full sm:w-auto">
                    <PlusIcon />
                    Novo chamado
                </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle className="font-title text-lg">Novo chamado</DialogTitle>
                    <DialogDescription>
                        Preencha os dados abaixo para abrir um novo chamado.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={createForm.handleSubmit(onCreateSubmit)} noValidate>
                    <FieldGroup>
                        <Field data-invalid={!!createForm.formState.errors.title}>
                            <FieldLabel htmlFor="create-title">Título</FieldLabel>
                            <Input
                                id="create-title"
                                placeholder="Descreva o problema brevemente"
                                {...createForm.register('title')}
                            />
                            <FieldError
                                errors={createForm.formState.errors.title ? [{ message: createForm.formState.errors.title.message }] : []}
                            />
                        </Field>

                        <Field data-invalid={!!createForm.formState.errors.description}>
                            <FieldLabel htmlFor="create-description">Descrição</FieldLabel>
                            <Textarea
                                id="create-description"
                                placeholder="Descreva o problema em detalhes..."
                                rows={4}
                                {...createForm.register('description')}
                            />
                            <FieldError
                                errors={createForm.formState.errors.description ? [{ message: createForm.formState.errors.description.message }] : []}
                            />
                        </Field>

                        <Field data-invalid={!!createForm.formState.errors.assignedToId}>
                            <FieldLabel>Atribuir para</FieldLabel>
                            <Controller
                                name="assignedToId"
                                control={createForm.control}
                                render={({ field }) => (
                                    <Select
                                        value={field.value}
                                        onValueChange={field.onChange}
                                        disabled={users.length === 0}
                                    >
                                        <SelectTrigger>
                                            <SelectValue
                                                placeholder={
                                                    users.length === 0
                                                        ? 'Nenhum usuário disponível'
                                                        : 'Selecione um responsável'
                                                }
                                            />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {users.map((u) => (
                                                <SelectItem key={u.id} value={u.id}>
                                                    {u.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                            <FieldError
                                errors={createForm.formState.errors.assignedToId ? [{ message: createForm.formState.errors.assignedToId.message }] : []}
                            />
                        </Field>
                    </FieldGroup>

                    <DialogFooter className="mt-6" showCloseButton>
                        <Button type="submit" disabled={createForm.formState.isSubmitting}>
                            {createForm.formState.isSubmitting ? 'Criando...' : 'Criar chamado'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
