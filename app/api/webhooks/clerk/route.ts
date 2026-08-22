import { verifyWebhook } from "@clerk/nextjs/webhooks";
import { Prisma,WebhookStatus } from "@prisma/client";
import type { NextRequest } from "next/server";
import { handleApi } from "@/lib/api/response";
import { db } from "@/lib/db";

export async function POST(request:NextRequest){
  return handleApi(async()=>{
    const event=await verifyWebhook(request);
    const eventId=request.headers.get("svix-id")??crypto.randomUUID();
    try{
      await db.webhookEvent.create({data:{provider:"clerk",eventId,eventType:event.type,payloadHash:eventId,payload:event as unknown as Prisma.InputJsonObject,status:WebhookStatus.PROCESSING}});
    }catch(error){
      if(error instanceof Prisma.PrismaClientKnownRequestError&&error.code==="P2002")return{received:true,duplicate:true};
      throw error;
    }
    if(event.type==="user.created"||event.type==="user.updated"){
      const primary=event.data.email_addresses?.find(address=>address.id===event.data.primary_email_address_id)?.email_address??event.data.email_addresses?.[0]?.email_address;
      const phone=event.data.phone_numbers?.find(number=>number.id===event.data.primary_phone_number_id)?.phone_number??event.data.phone_numbers?.[0]?.phone_number;
      const name=[event.data.first_name,event.data.last_name].filter(Boolean).join(" ")||null;
      await db.user.upsert({where:{authProviderId:event.data.id},create:{authProviderId:event.data.id,email:primary,phone,name},update:{email:primary,phone,name,lastLoginAt:new Date()}});
    }else if(event.type==="user.deleted"&&event.data.id){
      await db.user.updateMany({where:{authProviderId:event.data.id},data:{status:"DELETED",deletedAt:new Date(),email:null,phone:null,name:null}});
    }
    await db.webhookEvent.update({where:{provider_eventId:{provider:"clerk",eventId}},data:{status:WebhookStatus.PROCESSED,processedAt:new Date()}});
    return{received:true,duplicate:false};
  });
}
