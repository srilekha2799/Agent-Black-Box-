
export type TraceStatus = 'Success' | 'Failed' | 'Running';

export interface Trace {
  id: string;
  name: string;
  model: string;
  status: TraceStatus;
  duration: string;
  tokens: number;
  time: string;
}
