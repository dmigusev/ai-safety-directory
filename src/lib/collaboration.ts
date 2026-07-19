import "server-only";

import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import type {
  ConnectionContact,
  Interest,
  IntroRequest,
  IntroRequestStatus,
  MemberProfile,
  PeerConnection,
  Project,
  PublicProfile,
} from "@/lib/types";

export const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type PeerInterestState = "available" | "requested" | "connected";

export interface FellowInterest extends PublicProfile {
  state: PeerInterestState;
  contact: ConnectionContact | null;
}

export interface ProjectInterestData {
  interestCount: number;
  currentUserId: string | null;
  isOwner: boolean;
  isInterested: boolean;
  introStatus: IntroRequestStatus | null;
  ownerContact: ConnectionContact | null;
  fellows: FellowInterest[];
}

export interface DashboardInterest {
  project: Project;
  introStatus: IntroRequestStatus | null;
  requestedConnections: number;
  mutualConnections: number;
}

export interface DashboardIntroRequest {
  id: string;
  requester: MemberProfile;
  createdAt: string;
}

export interface DashboardOwnedProject {
  project: Project;
  requests: DashboardIntroRequest[];
}

export interface DashboardConnection {
  project: Project | null;
  contact: ConnectionContact;
}

export interface DashboardData {
  interests: DashboardInterest[];
  ownedProjects: DashboardOwnedProject[];
  connections: DashboardConnection[];
}

export async function getProjectInterestData(
  project: Project,
): Promise<ProjectInterestData> {
  const empty: ProjectInterestData = {
    interestCount: 0,
    currentUserId: null,
    isOwner: false,
    isInterested: false,
    introStatus: null,
    ownerContact: null,
    fellows: [],
  };

  if (!UUID_PATTERN.test(project.id)) return empty;

  const supabase = await createClient();
  const [countResult, authResult] = await Promise.all([
    supabase.rpc("get_interest_count", { target_project_id: project.id }),
    supabase.auth.getUser(),
  ]);

  const interestCount = countResult.error
    ? 0
    : Number(countResult.data ?? 0);
  const user = authResult.data.user;

  if (!user) return { ...empty, interestCount };

  const isOwner = project.owner_id === user.id;
  const { data: ownInterests } = await supabase
    .from("interests")
    .select("id")
    .eq("project_id", project.id)
    .eq("user_id", user.id)
    .limit(1)
    .returns<Pick<Interest, "id">[]>();
  const isInterested = Boolean(ownInterests?.[0]);

  if (isOwner || !isInterested) {
    return {
      ...empty,
      interestCount,
      currentUserId: user.id,
      isOwner,
      isInterested,
    };
  }

  if (project.owner_id) {
    const [introResult, contacts] = await Promise.all([
      supabase
        .from("intro_requests")
        .select("status")
        .eq("project_id", project.id)
        .eq("requester_id", user.id)
        .limit(1)
        .returns<Pick<IntroRequest, "status">[]>(),
      getConnectionContacts(supabase, project.id),
    ]);

    return {
      ...empty,
      interestCount,
      currentUserId: user.id,
      isInterested: true,
      introStatus: introResult.data?.[0]?.status ?? null,
      ownerContact:
        contacts.find(
          (contact) =>
            contact.connection_type === "introduction" &&
            contact.contact_user_id === project.owner_id,
        ) ?? null,
    };
  }

  const [interestResult, connectionResult, contacts] = await Promise.all([
    supabase
      .from("interests")
      .select("user_id")
      .eq("project_id", project.id)
      .returns<Pick<Interest, "user_id">[]>(),
    supabase
      .from("peer_connections")
      .select("*")
      .eq("project_id", project.id)
      .or(`user_a.eq.${user.id},user_b.eq.${user.id}`)
      .returns<PeerConnection[]>(),
    getConnectionContacts(supabase, project.id),
  ]);

  const fellowIds = (interestResult.data ?? [])
    .map((interest) => interest.user_id)
    .filter((id) => id !== user.id);

  if (fellowIds.length === 0) {
    return {
      ...empty,
      interestCount,
      currentUserId: user.id,
      isInterested: true,
    };
  }

  const { data: profiles } = await supabase
    .from("public_profiles")
    .select("id, display_name, skills, safety_interests, availability_hrs_wk")
    .in("id", fellowIds)
    .returns<PublicProfile[]>();

  const connections = connectionResult.data ?? [];
  const fellows = (profiles ?? []).map((profile): FellowInterest => {
    const connection = connections.find(
      (candidate) =>
        (candidate.user_a === user.id && candidate.user_b === profile.id) ||
        (candidate.user_b === user.id && candidate.user_a === profile.id),
    );
    const callerOptedIn = connection
      ? connection.user_a === user.id
        ? connection.a_opted_in
        : connection.b_opted_in
      : false;
    const contact =
      contacts.find(
        (candidate) =>
          candidate.connection_type === "peer" &&
          candidate.contact_user_id === profile.id,
      ) ?? null;

    return {
      ...profile,
      state: contact
        ? "connected"
        : callerOptedIn
          ? "requested"
          : "available",
      contact,
    };
  });

  return {
    ...empty,
    interestCount,
    currentUserId: user.id,
    isInterested: true,
    fellows,
  };
}

export async function getDashboardData(): Promise<DashboardData> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?next=/dashboard");

  const [interestResult, ownedProjectResult, peerResult, contacts] =
    await Promise.all([
      supabase
        .from("interests")
        .select("project_id, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .returns<Pick<Interest, "project_id" | "created_at">[]>(),
      supabase
        .from("projects")
        .select("*")
        .eq("owner_id", user.id)
        .order("created_at", { ascending: false })
        .returns<Project[]>(),
      supabase
        .from("peer_connections")
        .select("*")
        .or(`user_a.eq.${user.id},user_b.eq.${user.id}`)
        .returns<PeerConnection[]>(),
      getConnectionContacts(supabase, null),
    ]);

  const interestRows = interestResult.data ?? [];
  const ownedProjects = ownedProjectResult.data ?? [];
  const interestProjectIds = interestRows.map((row) => row.project_id);
  const projectIds = Array.from(
    new Set([
      ...interestProjectIds,
      ...contacts.map((contact) => contact.project_id),
    ]),
  );

  const [projectResult, ownIntroResult, ownerIntroResult] = await Promise.all([
    projectIds.length > 0
      ? supabase
          .from("projects")
          .select("*")
          .in("id", projectIds)
          .returns<Project[]>()
      : Promise.resolve({ data: [] as Project[] }),
    interestProjectIds.length > 0
      ? supabase
          .from("intro_requests")
          .select("project_id, status")
          .eq("requester_id", user.id)
          .in("project_id", interestProjectIds)
          .returns<Pick<IntroRequest, "project_id" | "status">[]>()
      : Promise.resolve({ data: [] as Pick<
          IntroRequest,
          "project_id" | "status"
        >[] }),
    ownedProjects.length > 0
      ? supabase
          .from("intro_requests")
          .select("id, project_id, requester_id, created_at")
          .in(
            "project_id",
            ownedProjects.map((project) => project.id),
          )
          .eq("status", "pending")
          .order("created_at", { ascending: true })
          .returns<
            Pick<
              IntroRequest,
              "id" | "project_id" | "requester_id" | "created_at"
            >[]
          >()
      : Promise.resolve({ data: [] as Pick<
          IntroRequest,
          "id" | "project_id" | "requester_id" | "created_at"
        >[] }),
  ]);

  const projectById = new Map(
    (projectResult.data ?? []).map((project) => [project.id, project]),
  );
  const ownIntroByProject = new Map(
    (ownIntroResult.data ?? []).map((request) => [
      request.project_id,
      request.status,
    ]),
  );
  const peerRows = peerResult.data ?? [];

  const interests = interestRows.flatMap((row): DashboardInterest[] => {
    const project = projectById.get(row.project_id);
    if (!project) return [];

    const projectConnections = peerRows.filter(
      (connection) => connection.project_id === project.id,
    );
    const mutualConnections = projectConnections.filter(
      (connection) => connection.a_opted_in && connection.b_opted_in,
    ).length;
    const requestedConnections = projectConnections.filter((connection) => {
      const callerOptedIn =
        connection.user_a === user.id
          ? connection.a_opted_in
          : connection.b_opted_in;
      return callerOptedIn &&
        !(connection.a_opted_in && connection.b_opted_in);
    }).length;

    return [
      {
        project,
        introStatus: ownIntroByProject.get(project.id) ?? null,
        requestedConnections,
        mutualConnections,
      },
    ];
  });

  const pendingRequests = ownerIntroResult.data ?? [];
  const requesterIds = Array.from(
    new Set(pendingRequests.map((request) => request.requester_id)),
  );
  const requesterProfiles =
    requesterIds.length > 0
      ? await supabase
          .from("member_profiles")
          .select(
            "id, display_name, visibility, bio, skills, safety_interests, availability_hrs_wk, links",
          )
          .in("id", requesterIds)
          .returns<MemberProfile[]>()
      : { data: [] as MemberProfile[] };
  const requesterById = new Map(
    (requesterProfiles.data ?? []).map((profile) => [profile.id, profile]),
  );

  const dashboardOwnedProjects = ownedProjects.map(
    (project): DashboardOwnedProject => ({
      project,
      requests: pendingRequests.flatMap((request): DashboardIntroRequest[] => {
        if (request.project_id !== project.id) return [];
        const requester = requesterById.get(request.requester_id);
        if (!requester) return [];
        return [
          {
            id: request.id,
            requester,
            createdAt: request.created_at,
          },
        ];
      }),
    }),
  );

  return {
    interests,
    ownedProjects: dashboardOwnedProjects,
    connections: contacts.map((contact) => ({
      contact,
      project: projectById.get(contact.project_id) ?? null,
    })),
  };
}

async function getConnectionContacts(
  supabase: Awaited<ReturnType<typeof createClient>>,
  projectId: string | null,
) {
  const { data, error } = await supabase.rpc("get_connection_contacts", {
    filter_project_id: projectId,
  });

  if (error) return [];
  return (data ?? []) as ConnectionContact[];
}
