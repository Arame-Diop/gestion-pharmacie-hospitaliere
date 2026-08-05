export default function LogoHopital() {
    return (
        <div className="flex items-center justify-center gap-4">
            <svg width="70" height="70" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                <circle cx="100" cy="100" r="90" fill="none" stroke="#1e7a5e" strokeWidth="8" />
                <circle cx="100" cy="100" r="72" fill="#1e7a5e" />
                <rect x="87" y="55" width="26" height="90" rx="3" fill="#ffffff" />
                <rect x="55" y="87" width="90" height="26" rx="3" fill="#ffffff" />
            </svg>
            <div className="text-left">
                <h1 className="text-xl font-bold uppercase tracking-wide text-gray-900">
                    Hôpital Philippe Maguilène Senghor
                </h1>
                <p className="text-sm text-gray-600">Dakar, Sénégal</p>
            </div>
        </div>
    );
}
