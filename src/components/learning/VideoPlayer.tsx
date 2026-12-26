"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";

export type VideoSourceKind = "youtube" | "vimeo" | "direct" | "empty" | "invalid";

export interface NormalizedVideoSource {
  kind: VideoSourceKind;
  embedUrl: string;
  originalUrl: string;
  hostLabel?: string;
  error?: string;
}

/**
 * Detects and normalizes supported video source URLs:
 *   - YouTube watch URLs (`https://www.youtube.com/watch?v=...`), short links (`https://youtu.be/...`),
 *     and embed URLs (`https://www.youtube.com/embed/...` or `youtube-nocookie.com/embed/...`).
 *   - Vimeo page URLs (`https://vimeo.com/123456789`) and player URLs (`https://player.vimeo.com/video/123456789`).
 *   - Direct HTML5 video files ending in `.mp4`, `.webm`, or `.ogg` (http/https or local `/...` paths).
 *
 * Never passes ordinary YouTube or Vimeo page URLs directly to an HTML `<video>` element.
 */
export function normalizeVideoSource(rawUrl?: string | null): NormalizedVideoSource {
  const trimmed = (rawUrl ?? "").trim();
  if (!trimmed) {
    return { kind: "empty", embedUrl: "", originalUrl: "" };
  }

  // Allow local relative MP4/WebM paths (e.g. /videos/lesson.mp4)
  if (trimmed.startsWith("/")) {
    if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(trimmed)) {
      return {
        kind: "direct",
        embedUrl: trimmed,
        originalUrl: trimmed,
        hostLabel: "Local HTML5 video",
      };
    }
    return {
      kind: "invalid",
      embedUrl: "",
      originalUrl: trimmed,
      error: "Local video paths must point to a .mp4, .webm, or .ogg file.",
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      kind: "invalid",
      embedUrl: "",
      originalUrl: trimmed,
      error: "Enter a valid URL starting with https:// (YouTube, Vimeo, or direct .mp4 / .webm).",
    };
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return {
      kind: "invalid",
      embedUrl: "",
      originalUrl: trimmed,
      error: "Only http:// and https:// video sources are supported.",
    };
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");

  // 1. YouTube detection & normalization
  if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com" || host === "youtu.be") {
    let videoId = "";
    if (host === "youtu.be") {
      videoId = parsed.pathname.split("/").filter(Boolean)[0] ?? "";
    } else if (parsed.pathname === "/watch") {
      videoId = parsed.searchParams.get("v") ?? "";
    } else if (parsed.pathname.startsWith("/embed/") || parsed.pathname.startsWith("/shorts/") || parsed.pathname.startsWith("/v/")) {
      videoId = parsed.pathname.split("/").filter(Boolean)[1] ?? "";
    }

    if (/^[A-Za-z0-9_-]{6,20}$/.test(videoId)) {
      const start = parsed.searchParams.get("t") || parsed.searchParams.get("start");
      const startSec = start ? parseInt(start.replace(/\D/g, ""), 10) : 0;
      const params = new URLSearchParams({ rel: "0", modestbranding: "1" });
      if (startSec > 0) params.set("start", String(startSec));
      return {
        kind: "youtube",
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`,
        originalUrl: trimmed,
        hostLabel: "YouTube",
      };
    }

    return {
      kind: "invalid",
      embedUrl: "",
      originalUrl: trimmed,
      error: "Could not find a valid YouTube video ID in this URL.",
    };
  }

  // 2. Vimeo detection & normalization
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const segments = parsed.pathname.split("/").filter(Boolean);
    const idSegment = segments[segments.length - 1] ?? "";
    if (/^\d{5,15}$/.test(idSegment)) {
      return {
        kind: "vimeo",
        embedUrl: `https://player.vimeo.com/video/${idSegment}?dnt=1`,
        originalUrl: trimmed,
        hostLabel: "Vimeo",
      };
    }
    return {
      kind: "invalid",
      embedUrl: "",
      originalUrl: trimmed,
      error: "Could not find a valid numeric Vimeo video ID in this URL.",
    };
  }

  // 3. Direct HTML5 video files (.mp4, .webm, .ogg)
  if (/\.(mp4|webm|ogg)$/i.test(parsed.pathname)) {
    return {
      kind: "direct",
      embedUrl: trimmed,
      originalUrl: trimmed,
      hostLabel: "Direct HTML5 Video",
    };
  }

  return {
    kind: "invalid",
    embedUrl: "",
    originalUrl: trimmed,
    error:
      "Unsupported video host or format. Provide a YouTube URL, a Vimeo URL, or a direct .mp4 / .webm video link.",
  };
}

interface VideoPlayerProps {
  url?: string | null;
  title: string;
  caption?: string;
  durationLabel?: string;
  className?: string;
}

/**
 * Reusable, responsive video player used across the Student Concept Viewer and Admin Lesson Preview.
 * Supports YouTube embeds, Vimeo embeds, and direct HTML5 MP4/WebM files without autoplaying audio.
 */
export function VideoPlayer({ url, title, caption, durationLabel, className }: VideoPlayerProps) {
  const source = normalizeVideoSource(url);
  const [mediaError, setMediaError] = useState(false);

  const accessibleTitle = `Lesson video: ${title}`;

  return (
    <figure className={cn("overflow-hidden rounded-xl border border-borderSubtle bg-panel shadow-pop", className)}>
      <div className="relative flex aspect-video w-full items-center justify-center bg-inkRaised">
        {(source.kind === "youtube" || source.kind === "vimeo") && !mediaError && (
          <iframe
            src={source.embedUrl}
            title={accessibleTitle}
            loading="lazy"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            onError={() => setMediaError(true)}
            className="h-full w-full border-0"
          />
        )}

        {source.kind === "direct" && !mediaError && (
          <video
            controls
            preload="metadata"
            src={source.embedUrl}
            aria-label={accessibleTitle}
            onError={() => setMediaError(true)}
            className="h-full w-full bg-black object-contain"
          >
            Your browser does not support HTML5 video playback.
          </video>
        )}

        {(source.kind === "empty" || source.kind === "invalid" || mediaError) && (
          <div className="flex max-w-md flex-col items-center px-6 py-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-brand/30 bg-brand/15 text-brandSoft">
              <Icon name="video" size={6} />
            </div>
            <p className="mt-4 text-sm font-semibold text-ink">
              {source.kind === "empty"
                ? "Video lecture not attached to this concept yet"
                : "Video source unavailable"}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-paperDim">
              {source.kind === "invalid"
                ? source.error
                : mediaError
                  ? "The video stream could not be loaded. Check your connection or verify the video URL."
                  : caption || durationLabel || "Read the structured concept notes and worked examples below."}
            </p>
          </div>
        )}
      </div>

      {(caption || durationLabel || source.hostLabel) && (
        <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-borderSubtle bg-panel px-4 py-2.5 text-2xs text-paperDim">
          <span className="truncate">{caption || title}</span>
          <span className="flex items-center gap-2 text-paperDim">
            {source.hostLabel && <span>{source.hostLabel}</span>}
            {durationLabel && <span>· {durationLabel}</span>}
          </span>
        </figcaption>
      )}
    </figure>
  );
}
