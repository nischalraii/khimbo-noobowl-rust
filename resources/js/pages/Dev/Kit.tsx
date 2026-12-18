import { Head } from '@inertiajs/react';
import { useState } from 'react';
import type { ReactNode } from 'react';

import {
    CartPanel,
    CategoryChip,
    ChunkyButton,
    ChunkyIconButton,
    ChunkyLink,
    DishRow,
    GalleryLightbox,
    NoticeBar,
    OutlinedCard,
    PhoneDrawer,
    ReceiptCard,
    SiteFooter,
    SiteHeader,
    SpecialsChalkboard,
    StarRating,
    Tag,
    VariantAddonPicker,
} from '../../components/site';
import { ReverbSmokeTest } from './ReverbSmokeTest';
import { StaffKitSection } from './StaffKitSection';

const DEMO_PHOTO = `data:image/svg+xml,${encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><rect width='120' height='120' fill='#FFE2C2'/><circle cx='60' cy='68' r='32' fill='#FFF7EE' stroke='#16202F' stroke-width='5'/><path d='M30 62h60M42 44q8 6 0 12M58 40q8 6 0 12M74 44q8 6 0 12' fill='none' stroke='#466695' stroke-width='4' stroke-linecap='round'/></svg>",
)}`;

const variants = [
    { id: 'chauchau', name: 'Chauchau', price: 70 },
    { id: 'chips', name: 'Chips', price: 80 },
    { id: 'mix', name: 'Mix', price: 90 },
];

const addons = [{ id: 'jhol', name: 'Make it jhol', price: 10 }];

const moods = [
    '',
    "Oh no, we'll do better.",
    'Hmm, not our best.',
    'Thanks, noted!',
    'Yum! Glad you liked it.',
    'Slurp-tastic!',
];

function KitSection({ title, children, note }: { title: string; children: ReactNode; note?: string }) {
    return (
        <section className="mt-10 sm:mt-12">
            <h2 className="m-0 mb-4 border-b-[3px] border-dashed border-[#F2C9A0] pb-2.5 text-2xl font-black sm:text-[30px]">
                {title}
            </h2>
            {children}
            {note && <p className="mt-3 mb-0 text-sm leading-normal text-[#4A5568] sm:text-[15px]">{note}</p>}
        </section>
    );
}

export default function Kit() {
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [drawerPreviewOpen, setDrawerPreviewOpen] = useState(true);
    const [lightboxOpen, setLightboxOpen] = useState(true);
    const [rating, setRating] = useState(4);
    const [variantId, setVariantId] = useState('mix');
    const [addonIds, setAddonIds] = useState<string[]>(['jhol']);
    const [quantity, setQuantity] = useState(1);
    const [note, setNote] = useState('');

    const selectedVariant = variants.find((variant) => variant.id === variantId) ?? variants[2];
    const selectedAddonPrice = addons
        .filter((addon) => addonIds.includes(addon.id))
        .reduce((sum, addon) => sum + addon.price, 0);
    const pickerTotal = (selectedVariant.price + selectedAddonPrice) * quantity;

    return (
        <>
            <Head title="Component kit" />

            <div className="min-h-screen bg-cream font-display font-medium text-ink">
                <SiteHeader active="home" cartCount={3} onMenuOpen={() => setDrawerOpen(true)} />
                <PhoneDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} active="home" />

                <main className="mx-auto max-w-[1200px] px-4 pb-16 sm:px-10">
                    <header className="pt-8 sm:pt-12">
                        <h1 className="m-0 text-4xl leading-tight font-black sm:text-[60px]">Customer components</h1>
                        <p className="font-hand mt-1 mb-0 text-xl text-blue sm:text-[26px]">
                            Storybook kitchen · every piece the public site is built from
                        </p>
                    </header>

                    <KitSection
                        title="Buttons"
                        note="Min height 56 (44 small). Radius 16. Primary press: 6px darker bottom edge drops to 3px and the button moves down 3px. Focus: 3px #466695 ring, 3px offset."
                    >
                        <div className="flex flex-wrap items-center gap-4">
                            <ChunkyButton>Primary</ChunkyButton>
                            <ChunkyButton pressed>Primary · pressed</ChunkyButton>
                            <ChunkyLink href="#" variant="secondary">
                                Secondary
                            </ChunkyLink>
                            <ChunkyLink href="#" variant="dark">
                                Dark
                            </ChunkyLink>
                            <ChunkyButton disabled>Disabled</ChunkyButton>
                            <ChunkyButton loading>Placing order…</ChunkyButton>
                            <ChunkyLink href="#" size="small">
                                Small
                            </ChunkyLink>
                            <ChunkyIconButton icon="add" label="Add dish" href="#" />
                            <ChunkyIconButton icon="close" label="Close" href="#" />
                        </div>
                    </KitSection>

                    <KitSection title="Chips and tags">
                        <div className="flex flex-wrap items-center gap-3">
                            <CategoryChip>Default chip</CategoryChip>
                            <CategoryChip state="selected">Selected chip</CategoryChip>
                            <CategoryChip state="active">Active category</CategoryChip>
                            <CategoryChip state="unavailable">Unavailable</CategoryChip>
                            <Tag tag="veg" />
                            <Tag tag="non-veg" />
                            <Tag tag="new" />
                            <Tag tag="bestseller" />
                            <Tag tag="sold-out" />
                        </div>
                    </KitSection>

                    <KitSection title="Outlined card">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <OutlinedCard className="p-6">
                                <h3 className="m-0 text-2xl font-black sm:text-[28px]">Card title 28/900</h3>
                                <p className="mt-2 mb-0 text-base leading-normal">
                                    Body 16/500, for everything else. Outlined cards use a 3 px ink outline and 20 px
                                    radius.
                                </p>
                            </OutlinedCard>
                            <OutlinedCard className="p-6">
                                <p className="font-hand m-0 text-[26px] text-blue">
                                    Handwritten 26, notes like “less oil please”
                                </p>
                                <p className="mt-2 mb-0 text-sm leading-normal text-[#4A5568]">
                                    Small 13/500, hints and helper text.
                                </p>
                            </OutlinedCard>
                        </div>
                    </KitSection>

                    <KitSection title="Notices, toasts and helpers">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <NoticeBar variant="paused">
                                ⏸ Online orders are paused today. You can still eat in with us!
                            </NoticeBar>
                            <NoticeBar variant="discount" badge="10% OFF">
                                Discount banner, from active discount rules
                            </NoticeBar>
                            <NoticeBar variant="danger" title="No cancellations or refunds.">
                                Danger notice, checkout only.
                            </NoticeBar>
                            <NoticeBar variant="warning" title="Heads up.">
                                Warning notice, e.g. an item sold out.
                            </NoticeBar>
                            <NoticeBar variant="success" title="All set.">
                                Success notice.
                            </NoticeBar>
                            <NoticeBar
                                variant="toast"
                                action={
                                    <button
                                        type="button"
                                        className="inline-flex min-h-11 shrink-0 items-center border-0 bg-transparent px-2.5 font-display font-black text-[#FFC48A]"
                                    >
                                        Undo
                                    </button>
                                }
                            >
                                Added Momo · Buff to your order
                            </NoticeBar>
                        </div>
                    </KitSection>

                    <KitSection title="Dish rows">
                        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                            <DishRow name="Chatpate" price={100} tags={['veg']} tone="peach" />
                            <DishRow name="Momo" price={140} photo={DEMO_PHOTO} tags={['bestseller']} tone="sky" />
                            <DishRow
                                name="Momo"
                                tone="peach"
                                tags={['veg']}
                                variants={[
                                    { name: 'Veg', price: 140 },
                                    { name: 'Buff', price: 180 },
                                    { name: 'Pork', price: 200, soldOut: true },
                                    { name: 'Chicken', price: 220 },
                                ]}
                            />
                            <DishRow name="Fulki" price={110} tone="peach" tags={['veg', 'sold-out']} soldOut />
                        </div>
                    </KitSection>

                    <KitSection title="Variant and add-on picker">
                        <div className="flex justify-center rounded-2xl bg-[#5B544E] p-4 sm:p-8">
                            <VariantAddonPicker
                                dishName="Laphing"
                                description="Cold, slippery mung-bean noodles. Sukkha by default."
                                initials="La"
                                tag="veg"
                                variants={variants}
                                addons={addons}
                                selectedVariantId={variantId}
                                onSelectVariant={setVariantId}
                                selectedAddonIds={addonIds}
                                onToggleAddon={(id) =>
                                    setAddonIds((current) =>
                                        current.includes(id)
                                            ? current.filter((addonId) => addonId !== id)
                                            : [...current, id],
                                    )
                                }
                                quantity={quantity}
                                onQuantityChange={setQuantity}
                                note={note}
                                onNoteChange={setNote}
                                total={pickerTotal}
                            />
                        </div>
                    </KitSection>

                    <KitSection title="Specials chalkboard">
                        <div className="rounded-2xl bg-orange p-4 sm:p-8">
                            <SpecialsChalkboard
                                title="~ New arrivals ~"
                                footer="prices in Rs ♥"
                                items={[
                                    { name: 'Khimbo Noods & Balls', price: 290, href: '#' },
                                    {
                                        name: 'Khimbo Creamy Noodles',
                                        price: 220,
                                        note: '+ chicken … 40',
                                        href: '#',
                                    },
                                    { name: 'Cheesy Ring Sadeko', price: 120, href: '#' },
                                ]}
                            />
                        </div>
                    </KitSection>

                    <KitSection title="Star rating">
                        <OutlinedCard className="max-w-[520px] p-5 sm:p-8">
                            <p className="font-hand m-0 text-[26px] text-blue">Psst, how was it?</p>
                            <h3 className="mt-0.5 mb-0 text-[28px] font-black sm:text-[34px]">Your rating</h3>
                            <div className="mt-4">
                                <StarRating value={rating} onChange={setRating} />
                            </div>
                            <p className="font-hand mt-2 mb-0 min-h-7 text-[22px] text-[#8A3D00]">{moods[rating]}</p>
                        </OutlinedCard>
                    </KitSection>

                    <KitSection title="Receipt card">
                        <div className="flex justify-center rounded-2xl border-[3px] border-dashed border-[#F2C9A0] bg-cream p-4 sm:p-8">
                            <ReceiptCard
                                address="[Street address, area, city]"
                                pan="[PAN number]"
                                phone="+977 974-3261091"
                                orderNumber="B12"
                                orderMeta="Table 4 · dine-in"
                                date="18 Dec 2026"
                                time="2:42 PM"
                                items={[
                                    { quantity: 2, name: 'Momo · Buff', amount: 360 },
                                    { quantity: 1, name: 'Laphing · Mix', detail: '+ Jhol', amount: 100 },
                                    { quantity: 1, name: 'Kothey Momo · Chicken', amount: 250 },
                                    { quantity: 2, name: 'Tea · Milk', amount: 80 },
                                    { quantity: 1, name: 'Iced Tea · Peach', amount: 150 },
                                ]}
                                subtotal={940}
                                discounts={[
                                    { label: 'Sunday 10% off', amount: 94 },
                                    { label: 'Stamp card: free tea', amount: 40 },
                                ]}
                                total={806}
                                payments={[
                                    { label: 'Paid · Cash', amount: 500 },
                                    { label: 'Paid · Fonepay QR', amount: 306 },
                                ]}
                                servedBy="Sita"
                            />
                        </div>
                    </KitSection>

                    <KitSection title="Cart panel">
                        <div className="max-w-[380px]">
                            <CartPanel
                                items={[
                                    {
                                        id: 'momo',
                                        name: 'Momo · Buff',
                                        note: 'less oil please',
                                        amount: 360,
                                        quantity: 2,
                                    },
                                    { id: 'laphing', name: 'Laphing · Mix + Jhol', amount: 100, quantity: 1 },
                                    { id: 'iced-tea', name: 'Iced Tea · Peach', amount: 150, quantity: 1 },
                                ]}
                                subtotal={610}
                                discountLabel="Sunday 10% off"
                                discountAmount={61}
                                total={549}
                            />
                        </div>
                    </KitSection>

                    <KitSection title="Phone drawer and gallery lightbox">
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="relative h-[460px] overflow-hidden rounded-[20px] border-[3px] border-ink bg-cream">
                                {drawerPreviewOpen ? (
                                    <PhoneDrawer
                                        open
                                        onClose={() => setDrawerPreviewOpen(false)}
                                        active="home"
                                        className="!absolute"
                                    />
                                ) : (
                                    <div className="flex h-full items-center justify-center p-6">
                                        <ChunkyButton onClick={() => setDrawerPreviewOpen(true)}>
                                            Open phone drawer
                                        </ChunkyButton>
                                    </div>
                                )}
                            </div>

                            <div className="relative h-[460px] overflow-hidden rounded-[20px] border-[3px] border-ink bg-ink">
                                {lightboxOpen ? (
                                    <GalleryLightbox
                                        open
                                        onClose={() => setLightboxOpen(false)}
                                        index={3}
                                        total={24}
                                        caption="Sunday momo rush"
                                        className="!absolute"
                                    />
                                ) : (
                                    <div className="flex h-full items-center justify-center p-6">
                                        <ChunkyButton onClick={() => setLightboxOpen(true)}>
                                            Open gallery lightbox
                                        </ChunkyButton>
                                    </div>
                                )}
                            </div>
                        </div>
                    </KitSection>

                    <StaffKitSection />
                    <ReverbSmokeTest />
                </main>

                <SiteFooter />
            </div>
        </>
    );
}
