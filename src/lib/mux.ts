import "server-only";

import Mux from "@mux/mux-node";

type DirectUploadInput = {
  courseId: string;
  sectionId: string;
  title: string;
};

export type MuxPlayerTokens = {
  playback?: string;
  thumbnail?: string;
  storyboard?: string;
};

let muxClient: Mux | null = null;

function readRequiredEnv(key: string) {
  const value = process.env[key];

  if (!value) {
    throw new Error(`${key} is required.`);
  }

  return value;
}

function getMuxCorsOrigin() {
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL ??
    process.env.NEXTAUTH_URL ??
    "http://localhost:3000";

  return new URL(appUrl).origin;
}

function getMuxPrivateKey() {
  const privateKey =
    process.env.MUX_PRIVATE_KEY ?? process.env.MUX_SIGNING_PRIVATE_KEY;

  return privateKey?.replace(/\\n/g, "\n");
}

export function getMux() {
  muxClient ??= new Mux({
    tokenId: readRequiredEnv("MUX_TOKEN_ID"),
    tokenSecret: readRequiredEnv("MUX_TOKEN_SECRET"),
    jwtSigningKey:
      process.env.MUX_SIGNING_KEY ?? process.env.MUX_SIGNING_KEY_ID,
    jwtPrivateKey: getMuxPrivateKey(),
    maxRetries: 2,
  });

  return muxClient;
}

export async function createMuxDirectUpload(input: DirectUploadInput) {
  const upload = await getMux().video.uploads.create({
    cors_origin: getMuxCorsOrigin(),
    timeout: 3600,
    test: process.env.MUX_TEST_UPLOADS === "true",
    new_asset_settings: {
      playback_policies: ["signed"],
      video_quality: "basic",
      passthrough: input.sectionId,
      meta: {
        external_id: input.courseId,
        title: input.title,
      },
    },
  });

  if (!upload.url) {
    throw new Error("Mux did not return a direct upload URL.");
  }

  return {
    id: upload.id,
    url: upload.url,
    status: upload.status,
  };
}

export async function getMuxDirectUploadStatus(uploadId: string) {
  const upload = await getMux().video.uploads.retrieve(uploadId);

  if (upload.status !== "asset_created" || !upload.asset_id) {
    return {
      uploadId: upload.id,
      uploadStatus: upload.status,
      assetId: upload.asset_id ?? null,
      assetStatus: null,
      playbackId: null,
      error: upload.error?.message ?? null,
    };
  }

  const asset = await getMux().video.assets.retrieve(upload.asset_id);
  const playbackId =
    asset.playback_ids?.find((playback) => playback.policy === "signed")?.id ??
    asset.playback_ids?.[0]?.id ??
    null;

  return {
    uploadId: upload.id,
    uploadStatus: upload.status,
    assetId: asset.id,
    assetStatus: asset.status,
    playbackId,
    error: asset.errors?.messages?.join(" ") ?? null,
  };
}

export async function createMuxPlaybackToken(playbackId: string) {
  return getMux().jwt.signPlaybackId(playbackId, {
    type: "video",
    expiration: "1h",
  });
}

export async function createMuxPlaybackTokens(
  playbackId: string,
): Promise<MuxPlayerTokens> {
  const tokens = await getMux().jwt.signPlaybackId(playbackId, {
    type: ["video", "thumbnail", "storyboard"],
    expiration: "1h",
  });

  return {
    playback: tokens["playback-token"],
    thumbnail: tokens["thumbnail-token"],
    storyboard: tokens["storyboard-token"],
  };
}
