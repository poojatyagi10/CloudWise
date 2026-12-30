 "use client";
import { useState } from "react";
import Shell from "@/components/Shell";
import PageHeader from "@/components/PageHeader";
import { useWorkload } from "@/components/WorkloadProvider";
import type { Workload } from "@/lib/types";
import { TrafficChart } from "@/components/Chart";
import ScenarioActions from "@/components/ScenarioActions";
export default function WorkloadPage(){
 const {workload,setWorkload}=useWorkload(); const [draft,setDraft]=useState<Workload>(workload); const [message,setMessage]=useState("");
 function update<K extends keyof Workload>(k:K,v:Workload[K]){setDraft(old=>({...old,[k]:v}));}
 function save(e:React.FormEvent){e.preventDefault();if(draft.traffic.length!==24||draft.traffic.some(v=>!Number.isFinite(v)||v<0)){setMessage("Please enter exactly 24 non-negative traffic values.");return;}if(!Number.isInteger(draft.users)||draft.users<1){setMessage("Users must be at least 1.");return;}setWorkload(draft);setMessage("Workload saved successfully. Dashboard and analysis pages are updated.");}
 return <Shell><PageHeader title="Workload configuration" subtitle="Set your application requirements and hourly traffic pattern."/><form className="panel" onSubmit={save}><h2 className="section-title">Application requirements</h2><div className="form-grid">
 <label className="field full">Workload name<input required value={draft.name} onChange={e=>update("name",e.target.value)}/></label>
 <label className="field">Number of users<input type="number" min="1" required value={draft.users} onChange={e=>update("users",Number(e.target.value))}/></label>
 <label className="field">Storage required (GB)<input type="number" min="0" required value={draft.storage} onChange={e=>update("storage",Number(e.target.value))}/></label>
 <label className="field">Data transfer out (GB)<input type="number" min="0" required value={draft.transfer} onChange={e=>update("transfer",Number(e.target.value))}/></label>
 <label className="field">OS-level control required?<select value={draft.os} onChange={e=>update("os",e.target.value as "Yes"|"No")}><option>No</option><option>Yes</option></select></label>
 <label className="field full">Must data stay on campus?<select value={draft.campus} onChange={e=>update("campus",e.target.value as "Yes"|"No")}><option>No</option><option>Yes</option></select></label>
 </div><div style={{marginTop:24}}><h2 className="section-title">24-hour traffic curve</h2><p className="muted">Requests per second for hours 0–23. Use exactly 24 comma-separated values.</p><textarea rows={3} value={draft.traffic.join(",")} onChange={e=>update("traffic",e.target.value.split(",").map(v=>v.trim()===""?NaN:Number(v.trim())))}/><div className="hint">{draft.traffic.length} / 24 values</div><TrafficChart traffic={draft.traffic.length===24?draft.traffic:workload.traffic}/></div>
 <div className="notice">System parameters: 70% target utilisation · minimum 1 instance · 1-hour scale-up delay. These values are fixed by the assessment.</div>
 <div className="actions"><button className="btn" type="submit">Save workload details</button><button className="btn secondary" type="button" onClick={()=>{setDraft(workload);setMessage("Changes reset.");}}>Reset changes</button></div>{message&&<p className="message">{message}</p>}</form><div className="panel" style={{marginTop:18}}><h2 className="section-title">Save this workload as a scenario</h2><p className="muted">Cloud scenario saving requires Supabase environment variables and the SQL table setup in README.</p><ScenarioActions workload={draft}/></div></Shell>;
}
