
export interface Student {
  id: string;
  name: string;
  rank: string;
  dob: string; // ISO date string YYYY-MM-DD
}

export type AttendanceRecords = Record<string, string[]>; // Key: YYYY-MM-DD, Value: array of student IDs