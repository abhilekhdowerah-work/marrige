import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { requireAdminApi } from "@/lib/cms/auth";
import { cmsRequest, cmsSelect } from "@/lib/cms/supabase";
export const dynamic="force-dynamic";
type Context={params:Promise<{id:string}>};
export async function GET(request:Request,context:Context){
 const admin=await requireAdminApi();if(!admin)return NextResponse.json({error:"UNAUTHORIZED"},{status:401});
 const id=z.uuid().safeParse((await context.params).id);if(!id.success)return NextResponse.json({error:"INVALID_ID"},{status:400});
 const url=process.env.SUPABASE_URL?.replace(/\/$/,"");const key=process.env.SUPABASE_ANON_KEY;const token=(await cookies()).get("marrige_cms_session")?.value;
 if(!url||!key||!token)return NextResponse.json({error:"STORAGE_NOT_CONFIGURED"},{status:503});
 try{
  const rows=await cmsRequest<Array<{object_path:string;bucket:string}>>(cmsSelect("cms_media_assets",`select=object_path,bucket&id=eq.${id.data}&limit=1`));
  const asset=rows[0];if(!asset)return NextResponse.json({error:"NOT_FOUND"},{status:404});
  const path=asset.object_path.split("/").map(encodeURIComponent).join("/");
  const response=await fetch(url+"/storage/v1/object/sign/"+asset.bucket+"/"+path,{method:"POST",headers:{apikey:key,Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({expiresIn:300}),cache:"no-store"});
  if(!response.ok)return NextResponse.json({error:"SIGNED_URL_FAILED"},{status:502});
  const data=await response.json() as {signedURL?:string;signedUrl?:string};
  const signed=data.signedURL??data.signedUrl;
  return signed?NextResponse.json({url:signed.startsWith("http")?signed:url+signed},{headers:{"Cache-Control":"no-store"}}):NextResponse.json({error:"SIGNED_URL_FAILED"},{status:502});
 }catch{return NextResponse.json({error:"SIGNED_URL_FAILED"},{status:502});}
}
