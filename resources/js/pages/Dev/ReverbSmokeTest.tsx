import { router } from '@inertiajs/react';
import { useConnectionStatus, useEcho } from '@laravel/echo-react';
import { useState } from 'react';

import { StaffBadge, StaffButton } from '../../components/kit';

type TestBroadcastPayload = {
    message: string;
};

type ReceivedBroadcast = {
    id: number;
    message: string;
    at: string;
};

type SendStatus = 'idle' | 'sending' | 'sent' | 'error';

export function ReverbSmokeTest() {
    const connection = useConnectionStatus();
    const [status, setStatus] = useState<SendStatus>('idle');
    const [received, setReceived] = useState<ReceivedBroadcast[]>([]);

    useEcho<TestBroadcastPayload>('dev.test', 'TestBroadcast', (payload) => {
        setReceived((current) =>
            [
                {
                    id: Date.now(),
                    message: payload.message,
                    at: new Date().toLocaleTimeString(),
                },
                ...current,
            ].slice(0, 5),
        );
    });

    const sendBroadcast = () => {
        setStatus('sending');
        router.post(
            '/dev/kit/broadcast',
            {},
            {
                preserveScroll: true,
                onSuccess: () => setStatus('sent'),
                onError: () => setStatus('error'),
                onHttpException: () => setStatus('error'),
                onNetworkError: () => setStatus('error'),
            },
        );
    };

    return (
        <section className="mt-20 border-t-[3px] border-dashed border-[#F2C9A0] pt-10 font-sans">
            <header>
                <p className="font-hand m-0 text-xl text-blue sm:text-[26px]">Dev only · Reverb smoke test</p>
                <h2 className="font-display m-0 text-4xl leading-tight font-black sm:text-5xl">Live broadcast</h2>
                <p className="mt-2 mb-0 text-sm leading-normal text-[#4A5568] sm:text-[15px]">
                    Open this page in two browser tabs. Pressing the button fires <code>TestBroadcast</code> on the
                    private <code>dev.test</code> channel and both tabs receive it through{' '}
                    <code>@laravel/echo-react</code>.
                </p>
            </header>

            <div className="mt-5 rounded-[18px] border-2 border-card-border bg-white p-5">
                <div className="flex flex-wrap items-center gap-3">
                    <StaffBadge
                        tone={
                            connection === 'connected'
                                ? 'success'
                                : connection === 'failed'
                                  ? 'danger'
                                  : connection === 'reconnecting'
                                    ? 'orange'
                                    : 'neutral'
                        }
                    >
                        Echo: {connection}
                    </StaffBadge>
                    <StaffButton onClick={sendBroadcast} loading={status === 'sending'} loadingLabel="Sending">
                        Send test broadcast
                    </StaffButton>
                    {status === 'sent' && (
                        <span className="text-sm text-[#2F8F5B]">Sent. Check the other tab for the event.</span>
                    )}
                    {status === 'error' && (
                        <span className="text-sm text-danger">
                            Could not send. Check that Reverb and the queue worker are running.
                        </span>
                    )}
                </div>

                <div className="mt-4 border-t border-[#F1EEEA] pt-4">
                    <p className="mt-0 mb-2 text-[13px] font-semibold tracking-[1px] text-blue uppercase">
                        Received in this tab
                    </p>
                    {received.length === 0 ? (
                        <p className="m-0 text-sm text-[#4A5568]">
                            Nothing yet. Press the button in this tab or the other one.
                        </p>
                    ) : (
                        <ul className="m-0 flex list-none flex-col gap-2 p-0">
                            {received.map((item) => (
                                <li
                                    key={item.id}
                                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F7F3EE] px-3 py-2 text-sm"
                                >
                                    <span>{item.message}</span>
                                    <span className="text-xs text-[#4A5568]">received at {item.at}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </section>
    );
}
