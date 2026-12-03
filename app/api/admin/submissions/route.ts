import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/cms/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const allowedType = z.enum(["rsvp","guestbook"]);
const allowedStatus = z.enum(["pending","approved","rejected"]);

function config() {
  const url=process.env.SUPABASE_URL?.replace(/\/$/,"");
  const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url&&key?{url,key}:null;
}
function headers(key:string,prefer?:string) {
  return {apikey:key,Authorization:`Bearer ${key}`,"Content-Type":"application/json",...(prefer?{Prefer:prefer}:{})};
}
async function admin() { return requireAdminApi(); }

export async function GET(request:Request) {
  if(!await admin()) return NextResponse.json({error:"UNAUTHORIZED"},{status:401});
  const cfg=config(); if(!cfg) return NextResponse.json({error:"SUBMISSIONS_NOT_CONFIGURED"},{status:503});
  const params=new URL(request.url).searchParams;
  const type=allowedType.safeParse(params.get("type")??"rsvp");
  const status=params.get("status")??"all";
  if(!type.success || (type.data==="guestbook" && status!=="all" && !allowedStatus.safeParse(status).success)) return NextResponse.json({error:"INVALID_FILTER"},{status:400});
  const query=new URLSearchParams({select:"id,type,name,email,phone,attendance,attendees,dietary,message,moderation_status,created_at",type:`eq.${type.data}`,order:"created_at.desc",limit:"500"});
  if(type.data==="guestbook"&&status!=="all") query.set("moderation_status",`eq.${status}`);
  try {
    const response=await fetch(`${cfg.url}/rest/v1/wedding_submissions?${query}`,{headers:headers(cfg.key),cache:"no-store"});
    if(!response.ok) throw new Error("Unable to read submissions");
    return NextResponse.json({data:await response.json()},{headers:{"Cache-Control":"no-store"}});
  } catch { return NextResponse.json({error:"SUBMISSIONS_READ_FAILED"},{status:502}); }
}
export async function PATCH(request:Request) {
  const origin=request.headers.get("origin"),host=request.headers.get("x-forwarded-host")??request.headers.get("host");
  if(origin&&host&&new URL(origin).host!==host) return NextResponse.json({error:"INVALID_ORIGIN"},{status:403});
  if(!await admin()) return NextResponse.json({error:"UNAUTHORIZED"},{status:401});
  const parsed=z.object({id:z.uuid(),moderation_status:allowedStatus}).strict().safeParse(await request.json().catch(()=>null));
  if(!parsed.success) return NextResponse.json({error:"INVALID_MODERATION_REQUEST"},{status:400});
  const cfg=config(); if(!cfg) return NextResponse.json({error:"SUBMISSIONS_NOT_CONFIGURED"},{status:503});
  try {
    const response=await fetch(`${cfg.url}/rest/v1/wedding_submissions?id=eq.${parsed.data.id}&type=eq.guestbook`,{method:"PATCH",headers:headers(cfg.key,"return=representation"),body:JSON.stringify({moderation_status:parsed.data.moderation_status})});
    if(!response.ok) throw new Error("Unable to moderate message");
    const rows=await response.json() as unknown[];
    if(!rows.length) return NextResponse.json({error:"NOT_FOUND"},{status:404});
    return NextResponse.json({data:rows[0]},{headers:{"Cache-Control":"no-store"}});
  } catch { return NextResponse.json({error:"MODERATION_FAILED"},{status:502}); }
}
export async function DELETE(request:Request) {
  const origin=request.headers.get("origin"),host=request.headers.get("x-forwarded-host")??request.headers.get("host");
  if(origin&&host&&new URL(origin).host!==host) return NextResponse.json({error:"INVALID_ORIGIN"},{status:403});
  if(!await admin()) return NextResponse.json({error:"UNAUTHORIZED"},{status:401});
  const id=z.uuid().safeParse(new URL(request.url).searchParams.get("id"));
  if(!id.success) return NextResponse.json({error:"INVALID_ID"},{status:400});
  const cfg=config(); if(!cfg) return NextResponse.json({error:"SUBMISSIONS_NOT_CONFIGURED"},{status:503});
  try {
    const response=await fetch(`${cfg.url}/rest/v1/wedding_submissions?id=eq.${id.data}&type=eq.guestbook`,{method:"DELETE",headers:headers(cfg.key,"return=minimal")});
    if(!response.ok) throw new Error("Unable to delete message");
    return NextResponse.json({ok:true});
  } catch { return NextResponse.json({error:"DELETE_FAILED"},{status:502}); }
}
