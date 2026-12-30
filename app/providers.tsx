 "use client";
import { WorkloadProvider } from "@/components/WorkloadProvider";
export default function Providers({children}:{children:React.ReactNode}) { return <WorkloadProvider>{children}</WorkloadProvider>; }
