import { Head, router } from '@inertiajs/react';

import { StaffButton } from './kit';

export interface StaffPlaceholderUser {
    id: number;
    name: string;
    username: string;
    role: string;
}

interface StaffPlaceholderProps {
    user: StaffPlaceholderUser;
    roleLabel: string;
    eyebrow: string;
    title: string;
    description: string;
}

export function StaffPlaceholder({ user, roleLabel, eyebrow, title, description }: StaffPlaceholderProps) {
    return (
        <>
            <Head title={title} />

            <div className="flex min-h-screen items-center justify-center bg-cream px-4 py-10 font-sans text-ink">
                <main className="w-full max-w-[460px] overflow-hidden rounded-3xl border-[3px] border-ink bg-white shadow-[0_12px_32px_rgba(22,32,47,0.12)]">
                    <div
                        aria-hidden="true"
                        className="h-[30px]"
                        style={{
                            backgroundImage: 'repeating-linear-gradient(90deg, #466695 0 40px, #fff 40px 80px)',
                        }}
                    />
                    <div className="px-6 pt-7 pb-8 sm:px-[34px] sm:pt-[30px] sm:pb-[34px]">
                        <div className="flex items-center gap-3">
                            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#FFE2C2] text-[9px] text-ink">
                                Logo
                            </span>
                            <div className="min-w-0">
                                <p className="m-0 font-hand text-xl text-blue">{eyebrow}</p>
                                <h1 className="m-0 font-display text-3xl font-black">{title}</h1>
                            </div>
                        </div>

                        <p className="mt-5 mb-0 text-[15px] leading-relaxed text-[#4A5568]">{description}</p>

                        <div className="mt-5 flex items-center gap-3 rounded-2xl border-2 border-card-border bg-cream px-4 py-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange text-sm font-bold text-ink">
                                {user.name.slice(0, 2).toUpperCase()}
                            </span>
                            <div className="min-w-0 flex-1 text-[13px]">
                                <b className="block truncate">{user.name}</b>
                                <span className="text-[#4A5568]">
                                    {roleLabel} · {user.username}
                                </span>
                            </div>
                        </div>

                        <StaffButton
                            variant="secondary"
                            fullWidth
                            className="mt-5"
                            onClick={() => router.post('/staff/logout')}
                        >
                            Log out
                        </StaffButton>
                    </div>
                </main>
            </div>
        </>
    );
}
