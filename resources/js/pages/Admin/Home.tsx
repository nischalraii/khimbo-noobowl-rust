import { AdminLayout } from '../../components/AdminLayout';

export default function AdminHome() {
    return (
        <AdminLayout title="Today">
            <section className="rounded-[18px] border-2 border-card-border bg-white p-5 md:p-6">
                <p className="m-0 font-hand text-xl text-blue">Owner / Admin</p>
                <h2 className="mt-1 mb-0 font-display text-2xl font-black">Today</h2>
                <p className="mt-2 mb-0 max-w-[520px] text-[15px] leading-relaxed text-[#4A5568]">
                    Today's dashboard and admin tools will appear here.
                </p>
            </section>
        </AdminLayout>
    );
}
