"use client";
import { requestConfirm } from "@/lib/action-dialog";

import { LoadingIcon } from "@/components/ui/loading-indicator";
import { clientId } from "@/lib/client-id";
import { readTutorSourceFile } from "@/lib/tutor-source-file";
import {ContentSkeleton} from "@/components/ui/content-skeleton";
import {useEffect,useRef,useState} from "react";
import {useQuery,useQueryClient} from "@tanstack/react-query";
import {tutor,type TutorCitation} from "@/services/tutor";
import {materialService} from "@/services/materials";
import {examError} from "@/services/exams";
import {useAuthStore} from "@/store/auth-store";
const btn="rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-secondary disabled:opacity-50";
const field="mt-1 w-full rounded-xl border border-border bg-card px-3 py-2 text-sm";
export function AITutor({classroomId,canManage}:{classroomId:string;canManage:boolean}){
 const user=useAuthStore(s=>s.user);const client=useQueryClient();const [question,setQuestion]=useState("");const [selected,setSelected]=useState<string[]>([]);const [busy,setBusy]=useState(false);const [error,setError]=useState("");const request=useRef<string|null>(null);
 const historyKey=["tutor-history",classroomId,user?.id];
 const composer=useRef<HTMLFormElement>(null);
 const followLatest=useRef(false);
 const history=useQuery({queryKey:historyKey,queryFn:()=>tutor.history(classroomId),refetchInterval:30000});const sources=useQuery({queryKey:["tutor-sources",classroomId],queryFn:()=>tutor.sources(classroomId)});
 const materials=useQuery({queryKey:["materials",classroomId],queryFn:()=>materialService.list(classroomId)});
 useEffect(()=>{
   if (!followLatest.current) return;
   composer.current?.scrollIntoView({block:"end"});
   if (!busy) followLatest.current=false;
 },[busy]);
 async function ask(e:React.FormEvent){
   e.preventDefault();
   if (busy) return;
   followLatest.current=true;
   setBusy(true);
   setError("");
   request.current??=clientId();
   try{
     const answer=await tutor.ask(classroomId,question,request.current,selected);
     await client.cancelQueries({queryKey:historyKey,exact:true});
     client.setQueryData<Awaited<ReturnType<typeof tutor.history>>>(historyKey,current=>current&&({
       ...current,
       messages:[{...answer,question},...current.messages.filter(message=>message.id!==answer.id)].slice(0,20),
     }));
     request.current=null;
     setQuestion("");
   }catch(err){
     setError(examError(err));
     if((err as {response?:{status?:number}})?.response?.status) request.current=null;
   }finally{setBusy(false)}
 }
 async function download(c:TutorCitation){const material=materials.data?.find(m=>m.id===c.material_id);if(!material)return;try{await materialService.download(classroomId,material.id,material.file_name)}catch(err){setError(examError(err))}}
 return <section className="space-y-5 rounded-2xl border border-border bg-card p-5"><div><h2 className="text-xl font-bold">Class AI tutor</h2><p className="mt-1 text-sm text-muted-foreground">Based on class sources. Check answers before using them.</p></div>
 {canManage&&<TutorSources classroomId={classroomId}/>}
 {history.isPending&&<ContentSkeleton rows={1}/>}{(history.isError||sources.isError)&&<p role="alert" className="text-sm text-destructive">{examError(history.error||sources.error)}</p>}
 {history.data?.blocked&&<p role="status" className="rounded-xl bg-secondary p-4 text-sm">Tutor is unavailable while your exam is in progress.</p>}{history.data&&!history.data.configured&&<p role="status" className="rounded-xl bg-secondary p-4 text-sm">Tutor is awaiting activation by your administrator.</p>}
 {!history.data?.blocked&&<>
 <div className="space-y-4" aria-live="polite">{[...(history.data?.messages??[])].reverse().map(m=><article className="space-y-3 rounded-xl border border-border p-4" key={m.id}><div className="rounded-lg bg-secondary p-3"><p className="text-xs font-semibold text-muted-foreground">YOU</p><p className="mt-1 whitespace-pre-wrap text-sm">{m.question}</p></div><div><p className="text-xs font-semibold text-muted-foreground">TUTOR</p><p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7">{m.answer}</p></div>{m.citations.length>0&&<div className="flex flex-wrap gap-2">{m.citations.map(c=><details key={c.id} className="max-w-lg rounded-lg bg-secondary p-2 text-xs"><summary className="cursor-pointer font-semibold">Source: {c.title}</summary>{c.excerpt&&<p className="mt-2 whitespace-pre-wrap">{c.excerpt}</p>}{c.material_id&&<button className="mt-2 underline" onClick={()=>void download(c)}>Download source material</button>}</details>)}</div>}</article>)}</div>
 {error&&<p role="alert" className="text-sm text-destructive">{error}</p>}
 <details className="rounded-xl border border-border p-3"><summary className="cursor-pointer text-sm font-semibold">Sources {selected.length?`· ${selected.length} selected`:'· automatic selection'}</summary><div className="mt-3 space-y-2">{sources.data?.map(s=><label className="flex items-center gap-2 text-sm" key={s.id}><input type="checkbox" checked={selected.includes(s.id)} disabled={busy||(!selected.includes(s.id)&&selected.length>=6)} onChange={e=>setSelected(current=>e.target.checked?[...current,s.id]:current.filter(id=>id!==s.id))}/>{s.title} <span className="text-xs text-muted-foreground">{s.kind}</span></label>)}{sources.data?.length===0&&<p className="text-sm text-muted-foreground">Your teacher has not added tutor sources yet.</p>}</div></details>
 <form ref={composer} onSubmit={e=>void ask(e)} className="space-y-3"><label className="block text-sm font-semibold">Your question<textarea required minLength={3} maxLength={4000} rows={3} className={field} value={question} disabled={busy||!history.data?.configured||history.data?.blocked} onChange={e=>{setQuestion(e.target.value);request.current=null}} placeholder="Ask about your class materials"/></label><div className="flex flex-wrap items-center justify-between gap-3"><p className="max-w-xl text-xs text-muted-foreground">Your question and selected class sources are sent to OpenAI. Your history is private to your account. Maximum 30 questions per hour.</p><button className={btn} disabled={busy||history.isError||!history.data?.configured||!sources.data?.length||question.trim().length<3}>{(busy) && <LoadingIcon size={16}/>} {busy?'Preparing answer…':'Ask tutor'}</button></div></form></>}
 </section>;
}
function TutorSources({classroomId}:{classroomId:string}){
 const client=useQueryClient();const [title,setTitle]=useState("");const [content,setContent]=useState("");const [materialId,setMaterialId]=useState("");const [busy,setBusy]=useState(false);const [notice,setNotice]=useState("");const list=useQuery({queryKey:["tutor-sources",classroomId],queryFn:()=>tutor.sources(classroomId)});const materials=useQuery({queryKey:["materials",classroomId],queryFn:()=>materialService.list(classroomId)});
 const [uploadNotice,setUploadNotice]=useState("");
 async function perform(fn:()=>Promise<unknown>,report=setNotice){setBusy(true);report("");try{await fn();await client.invalidateQueries({queryKey:["tutor-sources",classroomId]});report("Sources updated")}catch(err){report(examError(err))}finally{setBusy(false)}}
 return <details className="rounded-xl border border-border bg-secondary p-4"><summary className="cursor-pointer font-semibold">Manage tutor sources</summary><div className="mt-4 space-y-4"><form onSubmit={e=>{e.preventDefault();void perform(async()=>{await tutor.addSource(classroomId,{title,content});setTitle("");setContent("")})}} className="space-y-2"><label className="block text-sm">Source title<input className={field} required minLength={3} maxLength={200} value={title} onChange={e=>setTitle(e.target.value)}/></label><label className="block text-sm">Source text<textarea className={field} required minLength={20} maxLength={60000} rows={4} value={content} onChange={e=>setContent(e.target.value)}/></label><button className={btn} disabled={busy}>Add text source</button></form>
 <form className="space-y-2 border-t border-border pt-3" onSubmit={e=>{
   e.preventDefault();
   const form=e.currentTarget;
   const file=new FormData(form).get("source");
   if (busy || !(file instanceof File) || !file.name) return;
   void perform(async()=>{
     const source=await readTutorSourceFile(file);
     await tutor.addSource(classroomId,source);
     form.reset();
   },setUploadNotice);
 }}>
   <label className="block text-sm">Upload tutor source<input name="source" type="file" accept=".pdf,.txt,.md" required disabled={busy} onChange={()=>setUploadNotice("")} className={field}/></label>
   <p className="text-xs text-muted-foreground">Selectable-text PDF up to 8 MB and 20 pages. TXT and Markdown up to 60 KB.</p>
   <button className={btn} disabled={busy}>Add file source</button>
   {uploadNotice&&<p role="status" className="text-sm">{uploadNotice}</p>}
 </form>
 <div className="border-t border-border pt-3"><label className="text-sm">Or use class material<select className={field} value={materialId} onChange={e=>setMaterialId(e.target.value)}><option value="">Select PDF, TXT or Markdown</option>{materials.data?.filter(m=>/\.(pdf|txt|md)$/i.test(m.file_name)).map(m=><option key={m.id} value={m.id}>{m.title}</option>)}</select></label><button className={`${btn} mt-2`} disabled={busy||!materialId} onClick={()=>void perform(()=>tutor.addSource(classroomId,{material_id:materialId}))}>Add material source</button><p className="mt-2 text-xs text-muted-foreground">PDFs up to 8 MB. Up to two selected PDFs are provided per question.</p></div>
 {list.data?.map(s=><div key={s.id} className="flex items-center justify-between gap-3 text-sm"><span>{s.title} · {s.kind}</span><button className={btn} disabled={busy} onClick={async()=>{if(await requestConfirm("Remove this tutor source?",{title:"Remove tutor source",confirmLabel:"Remove source",destructive:true}))void perform(()=>tutor.removeSource(classroomId,s.id))}}>Remove</button></div>)}{notice&&<p role="status" className="text-sm">{notice}</p>}</div></details>;
}
