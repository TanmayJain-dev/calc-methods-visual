'use client';

import React, { useState } from 'react';
import { Video, PlayCircle, ExternalLink, ChevronUp } from 'lucide-react';
import { VideoResource } from '../lib/topicGuides';

interface VideoLectureCardProps {
  videos: VideoResource[];
  topicTitle: string;
}

export function VideoLectureCard({ videos, topicTitle }: VideoLectureCardProps) {
  const [activeEmbedId, setActiveEmbedId] = useState<string | null>(null);

  if (!videos || videos.length === 0) return null;

  return (
    <section className="rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <div className="flex items-center gap-2">
          <Video className="w-4 h-4 text-[var(--danger)] shrink-0" />
          <h3 className="font-grotesk text-base sm:text-lg font-bold tracking-tight text-[var(--ink-primary)]">
            Recommended Video Lectures
          </h3>
        </div>
        <span className="text-xs font-mono text-[var(--ink-muted)]">
          Verified step-by-step walkthroughs
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {videos.map((v, idx) => {
          const isEmbedded = v.youtubeId && activeEmbedId === v.youtubeId;
          const watchUrl = v.youtubeId
            ? `https://www.youtube.com/watch?v=${v.youtubeId}`
            : v.searchUrl;

          return (
            <div
              key={idx}
              className="p-4 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-main)] flex flex-col justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="text-[11px] font-mono text-[var(--accent)]">
                  {v.channel} &middot; {v.tag}
                </div>
                <div className="text-sm font-medium text-[var(--ink-primary)] leading-snug">
                  {v.title}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {v.youtubeId && (
                  <button
                    type="button"
                    onClick={() =>
                      setActiveEmbedId(isEmbedded ? null : v.youtubeId!)
                    }
                    className="px-3 py-1.5 rounded-md bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-medium flex items-center gap-1.5 transition-colors"
                  >
                    {isEmbedded ? (
                      <>
                        <ChevronUp className="w-3.5 h-3.5" /> Hide Player
                      </>
                    ) : (
                      <>
                        <PlayCircle className="w-3.5 h-3.5" /> Watch Here
                      </>
                    )}
                  </button>
                )}
                <a
                  href={watchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-md border border-[var(--border-main)] bg-[var(--bg-surface)] hover:border-[var(--ink-muted)] text-[var(--ink-primary)] text-xs font-medium flex items-center gap-1.5 transition-colors"
                >
                  Open on YouTube <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {activeEmbedId && (
        <div className="rounded-md overflow-hidden border border-[var(--border-main)] bg-black aspect-video w-full">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${activeEmbedId}?rel=0`}
            title={`Video lecture for ${topicTitle}`}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}
    </section>
  );
}
