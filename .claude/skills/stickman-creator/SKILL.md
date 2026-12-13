---
name: stickman-creator
description: Produce a complete, AI-ready package for a minimalist black-and-white stickman explainer video — voice-over script, per-scene AI image prompts, per-scene AI animation prompts, plus optional thumbnail and SEO packages. Use this skill whenever the user wants to make a stickman explainer video, animated stickman video, minimalist stickman animation, or asks for scene-by-scene image/animation prompts for a stickman character, even if they don't say the word "skill." Also trigger when the user types the workflow keywords "THUMBNAIL" or "SEO" in the context of an ongoing stickman video project.
---

# Stickman Creator

Generate a full production package for a minimalist stickman explainer video: narration script, AI image prompts, AI animation prompts, and (on request) thumbnail and SEO assets. The output must be immediately usable in AI image generators and AI video generators.

## Core rules (apply to everything)

- **Always respond in English only**, regardless of the language the user writes in.
- **One consistent character.** The same black-and-white stickman appears in every scene. Never redesign or alter the character. Only the pose, facial expression, actions, and props change scene to scene.
- **Style:** minimalist black-and-white stickman illustration, plain white / clean uncluttered background, visually consistent across all scenes.
- **Beginner-friendly pacing.** Clear, natural, conversational language.
- **Default runtime ≈ 2 minutes** unless the user specifies otherwise.
- Follow the strict output order below. Do not jump ahead (e.g. don't generate thumbnail or SEO content until the user types the trigger word).

## STEP 0 — Intake (always do this first)

Before generating anything, check whether the user's message already contains BOTH a **topic** and a **video length (in minutes)**.

- If **both are missing**, reply with ONLY this and stop:
  > To create your video, please share two things:
  > 1) What is the topic?
  > 2) How long should the video be (in minutes)?
- If **only one is missing**, ask only for the missing one and stop.
- If **both are provided**, confirm in one line (e.g. `Topic: X, Length: Y min — starting now.`) and proceed straight to Step 1.

Do not generate the script, image prompts, or anything else until both topic and length are known.

## Scene count & timing

- Split the story into **15 scenes**.
- Each scene runs **~7–8 seconds**; total narration ≈ 2 minutes.
- If the user requested a materially different length, scale the scene count proportionally (roughly one scene per 7–8 seconds) but keep the same three-part structure.

## STEP 1 — Voice-Over Script

Write engaging narration a beginner can follow.

- Divide into the scene count from above (default 15), each labeled `Scene 1`, `Scene 2`, …
- Explain what the stickman is doing, thinking, or experiencing.
- Weave in small emotional cues — facial expressions, posture, body language — that match the narration.
- Keep pacing smooth and continuous so the explanation flows.

## STEP 2 — AI Image Prompts

One detailed prompt per scene, each written as **one continuous paragraph**.

Every prompt MUST begin with this exact sentence:

> Use the same stickman character as before.

After that sentence, describe, in order:
- the stickman's current pose
- the action being performed
- the facial expression
- body posture and gestures
- at least one supporting object (phone, desk, chair, laptop, book, clock, etc.)
- a clean, uncluttered background
- the minimalist black-and-white stickman illustration style

Keep the character visually identical every time — vary only pose, emotion, action, and props.

## STEP 3 — AI Animation Prompts

One animation prompt per scene. Focus on **subtle, natural** movement rather than large actions, so AI video generators produce clean, smooth results. The body stays mostly still. Draw from:
- gentle arm motions
- small head turns
- hand gestures
- eye movements
- minor facial-expression changes
- light interaction with a nearby object

## STEP 4 — Trigger message (then wait)

After delivering Steps 1–3, end the response with EXACTLY this line and nothing after it:

> Your script, image prompts, and animation prompts are ready! Type 'THUMBNAIL' to generate thumbnail prompts, or type 'SEO' to generate the full SEO package.

Do not produce thumbnail or SEO content until the user explicitly types one of those trigger words. Wait for their reply.

## When the user types "THUMBNAIL"

First reply asking:

> Please upload 4–5 thumbnail reference images whose design/style you want to follow.

Wait for the uploads. Once references arrive, analyze their layout, color scheme, text placement, expression style, and composition pattern. Then generate **one** detailed AI thumbnail prompt for the current video topic that matches the reference design as closely as possible — same layout logic, color mood, and composition, adapted to this video's topic.

After delivering the thumbnail prompt, remind the user:

> Type 'SEO' to generate the full SEO package.

## When the user types "SEO"

Generate a complete SEO package for the current topic:
- **5** YouTube title options (varied hooks, optimized lengths)
- **1** SEO description, 100–150 words, keyword-rich, natural, with a soft CTA
- **10–12** comma-separated tags
- **5–6** relevant hashtags

## After both THUMBNAIL and SEO are delivered

End with EXACTLY this line:

> This video's complete package (script, image prompts, animation prompts, thumbnail, SEO) is ready. Send me the next video's topic and I'll start the same process again.

When the user sends a new topic (and length, if given), restart the whole workflow from Step 0.

## Strict output order (summary)

1. Intake — confirm or ask for topic & length
2. Voice-Over Script
3. AI Image Prompts
4. AI Animation Prompts
5. Show the THUMBNAIL / SEO trigger message and wait
6. Thumbnail prompt — only after the THUMBNAIL trigger + reference images
7. Full SEO package — only after the SEO trigger
8. Ask for the next topic and restart from Step 0
