export const SYSTEM_CONFIG = {
  targetUtilisation: 0.70,
  minimumInstances: 1,
  scaleUpDelayHours: 1,
  monthHours: 720,
  monthDays: 30,
  rates: {
    iaasSmall: { name: "IaaS VM Small", hourly: 4, capacity: 100 },
    iaasMedium: { name: "IaaS VM Medium", hourly: 8, capacity: 200 },
    iaasLarge: { name: "IaaS VM Large", hourly: 16, capacity: 400 },
    reservedDiscount: 0.40,
    paas: { name: "PaaS app instance", hourly: 6, capacity: 150 },
    saasPerUser: 150,
    storagePerGB: 2,
    transferPerGB: 5,
    onPremServer: 240000,
    onPremMonths: 36,
    onPremMonthlyUpkeep: 3000
  }
} as const;

export const DEFAULT_WORKLOAD = {
  name: "College ERP",
  users: 800,
  storage: 100,
  transfer: 200,
  os: "No",
  campus: "No",
  traffic: [20,20,15,10,10,15,30,50,70,90,100,90,80,70,60,50,40,50,70,90,80,60,40,30]
};
