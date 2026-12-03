import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { requireAdminApi } from "@/lib/cms/auth";
import { createCmsRecord, listCmsRecords } from "@/lib/cms/services/content";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const cookieName = "marrige_cms_session";
const allowed = new Set(["image/jpeg","image/png","image/webp","image/avif"]);
function config(){const url=process.env.SUPABASE_URL?.replace(/\/$/,"");const key=process.env.SUPABASE_ANON_KEY;return url&&key?{url,key}:null;}
export async function GET(){
  const admin=await requireAdminApi();if(!admin)return NextResponse.json({error:"UNAUTHORIZED"},{status:401});
  try{return NextResponse.json({data:await listCmsRecords("media-assets",200)},{headers:{"Cache-Control":"no-store"}});}
  catch{return NextResponse.json({error:"MEDIA_READ_FAILED"},{status:502});}
}
export async function POST(request:Request){
  const origin=request.headers.get("origin"),host=request.headers.get("x-forwarded-host")??request.headers.get("host");
  if(origin&&host&&new URL(origin).host!==host)return NextResponse.json({error:"INVALID_ORIGIN"},{status:403});
  const admin=await requireAdminApi();if(!admin)return NextResponse.json({error:"UNAUTHORIZED"},{status:401});
  const cfg=config();if(!cfg)return NextResponse.json({error:"STORAGE_NOT_CONFIGURED"},{status:503});
  const form=await request.formData().catch(()=>null);const file=form?.get("file");
  if(!(file instanceof File))return NextResponse.json({error:"FILE_REQUIRED"},{status:400});
  if(!allowed.has(file.type)||file.size<1||file.size>12*1024*1024)return NextResponse.json({error:"INVALID_FILE_TYPE_OR_SIZE"},{status:400});
  const fileBytes = await file.arrayBuffer();
  const bytes = new Uint8Array(fileBytes);
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  const isWebp = String.fromCharCode(...bytes.slice(0,4)) === "RIFF" && String.fromCharCode(...bytes.slice(8,12)) === "WEBP";
  const isAvif = String.fromCharCode(...bytes.slice(4,12)).includes("ftypavif");
  if (!(file.type === "image/jpeg" && isJpeg) && !(file.type === "image/png" && isPng) && !(file.type === "image/webp" && isWebp) && !(file.type === "image/avif" && isAvif)) return NextResponse.json({error:"FILE_CONTENT_MISMATCH"},{status:400});
  const extension=({ "image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/avif":"avif"} as Record<string,string>)[file.type];
  const objectPath="uploads/"+crypto.randomUUID()+"."+extension;
  const token=(await cookies()).get(cookieName)?.value;
  if(!token)return NextResponse.json({error:"UNAUTHORIZED"},{status:401});
  try{
    const upload=await fetch(cfg.url+"/storage/v1/object/cms-media/"+objectPath,{method:"POST",headers:{apikey:cfg.key,Authorization:"Bearer "+token,"Content-Type":file.type,"x-upsert":"false"},body:fileBytes,cache:"no-store"});
    if(!upload.ok)return NextResponse.json({error:"STORAGE_UPLOAD_FAILED"},{status:502});
    const width:number|null=null,height:number|null=null;
    const metadata=await createCmsRecord("media-assets",{bucket:"cms-media",object_path:objectPath,title:file.name,alt_text:"",mime_type:file.type,byte_size:file.size,width,height,is_public:false},admin.id);
    return NextResponse.json({data:metadata[0]??null},{status:201,headers:{"Cache-Control":"no-store"}});
  }catch{
    await fetch(cfg.url+"/storage/v1/object/cms-media/"+objectPath,{method:"DELETE",headers:{apikey:cfg.key,Authorization:"Bearer "+token},cache:"no-store"}).catch(()=>null);
    return NextResponse.json({error:"MEDIA_METADATA_SAVE_FAILED"},{status:502});
  }
}
