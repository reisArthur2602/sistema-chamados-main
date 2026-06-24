'use client';

import { createContext, useContext } from 'react';
import { usePushSubscription } from '@/hooks/use-push-subscription';

interface PushSubscriptionContextValue {
    subscribed: boolean;
    setSubscribed: (v: boolean) => void;
    loading: boolean;
    setLoading: (v: boolean) => void;
    supported: boolean;
}

const PushSubscriptionContext = createContext<PushSubscriptionContextValue | null>(null);

export function PushSubscriptionProvider({ children }: { children: React.ReactNode }) {
    const value = usePushSubscription();
    return (
        <PushSubscriptionContext.Provider value={value}>
            {children}
        </PushSubscriptionContext.Provider>
    );
}

export function usePushSubscriptionContext() {
    const ctx = useContext(PushSubscriptionContext);
    if (!ctx) throw new Error('usePushSubscriptionContext must be used within PushSubscriptionProvider');
    return ctx;
}
