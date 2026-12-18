import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';

import { StaffButton, StaffInput } from '../../components/kit';

export default function StaffLogin() {
    const { data, setData, post, processing, errors, reset } = useForm({
        username: '',
        password: '',
    });

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        post('/staff/login', {
            onFinish: () => reset('password'),
        });
    }

    return (
        <>
            <Head title="Staff sign in" />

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
                        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFE2C2] text-[10px] text-ink">
                            Logo
                        </span>
                        <p className="mt-3.5 mb-0 font-hand text-2xl text-blue">Ready for your shift?</p>
                        <h1 className="m-0 font-display text-4xl font-black">Staff sign in</h1>

                        <form onSubmit={submit} noValidate className="mt-[18px] flex flex-col gap-3.5">
                            <StaffInput
                                id="staff-username"
                                name="username"
                                label="Username"
                                value={data.username}
                                onChange={(event) => setData('username', event.target.value)}
                                error={errors.username}
                                autoComplete="username"
                                autoCapitalize="none"
                                autoCorrect="off"
                                autoFocus
                                required
                            />
                            <StaffInput
                                id="staff-password"
                                name="password"
                                type="password"
                                label="Password"
                                value={data.password}
                                onChange={(event) => setData('password', event.target.value)}
                                error={errors.password}
                                autoComplete="current-password"
                                togglePassword
                                required
                            />
                            <StaffButton type="submit" size="large" fullWidth loading={processing} className="mt-1">
                                Sign in
                            </StaffButton>
                        </form>

                        <p className="mt-3.5 mb-0 text-center text-[13px] leading-normal text-[#4A5568]">
                            Forgot your password? Ask the owner to reset it.
                        </p>
                    </div>
                </main>
            </div>
        </>
    );
}
