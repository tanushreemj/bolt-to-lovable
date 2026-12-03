import { supabase } from "@/integrations/supabase/client";

export type BuildPilotBucket = "buildpilot-docs" | "buildpilot-properties";

export async function uploadUserFile(bucket: BuildPilotBucket, userId: string, file: File) {
  const extension = file.name.includes(".") ? file.name.split(".").pop() : "bin";
  const path = `${userId}/${crypto.randomUUID()}.${extension || "bin"}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file, { cacheControl: "3600", upsert: false });
  if (error) throw new Error(error.message);
  return path;
}

export async function createFileUrl(bucket: BuildPilotBucket, path: string) {
  const { data, error } = await supabase.storage.from(bucket).createSignedUrl(path, 600);
  if (error) throw new Error(error.message);
  return data.signedUrl;
}