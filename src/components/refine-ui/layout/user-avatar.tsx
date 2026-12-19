import { useCurrentAdmin } from "@/app/admins/_components/admin-data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";

export function UserAvatar() {
  const { result: user } = useCurrentAdmin();
  if (!user) return <Skeleton className="size-10 rounded-full" />;

  const name = user.full_name || user.email;
  const parts = name.trim().split(/\s+/);
  const initials = parts[0].charAt(0) + (parts.length > 1 ? parts[parts.length - 1].charAt(0) : "");
  return (
    <Avatar className="size-10">
      {user.photo && <AvatarImage src={user.photo} alt="" className="object-cover" />}
      <AvatarFallback>{initials.toUpperCase()}</AvatarFallback>
    </Avatar>
  );
}
