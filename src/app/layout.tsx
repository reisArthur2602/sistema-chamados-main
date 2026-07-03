import { Toaster } from '@/components/ui/sonner';
import { TanstackQueryProvider } from '@/integrations/tanstack-query';
import { cn } from '@/lib/utils';
import type { Metadata } from 'next';
import { DM_Sans } from 'next/font/google';
import './globals.css';

const dmSans = DM_Sans({
    subsets: ['latin'],
    variable: '--font-sans',
});

export const metadata: Metadata = {
    title: {
        default: 'Nexus',
        template: '%s | Nexus',
    },
    description: 'Plataforma de atendimento e gestão de chamados internos.',
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="pt-BR" className={cn('h-full dark', dmSans.variable)}>
            <TanstackQueryProvider>
                <body>
                    {children}
                    <Toaster richColors expand theme="dark" />
                </body>
            </TanstackQueryProvider>
        </html>
    );
}
