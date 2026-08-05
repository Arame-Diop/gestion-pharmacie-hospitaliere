export default function ApplicationLogo(props) {
    return (
        <svg {...props} viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <circle cx="100" cy="100" r="90" fill="none" stroke="#1e7a5e" strokeWidth="10" />
            <circle cx="100" cy="100" r="70" fill="#1e7a5e" />
            <rect x="86" y="52" width="28" height="96" rx="3" fill="#ffffff" />
            <rect x="52" y="86" width="96" height="28" rx="3" fill="#ffffff" />
        </svg>
    );
}
