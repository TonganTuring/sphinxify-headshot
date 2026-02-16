import { NextRequest, NextResponse } from "next/server";
import { readFile } from "fs/promises";
import { join } from "path";
import OpenAI from "openai";

const SPHINXIFY_PROMPT = `Transform the person in the second image to match the professional headshot style of the first reference image.

Style to replicate from the first image:
- Black and white (monochrome) with balanced grayscale tones
- Soft, diffused studio lighting that minimizes harsh shadows
- Dark charcoal/slate solid background with subtle gradient (lighter behind subject, darker at edges)
- Mid-shot portrait framing (upper chest/shoulders up)
- Professional studio quality, clean and timeless

Photographic realism: The result must look like it was shot with a real professional camera—e.g. a full-frame DSLR or mirrorless with a portrait lens (85–135mm equivalent). Include subtle, natural depth of field (sharp focus on face, gentle falloff), authentic skin texture and pores (no plastic or over-smoothed look), natural fabric detail, and the slight micro-contrast and tonal depth of real film or high-end digital capture. Avoid any flat, synthetic, or obviously AI-generated look.

Clothing: Do NOT copy the reference outfit. Instead, look at what the person is wearing in the second image and give them an outfit that:
- Is inspired by their original look (similar formality, neckline, layering, or vibe)
- Fits the same professional headshot aesthetic (clean, timeless, studio-appropriate)
- Feels like a natural variation—e.g. if they wear a tee, use a similar casual-but-polished top; if they wear a collar, keep that level of formality but in a different cut or texture
- Stays in the same grayscale/neutral palette so it works in monochrome

CRITICAL: Preserve the exact face, identity, and likeness of the person from the second image. Only change the style, lighting, background, and clothing. The output must look like the same person photographed in the reference style with a real professional camera, wearing something that fits the vibe but is their own outfit.`;

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY is not configured. Add it to your .env.local file." },
        { status: 500 }
      );
    }

    const formData = await request.formData();
    const headshotFile = formData.get("headshot") as File | null;

    if (!headshotFile || !(headshotFile instanceof File)) {
      return NextResponse.json(
        { error: "No headshot image provided. Please upload an image file." },
        { status: 400 }
      );
    }

    // Load reference image from public folder
    const referencePath = join(process.cwd(), "public", "reference-style.png");
    const referenceBuffer = await readFile(referencePath);
    const referenceFile = new File([referenceBuffer], "reference-style.png", {
      type: "image/png",
    });

    const openai = new OpenAI({ apiKey });

    const response = await openai.images.edit({
      model: "chatgpt-image-latest",
      image: [referenceFile, headshotFile],
      prompt: SPHINXIFY_PROMPT,
      size: "1024x1024", // Square aspect ratio
      quality: "high",
      output_format: "png",
      input_fidelity: "high", // Preserve face/identity from headshot
      n: 1,
    });

    const imageData = response.data?.[0];
    if (!imageData?.b64_json) {
      return NextResponse.json(
        { error: "No image was generated. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      image: imageData.b64_json,
      contentType: "image/png",
    });
  } catch (error) {
    console.error("Sphinxify error:", error);

    const message =
      error instanceof Error ? error.message : "Failed to transform headshot";
    const status =
      message.includes("OPENAI_API_KEY") ||
      message.includes("401") ||
      message.includes("Incorrect API key")
        ? 401
        : 500;

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred. Please try again.",
      },
      { status }
    );
  }
}
