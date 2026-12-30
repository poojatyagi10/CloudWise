export type Workload = {
  name: string;
  users: number;
  storage: number;
  transfer: number;
  os: "Yes" | "No";
  campus: "Yes" | "No";
  traffic: number[];
};

export type Scenario = {
  id: string;
  name: string;
  workload: Workload;
  created_at: string;
};
