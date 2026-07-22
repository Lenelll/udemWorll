"use client";

import MuxPlayer from "@mux/mux-player-react";

export type MuxLessonPlayerTokens = {
  playback?: string;
  thumbnail?: string;
  storyboard?: string;
};

type MuxLessonPlayerProps = {
  playbackId: string;
  title: string;
  tokens: MuxLessonPlayerTokens;
  userId: string;
  onEnded?: () => void;
};

export function MuxLessonPlayer({
  playbackId,
  title,
  tokens,
  userId,
  onEnded,
}: MuxLessonPlayerProps) {
  return (
    <div className="aspect-video w-full overflow-hidden rounded-md bg-black">
      <MuxPlayer
        className="h-full w-full"
        playbackId={playbackId}
        streamType="on-demand"
        tokens={tokens}
        onEnded={onEnded}
        videoTitle={title}
        metadata={{
          video_id: playbackId,
          video_title: title,
          viewer_user_id: userId,
        }}
      />
    </div>
  );
}
