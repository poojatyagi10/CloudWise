import { SYSTEM_CONFIG as C } from "./config";
import type { Workload } from "./types";

const money = (n: number) => Math.round(n * 100) / 100;
const ceil = (n: number) => Math.max(C.minimumInstances, Math.ceil(n));

export function validateWorkload(input: unknown): { ok: true; workload: Workload } | { ok: false; error: string } {
  if (!input || typeof input !== "object") return { ok: false, error: "Workload must be a JSON object." };
  const w = input as Record<string, unknown>;
  const traffic = Array.isArray(w.traffic) ? w.traffic.map(Number) : [];
  if (typeof w.name !== "string" || !w.name.trim()) return { ok: false, error: "Workload name is required." };
  const users = Number(w.users), storage = Number(w.storage), transfer = Number(w.transfer);
  if (!Number.isInteger(users) || users < 1) return { ok: false, error: "Users must be a positive whole number." };
  if (!Number.isFinite(storage) || storage < 0) return { ok: false, error: "Storage must be zero or more GB." };
  if (!Number.isFinite(transfer) || transfer < 0) return { ok: false, error: "Data transfer must be zero or more GB." };
  if (traffic.length !== 24 || traffic.some(v => !Number.isFinite(v) || v < 0)) return { ok: false, error: "Traffic must contain exactly 24 non-negative numbers." };
  return { ok: true, workload: { name: w.name.trim(), users, storage, transfer, os: w.os === "Yes" ? "Yes" : "No", campus: w.campus === "Yes" ? "Yes" : "No", traffic } };
}

export function getRecommendation(w: Workload) {
  let service: "IaaS" | "PaaS" | "SaaS" = "PaaS";
  const reasons: string[] = [];
  if (w.os === "Yes") {
    service = "IaaS";
    reasons.push("OS-level control is required, so virtual machines provide the needed control.");
  } else if (w.users >= 500 && w.traffic.some(v => v >= 100)) {
    service = "PaaS";
    reasons.push("The workload has a substantial user base and variable traffic; managed scaling reduces infrastructure administration.");
  } else {
    service = "SaaS";
    reasons.push("No OS-level control is needed and the workload can use a ready-to-use subscription model.");
  }
  const deployment = w.campus === "Yes" ? "Private Cloud" : "Public Cloud";
  reasons.push(w.campus === "Yes"
    ? "Data must stay on campus, so a private deployment is recommended."
    : "No campus-only data restriction was selected, so a public deployment is the economical default.");
  return { service, deployment, reasons };
}

function hourlyInstances(traffic: number, capacity: number) {
  return ceil(traffic / (capacity * C.targetUtilisation));
}

function simulateScaling(traffic: number[], capacity: number) {
  const required = traffic.map(v => hourlyInstances(v, capacity));
  const peakFixed = Math.max(...required, C.minimumInstances);
  // A scale-up request at hour h is available from h+1. Downscaling is immediate.
  let active: number=C.minimumInstances;
  const activeByHour: number[] = [];
  const breaches: number[] = [];
  for (let h = 0; h < 24; h++) {
    const demandNow = required[h];
    if (active < demandNow) breaches.push(h);
    activeByHour.push(active);
    const nextDemand = required[h + 1] ?? demandNow;
    if (nextDemand > active) active = nextDemand;
    else active = Math.max(C.minimumInstances, nextDemand);
  }
  const fixedInstanceHours = peakFixed * 24;
  const scaledInstanceHours = activeByHour.reduce((a, b) => a + b, 0);
  const wastePercent = fixedInstanceHours === 0 ? 0 : money(((fixedInstanceHours - scaledInstanceHours) / fixedInstanceHours) * 100);
  return { required, activeByHour, peakFixed, fixedInstanceHours, scaledInstanceHours, wastePercent, breachHours: breaches };
}

export function getAnalysis(w: Workload) {
  const Cfg = C;
  const peak = Math.max(...w.traffic);
  const average = w.traffic.reduce((a, b) => a + b, 0) / 24;
  const recommendation = getRecommendation(w);
  const small = simulateScaling(w.traffic, Cfg.rates.iaasSmall.capacity);
  const medium = simulateScaling(w.traffic, Cfg.rates.iaasMedium.capacity);
  const large = simulateScaling(w.traffic, Cfg.rates.iaasLarge.capacity);
  const paas = simulateScaling(w.traffic, Cfg.rates.paas.capacity);

  const storageCost = w.storage * Cfg.rates.storagePerGB;
  const transferCost = w.transfer * Cfg.rates.transferPerGB;
  const iaasChoice = peak <= 100 * Cfg.targetUtilisation ? Cfg.rates.iaasSmall :
    peak <= 200 * Cfg.targetUtilisation ? Cfg.rates.iaasMedium : Cfg.rates.iaasLarge;
  const iaasCapacity = iaasChoice.capacity;
  const iaasHourly = w.traffic.reduce((sum, t) => sum + hourlyInstances(t, iaasCapacity) * iaasChoice.hourly, 0);
  const reservedInstances = hourlyInstances(peak, iaasCapacity);
  const reservedCompute = reservedInstances * iaasChoice.hourly * Cfg.monthHours * (1 - Cfg.rates.reservedDiscount);
  const paasCompute = paas.activeByHour.reduce((sum, n) => sum + n * Cfg.rates.paas.hourly, 0) * 30;
  const iaasCompute = iaasHourly * 30;
  const saasCompute = w.users * Cfg.rates.saasPerUser;
  const onPremCompute = Cfg.rates.onPremServer / Cfg.rates.onPremMonths + Cfg.rates.onPremMonthlyUpkeep;

  const costs = [
    { name: "On-demand IaaS", compute: money(iaasCompute), storage: money(storageCost), transfer: money(transferCost), total: money(iaasCompute + storageCost + transferCost) },
    { name: "Reserved IaaS", compute: money(reservedCompute), storage: money(storageCost), transfer: money(transferCost), total: money(reservedCompute + storageCost + transferCost) },
    { name: "PaaS", compute: money(paasCompute), storage: money(storageCost), transfer: money(transferCost), total: money(paasCompute + storageCost + transferCost) },
    { name: "SaaS", compute: money(saasCompute), storage: money(storageCost), transfer: money(transferCost), total: money(saasCompute + storageCost + transferCost) },
    { name: "On-premise", compute: money(onPremCompute), storage: money(storageCost), transfer: money(transferCost), total: money(onPremCompute + storageCost + transferCost) }
  ];
  const fixedPeakPaaS = paas.peakFixed * Cfg.rates.paas.hourly * 720;
  const scaledPaaS = paasCompute;
  const scalingSavings = money(Math.max(0, fixedPeakPaaS - scaledPaaS));
  const best = [...costs].sort((a, b) => a.total - b.total)[0];

  return {
    peak, average: money(average), recommendation, costs, best,
    elasticity: {
      capacity: Cfg.rates.paas.capacity,
      requiredInstances: paas.required,
      activeInstances: paas.activeByHour,
      fixedInstances: paas.peakFixed,
      wastePercent: paas.wastePercent,
      scalingSavings,
      breachHours: paas.breachHours
    },
    iaas: { selectedSize: iaasChoice.name, capacity: iaasCapacity, hourlyInstances: hourlyInstances(peak, iaasCapacity) }
  };
}

export function getBreakEven(w: Workload) {
  const a = getAnalysis(w);
  const cloudMonthly = a.costs.find(c => c.name === "On-demand IaaS")!.total;
  const onPremMonthly = a.costs.find(c => c.name === "On-premise")!.total;
  const saving = cloudMonthly - onPremMonthly;
  return { cloudMonthly, onPremMonthly, breakEvenMonth: saving > 0 ? Math.ceil(240000 / saving) : null };
}
