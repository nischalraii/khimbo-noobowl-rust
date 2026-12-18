import { useForm } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';

import { AdminLayout } from '../../components/AdminLayout';
import { KitIcon, StaffButton, StaffInput, StaffSwitch, staffButtonClasses } from '../../components/kit';
import type { DayHours, SharedCafe } from '../../types';

const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

interface DayHoursForm {
    open: string;
    close: string;
    closed: boolean;
}

interface SettingsForm {
    cafe_name: string;
    logo: File | null;
    pan: string;
    address: string;
    phone: string;
    email: string;
    instagram: string;
    tiktok: string;
    facebook: string;
    hours: DayHoursForm[];
}

interface SettingsProps {
    cafe: SharedCafe;
    hours: {
        days: DayHours[];
    };
}

export default function AdminSettings({ cafe, hours }: SettingsProps) {
    const logoInput = useRef<HTMLInputElement>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    const { data, setData, post, processing, errors, reset, clearErrors, recentlySuccessful } = useForm<SettingsForm>({
        cafe_name: cafe.name,
        logo: null,
        pan: cafe.pan ?? '',
        address: cafe.address ?? '',
        phone: cafe.phone ?? '',
        email: cafe.email ?? '',
        instagram: cafe.instagram ?? '',
        tiktok: cafe.tiktok ?? '',
        facebook: cafe.facebook ?? '',
        hours: hours.days.map((day) => ({
            open: day.open,
            close: day.close,
            closed: day.closed,
        })),
    });

    useEffect(() => {
        if (!data.logo) {
            setPreviewUrl(null);
            return;
        }

        const url = URL.createObjectURL(data.logo);
        setPreviewUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [data.logo]);

    const fieldError = (key: string) => (errors as Record<string, string | undefined>)[key];
    const logoSrc = previewUrl ?? cafe.logoUrl;

    function updateDay(index: number, patch: Partial<DayHoursForm>) {
        setData(
            'hours',
            data.hours.map((day, dayIndex) => (dayIndex === index ? { ...day, ...patch } : day)),
        );
    }

    function discard() {
        reset();
        clearErrors();
        if (logoInput.current) {
            logoInput.current.value = '';
        }
    }

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        post('/admin/settings', {
            preserveScroll: true,
            onSuccess: () => {
                setData('logo', null);
                if (logoInput.current) {
                    logoInput.current.value = '';
                }
            },
        });
    }

    return (
        <AdminLayout title="Settings">
            <form onSubmit={submit} noValidate className="rounded-[18px] border-[3px] border-ink bg-white p-5 md:p-6">
                <h2 className="m-0 font-display text-[32px] leading-tight font-black">Settings</h2>

                <div className="mt-4 grid gap-6 md:grid-cols-2 md:gap-7">
                    <section aria-labelledby="opening-hours-heading">
                        <p
                            id="opening-hours-heading"
                            className="mt-0 mb-2 text-[13px] font-semibold tracking-[1px] text-blue uppercase"
                        >
                            Opening hours
                        </p>

                        {fieldError('hours') && (
                            <p role="alert" className="mt-0 mb-2 text-[13px] font-semibold text-[#9B1C1C]">
                                {fieldError('hours')}
                            </p>
                        )}

                        <div className="divide-y divide-[#F1EEEA]">
                            {data.hours.map((day, index) => (
                                <div
                                    key={dayNames[index]}
                                    className="flex flex-wrap items-center gap-x-2.5 gap-y-2 py-2"
                                >
                                    <span className="w-[90px] text-sm font-medium text-ink">{dayNames[index]}</span>
                                    <StaffSwitch
                                        checked={!day.closed}
                                        onChange={(open) => updateDay(index, { closed: !open })}
                                        label={`${dayNames[index]} open`}
                                        size="compact"
                                    />
                                    <div className="flex items-start gap-2">
                                        <StaffInput
                                            type="time"
                                            aria-label={`${dayNames[index]} opens`}
                                            value={day.open}
                                            onChange={(event) => updateDay(index, { open: event.target.value })}
                                            error={fieldError(`hours.${index}.open`)}
                                            disabled={day.closed}
                                            containerClassName="w-[112px]"
                                            inputClassName="px-2"
                                        />
                                        <span className="flex min-h-11 items-center text-ink">–</span>
                                        <StaffInput
                                            type="time"
                                            aria-label={`${dayNames[index]} closes`}
                                            value={day.close}
                                            onChange={(event) => updateDay(index, { close: event.target.value })}
                                            error={fieldError(`hours.${index}.close`)}
                                            disabled={day.closed}
                                            containerClassName="w-[112px]"
                                            inputClassName="px-2"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>

                        <p className="mt-2.5 mb-0 text-[13px] leading-relaxed text-[#4A5568]">
                            Switch a day off to mark it closed. All times are Nepal time (UTC+05:45).
                        </p>
                    </section>

                    <section aria-labelledby="cafe-details-heading">
                        <p
                            id="cafe-details-heading"
                            className="mt-0 mb-2 text-[13px] font-semibold tracking-[1px] text-blue uppercase"
                        >
                            Cafe details (receipt and website)
                        </p>

                        <div className="flex flex-col gap-2.5">
                            <div className="flex flex-wrap items-center gap-3">
                                <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-card-border bg-[#FFE2C2] text-[10px] text-ink">
                                    {logoSrc ? (
                                        <img src={logoSrc} alt="Cafe logo" className="h-full w-full object-contain" />
                                    ) : (
                                        'Logo'
                                    )}
                                </div>
                                <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
                                    <label
                                        className={staffButtonClasses({
                                            variant: 'secondary',
                                            className: 'cursor-pointer',
                                        })}
                                    >
                                        <KitIcon name="download" size={16} className="rotate-180" />
                                        Upload logo
                                        <input
                                            ref={logoInput}
                                            type="file"
                                            name="logo"
                                            accept="image/*"
                                            className="sr-only"
                                            onChange={(event) => setData('logo', event.target.files?.[0] ?? null)}
                                        />
                                    </label>
                                    <span className="max-w-full truncate text-[12px] text-[#4A5568]">
                                        {data.logo ? data.logo.name : 'JPEG, PNG or WebP up to 2 MB'}
                                    </span>
                                    {fieldError('logo') && (
                                        <p role="alert" className="m-0 text-[13px] font-semibold text-[#9B1C1C]">
                                            {fieldError('logo')}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <StaffInput
                                id="cafe-name"
                                name="cafe_name"
                                label="Cafe name"
                                value={data.cafe_name}
                                onChange={(event) => setData('cafe_name', event.target.value)}
                                error={fieldError('cafe_name')}
                                maxLength={120}
                                required
                            />
                            <StaffInput
                                id="cafe-pan"
                                name="pan"
                                label="PAN number"
                                value={data.pan}
                                onChange={(event) => setData('pan', event.target.value)}
                                error={fieldError('pan')}
                                placeholder="9 digits"
                                inputMode="numeric"
                                maxLength={9}
                            />
                            <StaffInput
                                id="cafe-address"
                                name="address"
                                label="Address"
                                value={data.address}
                                onChange={(event) => setData('address', event.target.value)}
                                error={fieldError('address')}
                                placeholder="Street, area, city"
                                maxLength={500}
                            />
                            <div className="grid gap-2.5 sm:grid-cols-2">
                                <StaffInput
                                    id="cafe-phone"
                                    name="phone"
                                    type="tel"
                                    label="Phone"
                                    value={data.phone}
                                    onChange={(event) => setData('phone', event.target.value)}
                                    error={fieldError('phone')}
                                    placeholder="+977 9800000000"
                                    maxLength={40}
                                />
                                <StaffInput
                                    id="cafe-email"
                                    name="email"
                                    type="email"
                                    label="Email"
                                    value={data.email}
                                    onChange={(event) => setData('email', event.target.value)}
                                    error={fieldError('email')}
                                    placeholder="name@example.com"
                                    maxLength={255}
                                />
                            </div>
                            <StaffInput
                                id="cafe-instagram"
                                name="instagram"
                                label="Instagram"
                                value={data.instagram}
                                onChange={(event) => setData('instagram', event.target.value)}
                                error={fieldError('instagram')}
                                placeholder="@khimbo.noobowl"
                                maxLength={255}
                            />
                            <StaffInput
                                id="cafe-tiktok"
                                name="tiktok"
                                label="TikTok"
                                value={data.tiktok}
                                onChange={(event) => setData('tiktok', event.target.value)}
                                error={fieldError('tiktok')}
                                placeholder="@khimbo.noobowl_"
                                maxLength={255}
                            />
                            <StaffInput
                                id="cafe-facebook"
                                name="facebook"
                                label="Facebook"
                                value={data.facebook}
                                onChange={(event) => setData('facebook', event.target.value)}
                                error={fieldError('facebook')}
                                placeholder="Khimbo Noobowl"
                                maxLength={255}
                            />
                        </div>
                    </section>
                </div>

                <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
                    {recentlySuccessful && (
                        <p role="status" className="m-0 text-sm font-semibold text-[#1E6B43] sm:mr-auto">
                            Settings saved.
                        </p>
                    )}
                    <StaffButton variant="secondary" onClick={discard} disabled={processing}>
                        Discard
                    </StaffButton>
                    <StaffButton type="submit" loading={processing} loadingLabel="Saving…">
                        Save settings
                    </StaffButton>
                </div>
            </form>
        </AdminLayout>
    );
}
