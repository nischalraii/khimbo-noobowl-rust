import { cx } from './classNames';

interface SocialLink {
    label: string;
    href: string;
}

interface SiteFooterProps {
    hoursText?: string;
    phone?: string;
    email?: string;
    socials?: SocialLink[];
    className?: string;
}

const defaultSocials: SocialLink[] = [
    { label: 'Instagram', href: '#' },
    { label: 'TikTok', href: '#' },
    { label: 'Facebook', href: '#' },
];

export function SiteFooter({
    hoursText = '11 AM – 8 PM',
    phone = '+977 974-3261091',
    email = 'khimbonoobowl@gmail.com',
    socials = defaultSocials,
    className,
}: SiteFooterProps) {
    return (
        <footer className={cx('mt-6 bg-ink text-cream sm:mt-20 sm:bg-blue sm:text-white', className)}>
            <div className="mx-auto flex max-w-[1200px] flex-col gap-5 px-4 pt-6 pb-7 font-display sm:flex-row sm:items-center sm:justify-between sm:gap-5 sm:px-10 sm:py-10">
                <div className="sm:hidden">
                    <p className="m-0 text-xl font-black">Khimbo Noobowl</p>
                    <p className="font-hand mt-0.5 mb-3 text-xl text-[#FFC48A]">Slurp. Smile. Repeat.</p>
                    <p className="m-0 text-sm leading-[1.7]">
                        Open every day {hoursText}
                        <br />
                        {phone}
                        <br />
                        {email}
                    </p>
                </div>

                <div className="hidden sm:block">
                    <p className="m-0 text-[32px] font-black">Slurp. Smile. Repeat.</p>
                    <p className="mt-1.5 mb-0 text-[15px] text-[#E4EAF3]">
                        Open every day, {hoursText} · {phone} · {email}
                    </p>
                </div>

                <div className="flex flex-wrap gap-2 font-bold sm:gap-3">
                    {socials.map((social) => (
                        <a
                            key={social.label}
                            href={social.href}
                            className="inline-flex min-h-11 items-center rounded-full border-[2.5px] border-ink bg-white px-3.5 text-[13px] font-bold text-ink no-underline sm:rounded-[14px] sm:border-0 sm:border-b-[5px] sm:border-[#C9D3E3] sm:px-[18px] sm:py-3 sm:text-base"
                        >
                            {social.label}
                        </a>
                    ))}
                </div>
            </div>
        </footer>
    );
}
