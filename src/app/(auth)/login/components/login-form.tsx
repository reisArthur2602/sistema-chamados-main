'use client';

import { LogoMark } from '@/components/logo';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { login } from '../actions/login';

const loginSchema = z.object({
    username: z.string().min(1, 'Usuário obrigatório'),
    password: z.string().min(1, 'Senha obrigatória'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginForm() {
    const router = useRouter();

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
    });

    async function onSubmit(data: LoginFormValues) {
        const result = await login(data);
        if (result.ok) {
            toast.success(result.message);
            router.push('/tickets');
        } else {
            toast.error(result.message);
        }
    }

    return (
        <Card className="w-full shadow-lg border-border/60">
            <CardHeader className="items-center pb-4 text-center">
                <Link href="/">
                    <LogoMark size={44} className="mx-auto" />
                </Link>
                <CardTitle className="font-title text-xl">Chamados</CardTitle>
                <CardDescription>Acesse com suas credenciais</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} noValidate>
                    <FieldGroup>
                        <Field data-invalid={!!errors.username}>
                            <FieldLabel htmlFor="username">Usuário</FieldLabel>
                            <Input
                                id="username"
                                type="text"
                                autoComplete="username"
                                placeholder="@arthur.reis"
                                {...register('username')}
                            />
                            <FieldError
                                errors={errors.username ? [{ message: errors.username.message }] : []}
                            />
                        </Field>

                        <Field data-invalid={!!errors.password}>
                            <FieldLabel htmlFor="password">Senha</FieldLabel>
                            <Input
                                id="password"
                                type="password"
                                autoComplete="current-password"
                                placeholder="••••••••"
                                {...register('password')}
                            />
                            <FieldError
                                errors={errors.password ? [{ message: errors.password.message }] : []}
                            />
                        </Field>

                        <Button type="submit" className="w-full" disabled={isSubmitting}>
                            {isSubmitting ? 'Entrando...' : 'Entrar'}
                        </Button>
                    </FieldGroup>
                </form>
            </CardContent>
        </Card>
    );
}
