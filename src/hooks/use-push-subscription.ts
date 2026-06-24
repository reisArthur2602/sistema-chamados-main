'use client';
import { useEffect, useState } from 'react';

export function usePushSubscription() {
    const [subscribed, setSubscribed] = useState(false);
    const [loading, setLoading] = useState(true);
    const [supported, setSupported] = useState(false);

    useEffect(() => {
        if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
            setLoading(false);
            return;
        }
        setSupported(true);
        navigator.serviceWorker.ready.then(async (reg) => {
            const sub = await reg.pushManager.getSubscription();
            setSubscribed(!!sub);
            setLoading(false);
        });
    }, []);

    return { subscribed, setSubscribed, loading, setLoading, supported };
}
