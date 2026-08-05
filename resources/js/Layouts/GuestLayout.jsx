import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';

export default function GuestLayout({ children }) {
    return (
        <div className="flex min-h-screen flex-col items-center bg-gray-100 pt-6 sm:justify-center sm:pt-0">
            <div className="flex flex-col items-center">
                <Link href="/">
                    <ApplicationLogo className="h-20 w-20" />
                </Link>
                <h1 className="mt-4 text-center text-xl font-bold uppercase tracking-wide text-gray-800">
                    Hôpital Philippe Maguilène Senghor
                </h1>
                <p className="text-center text-sm text-gray-500">Dakar, Sénégal</p>
            </div>

            <div className="mt-6 w-full overflow-hidden bg-white px-6 py-4 shadow-md sm:max-w-md sm:rounded-lg">
                {children}
            </div>
        </div>
    );
}
