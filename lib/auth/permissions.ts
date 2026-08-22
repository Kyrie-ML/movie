import "server-only";
import type { PermissionCode } from "@prisma/client";
import { db } from "@/lib/db";
import { Errors } from "@/lib/api/errors";
import { requireActor } from "@/lib/auth/context";

export async function requirePermission(permission:PermissionCode){
  const actor=await requireActor();
  const admin=await db.adminUser.findUnique({where:{authProviderId:actor.authProviderId},select:{id:true,active:true,role:{select:{code:true,permissions:{where:{permission:{code:permission}},select:{permissionId:true}}}}}});
  if(!admin?.active||admin.role.permissions.length===0)throw Errors.forbidden();
  return {adminId:admin.id,role:admin.role.code};
}
