import type { Metadata } from "next";
import "./globals.css";
import Providers from "./providers";
export const metadata: Metadata = { title:"CloudWise | Cloud Cost & Service Advisor", description:"Cloud service recommendation, cost comparison and elasticity simulator for ABES Cloud Computing CIA." };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body><Providers>{children}</Providers></body></html>; }
