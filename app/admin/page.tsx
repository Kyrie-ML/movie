import { AdminShell } from "@/components/admin-shell";
import { getActor } from "@/lib/auth/context";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const actor = await getActor();
  if (!actor) redirect("/login");
  const admin = await db.adminUser.findUnique({
    where: { authProviderId: actor.authProviderId },
    select: {
      active: true,
      role: { select: { name: true, permissions: { where: { permission: { code: "CONTENT_READ" } }, select: { permissionId: true } } } },
    },
  });
  if (!admin?.active || admin.role.permissions.length === 0) {
    return <main className="login-page"><section><p className="eyebrow">SkyBox Studio</p><h1>Access denied</h1><p>Your account does not have Studio permissions.</p></section></main>;
  }
  return <AdminShell />;
}
