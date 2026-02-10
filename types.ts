
export enum UserRole {
  TESTER = "Tester",
  DEVELOPER = "Developer",
  ADMIN = "Admin",
}

export enum BugPriority {
  LOW = "Low",
  MEDIUM = "Medium",
  HIGH = "High",
}

export enum BugStatus {
  OPEN = "Open",
  ASSIGNED = "Assigned",
  RESOLVED = "Resolved",
}

// =====================
// Interfaces
// =====================

export interface User {
  id: number;
  fullName: string;
  role: UserRole;
  designation?: string; // Specific individual role/title
  password?: string;
  isApproved: boolean;
  createdAt: string;
}

export interface Bug {
  id: number;
  title: string;
  description: string;
  priority: BugPriority;
  status: BugStatus;
  createdAt: string;
  testerId: number;
  developerId: number | null;
  developerName?: string;
  testerName?: string;
}

export interface Comment {
  id: number;
  bugId: number;
  userId: number;
  content: string;
  createdAt: string;
}
