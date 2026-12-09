// Foto de perfil con el aro granate; si no hay foto, el icono del esmalte sobre rosa.
// La usan el perfil propio (/perfil) y el público (/manicurista/:id)
const ProfileAvatar = ({ profile, size = "size-28" }) => (
  <span className={`${size} shrink-0 overflow-hidden rounded-full border-4 border-maroon bg-blush p-1`}>
    {profile.photo_url ? (
      <img src={profile.photo_url} alt="" className="size-full rounded-full object-cover" />
    ) : (
      <span className="flex size-full items-center justify-center rounded-full text-maroon">
        <PolishIcon />
      </span>
    )}
  </span>
);

// Frasco de esmalte
const PolishIcon = () => (
  <svg viewBox="0 0 24 24" className="size-1/2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="10" y="2" width="4" height="5" rx="1" />
    <path d="M8 10a2 2 0 0 1 2-3h4a2 2 0 0 1 2 3v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2z" />
    <path d="M8 14h8" />
  </svg>
);

export default ProfileAvatar;
