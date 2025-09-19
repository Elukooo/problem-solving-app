
export interface User {
  username: string;
  email: string;
  password: string;
}

export interface WhyStep {
  step: number;
  answer: string;
}

export interface Action {
  id?: string;
  step: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  deadline: string;
  notes: string;
}

export interface Reflection {
  learned: string;
  prevent: string;
}

export interface Problem {
  id: string;
  date: string;
  statement: string;
  whys: WhyStep[];
  rootCause: string;
  actions: Action[];
  reflection: Reflection;
}
