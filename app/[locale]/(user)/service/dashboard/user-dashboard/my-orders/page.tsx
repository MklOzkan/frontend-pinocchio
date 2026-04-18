import { redirect } from 'next/navigation';

export default async function MyOrdersPage({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    redirect(`/${locale}/service/dashboard/user-dashboard/my-orders/active-orders`);
}
