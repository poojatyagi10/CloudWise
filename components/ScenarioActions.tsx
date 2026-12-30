 "use client";
import { useState } from "react";
import type { Workload } from "@/lib/types";
export default function ScenarioActions({workload}:{workload:Workload}) {
 const [msg,setMsg]=useState(""); const [busy,setBusy]=useState(false);
 async function save(){setBusy(true);setMsg("");try{
   const res=await fetch("/api/scenarios",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(workload)});
   const data=await res.json();
   if(!res.ok) throw new Error(data.error||"Unable to save scenario");
   setMsg(`Saved! Share URL: ${window.location.origin}/scenario/${data.scenario.id}`);
 }catch(e){setMsg(e instanceof Error?e.message:"Save failed");}finally{setBusy(false)}}
 return <div className="actions"><button className="btn" onClick={save} disabled={busy}>{busy?"Saving…":"Save scenario to cloud database"}</button>{msg&&<div className={`message ${msg.startsWith("Saved")?"":"error"}`}>{msg}</div>}</div>;
}
