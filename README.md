# Sphinxify

Transform your headshots into professional black & white portraits using OpenAI's image model. Sphinxify matches your photo to a reference style—soft lighting, dark background, and timeless professional look.

## Setup

1. **Get an OpenAI API key**  
   [Create one at platform.openai.com](https://platform.openai.com/api-keys)

2. **Add your API key**  
   Create `.env.local` in the project root:

   ```bash
   OPENAI_API_KEY=sk-your-key-here
   ```

3. **Run the app**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## How it works

- Upload a headshot (PNG, JPG, or WebP).
- The app sends your image plus the reference style image to OpenAI's Images Edit API.
- The model transforms your headshot to match:
  - Black and white, soft studio lighting
  - Dark charcoal background
  - Similar clothing (light t-shirt, textured jacket)
  - Same framing and professional quality

The reference image in `public/reference-style.png` defines the target style. Replace it to change the look.
