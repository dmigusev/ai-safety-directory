"use server";

import { revalidatePath } from "next/cache";

import { UUID_PATTERN } from "@/lib/collaboration";
import { createClient } from "@/lib/supabase/server";
import type {
  CollaborationActionState,
  Interest,
  IntroRequest,
  Project,
} from "@/lib/types";

export async function expressInterest(
  projectId: string,
  _previousState: CollaborationActionState,
  _formData: FormData,
): Promise<CollaborationActionState> {
  void _previousState;
  void _formData;
  if (!UUID_PATTERN.test(projectId)) return invalidProject();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sign in to express interest." };

  const { data: projects } = await supabase
    .from("projects")
    .select("id, owner_id")
    .eq("id", projectId)
    .limit(1)
    .returns<Pick<Project, "id" | "owner_id">[]>();
  const project = projects?.[0];
  if (!project) return invalidProject();
  if (project.owner_id === user.id) {
    return { error: "You already own this project." };
  }

  const { data: existingInterests } = await supabase
    .from("interests")
    .select("id")
    .eq("project_id", projectId)
    .eq("user_id", user.id)
    .limit(1)
    .returns<Pick<Interest, "id">[]>();

  if (!existingInterests?.[0]) {
    const { error } = await supabase.from("interests").insert({
      project_id: projectId,
      user_id: user.id,
    });
    if (error && error.code !== "23505") {
      return {
        error: "We couldn’t record your interest. Please try again.",
      };
    }
  }

  if (project.owner_id) {
    const { data: existingRequests } = await supabase
      .from("intro_requests")
      .select("id")
      .eq("project_id", projectId)
      .eq("requester_id", user.id)
      .limit(1)
      .returns<Pick<IntroRequest, "id">[]>();

    if (!existingRequests?.[0]) {
      const { error } = await supabase.from("intro_requests").insert({
        project_id: projectId,
        requester_id: user.id,
        status: "pending",
      });
      if (error && error.code !== "23505") {
        return {
          error:
            "Your interest was saved, but the introduction request didn’t go through. Try requesting it again.",
        };
      }
    }
  }

  refreshCollaborationPages(projectId);
  return success();
}

export async function withdrawInterest(
  projectId: string,
  _previousState: CollaborationActionState,
  _formData: FormData,
): Promise<CollaborationActionState> {
  void _previousState;
  void _formData;
  if (!UUID_PATTERN.test(projectId)) return invalidProject();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sign in to update your interest." };

  const { error } = await supabase
    .from("interests")
    .delete()
    .eq("project_id", projectId)
    .eq("user_id", user.id);

  if (error) {
    return { error: "We couldn’t withdraw your interest. Please try again." };
  }

  refreshCollaborationPages(projectId);
  return success();
}

export async function requestPeerConnection(
  projectId: string,
  fellowUserId: string,
  _previousState: CollaborationActionState,
  _formData: FormData,
): Promise<CollaborationActionState> {
  void _previousState;
  void _formData;
  if (!UUID_PATTERN.test(projectId) || !UUID_PATTERN.test(fellowUserId)) {
    return { error: "That connection is no longer available." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sign in to connect." };

  const { error } = await supabase.rpc("request_peer_connection", {
    target_project_id: projectId,
    target_user_id: fellowUserId,
  });

  if (error) {
    return {
      error: "We couldn’t send this connection request. Please try again.",
    };
  }

  refreshCollaborationPages(projectId);
  return success();
}

export async function reviewIntroduction(
  requestId: string,
  decision: "accepted" | "declined",
  _previousState: CollaborationActionState,
  _formData: FormData,
): Promise<CollaborationActionState> {
  void _previousState;
  void _formData;
  if (!UUID_PATTERN.test(requestId)) {
    return { error: "That introduction request is no longer available." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sign in to review requests." };

  const { data, error } = await supabase.rpc("review_intro_request", {
    target_request_id: requestId,
    decision,
  });

  if (error || data !== true) {
    return {
      error: "This request was already handled or is no longer available.",
    };
  }

  revalidatePath("/dashboard");
  revalidatePath("/projects", "layout");
  return success();
}

function refreshCollaborationPages(projectId: string) {
  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/dashboard");
}

function success(): CollaborationActionState {
  return { ok: true, revision: Date.now() };
}

function invalidProject(): CollaborationActionState {
  return { error: "This project is no longer available." };
}
