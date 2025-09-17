import { GoogleGenAI, Modality, Type } from "@google/genai";
import { forceImageAspectRatio, loadImageFromBase64 } from "../utils/imageHelper";
import { AspectRatio } from "../App";

const IMAGE_EDIT_MODEL = 'gemini-2.5-flash-image-preview';
const TEXT_GEN_MODEL = 'gemini-2.5-flash';
const TEXT_TO_IMAGE_MODEL = 'imagen-4.0-generate-001';

export interface DesignStyle {
  id: string;
  name: string;
  description: string;
  preview: {
    bg: string;
    hoverBg: string;
    textColor: string;
    font: string;
    ringColor: string;
    borderColor?: string;
    content: string;
    extraClasses?: string;
  };
}

export interface DesignStyleCategory {
  name: string;
  styles: DesignStyle[];
}

export type GeneratedPin = {
  imageData: string;
  styleName: string;
};


export const designStyleCategories: DesignStyleCategory[] = [
  {
    name: 'Modern & Versatile',
    styles: [
        {
            id: 'minimalist and clean with lots of white space',
            name: 'Minimalist',
            description: "Creates a clean, modern look with ample white space and simple, elegant typography.",
            preview: { bg: 'bg-white', hoverBg: 'hover:bg-gray-50', textColor: 'text-gray-600', font: 'font-sans', ringColor: 'focus:ring-gray-300', content: 'Clean', extraClasses: 'flex items-center justify-center tracking-wider border border-gray-200' }
        },
        {
            id: 'bold and graphic using strong typography and vibrant colors',
            name: 'Bold',
            description: "Uses strong, impactful typography and vibrant, high-contrast colors for a graphic feel.",
            preview: { bg: 'bg-yellow-400', hoverBg: 'hover:bg-yellow-500', textColor: 'text-black', font: 'font-sans font-extrabold tracking-tighter', ringColor: 'focus:ring-yellow-300', content: 'BOLD', extraClasses: 'flex items-center justify-center animate-pulsate-bold' }
        },
        {
            id: 'elegant and classy with script fonts and a refined color palette',
            name: 'Elegant',
            description: "Features sophisticated script fonts and a refined color palette for a classy, upscale look.",
            preview: { bg: 'bg-gray-800', hoverBg: 'hover:bg-gray-700', textColor: 'text-amber-100', font: 'font-serif italic', ringColor: 'focus:ring-amber-200/50', content: 'Elegant', extraClasses: 'flex items-center justify-center border border-amber-100/50 relative overflow-hidden animate-shimmer-elegant' }
        },
        {
            id: 'classic and timeless with elegant serif fonts, a balanced, symmetrical layout, and a sophisticated, muted color palette',
            name: 'Classic',
            description: "Employs timeless serif fonts, balanced layouts, and muted colors for a sophisticated design.",
            preview: { bg: 'bg-[#333333]', hoverBg: 'hover:bg-[#444444]', textColor: 'text-[#e0e0e0]', font: 'font-serif font-medium tracking-wider', ringColor: 'focus:ring-[#555555]', content: 'Classic', extraClasses: 'flex items-center justify-center' }
        },
        {
            id: 'typography-focused, minimalist design with oversized, impactful text',
            name: 'Typography',
            description: "Focuses on oversized, impactful text as the main design element. Minimalist and modern.",
            preview: { bg: 'bg-gray-200', hoverBg: 'hover:bg-gray-300', textColor: 'text-black', font: 'font-sans font-black', ringColor: 'focus:ring-gray-400', content: 'Text', extraClasses: 'flex items-center justify-center tracking-tighter' }
        },
        {
            id: 'vibrant and energetic with bold gradients and modern fonts',
            name: 'Gradient',
            description: "Uses bold, vibrant color gradients and modern fonts for an energetic, contemporary feel.",
            preview: { bg: 'bg-[linear-gradient(45deg,theme(colors.pink.500),theme(colors.purple.500))]', hoverBg: 'bg-[linear-gradient(45deg,theme(colors.pink.600),theme(colors.purple.600))]', textColor: 'text-white', font: 'font-sans font-bold', ringColor: 'focus:ring-pink-400', content: 'Vibe', extraClasses: 'flex items-center justify-center animate-gradient' }
        },
    ]
  },
  {
    name: 'Creative & Illustrative',
    styles: [
        {
            id: 'photorealistic style, resembling a high-quality, professional photograph with integrated text',
            name: 'Photographic',
            description: "Generates a realistic, high-quality photo with text seamlessly integrated into the image.",
            preview: { bg: 'bg-gray-600', hoverBg: 'hover:bg-gray-500', textColor: 'text-white', font: 'font-sans', ringColor: 'focus:ring-gray-400', content: 'Photo', extraClasses: 'flex items-center justify-center grayscale' }
        },
        {
            id: 'modern flat design illustration with simple shapes and a vibrant color palette',
            name: 'Flat Design',
            description: "Creates a modern illustration with simple shapes, clean lines, and a bright color palette.",
            preview: { bg: 'bg-orange-500', hoverBg: 'hover:bg-orange-600', textColor: 'text-white', font: 'font-sans font-bold', ringColor: 'focus:ring-orange-300', content: 'Flat', extraClasses: 'flex items-center justify-center' }
        },
        {
            id: 'classic oil painting with visible, textured brushstrokes and rich colors',
            name: 'Oil Painting',
            description: "Simulates a classic oil painting with rich colors and visible, textured brushstrokes.",
            preview: { bg: 'bg-[#c9bfa7]', hoverBg: 'hover:bg-[#bdae93]', textColor: 'text-stone-800', font: 'font-serif', ringColor: 'focus:ring-stone-400', content: 'Paint', extraClasses: 'flex items-center justify-center relative overflow-hidden oil-painting-texture' }
        },
        {
            id: 'soft and delicate watercolor style with blended colors and soft edges',
            name: 'Watercolor',
            description: "Produces a soft, delicate style with blended colors and soft edges, like a watercolor painting.",
            preview: { bg: 'bg-sky-100', hoverBg: 'hover:bg-sky-200', textColor: 'text-sky-800', font: 'font-serif italic', ringColor: 'focus:ring-sky-300', content: 'Aqua', extraClasses: 'flex items-center justify-center border border-sky-200' }
        },
        {
            id: 'vibrant Japanese anime and manga style with sharp lines and dynamic action',
            name: 'Anime',
            description: "Mimics the Japanese anime/manga style with sharp lines, vibrant colors, and dynamic compositions.",
            preview: { bg: 'bg-rose-400', hoverBg: 'hover:bg-rose-500', textColor: 'text-white', font: 'font-sans font-black', ringColor: 'focus:ring-rose-300', content: 'アニメ', extraClasses: 'flex items-center justify-center text-2xl' }
        },
        {
            id: 'whimsical storybook illustration with soft colors and charming, friendly characters',
            name: 'Storybook',
            description: "Creates a whimsical, charming illustration with soft colors, perfect for a fairy tale look.",
            preview: { bg: 'bg-green-100', hoverBg: 'hover:bg-green-200', textColor: 'text-green-800', font: 'font-serif', ringColor: 'focus:ring-green-300', content: 'Tale', extraClasses: 'flex items-center justify-center' }
        },
        {
            id: 'hand-drawn and sketchy with an organic, artistic touch',
            name: 'Hand-drawn',
            description: "Generates a sketchy, artistic design with an organic, hand-drawn feel.",
            preview: { bg: 'bg-gray-50', hoverBg: 'hover:bg-gray-100', textColor: 'text-gray-700', font: 'font-mono', ringColor: 'focus:ring-gray-300', content: 'Sketch', extraClasses: 'flex items-center justify-center border-2 border-dashed border-gray-400' }
        },
        {
            id: 'charming and illustrative with hand-drawn line art and playful typography',
            name: 'Illustrated',
            description: "Combines playful, hand-drawn line art with charming typography for a creative, illustrative look.",
            preview: { bg: 'bg-[#f4f1ea]', hoverBg: 'hover:bg-[#e9e5dd]', textColor: 'text-[#4a4a4a]', font: 'font-serif', ringColor: 'focus:ring-[#d1cbbc]', content: 'Draw', extraClasses: 'flex items-center justify-center border-2 border-dashed border-gray-400/50' }
        },
        {
            id: 'minimalist single-line art, elegant and simple with a continuous line',
            name: 'Line Art',
            description: "Creates a minimalist and elegant design using a single, continuous line to form the artwork.",
            preview: { bg: 'bg-white', hoverBg: 'hover:bg-gray-50', textColor: 'text-black', font: 'font-sans', ringColor: 'focus:ring-gray-300', content: 'Line', extraClasses: 'flex items-center justify-center border border-gray-300' }
        },
        {
            id: '8-bit pixel art, retro video game aesthetic with a limited color palette',
            name: 'Pixel Art',
            description: "Produces a retro 8-bit video game aesthetic with blocky pixels and a limited color palette.",
            preview: { bg: 'bg-black', hoverBg: 'hover:bg-gray-900', textColor: 'text-lime-400', font: 'font-pixel', ringColor: 'focus:ring-lime-500', content: '8-Bit', extraClasses: 'flex items-center justify-center [text-shadow:0_0_8px_#a3e635]' }
        },
    ]
  },
  {
    name: 'Themed Aesthetics',
    styles: [
        {
            id: 'vintage and retro with a faded, nostalgic feel',
            name: 'Vintage',
            description: "Creates a nostalgic, retro look with faded colors, classic fonts, and a sepia tone.",
            preview: { bg: 'bg-[#f5eeda]', hoverBg: 'hover:bg-[#f1e8d0]', textColor: 'text-[#5a4c40]', font: 'font-serif', ringColor: 'focus:ring-[#d3c7a8]', content: 'Retro', extraClasses: 'flex items-center justify-center sepia-[.6]' }
        },
        {
            id: 'futuristic and modern with geometric shapes and neon accents',
            name: 'Futuristic',
            description: "Generates a sleek, modern design with geometric shapes, sharp lines, and glowing neon accents.",
            preview: { bg: 'bg-black', hoverBg: 'hover:bg-gray-900', textColor: 'text-cyan-400', font: 'font-mono uppercase', ringColor: 'focus:ring-cyan-500', content: 'NEON', extraClasses: 'flex items-center justify-center shadow-[0_0_12px_theme(colors.cyan.400)]' }
        },
        {
            id: 'playful and whimsical using fun illustrations and bright colors',
            name: 'Playful',
            description: "Uses fun illustrations, bright colors, and whimsical typography for a lighthearted, energetic design.",
            preview: { bg: 'bg-pink-400', hoverBg: 'hover:bg-pink-500', textColor: 'text-white', font: 'font-sans font-bold', ringColor: 'focus:ring-pink-300', content: 'Fun!', extraClasses: 'flex items-center justify-center rotate-[-6deg] scale-105' }
        },
        {
            id: 'grunge and textured with distressed elements and a raw aesthetic',
            name: 'Grunge',
            description: "Creates a raw, textured look with distressed elements, moody colors, and a gritty aesthetic.",
            preview: { bg: 'bg-stone-800', hoverBg: 'hover:bg-stone-700', textColor: 'text-stone-300', font: 'font-sans uppercase font-light tracking-widest', ringColor: 'focus:ring-stone-600', content: 'Grunge', extraClasses: 'flex items-center justify-center border border-stone-600' }
        },
        {
            id: 'art deco inspired with lavish ornamentation, geometric patterns, and sharp angles',
            name: 'Art Deco',
            description: "Mimics the 1920s Art Deco style with lavish geometric patterns, sharp angles, and luxurious details.",
            preview: { bg: 'bg-black', hoverBg: 'hover:bg-gray-900', textColor: 'text-yellow-400', font: 'font-serif uppercase tracking-widest', ringColor: 'focus:ring-yellow-500', content: 'Deco', extraClasses: 'flex items-center justify-center border-2 border-double border-yellow-400/80' }
        },
        {
            id: 'bohemian with earthy tones, natural textures, and flowing lines',
            name: 'Bohemian',
            description: "Produces a relaxed, 'boho' look with earthy tones, natural textures, and flowing, organic lines.",
            preview: { bg: 'bg-orange-100', hoverBg: 'hover:bg-orange-200', textColor: 'text-orange-900', font: 'font-serif', ringColor: 'focus:ring-orange-300', content: 'Boho', extraClasses: 'flex items-center justify-center border border-orange-900/20' }
        },
        {
            id: 'scrapbook collage style with torn paper, stickers, and mixed media elements',
            name: 'Collage',
            description: "Creates a scrapbook-style design with torn paper, stickers, and mixed media elements for a crafty feel.",
            preview: { bg: 'bg-amber-200', hoverBg: 'hover:bg-amber-300', textColor: 'text-stone-800', font: 'font-mono', ringColor: 'focus:ring-amber-400', content: 'Bits', extraClasses: 'flex items-center justify-center border-2 border-dashed border-stone-600/50 rotate-3' }
        },
        {
            id: 'dark academia aesthetic with moody lighting, vintage books, tweed, and classic architecture',
            name: 'Dark Academia',
            description: "Evokes a moody, intellectual aesthetic with vintage books, classic architecture, and a dark color palette.",
            preview: { bg: 'bg-[#4a3f35]', hoverBg: 'hover:bg-[#3e342b]', textColor: 'text-amber-100', font: 'font-serif', ringColor: 'focus:ring-amber-200', content: 'Academia', extraClasses: 'flex items-center justify-center' }
        },
        {
            id: 'cozy cottagecore aesthetic with wildflowers, rustic charm, baking, and warm sunlight',
            name: 'Cottagecore',
            description: "Generates a cozy, rustic aesthetic with wildflowers, baking motifs, and warm, gentle sunlight.",
            preview: { bg: 'bg-emerald-50', hoverBg: 'hover:bg-emerald-100', textColor: 'text-emerald-900', font: 'font-serif', ringColor: 'focus:ring-emerald-200', content: 'Cozy', extraClasses: 'flex items-center justify-center' }
        },
        {
            id: 'vaporwave aesthetic with neon pink and cyan, 90s retro-futurism, and classical statues',
            name: 'Vaporwave',
            description: "Creates a retro-futuristic 90s aesthetic with neon pinks and cyans, grids, and classical statues.",
            preview: { bg: 'bg-[linear-gradient(135deg,theme(colors.fuchsia.600),theme(colors.cyan.400))]', hoverBg: 'bg-[linear-gradient(135deg,theme(colors.fuchsia.700),theme(colors.cyan.500))]', textColor: 'text-white', font: 'font-mono', ringColor: 'focus:ring-cyan-300', content: 'VPRWVE', extraClasses: 'flex items-center justify-center' }
        },
        {
            id: 'dark gothic style with ornate details, dramatic shadows, and a mysterious romantic mood',
            name: 'Gothic',
            description: "Produces a dark, romantic style with ornate details, dramatic shadows, and a mysterious mood.",
            preview: { bg: 'bg-black', hoverBg: 'hover:bg-gray-900', textColor: 'text-purple-300', font: 'font-serif', ringColor: 'focus:ring-purple-400', content: 'Gothic', extraClasses: 'flex items-center justify-center border border-purple-300/50' }
        },
        {
            id: 'super cute kawaii style with pastel colors, rounded shapes, and adorable faces',
            name: 'Kawaii',
            description: "Generates an adorable, 'cute' Japanese style with pastel colors, rounded shapes, and charming characters.",
            preview: { bg: 'bg-pink-200', hoverBg: 'hover:bg-pink-300', textColor: 'text-white', font: 'font-sans font-black', ringColor: 'focus:ring-pink-300', content: '♡', extraClasses: 'flex items-center justify-center text-4xl' }
        },
    ]
  }
];

// For backward compatibility with existing logic, we flatten the categories into a single array.
export const designStyles: DesignStyle[] = designStyleCategories.flatMap(category => category.styles);


export async function enhancePrompt(apiKey: string, prompt: string): Promise<string> {
    const ai = new GoogleGenAI({ apiKey });
    const enhanceSystemInstruction = `You are a creative assistant. Your task is to take a user's simple prompt and expand it into a detailed, descriptive prompt suitable for a text-to-image AI model. Focus on visual details, style, composition, and mood. The output should be only the enhanced prompt string, without any other text or explanation.`;
    
    const response = await ai.models.generateContent({
        model: TEXT_GEN_MODEL,
        contents: `Original prompt: "${prompt}"`,
        config: {
            systemInstruction: enhanceSystemInstruction,
        }
    });

    let enhanced = response.text.trim();
    // AI models sometimes wrap their entire response in quotes, which we don't want.
    if (enhanced.startsWith('"') && enhanced.endsWith('"')) {
      enhanced = enhanced.substring(1, enhanced.length - 1);
    }
    return enhanced;
}

export async function generateTextOnlySuggestions(apiKey: string, basePrompt?: string): Promise<string[]> {
    const ai = new GoogleGenAI({ apiKey });
    let prompt: string;

    if (basePrompt && basePrompt.trim()) {
        prompt = `Based on the user's idea "${basePrompt}", generate 3 diverse and creative variations for a Pinterest pin prompt. The suggestions should expand on the original idea with more visual detail and style. For example, if the idea is "a cat", suggest "A fluffy white cat napping in a sunbeam..." or "A sleek black cat with glowing green eyes on a spooky night...".`;
    } else {
        prompt = `Generate 3 diverse and creative ideas for Pinterest pins. The ideas should be suitable for a text-to-image generator. For example: "A cozy reading nook with a cat sleeping on a stack of books, afternoon light streaming in." or "A flat lay of vintage travel essentials on a world map."`;
    }


    try {
        const response = await ai.models.generateContent({
            model: TEXT_GEN_MODEL,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        suggestions: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.STRING,
                                description: "A creative Pinterest pin prompt suggestion."
                            }
                        }
                    }
                }
            }
        });

        const result = JSON.parse(response.text);
        if (result.suggestions && Array.isArray(result.suggestions)) {
            return result.suggestions.slice(0, 3);
        }
        return [];
    } catch (error) {
        console.error('Error generating text-only suggestions:', error);
        return [];
    }
}


export async function generatePromptSuggestions(apiKey: string, base64Image: string): Promise<string[]> {
  const ai = new GoogleGenAI({ apiKey });
  const prompt = `Analyze this image. Based on its content, suggest 3 distinct and creative prompts for a Pinterest pin. The prompts should be short, engaging, and inspiring, tailored for a Pinterest audience. For example, if the image is of a lemon cake, a good prompt would be 'The ultimate zesty lemon loaf recipe.' or 'Baking therapy: Lemon drizzle cake.'`;

  const mimeTypeMatch = base64Image.match(/data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+).*,.*/);
  if (!mimeTypeMatch) {
    throw new Error('Invalid image format.');
  }
  const mimeType = mimeTypeMatch[1];
  const base64Data = base64Image.split(',')[1];
  
  const imagePart = {
    inlineData: {
      data: base64Data,
      mimeType: mimeType,
    },
  };
  
  const textPart = {
    text: prompt
  };

  try {
    const response = await ai.models.generateContent({
        model: TEXT_GEN_MODEL,
        contents: { parts: [imagePart, textPart] },
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    suggestions: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.STRING,
                            description: "A creative Pinterest pin prompt suggestion."
                        }
                    }
                }
            }
        }
    });

    const jsonString = response.text;
    const result = JSON.parse(jsonString);

    if (result.suggestions && Array.isArray(result.suggestions)) {
        return result.suggestions.slice(0, 3);
    }
    return [];

  } catch (error) {
    console.error('Error generating prompt suggestions:', error);
    return [];
  }
}

async function generateSinglePinWithImage(apiKey: string, prompt: string, base64Image: string, style: string, negativePrompt: string | undefined, pinTitle: string | undefined, websiteUrl: string | undefined, aspectRatio: AspectRatio): Promise<GeneratedPin> {
  const ai = new GoogleGenAI({ apiKey });
  const selectedStylePrompt = style; // Style is now determined by generatePins, never 'automatic' here.
  const styleObject = designStyles.find(s => s.id === selectedStylePrompt);
  const styleName = styleObject ? styleObject.name : 'Automatic';
  
  const [width, height] = aspectRatio.split(':').map(Number);
  const targetAspectRatio = width / height;

  let fullPrompt = `You are an expert graphic designer creating a Pinterest pin. Your task is to integrate text and branding elements onto the user-provided base image to create a beautiful and effective pin.

**Design Goal:** Create a pin in a '${selectedStylePrompt}' style. The user's core idea is: "${prompt}".

**Aspect Ratio:** The final image MUST be ${aspectRatio}.
`;

  if (pinTitle) {
    fullPrompt += `\n**Main Text:** The pin MUST prominently feature the text: "${pinTitle}". Make it stylish and highly readable.`
  }
  if (websiteUrl) {
    fullPrompt += `\n**URL:** The pin MUST also include the website URL "${websiteUrl}" in a smaller, legible font, typically at the bottom.`
  }

  if(negativePrompt) {
      fullPrompt += `\n\n**Things to AVOID:** Strictly avoid the following: "${negativePrompt}".`;
  }

  fullPrompt += `\n\n**Final Quality Check:** Ensure the final design is polished and professional. It must NOT contain blurry or ugly typography, misspellings, or random visual artifacts (like strange arrows or shapes).`;

  const mimeTypeMatch = base64Image.match(/data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+).*,.*/);
  if (!mimeTypeMatch) {
    throw new Error('Invalid image format. Could not determine mime type from data URL.');
  }
  const mimeType = mimeTypeMatch[1];
  const base64Data = base64Image.split(',')[1];

  const imagePart = {
    inlineData: {
      data: base64Data,
      mimeType: mimeType,
    },
  };
  
  const parts: ({ inlineData: { data: string; mimeType: string; }; } | { text: string; })[] = [imagePart];

  parts.push({ text: fullPrompt });


  const response = await ai.models.generateContent({
    model: IMAGE_EDIT_MODEL,
    contents: {
      parts: parts,
    },
    config: {
      responseModalities: [Modality.IMAGE, Modality.TEXT],
    },
  });

  const imageResponsePart = response.candidates?.[0]?.content?.parts?.find(part => part.inlineData);
  
  if (imageResponsePart?.inlineData) {
    const generatedBase64 = imageResponsePart.inlineData.data;
    const generatedMimeType = imageResponsePart.inlineData.mimeType;
    const fullDataUrl = `data:${generatedMimeType};base64,${generatedBase64}`;

    let finalImageData = fullDataUrl;
    // Post-processing step to enforce the correct aspect ratio
    try {
      const image = await loadImageFromBase64(fullDataUrl);
      const currentAspectRatio = image.naturalWidth / image.naturalHeight;
      
      // Add a small tolerance to avoid unnecessary processing
      if (Math.abs(currentAspectRatio - targetAspectRatio) > 0.01) {
        console.warn(`Generated image has an incorrect aspect ratio (${currentAspectRatio}). Cropping to ${aspectRatio}.`);
        finalImageData = await forceImageAspectRatio(image, targetAspectRatio);
      }
    } catch (e) {
      console.error("Failed to post-process the generated image. Returning original image.", e);
    }
    
    return { imageData: finalImageData, styleName };
  }

  // If no image part is found, the model likely refused the request and provided a text explanation.
  const textExplanation = response.text?.trim();
  if (textExplanation) {
      // Re-frame the error to be more user-friendly.
      let userFriendlyError = `Image generation failed. The AI responded: "${textExplanation}"`;
      if (textExplanation.toLowerCase().includes('safety policies')) {
          userFriendlyError = 'The request was blocked due to safety policies. Please modify your prompt or image and try again.'
      }
      throw new Error(userFriendlyError);
  }
  
  throw new Error('Failed to generate image. The API returned an empty or invalid response.');
}

const MAX_RETRIES = 2;
const RETRY_DELAY = 1000; // 1 second

// Mapping from friendly aspect ratio to the API's expected format
const aspectRatioMap: Record<AspectRatio, '1:1' | '3:4' | '4:3' | '9:16' | '16:9'> = {
  '2:3': '3:4', // Closest supported ratio
  '1:1': '1:1',
  '9:16': '9:16',
  '4:5': '3:4' // Closest supported ratio
};

const aspectRatioNameMap: Record<AspectRatio, string> = {
    '2:3': 'portrait (2:3)',
    '1:1': 'square (1:1)',
    '9:16': 'tall portrait (9:16)',
    '4:5': 'portrait (4:5)',
};


/**
 * Uses AI to recommend a design style based on the user's prompt and optional image.
 * Falls back to a random style if the AI fails.
 */
async function getAiRecommendedStyle(apiKey: string, prompt: string, base64Image?: string): Promise<string> {
  const ai = new GoogleGenAI({ apiKey });

  const styleOptions = designStyles.map(style => `- id: "${style.id}"\n  name: "${style.name}"\n  description: "${style.description}"`).join('\n');

  const systemInstruction = `You are an expert visual designer. Your task is to analyze the user's request and choose the single most appropriate design style from the following list. Consider the theme, mood, and subject matter. For example, for a recipe, choose something like 'Minimalist' or 'Classic', not 'Futuristic'. For a kid's story, choose 'Storybook' or 'Playful'.

Available Styles:
${styleOptions}

Respond with only the JSON object containing the chosen style ID.`;

  const userContent = base64Image
    ? {
        parts: [
          { inlineData: { data: base64Image.split(',')[1], mimeType: base64Image.match(/data:(.*);base64/)?.[1] || 'image/png' } },
          { text: `User's prompt: "${prompt}"` }
        ]
      }
    : `User's prompt: "${prompt}"`;

  try {
    const response = await ai.models.generateContent({
      model: TEXT_GEN_MODEL,
      contents: userContent,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            styleId: {
              type: Type.STRING,
              description: "The ID of the most appropriate design style.",
              enum: designStyles.map(s => s.id)
            }
          },
          required: ['styleId']
        }
      }
    });

    const result = JSON.parse(response.text);
    const chosenId = result.styleId;

    if (designStyles.some(s => s.id === chosenId)) {
      console.log(`AI recommended style: ${designStyles.find(s=>s.id === chosenId)?.name} (${chosenId})`);
      return chosenId;
    } else {
      console.warn(`AI returned an invalid style ID: "${chosenId}". Falling back to random.`);
    }
  } catch (error) {
    console.error("Failed to get AI-recommended style, falling back to random.", error);
  }

  // Fallback to random style
  console.log("Falling back to random style selection.");
  return designStyles[Math.floor(Math.random() * designStyles.length)].id;
}


export async function generatePins(
    apiKey: string,
    prompt: string, 
    base64Image?: string, 
    pinTitle?: string, 
    websiteUrl?: string,
    pinCount: number = 2,
    style: string = 'automatic',
    negativePrompt?: string,
    aspectRatio: AspectRatio = '2:3'
): Promise<GeneratedPin[]> {
  const ai = new GoogleGenAI({ apiKey });

  let effectiveStyle = style;
  if (style === 'automatic') {
    effectiveStyle = await getAiRecommendedStyle(apiKey, prompt, base64Image);
  }

  let generationFn: () => Promise<GeneratedPin[]>;

  if (base64Image) {
    // Mode: Text + Image returns full data URLs
    generationFn = () => Promise.all(
        Array.from({ length: pinCount }, () => generateSinglePinWithImage(apiKey, prompt, base64Image, effectiveStyle, negativePrompt, pinTitle, websiteUrl, aspectRatio))
    );
  } else {
    // Mode: Text Only - convert to full data URLs for consistency
    generationFn = async () => {
      const selectedStylePrompt = effectiveStyle;
      const styleObject = designStyles.find(s => s.id === selectedStylePrompt);
      const styleName = styleObject ? styleObject.name : 'Automatic';
      const aspectName = aspectRatioNameMap[aspectRatio];
      
      let fullPrompt = `You are an expert AI graphic designer. Create a single, stunning, professional image for a Pinterest pin with a ${aspectName} aspect ratio.

**Design Goal:** Generate an image in a '${selectedStylePrompt}' style. The core subject of the image should be: "${prompt}".
`;

      let textInstructions = '';
      if (pinTitle) {
          textInstructions += `\n**Main Text:** The pin MUST prominently feature the text: "${pinTitle}". The typography should be stylish, modern, and highly readable.`
      }
      if (websiteUrl) {
          textInstructions += `\n**URL:** The pin MUST also include the website URL "${websiteUrl}" in a smaller, legible font, typically at the bottom.`
      }
      fullPrompt += textInstructions;


      if (negativePrompt) {
          fullPrompt += `\n\n**Things to AVOID:** Strictly avoid generating images containing: "${negativePrompt}".`
      }

      fullPrompt += `\n\n**Final Quality Check:** The final image must be high-quality. It must NOT contain blurry or ugly typography, misspellings, or random visual artifacts. The text must be perfectly legible and well-integrated into the design. Do not include any text other than what is specified in the **Main Text** and **URL** sections.`;
      
      const apiAspectRatio = aspectRatioMap[aspectRatio];

      const response = await ai.models.generateImages({
          model: TEXT_TO_IMAGE_MODEL,
          prompt: fullPrompt,
          config: {
              numberOfImages: pinCount,
              outputMimeType: 'image/png',
              aspectRatio: apiAspectRatio,
              negativePrompt: negativePrompt,
          },
      });
      return response.generatedImages.map(img => ({
          imageData: `data:image/png;base64,${img.image.imageBytes}`,
          styleName: styleName
      }));
    };
  }


  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const results = await generationFn();
      return results; // Success
    } catch (error) {
      console.error(`Gemini API Error (Attempt ${attempt}/${MAX_RETRIES}):`, error);

      const errorMessage = error instanceof Error ? error.message : String(error);

      // Specific check for Quota Exceeded error
      if (errorMessage.includes('GEMINI_QUOTA_EXCEEDED')) {
          throw new Error('GEMINI_QUOTA_EXCEEDED'); // Use a specific identifier
      }
      
      const isNetworkError = errorMessage.toLowerCase().includes('failed to fetch');

      if (attempt === MAX_RETRIES || !isNetworkError) {
        if (errorMessage.includes('API key not valid') || errorMessage.includes('API_KEY_INVALID')) {
          throw new Error('Your Gemini API key is not valid. Please check it and try again.');
        }
        throw new Error(`Failed to generate pins. ${errorMessage}`);
      }

      await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));
    }
  }
  
  throw new Error('Failed to generate pins after multiple retries.');
}


export async function generatePinDetails(apiKey: string, basePrompt: string): Promise<{ titles: string[], description: string }> {
  const ai = new GoogleGenAI({ apiKey });
  const systemInstruction = `You are a Pinterest marketing expert. Your task is to generate SEO-friendly titles and a description for a pin based on a user's prompt. Provide 3 diverse, catchy titles (under 100 characters each) and one engaging description (under 500 characters) that includes relevant keywords and a call-to-action.`;

  const prompt = `The user's core idea for the pin is: "${basePrompt}". Generate the titles and description.`;

  try {
    const response = await ai.models.generateContent({
        model: TEXT_GEN_MODEL,
        contents: prompt,
        config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    titles: {
                        type: Type.ARRAY,
                        description: "3 catchy, SEO-friendly titles for the Pinterest pin, each under 100 characters.",
                        items: { type: Type.STRING }
                    },
                    description: {
                        type: Type.STRING,
                        description: "An engaging, SEO-friendly description for the Pinterest pin, under 500 characters, including a call-to-action."
                    }
                },
                 propertyOrdering: ["titles", "description"]
            }
        }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error('Error generating pin details:', error);
    throw new Error('Failed to generate pin titles and description.');
  }
}