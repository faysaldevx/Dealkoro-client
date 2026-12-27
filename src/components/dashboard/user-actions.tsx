"use client";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api";
import type { AdminUser } from "./user-details";

export function UserActions({ user, onView, onChange }: { user: AdminUser; onView: () => void; onChange: () => void }) {
  const { run } = useAction();
  const setSeller = (approve: boolean) => run("seller", () => api.patch(`/users/${user._id}/seller-status`, { approve }), onChange);
  const isApproved = user.role === "seller" && user.sellerStatus === "approved";
  return (
    <div className="flex flex-wrap justify-end gap-2">
      <Button size="sm" variant="outline" onClick={onView}>View</Button>
      {user.role !== "admin" && (
        <>
          {isApproved ? (
            <ConfirmDialog
              trigger={<Button size="sm" variant="dangerOutline">Suspend seller</Button>}
              title={`Suspend ${user.name} as a seller?`} description="Their listings are hidden until you approve them again. They can still log in and buy." confirmLabel="Suspend seller"
              onConfirm={() => setSeller(false)}
            />
          ) : !user.isBanned && (
            <ConfirmDialog
              destructive={false} trigger={<Button size="sm">{user.role === "seller" ? "Approve seller" : "Make seller"}</Button>}
              title={user.role === "seller" ? `Approve ${user.name}?` : `Make ${user.name} a seller?`} description="They can create listings right away. Each listing still needs your approval." confirmLabel="Approve"
              onConfirm={() => setSeller(true)}
            />
          )}
          <ConfirmDialog
            destructive={!user.isBanned}
            trigger={<Button size="sm" variant={user.isBanned ? "outline" : "dangerOutline"}>{user.isBanned ? "Unban" : "Ban"}</Button>}
            title={user.isBanned ? `Unban ${user.name}?` : `Ban ${user.name}?`}
            description={user.isBanned ? "They can log in and use Bechedaw again." : "They lose access immediately and their listings are hidden. You can undo this later."}
            confirmLabel={user.isBanned ? "Unban user" : "Ban user"}
            onConfirm={() => run("ban", () => api.patch(`/users/${user._id}/ban`, { isBanned: !user.isBanned }), onChange)}
          />
        </>
      )}
    </div>
  );
}
