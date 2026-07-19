export type UUID = string;

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ProfileVisibility = "public" | "members" | "semi_anon";
export type ProjectType = "seeking_collaborators" | "idea_up_for_grabs";
export type VerificationStatus = "unverified" | "verified" | "stale";
export type IntroRequestStatus = "pending" | "accepted" | "declined";

export interface Profile {
  id: UUID;
  display_name: string | null;
  visibility: ProfileVisibility;
  bio: string | null;
  skills: string[] | null;
  safety_interests: string | null;
  availability_hrs_wk: number | null;
  links: Json;
  contact_email: string | null;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: UUID;
  name: string;
  summary: string | null;
  description: string | null;
  tags: string[];
  safety_area: string | null;
  project_type: ProjectType;
  stage: string | null;
  skills_needed: string[];
  time_commitment: string | null;
  location: string;
  compensation: string | null;
  source_url: string | null;
  source_name: string | null;
  suggested_by: string | null;
  owner_id: UUID | null;
  verification_status: VerificationStatus;
  last_updated: string | null;
  created_at: string;
  updated_at: string;
}

export interface Interest {
  id: UUID;
  user_id: UUID;
  project_id: UUID;
  note: string | null;
  created_at: string;
}

export interface IntroRequest {
  id: UUID;
  project_id: UUID;
  requester_id: UUID;
  status: IntroRequestStatus;
  created_at: string;
}

export interface PeerConnection {
  id: UUID;
  project_id: UUID;
  user_a: UUID;
  user_b: UUID;
  a_opted_in: boolean;
  b_opted_in: boolean;
  created_at: string;
}

export type PublicProfile = Pick<
  Profile,
  | "id"
  | "display_name"
  | "skills"
  | "safety_interests"
  | "availability_hrs_wk"
>;

export type MemberProfile = PublicProfile &
  Pick<Profile, "visibility" | "bio" | "links">;

export interface ConnectionContact {
  project_id: UUID;
  contact_user_id: UUID;
  display_name: string;
  contact_email: string | null;
  connection_type: "peer" | "introduction";
}

export interface CollaborationActionState {
  ok?: boolean;
  error?: string;
  revision?: number;
}

export interface SubmitProjectState {
  message?: string;
  fieldErrors?: Partial<
    Record<
      | "name"
      | "summary"
      | "description"
      | "safetyArea"
      | "projectType"
      | "stage"
      | "skillsNeeded"
      | "timeCommitment"
      | "location"
      | "compensation",
      string
    >
  >;
}
