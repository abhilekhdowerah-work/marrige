"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { RevisionManager } from "@/components/admin/revision-manager";
import { ChevronDown, Eye, LoaderCircle, Plus, RefreshCw, Save, Send, Trash2, Download } from "lucide-react";

type Row = Record<string, unknown> & { id?: string };
type Field = { key: string; label: string; kind?: "text" | "textarea" | "number" | "boolean" | "json" | "date"; required?: boolean; hint?: string };
type Module = { title: string; description: string; entity: string; fields: Field[]; titleKey: string; subtitleKey?: string; publish?: boolean };
const commonEnabled: Field = { key: "draft_is_enabled", label: "Visible on website", kind: "boolean" };
const modules: Record<string, Module> = {
  "website-content": { title: "Website content", description: "Edit page structure and the content configuration saved in your CMS draft.", entity: "pages", titleKey: "draft_slug", fields: [{key:"slug",label:"Page key",required:true},{key:"draft_slug",label:"Draft URL slug"},{key:"draft_sort_order",label:"Display order",kind:"number"},{...commonEnabled},{key:"draft_config",label:"Page content (JSON)",kind:"json"}], publish:true },
  events: { title: "Events & schedule", description: "Manage ceremony and celebration details. Each saved change stays in draft until published.", entity: "events", titleKey: "event_key", fields: [{key:"event_key",label:"Event key",required:true},{key:"draft_event_date",label:"Date and time (ISO)",kind:"text"},{key:"draft_timezone",label:"Time zone"},{key:"draft_venue",label:"Venue"},{key:"draft_address",label:"Address"},{key:"draft_map_url",label:"Map URL"},{key:"draft_sort_order",label:"Display order",kind:"number"},{...commonEnabled},{key:"draft_config",label:"Additional details, dress code and description (JSON)",kind:"json"}],publish:true },
  "our-story": { title: "Our story", description: "Create and arrange relationship milestones with multilingual copy in the translation modules.", entity: "story-milestones", titleKey: "id", fields: [{key:"draft_milestone_date",label:"Milestone date",kind:"date"},{key:"draft_image_asset_id",label:"Image asset ID"},{key:"draft_sort_order",label:"Display order",kind:"number"},{...commonEnabled},{key:"draft_config",label:"Milestone content (JSON)",kind:"json"}],publish:true },
  family: { title: "Family", description: "Manage family profiles, relationships and portrait references.", entity: "families", titleKey: "draft_name", fields: [{key:"side",label:"Initial family side",required:true},{key:"draft_side",label:"Draft family side"},{key:"draft_name",label:"Person or family name"},{key:"draft_relationship",label:"Relationship"},{key:"draft_image_asset_id",label:"Image asset ID"},{key:"draft_sort_order",label:"Display order",kind:"number"},{...commonEnabled}],publish:true },
  gallery: { title: "Gallery & media", description: "Manage legacy local photographs and new media library references. Existing /images/couple photos remain untouched.", entity: "gallery-items", titleKey: "draft_album", fields: [{key:"draft_legacy_image_path",label:"Existing image path"},{key:"draft_media_asset_id",label:"Uploaded media asset ID"},{key:"draft_album",label:"Album"},{key:"draft_sort_order",label:"Display order",kind:"number"},{...commonEnabled},{key:"draft_caption",label:"Captions by locale (JSON)",kind:"json"},{key:"draft_alt_text",label:"Alt text by locale (JSON)",kind:"json"}],publish:true },
  translations: { title: "Translations", description: "Edit locale-specific draft content. Locale codes: en (English), as (Assamese), sa (Sanskrit), hi (Hindi).", entity: "page-translations", titleKey: "locale", fields: [{key:"page_id",label:"Page record ID",required:true},{key:"locale",label:"Locale (en / as / sa / hi)",required:true},{key:"draft_content",label:"Translated content (JSON)",kind:"json"}],publish:true },
  themes: { title: "Themes & appearance", description: "Configure the five existing theme identifiers without replacing their visual implementations.", entity: "themes", titleKey: "theme_id", fields: [{key:"theme_id",label:"Theme ID",required:true},{key:"draft_is_enabled",label:"Available to visitors",kind:"boolean"},{key:"draft_is_default",label:"Default theme",kind:"boolean"},{key:"draft_config",label:"Theme configuration (JSON)",kind:"json"}],publish:true },
  games: { title: "Mini games", description: "Control availability and ordering for existing game IDs. Game mechanics and progress remain in the existing game components.", entity: "games", titleKey: "game_id", fields: [{key:"game_id",label:"Game ID",required:true},{key:"draft_is_enabled",label:"Enabled",kind:"boolean"},{key:"draft_sort_order",label:"Display order",kind:"number"},{key:"draft_config",label:"Game title and settings (JSON)",kind:"json"}],publish:true },
  settings: { title: "Wedding settings", description: "Store structured wedding configuration as draft JSON values, with per-locale overrides in setting translations.", entity: "settings", titleKey: "setting_key", fields: [{key:"setting_key",label:"Setting key",required:true},{key:"draft_value",label:"Draft setting value (JSON)",kind:"json"}],publish:true },
  revisions: { title: "Revision history", description: "Browse snapshots generated by draft saves and publishing operations.", entity: "revisions", titleKey: "entity_type", fields: [] },
  submissions: { title: "RSVP & guestbook", description: "Guest submissions are private. This module displays data returned by the administrator-only endpoint.", entity: "submissions", titleKey: "name", fields: [] },
  settingsAdmin: { title: "CMS settings", description: "Single-administrator configuration and operational status.", entity: "publishing", titleKey: "published_at", fields: [] }
};
const locales = ["en","as","sa","hi"];
const emptyValue = (field: Field) => field.kind === "boolean" ? false : field.kind === "json" ? "{}" : field.kind === "number" ? 0 : "";

export function CmsWorkspace({ section }: { section: string }) {
  const cmsModule = modules[section] ?? modules["website-content"];
  const [rows,setRows] = useState<Row[]>([]);
  const [selected,setSelected] = useState<Row | null>(null);
  const [draft,setDraft] = useState<Row>({});
  const [loading,setLoading] = useState(true);
  const [saving,setSaving] = useState(false);
  const [publishing,setPublishing] = useState(false);
  const [error,setError] = useState("");
  const [notice,setNotice] = useState("");
  const [isNew,setIsNew] = useState(false);
  const [filter,setFilter] = useState("");
  const [dirty,setDirty] = useState(false);
  const [locale,setLocale] = useState("en");
  const [uploading,setUploading] = useState(false);
  const [mediaPreview,setMediaPreview] = useState("");


  const load = useCallback(async () => {
    try {
      const endpoint = cmsModule.entity === "submissions" ? "/api/admin/submissions" : cmsModule.entity === "publishing" ? "/api/admin/cms/publishing" : `/api/admin/cms/${cmsModule.entity}`;
      const response = await fetch(endpoint,{cache:"no-store"});
      const payload = await response.json();
      if(!response.ok) throw new Error(payload.message ?? payload.error ?? "Unable to load CMS data");
      const data = Array.isArray(payload.data) ? payload.data : payload.data ? [payload.data] : [];
      setRows(data); setSelected(data[0] ?? null); setDraft(data[0] ?? {});
    } catch(e) { setError(e instanceof Error ? e.message : "Unable to load data"); }
    finally { setLoading(false); }
  },[cmsModule.entity]);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(()=>{ void load(); },[load]);

  const visibleRows = useMemo(()=>rows.filter(row=>JSON.stringify(row).toLowerCase().includes(filter.toLowerCase())),[rows,filter]);
  function choose(row:Row) { if(dirty && !window.confirm("Discard unsaved changes?")) return; setSelected(row);setDraft(row);setDirty(false);setIsNew(false);setNotice(""); }
  function startNew() { if(dirty && !window.confirm("Discard unsaved changes?")) return; const value:Row={}; cmsModule.fields.forEach(f=>value[f.key]=emptyValue(f)); setSelected(null);setDraft(value);setDirty(true);setIsNew(true);setNotice(""); }
  function update(key:string,value:unknown) { setDraft(current=>({...current,[key]:value}));setDirty(true); }
  function parseDraft() {
    const result:Row={};
    for(const field of cmsModule.fields) {
      const value=draft[field.key];
      if(field.required && (value===undefined || value===null || value==="")) throw new Error(`${field.label} is required`);
      if(field.kind==="json" && typeof value==="string") { try { result[field.key]=JSON.parse(value); } catch { throw new Error(`${field.label} must be valid JSON`); } }
      else if(field.kind==="number") result[field.key]=value===""?0:Number(value);
      else if(field.kind==="boolean") result[field.key]=Boolean(value);
      else if(value==="") {
        const nullable = ["draft_event_date","draft_venue","draft_address","draft_map_url","draft_image_asset_id","draft_milestone_date","draft_media_asset_id","draft_legacy_image_path","draft_relationship","draft_name"];
        if (nullable.includes(field.key)) result[field.key]=null;
      } else result[field.key]=value;
    }
    if(!isNew) { for (const key of ["slug","event_key","side","page_id","locale","theme_id","game_id","setting_key"]) delete result[key]; }
    return result;
  }
  async function save() {
    setSaving(true);setError("");setNotice("");
    try {
      const body=parseDraft();
      const url=isNew? `/api/admin/cms/${cmsModule.entity}` : `/api/admin/cms/${cmsModule.entity}?id=${selected?.id}`;
      const response=await fetch(url,{method:isNew?"POST":"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(isNew?body:{id:selected?.id,data:body})});
      const payload=await response.json();
      if(!response.ok) throw new Error(payload.message??payload.error??"Save failed");
      setNotice("Draft saved successfully.");setDirty(false);setIsNew(false);
      await load();
      if(payload.data) {setSelected(payload.data);setDraft(payload.data);}
    } catch(e) {setError(e instanceof Error?e.message:"Save failed");}
    finally {setSaving(false);}
  }
  async function uploadMedia(file: File | undefined) {
    if (!file) return;
    setUploading(true); setError(""); setNotice("");
    try { const form = new FormData(); form.append("file", file); const response = await fetch("/api/admin/media", { method: "POST", body: form }); const payload = await response.json(); if (!response.ok) throw new Error(payload.error ?? "Upload failed"); update("draft_media_asset_id", payload.data?.id ?? ""); const preview = await fetch("/api/admin/media/" + payload.data.id + "/signed-url", { cache: "no-store" }); const previewData = await preview.json(); if (preview.ok) setMediaPreview(previewData.url); setNotice("Media uploaded. Save this gallery draft to attach it."); }
    catch (e) { setError(e instanceof Error ? e.message : "Upload failed"); }
    finally { setUploading(false); }
  }
  async function publish() {
    if(!selected?.id || !window.confirm("Publish this record? Its draft values will become visible as the published version.")) return;
    setPublishing(true);setError("");setNotice("");
    try { const response=await fetch(`/api/admin/cms/${cmsModule.entity}/${selected.id}/publish`,{method:"POST"});const payload=await response.json();if(!response.ok) throw new Error(payload.message??payload.error??"Publish failed");setNotice("Record published.");await load(); }
    catch(e){setError(e instanceof Error?e.message:"Publish failed");}
    finally{setPublishing(false);}
  }
  async function remove() {
    if(!selected?.id || !window.confirm("Delete this record? This cannot be undone.")) return;
    try {const response=await fetch(`/api/admin/cms/${cmsModule.entity}?id=${selected.id}`,{method:"DELETE"});const payload=await response.json();if(!response.ok)throw new Error(payload.message??payload.error??"Delete failed");setNotice("Record deleted.");setSelected(null);setDraft({});await load();}
    catch(e){setError(e instanceof Error?e.message:"Delete failed");}
  }

  if(cmsModule.entity==="submissions") return <div className="space-y-6"><Header title={cmsModule.title} description={cmsModule.description}/><SubmissionManager/></div>;
  if(cmsModule.entity==="revisions") return <div className="space-y-6"><Header title={cmsModule.title} description={cmsModule.description}/><RevisionManager/></div>;
  if(cmsModule.entity==="publishing") return <div className="space-y-6"><Header title={cmsModule.title} description={cmsModule.description}/><div className="rounded-xl border border-[#e8e6e0] bg-white p-6 text-sm text-[#657080]">Administrator access is controlled by <code>CMS_ADMIN_USER_ID</code>. Publication metadata is available in the Revision History cmsModule.</div></div>;

  return <div className="space-y-6">
    <Header title={cmsModule.title} description={cmsModule.description}/>
    <div className="grid gap-5 xl:grid-cols-[260px_minmax(340px,1fr)_minmax(280px,0.8fr)]">
      <aside className="rounded-xl border border-[#e8e6e0] bg-white p-4">
        <div className="flex items-center justify-between"><h3 className="text-sm font-semibold text-[#17263b]">Records <span className="ml-1 text-xs font-normal text-[#9b9ca0]">{rows.length}</span></h3><button onClick={startNew} className="inline-flex items-center gap-1 rounded-lg bg-[#17263b] px-2.5 py-2 text-xs font-medium text-white hover:bg-[#263b57]"><Plus size={14}/> Add</button></div>
        <input value={filter} onChange={e=>setFilter(e.target.value)} placeholder="Search records…" className="mt-4 w-full rounded-lg border border-[#e8e6e0] bg-[#fbfaf7] px-3 py-2 text-xs outline-none focus:border-[#b99a64]"/>
        <div className="mt-3 space-y-1">
          {loading ? <p className="p-4 text-xs text-[#9b9ca0]">Loading records…</p> : visibleRows.length ? visibleRows.map((row,i)=><button key={row.id??i} onClick={()=>choose(row)} className={`w-full rounded-lg px-3 py-3 text-left transition ${selected?.id===row.id?"bg-[#f2efe8]":"hover:bg-[#faf9f6]"}`}><p className="truncate text-xs font-semibold text-[#344052]">{String(row[cmsModule.titleKey]??row.id??"Untitled record")}</p><p className="mt-1 truncate text-[10px] text-[#9b9ca0]">{row.id??"Unsaved"}</p></button>) : <div className="rounded-lg border border-dashed border-[#e8e6e0] p-4 text-center text-xs text-[#92959a]">No records yet. Add the first one to begin.</div>}
        </div>
        <button onClick={()=>void load()} className="mt-4 inline-flex items-center gap-2 px-2 py-1 text-xs text-[#858992] hover:text-[#17263b]"><RefreshCw size={13}/> Refresh</button>
      </aside>
      <section className="rounded-xl border border-[#e8e6e0] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0eee9] pb-4"><div><p className="text-[10px] font-semibold uppercase tracking-[.15em] text-[#b08e57]">Draft editor</p><h3 className="mt-1 text-base font-semibold text-[#17263b]">{isNew?"New record":selected?"Edit record":"Select a record"}</h3></div><span className="rounded-full bg-[#f8f5ee] px-2.5 py-1 text-[10px] font-medium text-[#987b4d]">{dirty?"Unsaved changes":"Saved draft"}</span></div>
        {error&&<div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</div>}
        {notice&&<div role="status" className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700">{notice}</div>}
        {cmsModule.fields.length===0?<p className="py-8 text-sm text-[#90949a]">This module is read-only.</p>:(!selected&&!isNew)?<p className="py-10 text-center text-sm text-[#90949a]">Choose a record or create a new one.</p>:<div className="mt-5 space-y-4">
          {cmsModule.entity==="gallery-items"&&<div className="rounded-lg border border-dashed border-[#d9d2c5] bg-[#fbfaf7] p-4"><p className="text-xs font-semibold text-[#5e6875]">Upload a new image</p><p className="mt-1 text-[11px] text-[#999b9f]">JPEG, PNG, WebP or AVIF · up to 12 MB</p><input type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={uploading} onChange={e=>void uploadMedia(e.target.files?.[0])} className="mt-3 block w-full text-xs text-[#657080]"/>{uploading&&<p className="mt-2 text-xs text-[#8b744f]">Uploading image…</p>}{mediaPreview&&<div className="mt-3"><div className="h-36 rounded-lg border border-[#e8e6e0] bg-contain bg-center bg-no-repeat" style={{backgroundImage:"url("+mediaPreview+")"}}/><a href={mediaPreview} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs font-medium text-[#8e744a]">Open uploaded image</a></div>}</div>}
          {cmsModule.entity==="page-translations"&&<label className="block text-xs font-medium text-[#5e6875]">Language<select value={locale} onChange={e=>{setLocale(e.target.value);update("locale",e.target.value);}} className="mt-2 w-full rounded-lg border border-[#e8e6e0] bg-white px-3 py-2.5 text-sm">{locales.map(l=><option key={l} value={l}>{l.toUpperCase()}</option>)}</select></label>}
          {cmsModule.fields.map(field=><FieldControl key={field.key} field={field} value={draft[field.key]} onChange={value=>update(field.key,value)}/>)}
          <div className="flex flex-wrap gap-2 border-t border-[#f0eee9] pt-5"><button onClick={()=>void save()} disabled={saving||!dirty} className="inline-flex items-center gap-2 rounded-lg bg-[#17263b] px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-40">{saving?<LoaderCircle className="animate-spin" size={14}/>:<Save size={14}/>} Save draft</button>{cmsModule.publish&&selected?.id&&<button onClick={()=>void publish()} disabled={publishing||dirty} className="inline-flex items-center gap-2 rounded-lg border border-[#d9c9a8] bg-[#fbf8f1] px-4 py-2.5 text-xs font-semibold text-[#7b6238] disabled:opacity-40">{publishing?<LoaderCircle className="animate-spin" size={14}/>:<Send size={14}/>} Publish</button>}{selected?.id&&<button onClick={()=>void remove()} className="ml-auto inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"><Trash2 size={14}/> Delete</button>}</div>
        </div>}
      </section>
      <aside className="rounded-xl border border-[#e8e6e0] bg-white p-5">
        <div className="flex items-center gap-2 border-b border-[#f0eee9] pb-4"><Eye size={16} className="text-[#b08e57]"/><h3 className="text-sm font-semibold text-[#17263b]">Content preview</h3></div>
        <p className="mt-4 text-[10px] font-semibold uppercase tracking-[.15em] text-[#a0a0a0]">Draft data preview</p>
        <div className="mt-3 rounded-lg bg-[#f8f7f4] p-3"><pre className="max-h-[460px] overflow-auto whitespace-pre-wrap break-words text-[11px] leading-5 text-[#566170]">{JSON.stringify(draft,null,2)}</pre></div>
        <p className="mt-4 text-[11px] leading-5 text-[#9a9ca1]">This panel previews the saved content structure. The public website continues to use its current published components until the public CMS data adapter is connected.</p>
        <Link href="/en" target="_blank" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#8e744a]">Open live website <ChevronDown size={13} className="-rotate-90"/></Link>
      </aside>
    </div>
  </div>;
}

function Header({title,description}:{title:string;description:string}) {return <div><p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[#a8864e]">Marrige CMS · Content studio</p><h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#17263b]">{title}</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-[#7e848d]">{description}</p></div>;}
function FieldControl({field,value,onChange}:{field:Field;value:unknown;onChange:(value:unknown)=>void}) {
  const base="mt-2 w-full rounded-lg border border-[#e8e6e0] bg-white px-3 py-2.5 text-sm text-[#344052] outline-none focus:border-[#b99a64]";
  if(field.kind==="boolean") return <label className="flex items-center justify-between rounded-lg border border-[#efede8] px-3 py-3 text-xs font-medium text-[#596273]">{field.label}<input type="checkbox" checked={Boolean(value)} onChange={e=>onChange(e.target.checked)} className="h-4 w-4 accent-[#17263b]"/></label>;
  if(field.kind==="json") return <label className="block text-xs font-medium text-[#5e6875]">{field.label}<textarea rows={7} value={typeof value==="string"?value:JSON.stringify(value??{},null,2)} onChange={e=>onChange(e.target.value)} className={base+" font-mono text-[11px] leading-5"}/></label>;
  return <label className="block text-xs font-medium text-[#5e6875]">{field.label}{field.kind==="textarea"?<textarea rows={3} value={String(value??"")} onChange={e=>onChange(e.target.value)} className={base}/>:<input type={field.kind==="number"?"number":field.kind==="date"?"date":"text"} required={field.required} value={String(value??"")} onChange={e=>onChange(e.target.value)} className={base}/ >}{field.hint&&<span className="mt-1 block text-[10px] font-normal text-[#a0a0a0]">{field.hint}</span>}</label>;
}
function SubmissionManager(){
  const [items,setItems]=useState<Row[]>([]);const [query,setQuery]=useState("");const [status,setStatus]=useState("all");const [kind,setKind]=useState("rsvp");const [busy,setBusy]=useState(false);const [error,setError]=useState("");
  const load=useCallback(async()=>{try{const r=await fetch("/api/admin/submissions?type="+kind+"&status="+status,{cache:"no-store"});const j=await r.json();if(!r.ok)throw new Error(j.message??j.error??"Unable to load submissions");setItems(j.data??[]);}catch(e){setError(e instanceof Error?e.message:"Unable to load");}finally{setBusy(false);}},[kind,status]);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(()=>{void load();},[load]);
  async function moderate(id:string,next:string){const r=await fetch("/api/admin/submissions",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({id,moderation_status:next})});if(!r.ok){setError("Moderation action failed");return;}await load();}
  async function remove(id:string){if(!window.confirm("Permanently delete this guestbook message?"))return;const r=await fetch("/api/admin/submissions?id="+id,{method:"DELETE"});if(!r.ok){setError("Delete failed");return;}await load();}
  function exportCsv(){const columns=["name","email","phone","attendance","attendees","dietary","message","moderation_status","created_at"];const quote=(v:unknown)=>'"'+String(v??"").replaceAll('"','""')+'"';const csv=[columns.join(","),...filtered.map(row=>columns.map(key=>quote(row[key])).join(","))].join("\r\n");const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="marrige-"+kind+"-submissions.csv";a.click();URL.revokeObjectURL(url);}
  const filtered=items.filter(x=>JSON.stringify(x).toLowerCase().includes(query.toLowerCase()));
  return <div className="rounded-xl border border-[#e8e6e0] bg-white p-5"><div className="flex flex-wrap gap-3"><select value={kind} onChange={e=>setKind(e.target.value)} className="rounded-lg border border-[#e8e6e0] px-3 py-2 text-sm"><option value="rsvp">RSVP</option><option value="guestbook">Guestbook</option></select>{kind==="guestbook"&&<select value={status} onChange={e=>setStatus(e.target.value)} className="rounded-lg border border-[#e8e6e0] px-3 py-2 text-sm"><option value="all">All statuses</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select>}<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search guests…" className="min-w-48 flex-1 rounded-lg border border-[#e8e6e0] px-3 py-2 text-sm"/><button onClick={exportCsv} className="inline-flex items-center gap-2 rounded-lg border border-[#e8e6e0] px-3 py-2 text-xs font-medium text-[#596273]"><Download size={14}/> Export CSV</button></div>{error&&<p role="alert" className="mt-3 text-xs text-red-600">{error}</p>}{busy?<p className="py-10 text-center text-sm text-[#92959a]">Loading submissions…</p>:filtered.length===0?<p className="py-10 text-center text-sm text-[#92959a]">No submissions found.</p>:<div className="mt-4 divide-y divide-[#f0eee9]">{filtered.map(item=><article key={String(item.id)} className="flex flex-wrap items-center justify-between gap-4 py-4"><div className="min-w-0"><p className="text-sm font-semibold text-[#263244]">{String(item.name??"Guest")}</p><p className="mt-1 text-xs text-[#858b94]">{String(item.email??item.message??"")} · {String(item.created_at??"")}</p><p className="mt-1 text-[11px] text-[#9a9ca1]">Attendance: {String(item.attendance??"—")} · Guests: {String(item.attendees??"—")}</p></div>{kind==="guestbook"&&<div className="flex gap-2">{item.moderation_status!=="approved"&&<button onClick={()=>void moderate(String(item.id),"approved")} className="rounded-lg bg-[#eef5ee] px-3 py-2 text-xs font-medium text-[#426a49]">Approve</button>}{item.moderation_status!=="rejected"&&<button onClick={()=>void moderate(String(item.id),"rejected")} className="rounded-lg bg-[#fbefed] px-3 py-2 text-xs font-medium text-[#98574d]">Reject</button>}<button onClick={()=>void remove(String(item.id))} className="rounded-lg px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50">Delete</button></div>}</article>)}</div>}</div>;
}
