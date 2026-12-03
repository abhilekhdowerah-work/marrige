import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/cms/auth";
import { CMS_ENTITIES, isWritableCmsEntity, updateCmsRecord } from "@/lib/cms/services/content";
import { cmsRequest, cmsSelect } from "@/lib/cms/supabase";
export const dynamic="force-dynamic";
type Context={params:Promise<{id:string}>};
export async function POST(request:Request,context:Context){
 const origin=request.headers.get("origin"),host=request.headers.get("x-forwarded-host")??request.headers.get("host");
 if(origin&&host&&new URL(origin).host!==host)return NextResponse.json({error:"INVALID_ORIGIN"},{status:403});
 const admin=await requireAdminApi();if(!admin)return NextResponse.json({error:"UNAUTHORIZED"},{status:401});
 const params=z.uuid().safeParse((await context.params).id);if(!params.success)return NextResponse.json({error:"INVALID_ID"},{status:400});
 try{
  const rows=await cmsRequest<Array<{entity_type:string;entity_id:string;snapshot:Record<string,unknown>}>>(cmsSelect("cms_content_revisions",`select=entity_type,entity_id,snapshot&id=eq.${params.data}&limit=1`));
  const revision=rows[0];if(!revision)return NextResponse.json({error:"NOT_FOUND"},{status:404});
  if(!isWritableCmsEntity(revision.entity_type))return NextResponse.json({error:"ENTITY_NOT_RESTORABLE"},{status:400});
  const allowed=CMS_ENTITIES[revision.entity_type].writable;
  const data:Record<string,unknown>={};
  for(const key of allowed)if(Object.prototype.hasOwnProperty.call(revision.snapshot,key))data[key]=revision.snapshot[key];
  if(!Object.keys(data).length)return NextResponse.json({error:"NO_DRAFT_FIELDS_IN_REVISION"},{status:400});
  const updated=await updateCmsRecord(revision.entity_type,revision.entity_id,data,admin.id);
  if(!updated.length)return NextResponse.json({error:"TARGET_NOT_FOUND"},{status:404});
  return NextResponse.json({data:updated[0]},{headers:{"Cache-Control":"no-store"}});
 }catch{return NextResponse.json({error:"REVISION_RESTORE_FAILED"},{status:502});}
}
