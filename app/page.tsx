"use client";

import { useState, useRef, useCallback } from "react";
import Image from "next/image";

type Status = "idle" | "uploading" | "success" | "error";

export default function SphinxifyPage() {
  const [headshot, setHeadshot] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) return;
    setHeadshot(file);
    setPreview(URL.createObjectURL(file));
    setResult(null);
    setError(null);
    setStatus("idle");
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const onFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const onSubmit = async () => {
    if (!headshot) return;

    setStatus("uploading");
    setError(null);

    try {
      const formData = new FormData();
      formData.append("headshot", headshot);

      const res = await fetch("/api/sphinxify", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to transform headshot");
      }

      setResult(`data:image/png;base64,${data.image}`);
      setStatus("success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setStatus("error");
    }
  };

  const reset = useCallback(() => {
    if (preview) URL.revokeObjectURL(preview);
    setHeadshot(null);
    setPreview(null);
    setResult(null);
    setError(null);
    setStatus("idle");
    if (inputRef.current) inputRef.current.value = "";
  }, [preview]);

  return (
    <div className="min-h-screen bg-[#0d0d0d] text-[#fafafa]">
      <div className="mx-auto max-w-2xl px-6 py-16 sm:py-24">
        {/* Loading screen */}
        {status === "uploading" && preview && (
          <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0d0d0d] px-6">
            <div className="flex flex-col items-center gap-8">
              <div className="flex h-16 w-16 items-center justify-center text-[#d4a853]">
                <svg
                  viewBox="0 0 48 48"
                  className="h-full w-full animate-pulse"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                >
                  <circle cx="24" cy="24" r="2" fill="currentColor" />
                  <line x1="24" y1="24" x2="24" y2="10" />
                  <circle cx="24" cy="10" r="1.5" fill="currentColor" />
                  <line x1="24" y1="24" x2="24" y2="38" />
                  <circle cx="24" cy="38" r="1.5" fill="currentColor" />
                  <line x1="24" y1="24" x2="10" y2="24" />
                  <circle cx="10" cy="24" r="1.5" fill="currentColor" />
                  <line x1="24" y1="24" x2="38" y2="24" />
                  <circle cx="38" cy="24" r="1.5" fill="currentColor" />
                </svg>
              </div>
              <div className="text-center">
                <h2 className="text-2xl font-semibold text-[#fafafa]">
                  Transforming your portrait...
                </h2>
                <p className="mt-3 text-base text-[#a3a3a3]">
                  AI is applying dramatic studio lighting and converting to black and white
                </p>
              </div>
              <div className="relative mt-4 aspect-[3/4] w-full max-w-[280px] overflow-hidden rounded-lg">
                <Image
                  src={preview}
                  alt="Your headshot"
                  fill
                  className="object-cover blur-md brightness-75"
                  unoptimized
                  sizes="280px"
                />
                <div className="absolute inset-0 flex items-center justify-end pr-4">
                  <svg
                    className="h-10 w-10 text-white/40"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Hero */}
        <header className="text-center">
          <h1
            className="text-4xl font-medium tracking-tight text-[#fafafa] sm:text-5xl md:text-6xl"
            style={{ fontFamily: 'var(--font-flare)' }}
          >
            Transform your portrait into art
          </h1>
          <p className="mt-6 text-base leading-relaxed text-[#a3a3a3] sm:text-lg">
            Upload any headshot and AI will transform it into a dramatic,
            studio-quality black and white portrait with cinematic lighting.
          </p>
        </header>

        {/* Example output */}
        <section className="mt-16 flex flex-col gap-8 sm:flex-row sm:items-center sm:gap-12">
          <div className="relative aspect-[3/4] w-full min-w-0 shrink-0 overflow-hidden rounded-lg border border-[#2a2a2a] sm:max-w-[280px]">
            <Image
              src="/reference-style.png"
              alt="Example output"
              fill
              className="object-cover"
              priority
              sizes="280px"
            />
          </div>
          <div className="flex flex-col gap-3">
            <span className="text-xs font-medium uppercase tracking-[0.2em] text-[#737373]">
              Example output
            </span>
            <h2 className="text-xl font-semibold text-[#fafafa] sm:text-2xl">
              Dramatic studio-lit portraiture
            </h2>
            <p className="text-sm leading-relaxed text-[#a3a3a3] sm:text-base">
              Deep chiaroscuro shadows, single key lighting, velvety dark
              backgrounds. Like having a professional photographer and retoucher
              in your pocket.
            </p>
          </div>
        </section>

        {/* Upload or preview + actions */}
        <section className="mt-16">
          {!preview ? (
            <div
              onDrop={onDrop}
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onClick={() => inputRef.current?.click()}
              className={`
                flex min-h-[280px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed transition-colors
                ${isDragging ? "border-[#fafafa]/50 bg-[#1a1a1a]" : "border-[#404040] bg-[#141414] hover:border-[#525252] hover:bg-[#1a1a1a]"}
              `}
            >
              <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={onFileChange}
                className="sr-only"
              />
              <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#404040] bg-[#1a1a1a] text-[#737373]">
                <svg
                  className="h-8 w-8"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                  />
                </svg>
              </div>
              <p className="mt-5 text-base font-semibold text-[#fafafa]">
                Upload a headshot
              </p>
              <p className="mt-1.5 text-sm text-[#737373]">
                Drag and drop or click to browse
              </p>
              <p className="mt-1 text-xs text-[#525252]">
                JPG, PNG, or WebP
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="relative aspect-[3/4] max-h-[360px] w-full overflow-hidden rounded-xl border border-[#2a2a2a] bg-[#141414]">
                <Image
                  src={preview}
                  alt="Your headshot"
                  fill
                  className="object-contain"
                  unoptimized
                  sizes="(max-width: 640px) 100vw, 512px"
                />
                <button
                  onClick={reset}
                  className="absolute right-3 top-3 rounded-lg border border-[#404040] bg-[#0d0d0d]/90 px-3 py-1.5 text-sm text-[#a3a3a3] backdrop-blur-sm hover:bg-[#1a1a1a] hover:text-[#fafafa] transition-colors"
                >
                  Change
                </button>
              </div>
              <button
                onClick={onSubmit}
                disabled={status === "uploading"}
                className="w-full rounded-xl bg-[#fafafa] px-6 py-4 font-semibold text-[#0d0d0d] transition-opacity hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {status === "uploading" ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg
                      className="h-5 w-5 animate-spin"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Transforming…
                  </span>
                ) : (
                  "Sphinxify"
                )}
              </button>
              {error && (
                <p className="rounded-lg border border-red-900/50 bg-red-950/30 px-4 py-3 text-sm text-red-300">
                  {error}
                </p>
              )}
            </div>
          )}
        </section>

        {/* Result — end screen: Original | Sphinxified */}
        {result && preview && (
          <section className="mt-16 flex flex-col items-center">
            <div className="grid w-full max-w-3xl grid-cols-1 gap-8 sm:grid-cols-2">
              {/* ORIGINAL */}
              <div className="flex flex-col items-center gap-3">
                <span className="text-xs font-medium uppercase tracking-[0.2em] text-[#a3a3a3]">
                  Original
                </span>
                <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-[#2a2a2a] bg-[#141414]">
                  <Image
                    src={preview}
                    alt="Original headshot"
                    fill
                    className="object-cover"
                    unoptimized
                    sizes="(max-width: 640px) 100vw, 50vw"
                  />
                </div>
              </div>
              {/* SPHINXIFIED */}
              <div className="flex flex-col items-center gap-3">
                <span className="text-xs font-medium uppercase tracking-[0.2em] text-[#a3a3a3]">
                  Sphinxified
                </span>
                <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-[#2a2a2a] bg-[#141414]">
                  <Image
                    src={result}
                    alt="Sphinxified headshot"
                    fill
                    className="object-cover"
                    unoptimized
                    sizes="(max-width: 640px) 100vw, 50vw"
                  />
                </div>
              </div>
            </div>
            <div className="mt-10 flex flex-col items-center gap-4">
              <button
                onClick={onSubmit}
                disabled={status === "uploading"}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1a1a1a] px-6 py-3.5 font-medium text-[#fafafa] transition-colors hover:bg-[#262626] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
                </svg>
                Regenerate
              </button>
              <div className="flex items-center gap-3">
                <a
                  href={result}
                  download="sphinxify-headshot.png"
                  className="text-sm text-[#737373] underline underline-offset-2 hover:text-[#a3a3a3]"
                >
                  Download
                </a>
                <button
                  onClick={reset}
                  className="text-sm text-[#737373] underline underline-offset-2 hover:text-[#a3a3a3]"
                >
                  Start over
                </button>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
