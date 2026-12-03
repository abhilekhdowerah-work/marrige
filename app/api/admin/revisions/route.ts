import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/cms/auth";
import { cmsRequest, cmsSelect } from "@/lib/cms/supabase";
export const dynamic="force-dynamic";
export async function GET(){
  if(!await requireAdminApi())return NextResponse.json({error:"UNAUTHORIZED"},{status:401});
  try{const data=await cmsRequest<Array<Record<string,unknown>>>(cmsSelect("cms_content_revisions","select=id,entity_type,entity_id,revision_number,change_summary,created_by,created_at,published_at,snapshot&order=created_at.desc&limit=100"));return NextResponse.json({data},{headers:{"Cache-Control":"no-store"}});}
  catch{return NextResponse.json({error:"REVISION_READ_FAILED"},{status:502});}
}
