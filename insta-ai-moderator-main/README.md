# Instagram Clone - AI Content Moderation Integration Guide

## 🎯 Project Overview

This is an **Instagram-like social media UI** with built-in content moderation for both **text comments** and **image text detection (OCR)**. The app uses **Tesseract.js** for client-side OCR to scan uploaded images for harmful text before allowing posts.

---

## 📁 Project Structure

```
src/
├── components/instagram/
│   ├── Layout.tsx              # Responsive layout (desktop sidebar + mobile bottom nav)
│   ├── Stories.tsx              # Instagram stories bar
│   ├── FeedPost.tsx             # Individual feed post (like, comment, share, save)
│   ├── CommentSheet.tsx         # Bottom sheet for comments
│   ├── HarmfulContentModal.tsx  # iFrame-style explanation modal for flagged content
│   ├── ReelsView.tsx            # Vertical scrolling reels
│   ├── SearchPage.tsx           # Explore/search page
│   ├── ProfilePage.tsx          # User profile page
│   └── CreatePage.tsx           # Post creation with image upload + OCR scanning
├── contexts/
│   └── PostsContext.tsx         # Shared state for posts across pages
├── data/
│   └── mockData.ts             # Mock posts, reels, stories data
├── utils/
│   └── contentFilter.ts        # ⚠️ Content moderation (text + image text)
├── pages/
│   ├── Index.tsx               # Home feed page
│   ├── Reels.tsx               # Reels page
│   ├── SearchPageRoute.tsx     # Search page
│   ├── Profile.tsx             # Profile page
│   └── Create.tsx              # Create post page
└── App.tsx                     # Routes + PostsProvider
```

---

## 🖼️ Image Posting + OCR Detection Flow

### How It Works (Currently Implemented)

1. User clicks **Create** (+ icon) in navigation
2. **Uploads an image** via drag & drop or file picker
3. **Tesseract.js OCR** scans the image for text (with progress animation)
4. Detected text runs through **content filter** (harmful word list)
5. If harmful text is found → **Image Blocked modal** shows:
   - The detected text with harmful words highlighted
   - Why each word is harmful
   - Suggested alternatives
   - Image is NOT posted
6. If clean → User adds caption → Caption also checked → Post appears in feed

### Architecture

```
User uploads image
       ↓
CreatePage.tsx → Tesseract.js OCR
       ↓
Detected text → contentFilter.ts → checkContent()
       ↓
If harmful text in image → HarmfulContentModal (Image Blocked)
If clean → User writes caption → checkContent(caption)
       ↓
If caption harmful → HarmfulContentModal (Comment Blocked)
If all clean → addPost() → appears in feed
```

---

## 🤖 AI Integration Steps (for Amazon Q CLI)

### Quick Prompt for Amazon Q

Open Amazon Q CLI in VS Code and paste:

```
I have an Instagram clone React app with client-side content moderation.
Currently it uses:
1. Tesseract.js for OCR (extracting text from images)
2. A keyword-based harmful word filter (src/utils/contentFilter.ts)

I want to upgrade to AI-powered moderation. Please:

1. Create a Supabase Edge Function "moderate-content" that calls the 
   Lovable AI Gateway (https://ai.gateway.lovable.dev/v1/chat/completions)
   with model "google/gemini-2.5-flash" to analyze text for harmful content
   
2. Create a Supabase Edge Function "analyze-image" that accepts a base64 
   image and uses the AI model with vision capabilities to detect harmful 
   content in images (text, symbols, gestures, etc.)

3. Update src/utils/contentFilter.ts to:
   - Make checkContent() async
   - Call the edge function instead of local word matching
   - Keep the local filter as fallback

4. Update src/components/instagram/CreatePage.tsx to:
   - Replace Tesseract.js OCR with the AI image analysis edge function
   - Handle async scanning with loading states
   - Show results in the existing HarmfulContentModal

5. Update src/components/instagram/CommentSheet.tsx to handle async checkContent

The FilterResult interface is:
{
  isHarmful: boolean;
  flaggedWords: Array<{ word: string; reason: string; alternative: string }>;
  originalText: string;
  suggestedText: string;
}

The HarmfulContentModal already supports custom title/subtitle props.
Keep all existing UI components and design system unchanged.
```

### Step-by-Step Manual Integration

#### Step 1: Create Edge Function for Text Moderation

```bash
supabase functions new moderate-content
```

```typescript
// supabase/functions/moderate-content/index.ts
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  const { text } = await req.json();
  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

  const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${LOVABLE_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash",
      messages: [
        {
          role: "system",
          content: `Analyze text for harmful content. Check for: hate speech, bullying,
          violence, profanity, self-harm, explicit content. For each flagged word,
          explain why it's harmful and suggest a respectful alternative.`
        },
        { role: "user", content: `Analyze: "${text}"` }
      ],
      tools: [{
        type: "function",
        function: {
          name: "moderate_content",
          parameters: {
            type: "object",
            properties: {
              isHarmful: { type: "boolean" },
              flaggedWords: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    word: { type: "string" },
                    reason: { type: "string" },
                    alternative: { type: "string" }
                  },
                  required: ["word", "reason", "alternative"]
                }
              },
              suggestedText: { type: "string" }
            },
            required: ["isHarmful", "flaggedWords", "suggestedText"]
          }
        }
      }],
      tool_choice: { type: "function", function: { name: "moderate_content" } }
    }),
  });

  const data = await response.json();
  const result = JSON.parse(data.choices[0].message.tool_calls[0].function.arguments);
  
  return new Response(JSON.stringify(result), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
```

#### Step 2: Create Edge Function for Image Analysis

```typescript
// supabase/functions/analyze-image/index.ts
serve(async (req) => {
  const { imageBase64 } = await req.json();
  
  const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${Deno.env.get("LOVABLE_API_KEY")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash",
      messages: [{
        role: "user",
        content: [
          {
            type: "text",
            text: "Analyze this image for harmful text, offensive symbols, or inappropriate content. Extract any text visible and check if it contains harmful language."
          },
          {
            type: "image_url",
            image_url: { url: imageBase64 }
          }
        ]
      }],
      tools: [/* same moderate_content tool as above */],
      tool_choice: { type: "function", function: { name: "moderate_content" } }
    }),
  });
  // ... parse and return result
});
```

---

## 🔧 Current Features

| Feature | Status | Description |
|---------|--------|-------------|
| **Desktop Layout** | ✅ | Full-screen with sidebar navigation (Instagram Web style) |
| **Mobile Layout** | ✅ | Bottom navigation, mobile header |
| Feed with 10+ posts | ✅ | Scrollable Instagram-style feed |
| **Image Posting** | ✅ | Upload image, add caption, post to feed |
| **OCR Image Scanning** | ✅ | Tesseract.js scans images for text |
| **Image Text Filtering** | ✅ | Harmful text in images blocks posting |
| Stories bar | ✅ | Horizontal scrollable with gradient rings |
| Like (tap + double-tap) | ✅ | Heart animation on double-tap |
| Comments | ✅ | Bottom sheet with full comment thread |
| Comment moderation | ✅ | Harmful words blocked + explanation |
| Share (copy link) | ✅ | Copies post link to clipboard |
| Save/Bookmark | ✅ | Toggle bookmark on posts |
| Reels | ✅ | Vertical snap-scrolling with actions |
| Search/Explore | ✅ | Grid layout with category filters |
| Profile | ✅ | Profile stats, grid, tabs |
| Bottom navigation | ✅ | All 5 tabs functional |

---

## 🎨 Design System

- **Background**: Pure black (Instagram dark mode)
- **Text**: White on dark surfaces
- **Accent**: Instagram blue (`hsl(210, 100%, 56%)`) for interactive elements
- **Stories**: Instagram gradient ring (orange → pink → purple)
- **Hearts**: Red for likes
- **Font**: Inter (body), Grand Hotel (logo)
- **Layout**: Desktop sidebar (72px collapsed / 244px expanded), mobile bottom nav
