---
name: "ai-micro-drama"
description: "Make an AI micro drama episode (vertical short series for TikTok/Reels/Shorts) with Higgsfield: story, script, character sheets, sets and Seedance scene videos."
---

# AI Micro Drama

Use this skill whenever someone wants to create a micro drama, short drama, AI drama, "série verticale", "mini série IA", "drama short", a ReelShort / DramaBox style episode, an episodic AI story with recurring characters, or asks for a script, character sheets or Seedance prompts for a drama series, even if they only give a one-line idea or only ask for one of the steps.

Turn an idea into a finished, addictive vertical drama episode: story, script, characters, character sheets, sets and Seedance 2.5 videos, ready to cut in any editor. Talk to the user in their own language; write every prompt sent to Higgsfield in English, because the models follow English best.

The work is a pipeline where each stage feeds the next, so approve each stage before paying for the next one:

1. Brief → 2. Story bible and episode script → 3. Character sheets → 4. Sets → 5. Scene videos → 6. Edit hand-off

Stop for the user's yes after stages 2, 3 and 4 and before each paid batch of stage 5. Someone who says "do everything without stopping" can skip the stops, but still show the price before spending.

## Money and safety rules

- **Every generation costs credits.** Before any paid batch, price it (`estimate_image_cost` / `estimate_video_cost`) and show the total. Generate only after a clear yes. Never set `use_unlim` unless the user asks to use their free/unlimited generations.
- **Original characters only.** Never copy a real person, a celebrity or a copyrighted character or series. A famous show can be a loose vibe, never a recreation.
- **Keep it platform safe.** Drama, betrayal, slaps, crying, threats are fine; avoid graphic violence, sexual content and minors in romantic or violent scenes, because platforms and the models refuse them.
- If a Higgsfield tool returns an error, a `recovery_tool` or a moderation refusal, follow what it says and tell the user in one sentence; do not loop on the same call.

## 1. Brief

Get what you need in one short exchange; propose defaults for anything the user leaves open, and say them:

| Question | Default |
| --- | --- |
| Idea, genre, tropes | Ask. If none: propose 3 one-line loglines from the Story structure section below and let them pick |
| Episode length | About 2:30, split into 5-6 video generations of 20-30 s |
| Platform and format | Vertical 9:16, TikTok / Reels / Shorts |
| Look | Realistic, cinematic (35 mm film look) |
| Language of the dialogue | English (it reaches the widest audience and the voices are best) |
| Number of episodes planned | Episode 1 now, with a hook for episode 2 |

## 2. Story bible and episode script

Read the Story structure section below before writing. It holds the beat sheet, what makes viewers binge, dialogue rules and a full worked example.

Write one document (a doc artifact if available, otherwise a Markdown file) with exactly these parts, because every later stage reads from them:

1. **Title and episode**, logline (one sentence), tropes used.
2. **Locations**: each set described once in detail (architecture, materials, light, time of day). Add a flashback version when the story needs one (same place, softer, warmer, desaturated).
3. **Characters**: name, age, role, and a fixed visual description (face, hair, build, outfit, one signature accessory) plus one line of personality. Keep 4-7 characters: more is hard to keep consistent and confusing in 2 minutes. These descriptions are copied word for word into every prompt, so make them concrete.
4. **Style prefix**: one paragraph pasted at the start of every video prompt (format, realism, lens, light, the main set). It is what keeps all generations looking like one show.
5. **Timing table**: one row per generation (beat, length), totalling the episode length.
6. **One section per generation**: shots with time ranges inside the generation, dialogue lines with speaker, on-screen text if any, and the full Seedance prompt (see the Prompt templates section below).
7. **Production notes**: continuity props, and the hook for the next episode.

Check before showing it: a hook in the first 3 seconds, every character introduced by the end of the first third, at least two twists, a cliffhanger in the last 10 seconds, about 2.5 spoken words per second at most (count them: too many words and the model rushes or cuts the lines).

## 3. Character sheets

A character sheet is the identity card the video model copies: if it is vague, the face changes from shot to shot.

**Preferred route: Higgsfield's own `character-sheet` workflow.** Load it with `get_workflow_instructions` (`workflow: "character-sheet"`) and follow it with the style "Realism" (or the style the user chose). It casts the character, makes a face, an outfit flat-lay, then a three-panel sheet with `gpt_image_2_6` at 16:9 and 2K. Feed it each character's fixed description from the bible.

**Quick route** (when the user wants it fast or the workflow is unavailable): one `generate_image` per character with `gpt_image_2_6`, aspect ratio `16:9`, `resolution: "2k"`, prompt from the Prompt templates section ("Character sheet"). Three panels on a neutral grey studio background: full body front, full body back, and a close-up portrait.

Either way, **only one face per sheet**, in the portrait panel: the full-body panels are cropped at the neck or seen from behind. Two faces of the same person on one sheet give the video model two slightly different faces to blend, and identity drifts. Regenerate a sheet once if it shows a second face, then tell the user.

Show all sheets together and get approval. Fix only the character the user complains about.

## 4. Sets

One image per location with `gpt_image_2_6`, aspect ratio `9:16` (the video's frame), `resolution: "2k"`, **empty of people**, from the location description in the bible (prompt in the Prompt templates section). Make the flashback version of a set as its own image. An empty set gives the video model the room without extra people it would try to animate.

Optional: create reusable **Elements** with `manage_reference_elements` (`action: "create"`, category `character` or `environment`) from the approved sheets and sets. They help when generating more stills later (placeholders `<<<element_id>>>` in an image prompt). For Seedance 2.5, attach the images directly as described in stage 5.

## 5. Scene videos with Seedance 2.5

Check the model once with `models_explore` (`action: "get"`, `model_id: "seedance_2_5"`): parameters can change. At the time of writing: `mode: "omni_reference"`, `duration` 4-30 s, `resolution` 480p/720p/1080p/4k (default 720p), `generate_audio` true by default, aspect ratios include `9:16`, and up to 30 reference images with the role `image_references`.

For each generation in the script:

- `model: "seedance_2_5"`, `mode: "omni_reference"`, `aspect_ratio: "9:16"`, `duration` = the row in the timing table, `resolution: "720p"` (on a phone 1080p barely shows; offer 1080p if the user wants it), `generate_audio` true so the characters speak.
- `medias`: the sheets of the characters who appear in this generation, then the set image, all with the role `image_references`. Only what this generation needs, usually 2-6 images: extra references dilute identity.
- `prompt`: the style prefix, then which reference is who ("the woman in reference image 1 is Anna, ..."), then the shots with their time ranges, then the dialogue lines in quotes with who says them and how. Template and example in the Prompt templates section.

Order of work: price the whole episode, get the yes, **generate generation 1 alone**, check it with the user, then send the rest together with `generate_video_batch` (they do not depend on each other). Wait for jobs with `jobs_wait` and show them.

Check every clip: same faces as the sheets, the right people in the right shots, lines spoken (and by the right person), no extra limbs or melted hands, nothing unwanted written on screen. Regenerate only the failed generation, changing the prompt to fix what went wrong (shorter dialogue, fewer people in a shot, a clearer reference line).

## 6. Edit hand-off

The episode is cut in an editor (CapCut, Premiere, DaVinci...). Give the user a short checklist:

- Clips in script order; trim dead frames at the start and end of each generation.
- Sound: AI voices sometimes come out strange or at different levels. Lower or mute a bad line rather than regenerating everything, and lay soft music under the flashback and the tense moments to glue the voices.
- Subtitles burned in (most viewers watch muted), short lines, keywords highlighted.
- Series title + episode number after the cold open hook, character name cards when each character first appears, "To be continued" on the cliffhanger.
- Export 1080x1920.

---

# Story structure for an addictive micro drama episode

## Why people binge

A micro drama is watched on a phone, often muted, by someone ready to swipe away. Every rule below serves one of three goals: stop the swipe in the first seconds, keep raising the stakes, and make the next episode feel necessary.

- **Instant emotion first, context later.** Open on the most unfair or shocking moment (humiliation, betrayal, slap, someone thrown out). Explain who these people are only after the viewer cares.
- **A clear victim and clear villains.** The viewer must know in 10 seconds who to root for. Villains are arrogant, cruel, and visibly rich or powerful; the hero is quiet, wronged and smarter than she looks.
- **Reversals every 20-30 seconds.** Each generation ends on a change: a reveal, a turn of power, a new threat.
- **Payoff the viewer has been waiting for.** The humiliated one gets the upper hand on screen, in front of the people who humiliated her.
- **Cliffhanger.** The last 10 seconds open a bigger question than the one just answered, then cut to black.

## Beat sheet for a 2:30 episode (6 generations)

| Gen | Beat | Length | What happens |
| --- | --- | --- | --- |
| 1 | Action hook | 20 s | The most shocking moment of the episode. Ends on a freeze on the hero's face. |
| 2 | Flashback / introductions | 25 s | Calmer, warmer light. Each character shown in a 2-3 s signature shot (name card added in the edit). A key object or secret is planted. |
| 3 | Controversy | 25 s | Back to the present. A document, a will, a test, a video changes everything. Everyone reacts at once. |
| 4 | Twist 1 and 2 | 25 s | The hero's hidden truth comes out, then a second truth hits one of the villains. |
| 5 | Twist 3: dark secret | 25 s | A crime or lie from the past. A slip of the tongue gives a villain away. Danger rises (a weapon, a threat). |
| 6 | Shock return and cliffhanger | 30 s | Someone believed gone appears, or a final reveal flips the twist. Last line opens episode 2. Cut to black. |

For 60-90 s episodes, keep beats 1, 3, 4 and 6. For longer ones, add a confrontation between 4 and 5.

## Dialogue rules

- At most about 2.5 spoken words per second of video, counting every line. A 25 s generation holds about 50-60 words. Video models rush or cut lines beyond that.
- Short, quotable lines. One idea per line. Insults and threats should be specific ("Six years of stealing from us. Get out."), not generic.
- Name the characters in dialogue early ("To my son, Ryan, I leave nothing"): it teaches the audience the cast.
- Put the twist in the last word of the line when possible ("He left it to his daughter.").
- Give each line a speaker and a manner: (cold), (whispering), (laughing), (shouting).
- A narrator voice-over is optional. It helps in the flashback, but AI voices vary; keep it short.

## Trope menu

Mix 3-5 per episode.

- Humiliated maid / waitress / assistant who is secretly the heir
- Billionaire's will, inheritance reading
- Hidden bloodline, DNA test, switched at birth
- Fake death, return from the dead
- Contract marriage, secret identity, disguised CEO
- Betrayal by fiancé(e) or best friend, caught on camera
- Evil stepmother / mother-in-law, golden child sibling
- Revenge after years away, "you don't recognise me?"
- Pregnancy secret, amnesia, twin sister
- Phone filming the villain's confession, going viral

Logline formula: **[underdog] is [humiliated/wronged] by [powerful people] until [reveal] turns the power around, but [bigger secret] threatens everything.**

## Characters

- 4-7 characters. Each has a fixed look (face, hair, build, outfit, one signature accessory) that never changes inside an episode, and one personality line.
- Give each a visual code that reads instantly on a phone: pearls and red lipstick for the cold matriarch, slicked hair and an open collar for the arrogant son, a phone always in hand for the influencer, a uniform for the maid.
- Ages and roles stated (wife, son, fiancée, lawyer, patriarch) so the name cards write themselves.

## Worked example: "The Maid's Inheritance", Episode 1

**Logline.** At a billionaire's will reading, the family humiliates the maid and throws her out, until the will names her as sole heir and every secret in the house starts coming out.

**Tropes.** Humiliated maid · billionaire's will · hidden bloodline · dark family secret · return from the dead.

**Locations.** An old-money mansion drawing room: dark oak panelling, stone fireplace, a portrait of the patriarch above the mantel, green velvet curtains, crystal chandelier, tall double doors, marble chessboard floor, late afternoon warm low light. Flashback: the same room six months earlier, softer, warmer, slightly desaturated.

**Characters.**
- Anna (24), the maid: slim, dark hair in a low bun, black maid's dress, white apron and collar, small silver locket. Quiet, controlled, watchful.
- Margaret Hale (55), the wife: silver-blonde chignon, black high-neck dress, triple pearl necklace, red lipstick. Cold and elegant.
- Ryan Hale (30), the son: tall, slicked-back dark hair, black suit, open white collar, expensive watch. Arrogant, short temper.
- Claire (27), Ryan's fiancée: sleek platinum bob, black satin cocktail dress, phone always in hand. Cruel, amused.
- Mr. Grant (60), the family lawyer: grey beard, round glasses, tweed three-piece suit, leather folder. Calm.
- Victor Hale (70), the billionaire believed dead: white hair, trimmed white beard, navy suit, red tie. Wheelchair in the flashback, walks in with a cane at the end.

**Beats and key lines.**
1. Hook (20 s): a silver tray shatters on the marble; Ryan drags Anna, Claire pours wine on her, the locket slides across the floor. RYAN: "Six years of stealing from us. Get out!" MARGARET (cold): "Leave the uniform at the door." Freeze on Anna's wet face.
2. Flashback (25 s): Anna polishing the desk; Margaret fixing her pearls in a mirror; Ryan, feet on the desk, on his phone; Claire taking a selfie; Victor in his wheelchair by the fire, Anna serving tea. He presses a sealed envelope into her hand. VICTOR (whispering): "When they read my will, open this. Not before."
3. Controversy (25 s): GRANT: "To my son, Ryan, I leave nothing. The house, the company, all of it goes to Anna." RYAN: "The maid?" MARGARET: "She seduced a dying old man." CLAIRE (filming): "Say hi to the internet, gold digger." GRANT: "It's signed, witnessed and legal." MARGARET: "Then she poisoned him."
4. Twists 1-2 (25 s): Anna opens the envelope: a DNA test, 99.98 %. ANNA: "He didn't leave it to the maid. He left it to his daughter." RYAN: "That's a lie. I'm his only child." GRANT (reading): "Ryan, you are not my son. Your mother has known that for thirty years."
5. Twist 3 (25 s): the locket photo of a young maid. ANNA: "Her name was Rose. She worked here twenty-four years ago. Then she disappeared." MARGARET: "Your mother fell down those stairs. It was an accident." ANNA: "I never said she fell." CLAIRE (whispering): "Oh my God… it's still recording." Margaret grabs a letter opener.
6. Return and cliffhanger (30 s): the doors burst open, Victor walks in with a cane. VICTOR: "Put it down, Margaret." RYAN: "We buried you." VICTOR: "You buried a coffin. I wanted to see who would cry." MARGARET (smiling): "You came back for her? Then you should know she isn't your daughter. That test is fake. And I know whose child she really is." Cut to black. "To be continued."

**Episode 2 hook.** Whose daughter is Anna really, why did Victor fake his death, and what happened to Rose?

---

# Prompt templates

All prompts in English. Replace the [brackets]. Copy each character's fixed description from the story bible word for word every time: identical wording gives identical people.

## Style prefix (one per series)

```
Vertical 9:16, photorealistic cinematic micro drama, 35mm film look, shallow depth of field, [light: e.g. warm tungsten practical lighting], [main set in one line: e.g. old-money mansion drawing room with oak panelling, stone fireplace, green velvet curtains, crystal chandelier]. Consistent characters across shots.
```

## Character sheet (quick route, gpt_image_2_6, 16:9, 2k)

```
Professional character reference sheet on a seamless neutral grey studio background, soft even studio light, photorealistic, three panels side by side.
Left panel: full body, front view, standing straight, arms relaxed, framed from the neck down (head out of frame).
Middle panel: full body, back view, same outfit, framed from the neck down.
Right panel: head-and-shoulders portrait, front view, neutral expression, sharp focus on the face.
Character: [name], [age], [origin, skin tone], [eye colour], [hair colour, length, texture, styling], [build].
Outfit: [full outfit, shoes], [signature accessory].
Only one face on the sheet, in the right panel. No text, no labels, no logos.
```

## Set (gpt_image_2_6, 9:16, 2k)

```
Vertical 9:16 photorealistic establishing shot of [location description from the bible], [time of day and light], 35mm film look, empty of people, no text. Wide enough to stage several actors.
```

Flashback version: same prompt plus `softer, warmer, slightly desaturated light, gentle film-grain glow, calm and tidy`.

## Seedance 2.5 generation (omni_reference, 9:16)

Attach, in this order with role `image_references`: the sheets of the characters in the scene, then the set.

```
[Style prefix]
References: the woman in reference image 1 is [Name] ([short description]); the man in reference image 2 is [Name] ([short description]); reference image 3 is the [location].
[0-4 s] [shot type], [what happens, one action per person].
[4-9 s] [shot], [action]. [Name] ([manner]): "[line]"
[9-14 s] [shot], [action]. [Name] ([manner]): "[line]"
[14-20 s] [shot], [action, final image of the generation].
[Energy and camera: e.g. fast handheld, dramatic; or slow push-ins, intimate].
Dialogue spoken clearly in English, natural voices, no subtitles, no on-screen text.
```

Tips:
- One clear action per person per shot. Crowded shots break faces first.
- Close-ups for the big lines; the model keeps faces best when they are large.
- Write the end image of each generation (a freeze, a face, a door opening) so the cuts between generations land.
- "No subtitles, no on-screen text": captions are added in the edit, where they can be fixed.

## Example: generation 1 of "The Maid's Inheritance" (20 s)

References attached: Anna's sheet, Ryan's sheet, Claire's sheet, Margaret's sheet, the drawing room set.

```
Vertical 9:16, photorealistic cinematic micro drama, 35mm film look, shallow depth of field, warm tungsten practical lighting, old-money mansion drawing room with oak panelling, stone fireplace, green velvet curtains, crystal chandelier. Consistent characters across shots.
References: the young woman in reference image 1 is Anna, the maid (black dress, white apron, silver locket); the man in reference image 2 is Ryan (black suit, open collar); the blonde woman in reference image 3 is Claire (black satin dress, phone); the older woman in reference image 4 is Margaret (black dress, pearls); reference image 5 is the drawing room.
[0-4 s] Slow-motion close-up: a silver tray and crystal glasses shatter on the marble floor.
[4-9 s] Medium shot: Ryan grabs Anna by the arm and drags her across the room; Claire laughs and pours red wine over Anna's head. Ryan (furious): "Six years of stealing from us. Get out!"
[9-14 s] Ryan shoves her; Anna falls against the fireplace; her silver locket snaps and slides across the floor. Margaret watches from the sofa without moving. Margaret (cold): "Leave the uniform at the door."
[14-20 s] Low angle from the floor: Anna lifts her wine-soaked face toward the camera, tears in her eyes. Hold.
Fast handheld energy, dramatic.
Dialogue spoken clearly in English, natural voices, no subtitles, no on-screen text.
```