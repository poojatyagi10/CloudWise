"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, SlidersHorizontal, Lightbulb, Calculator, Activity, Bookmark, GitBranch } from "lucide-react";

const items = [
  ["/", "Dashboard", LayoutDashboard],
  ["/workload", "Workload", SlidersHorizontal],
  ["/recommendations", "Recommendations", Lightbulb],
  ["/cost-comparison", "Cost Comparison", Calculator],
  ["/elasticity-simulator", "Elasticity Simulator", Activity],
  ["/saved-scenarios", "Saved Scenarios", Bookmark],
  ["/how-we-decide", "How We Decide", GitBranch]
] as const;

export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return <div className="shell"><aside className="sidebar"><div className="brand">Cloud<span>Wise</span>.</div><div className="nav-label">WORKSPACE</div>{items.map(([href,label,Icon])=><Link key={href} href={href} className={`nav ${path===href || (href!=="/" && path.startsWith(href)) ? "active":""}`}><Icon/>{label}</Link>)}<div className="nav-label" style={{marginTop:24}}>CIA ASSESSMENT · PROBLEM 2</div></aside><main className="main">{children}<footer className="footer">CloudWise © 2026 · ABES Cloud Computing CIA · Simulated pricing only</footer></main></div>;
}
