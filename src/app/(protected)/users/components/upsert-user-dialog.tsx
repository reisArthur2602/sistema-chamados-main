'use client';

import { Role } from '@/app/generated/enums';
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
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { zodResolver } from '@hookform/resolvers/zod';
import { EyeIcon, EyeOffIcon, UserPlusIcon } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import slugify from 'slugify';
import { toast } from 'sonner';
import { z } from 'zod';
import { createUser } from '../actions/create-user';
import { updateUser } from '../actions/update-user';
import type { UserRow } from './users-columns';

const baseFields = {
    name: z.string().min(1, 'Nome obrigatório').max(255, 'Máximo 255 caracteres'),
    username: z.string(),
    role: z.nativeEnum(Role, { message: 'Selecione o papel' }),
    password: z.string(),
    confirmPassword: z.string(),
};

const createSchema = z
    .object({ ...baseFields, password: z.string().min(8, 'Mínimo 8 caracteres'), confirmPassword: z.string().min(1, 'Confirme a senha') })
    .refine((d) => d.password === d.confirmPassword, {
        message: 'As senhas não coincidem',
        path: ['confirmPassword'],
    });

const editSchema = z.object({
    name: baseFields.name,
    username: baseFields.username,
    role: baseFields.role,
    password: z.string(),
    confirmPassword: z.string(),
});

type FormValues = {
    name: string;
    username: string;
    role: Role;
    password: string;
    confirmPassword: string;
};

interface UpsertUserDialogProps {
    user?: UserRow;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
}

export function UpsertUserDialog({ user, open: controlledOpen, onOpenChange: controlledOnOpenChange }: UpsertUserDialogProps) {
    const isEdit = !!user;

    const [internalOpen, setInternalOpen] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const open = isEdit ? (controlledOpen ?? false) : internalOpen;
    const setOpen = (v: boolean) => {
        if (isEdit) controlledOnOpenChange?.(v);
        else setInternalOpen(v);
    };

    const schema = useMemo(() => (isEdit ? editSchema : createSchema), [isEdit]);

    const {
        register,
        control,
        handleSubmit,
        reset,
        watch,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            name: user?.name ?? '',
            username: user?.username ?? '',
            role: user?.role ?? 'Member',
            password: '',
            confirmPassword: '',
        },
    });

    const nameValue = watch('name');

    useEffect(() => {
        if (isEdit) return;
        setValue('username', nameValue ? slugify(nameValue, { replacement: '.', lower: true, strict: true }) : '', {
            shouldValidate: false,
        });
    }, [nameValue, setValue, isEdit]);

    useEffect(() => {
        if (open) {
            reset({
                name: user?.name ?? '',
                username: user?.username ?? '',
                role: user?.role ?? 'Member',
                password: '',
                confirmPassword: '',
            });
        }
    }, [open, user, reset]);

    async function onSubmit(data: FormValues) {
        try {
            if (isEdit) {
                await updateUser(user!.id, { name: data.name, role: data.role });
                toast.success('Usuário atualizado.');
            } else {
                await createUser({ name: data.name, username: data.username, role: data.role, password: data.password });
                toast.success('Usuário criado com sucesso!');
            }
            setOpen(false);
        } catch {
            toast.error(isEdit ? 'Erro ao atualizar usuário.' : 'Erro ao criar usuário.');
        }
    }

    const content = (
        <DialogContent className="sm:max-w-lg">
            <DialogHeader>
                <DialogTitle className="font-title text-lg">
                    {isEdit ? 'Editar usuário' : 'Novo usuário'}
                </DialogTitle>
                {!isEdit && (
                    <DialogDescription>
                        Preencha os dados para criar um novo usuário no sistema.
                    </DialogDescription>
                )}
            </DialogHeader>

            <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
                    <Field className="col-span-2" data-invalid={!!errors.name}>
                        <FieldLabel htmlFor="upsert-name">Nome completo</FieldLabel>
                        <Input id="upsert-name" placeholder="Ex: João Silva" {...register('name')} />
                        <FieldError errors={errors.name ? [{ message: errors.name.message }] : []} />
                    </Field>

                    <Field>
                        <FieldLabel htmlFor="upsert-username">Usuário</FieldLabel>
                        <Input
                            id="upsert-username"
                            placeholder="joao.silva"
                            disabled
                            {...register('username')}
                        />
                    </Field>

                    <Field data-invalid={!!errors.role}>
                        <FieldLabel>Papel</FieldLabel>
                        <Controller
                            name="role"
                            control={control}
                            render={({ field }) => (
                                <Select value={field.value} onValueChange={field.onChange}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecione o papel" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Member">Membro</SelectItem>
                                        <SelectItem value="Admin">Admin</SelectItem>
                                    </SelectContent>
                                </Select>
                            )}
                        />
                        <FieldError errors={errors.role ? [{ message: errors.role.message }] : []} />
                    </Field>

                    {!isEdit && (
                        <>
                            <Field data-invalid={!!errors.password}>
                                <FieldLabel htmlFor="upsert-password">Senha</FieldLabel>
                                <div className="relative">
                                    <Input
                                        id="upsert-password"
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="Mínimo 8 caracteres"
                                        className="pr-9"
                                        {...register('password')}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((v) => !v)}
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                        tabIndex={-1}
                                    >
                                        {showPassword ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
                                    </button>
                                </div>
                                <FieldError errors={errors.password ? [{ message: errors.password.message }] : []} />
                            </Field>

                            <Field data-invalid={!!errors.confirmPassword}>
                                <FieldLabel htmlFor="upsert-confirm">Confirmar senha</FieldLabel>
                                <div className="relative">
                                    <Input
                                        id="upsert-confirm"
                                        type={showConfirm ? 'text' : 'password'}
                                        placeholder="Repita a senha"
                                        className="pr-9"
                                        {...register('confirmPassword')}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirm((v) => !v)}
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                        tabIndex={-1}
                                    >
                                        {showConfirm ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
                                    </button>
                                </div>
                                <FieldError errors={errors.confirmPassword ? [{ message: errors.confirmPassword.message }] : []} />
                            </Field>
                        </>
                    )}
                </div>

                <DialogFooter className="mt-6" showCloseButton>
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting
                            ? isEdit ? 'Salvando...' : 'Criando...'
                            : isEdit ? 'Salvar' : 'Criar usuário'}
                    </Button>
                </DialogFooter>
            </form>
        </DialogContent>
    );

    if (isEdit) {
        return (
            <Dialog open={open} onOpenChange={setOpen}>
                {content}
            </Dialog>
        );
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button>
                    <UserPlusIcon />
                    Novo usuário
                </Button>
            </DialogTrigger>
            {content}
        </Dialog>
    );
}
