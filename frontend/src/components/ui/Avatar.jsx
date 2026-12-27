import { fileUrl } from "../../api/client";

export default function Avatar({ user, className = "h-14 w-14 text-2xl" }) {
  return user.avatar_url ? (
    <img src={fileUrl(user.avatar_url)} alt={`${user.username} profile picture`} className={`shrink-0 rounded-full object-cover ${className}`} />
  ) : (
    <span aria-hidden="true" className={`flex shrink-0 items-center justify-center rounded-full bg-brand-600 font-extrabold text-white ${className}`}>
      {user.username.charAt(0).toUpperCase()}
    </span>
  );
}
