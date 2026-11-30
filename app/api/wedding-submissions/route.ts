import { NextResponse } from "next/server";
import { z } from "zod";

const rsvpSchema=z.object({type:z.literal("rsvp"),name:z.string().trim().min(2).max(80),email:z.email(),phone:z.string().trim().min(7).max(20).regex(/^[+0-9() -]+$/),attendance:z.enum(["yes","no"]),attendees:z.coerce.number().int().min(1).max(6),dietary:z.enum(["none","vegetarian","vegan","other"]),message:z.string().max(1000).optional().default("")});
const guestbookSchema=z.object({type:z.literal("guestbook"),name:z.string().trim().min(2).max(80),message:z.string().trim().min(2).max(500)});
type StoredEntry={id:string;type:"rsvp"|"guestbook";createdAt:string;data:unknown};
const store=globalThis as typeof globalThis & {__weddingSubmissions?:StoredEntry[]};
store.__weddingSubmissions??=[];

export async function GET(){
 const entries=(store.__weddingSubmissions??[]).filter(entry=>entry.type==="guestbook").map(entry=>{
  const data=entry.data as {name:string;message:string};
  return {id:entry.id,name:data.name,message:data.message,createdAt:entry.createdAt};
 });
 return NextResponse.json({entries,storage:"ephemeral-memory"});
}
export async function POST(request:Request){
 try{
  const body=await request.json();
  const parsed=body?.type==="rsvp"?rsvpSchema.safeParse(body):guestbookSchema.safeParse(body);
  if(!parsed.success)return NextResponse.json({error:"INVALID_SUBMISSION"},{status:400});
  const entry:StoredEntry={id:crypto.randomUUID(),type:parsed.data.type,createdAt:new Date().toISOString(),data:parsed.data};
  store.__weddingSubmissions!.push(entry);
  return NextResponse.json({ok:true,id:entry.id,storage:"ephemeral-memory"},{status:201});
 }catch{return NextResponse.json({error:"INVALID_SUBMISSION"},{status:400});}
}
