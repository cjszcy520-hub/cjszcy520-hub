
export interface Plan {
  id: string;
  title: string;
  description: string;
  image: string;
  voteCount: number;
}

export interface Submission {
  id: string;
  name: string;
  department: string;
  employeeId: string;
  email: string;
  phone: string;
  votedPlanId: string;
  timestamp: string;
}

export interface AdminStats {
  totalParticipants: number;
  votesPerPlan: { name: string; value: number }[];
  deptDistribution: { name: string; value: number }[];
  dailyTrend: { date: string; count: number }[];
}
