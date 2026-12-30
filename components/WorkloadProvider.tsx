 "use client";
import { createContext, useContext, useEffect, useState } from "react";
import { DEFAULT_WORKLOAD } from "@/lib/config";
import type { Workload } from "@/lib/types";
const Ctx=createContext<{workload:Workload;setWorkload:(w:Workload)=>void;ready:boolean}>({workload:DEFAULT_WORKLOAD as Workload,setWorkload:()=>{},ready:false});
export function WorkloadProvider({children}:{children:React.ReactNode}) {
 const [workload,setW]=useState<Workload>(DEFAULT_WORKLOAD as Workload); const [ready,setReady]=useState(false);
 useEffect(()=>{try{const raw=localStorage.getItem("cloudwise-workload");if(raw){const parsed=JSON.parse(raw);if(Array.isArray(parsed.traffic)&&parsed.traffic.length===24)setW(parsed)}}catch{}setReady(true)},[]);
 const setWorkload=(w:Workload)=>{setW(w);localStorage.setItem("cloudwise-workload",JSON.stringify(w));};
 return <Ctx.Provider value={{workload,setWorkload,ready}}>{children}</Ctx.Provider>;
}
export const useWorkload=()=>useContext(Ctx);
