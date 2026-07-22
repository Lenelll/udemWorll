"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

import { createLesson } from "@/server/actions/admin-courses";

type LessonVideoUploadFormProps = {
  courseId: string;
  sectionId: string;
};

type DirectUploadResponse = {
  id?: string;
  url?: string;
  error?: string;
};

type UploadStatusResponse = {
  uploadStatus?: string;
  assetStatus?: string | null;
  playbackId?: string | null;
  error?: string | null;
};

const inputClass =
  "h-11 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20 disabled:cursor-not-allowed disabled:bg-zinc-100";

const fileInputClass =
  "block h-11 w-full rounded-md border border-zinc-300 bg-white text-sm text-zinc-700 file:mr-3 file:h-full file:border-0 file:bg-zinc-100 file:px-3 file:text-sm file:font-semibold file:text-zinc-800 hover:file:bg-zinc-200 disabled:cursor-not-allowed disabled:bg-zinc-100";

async function readJson<T>(response: Response) {
  const payload = (await response.json().catch(() => ({}))) as T;

  if (!response.ok) {
    const message =
      payload && typeof payload === "object" && "error" in payload
        ? String((payload as { error?: unknown }).error)
        : "Request failed.";

    throw new Error(message);
  }

  return payload;
}

async function pollForPlaybackId(uploadId: string) {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, 3000));

    const status = await readJson<UploadStatusResponse>(
      await fetch(`/api/mux/uploads/${uploadId}`, {
        method: "GET",
        headers: { Accept: "application/json" },
      }),
    );

    if (status.error) {
      throw new Error(status.error);
    }

    if (status.playbackId) {
      return status.playbackId;
    }
  }

  throw new Error("Mux is still processing this video. Try again shortly.");
}

export function LessonVideoUploadForm({
  courseId,
  sectionId,
}: LessonVideoUploadFormProps) {
  const router = useRouter();
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [isWorking, setIsWorking] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);
    const title = String(formData.get("title") ?? "").trim();
    const file = formData.get("video");

    if (!title || !(file instanceof File) || file.size === 0) {
      setError("Add a lesson title and video file.");
      return;
    }

    setError("");
    setIsWorking(true);

    try {
      setStatus("Requesting upload URL...");
      const upload = await readJson<DirectUploadResponse>(
        await fetch("/api/mux/uploads", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({ courseId, sectionId, title }),
        }),
      );

      if (!upload.id || !upload.url) {
        throw new Error("Mux did not return upload details.");
      }

      setStatus("Uploading video...");
      const uploadResponse = await fetch(upload.url, {
        method: "PUT",
        headers: {
          "Content-Type": file.type || "application/octet-stream",
        },
        body: file,
      });

      if (!uploadResponse.ok) {
        throw new Error("Mux upload failed.");
      }

      setStatus("Processing video...");
      const playbackId = await pollForPlaybackId(upload.id);

      const lessonData = new FormData();
      lessonData.set("courseId", courseId);
      lessonData.set("sectionId", sectionId);
      lessonData.set("title", title);
      lessonData.set("muxPlaybackId", playbackId);

      setStatus("Saving lesson...");
      await createLesson(lessonData);

      form.reset();
      setStatus("Lesson video saved.");
      router.refresh();
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Unable to upload this lesson.",
      );
      setStatus("");
    } finally {
      setIsWorking(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-3 rounded-md border border-dashed border-zinc-300 p-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
    >
      <div className="space-y-2">
        <label
          className="block text-sm font-medium text-zinc-800"
          htmlFor={`new-lesson-${sectionId}`}
        >
          Lesson title
        </label>
        <input
          id={`new-lesson-${sectionId}`}
          name="title"
          required
          disabled={isWorking}
          className={inputClass}
        />
      </div>

      <div className="space-y-2">
        <label
          className="block text-sm font-medium text-zinc-800"
          htmlFor={`new-video-${sectionId}`}
        >
          Video file
        </label>
        <input
          id={`new-video-${sectionId}`}
          name="video"
          type="file"
          accept="video/*"
          required
          disabled={isWorking}
          className={fileInputClass}
        />
      </div>

      <div className="flex items-end">
        <button
          type="submit"
          disabled={isWorking}
          className="inline-flex h-11 w-full items-center justify-center rounded-md bg-zinc-900 px-4 text-sm font-semibold text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60 lg:w-auto"
        >
          {isWorking ? "Uploading..." : "Add lesson"}
        </button>
      </div>

      {status ? (
        <p className="text-sm font-medium text-emerald-800 lg:col-span-3">
          {status}
        </p>
      ) : null}

      {error ? (
        <p className="text-sm font-medium text-red-700 lg:col-span-3">
          {error}
        </p>
      ) : null}
    </form>
  );
}
