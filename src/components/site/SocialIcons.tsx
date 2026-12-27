/** Instagram and WhatsApp icons from the site settings, side by side. Nothing shows for an empty link. */
export default function SocialIcons({
  instagram,
  whatsapp,
  className = "",
  size = 22
}: {
  instagram?: string;
  whatsapp?: string;
  className?: string;
  size?: number;
}) {
  if (!instagram && !whatsapp) return null;
  const link = "w-11 h-11 flex items-center justify-center hover:opacity-70";
  return (
    <div className={`flex items-center gap-1 ${className}`}>
      {instagram && (
        <a href={instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className={link}>
          <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4.2" />
            <circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
          </svg>
        </a>
      )}
      {whatsapp && (
        <a href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className={link}>
          <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.4 5 5.2-1.36A9.93 9.93 0 1 0 12.04 2Zm0 1.8a8.13 8.13 0 1 1-4.15 15.12l-.3-.18-3.08.8.82-3-.2-.31A8.12 8.12 0 0 1 12.04 3.8Zm-3.1 3.95c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49 2.48 1.07 2.98.86 3.52.81.54-.05 1.74-.71 1.98-1.4.25-.69.25-1.28.17-1.4-.07-.13-.27-.2-.57-.35-.3-.15-1.74-.86-2.01-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.05-.17-.3-.02-.46.13-.6.13-.14.3-.35.44-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.66-1.6-.92-2.18-.23-.54-.47-.55-.67-.56h-.57Z" />
          </svg>
        </a>
      )}
    </div>
  );
}
