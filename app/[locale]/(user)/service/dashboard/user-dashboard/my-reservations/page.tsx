import { redirect } from 'next/navigation';

export default function ReservationsPage() {
    redirect('/service/dashboard/user-dashboard/my-reservations/confirmed');
}
