"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import Shell from "@/components/Shell";
import PageHeader from "@/components/PageHeader";
import { useWorkload } from "@/components/WorkloadProvider";
import { getAnalysis } from "@/lib/analysis";
import { Users, Database, Activity, Bookmark, ArrowRight } from "lucide-react";
export default function Dashboard(){
 const {workload}=useWorkload(); const a=getAnalysis(workload); const [count,setCount]=useState(0);
 useEffect(()=>{fetch("/api/scenarios").then(r=>r.ok?r.json():{scenarios:[]}).then(d=>setCount(d.scenarios?.length||0)).catch(()=>setCount(0))},[]);
 return <Shell><PageHeader title="Cloud workload overview" subtitle="Understand your workload, choose the right cloud model and estimate monthly costs."/>
 <div className="grid stats"><div className="card"><div className="stat-label">Total users</div><div className="stat-value">{workload.users.toLocaleString("en-IN")}</div><div className="stat-foot">Application users</div></div><div className="card"><div className="stat-label">Storage required</div><div className="stat-value">{workload.storage} GB</div><div className="stat-foot">Monthly storage</div></div><div className="card"><div className="stat-label">Peak traffic</div><div className="stat-value">{a.peak}</div><div className="stat-foot">Requests per second</div></div><div className="card"><div className="stat-label">Saved scenarios</div><div className="stat-value">{count}</div><div className="stat-foot">Cloud-stored configurations</div></div></div>
 <div className="grid two"><section className="panel"><h2 className="section-title">Your recommendation</h2><p className="muted">Based on the current workload configuration.</p><div className="grid three" style={{marginTop:18}}><div><span className="small">SERVICE MODEL</span><h2>{a.recommendation.service}</h2></div><div><span className="small">DEPLOYMENT</span><h2 style={{fontSize:17}}>{a.recommendation.deployment}</h2></div><div><span className="small">LOWEST ESTIMATE</span><h2 style={{color:"var(--green)"}}>₹{a.best.total.toLocaleString("en-IN")}</h2></div></div><div className="actions"><Link className="btn" href="/recommendations">View recommendation <ArrowRight size={16}/></Link><Link className="btn secondary" href="/workload">Edit workload</Link></div></section>
 <section className="panel"><h2 className="section-title">Quick actions</h2><p className="muted">Explore the main assessment features.</p><div className="scenario-row"><span>Compare five cloud options</span><Link className="tag" href="/cost-comparison">Open</Link></div><div className="scenario-row"><span>Simulate 24-hour elasticity</span><Link className="tag" href="/elasticity-simulator">Open</Link></div><div className="scenario-row"><span>Review decision rules</span><Link className="tag" href="/how-we-decide">Open</Link></div></section></div>
 <section className="panel" style={{marginTop:18}}><h2 className="section-title">Current workload profile</h2><div className="grid three" style={{marginTop:12}}><div><span className="small">Workload name</span><h3>{workload.name}</h3></div><div><span className="small">OS-level control</span><h3>{workload.os}</h3></div><div><span className="small">Campus-only data</span><h3>{workload.campus}</h3></div></div><p className="muted">All costs shown are simulated using the fictional ABES Cloud rate card. No real cloud provider is billed.</p></section>
 </Shell>
}
