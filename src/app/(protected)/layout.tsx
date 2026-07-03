import { TooltipProvider } from '@/components/ui/tooltip';
import { logout } from '@/utils/logout';
import { getSession } from '@/utils/session';
import { PropsWithChildren } from 'react';
import { AppHeader } from './components/app-header';

const ProtectedLayout = async ({ children }: PropsWithChildren) => {
    const session = await getSession();
    if (!session) return await logout();

    return (
        <TooltipProvider delayDuration={0}>
            <div className="flex min-h-screen flex-col">
                <AppHeader session={session} />
                <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-6">
                    {children}
                </main>
            </div>
        </TooltipProvider>
    );
};

export default ProtectedLayout;
