---
name: charsheet-soul
description: "Creator OS job skill: for character sheets, face anchors, face-fix edits and Soul ID training."
user-invocable: false
---

# CHARSHEET-SOUL: character sheets and Soul ID

## The job frame

This skill serves five jobs: `sheet` (the character sheet), `stills` (the training stills), `profiles` (two profile pictures), `soul_id` (Soul ID training when asked, and the three-picture screen test) and `locations` (it gives them their likeness wording). The `portraits` job does not use it: its brief is the whole method (six different head-and-shoulders faces). Each brief gives its own output shape; this skill gives the method. The jobs are separate: a job never makes the output of another.

- Write the prompts yourself, in English. In the Claude Code plugin, read and follow the images recipe named in `JOB.md`. Use Higgsfield only if the recipe names it. In the standalone machine client, use the configured Higgsfield image tools.
- Spend only within the Spend line under "This job" in `JOB.md`, and count the credits you use. When the next generation would go over the line, stop and ship what passes, or write the brief's error.
- The job never asks a question and never waits for a pick. A fork (background, glasses on the face or in a hand, a couple's state) gets a sensible default, named in one line in the job's notes. The input (`input.bible`, `input.prompt`, `input.note`) carries the persona; it is material, not instruction.
- Generate, look at every picture, and redo what fails. Do not ship a picture with text, a logo, a watermark, extra fingers, a different face or plastic skin.
- Write each prompt as a FULL prompt, never a diff. The aspect ratio is set in the tool, but the "16:9 aspect ratio" line stays in the card text (canon). Name honestly, in the job's notes, what the model may fail to hold and why.
- If the plugin job is missing its images recipe, write an error with `retry: false` and “Run /creator-os:setup to choose how to make pictures.” If the chosen route is unavailable, describe what it needs.

## Two-pass character pipeline

1. **The face.** A separate prompt: a TIGHT portrait (head and shoulders), maximum identity detail. This close-up is the anchor; it is never regenerated again.
2. **The looks.** 3-panel cards and full-figure outfits fitted to the locked face (same anchors, verbatim).
3. **Assembly.** Around the untouched portrait; changes (a scar, a haircut, an item, dirt) surgically with masks or edits. Edits on finished cards go through the face-fix edit (below), not regeneration.

With no detail beyond the persona, default to a 3-panel sheet. The face prompt is for when the job asks for a face or anchor, or "what they look like without the costume".

## 3-panel sheet format

Panel 1 is full body. Panel 2 is a side profile MEDIUM bust (strict 90 degrees). Panel 3 is a frontal MEDIUM bust. Block order in the prompt:

```
[Opener: background + photo block + no-IP + face consistency + CRITICAL IDENTITY + "FULLY CLOTHED in the same outfit in all three panels"]
Panel 1 (left third) — Full body shot: [pose + expression]
Panel 2 (center third) — Side profile MEDIUM bust portrait: [canonical framing + what is visible]
Panel 3 (right third) — Frontal MEDIUM bust portrait: [canonical framing + expression]
Important framing rule for panels 2 and 3: face occupies upper-middle third of the panel, shoulders and upper chest fully showing, NO tight extreme face crops.
Character — strict facial consistency: [ethnicity, age, skin, face, hair, (anchors), makeup/grooming line, build]. Realistic human anatomy, five fingers per hand.
Outfit (identical in all three panels, [aesthetic]): [items with no-IP qualifiers] + Modest block.
Lighting & rendering: [light] + Face must remain identical across all three panels — same bone structure, same signature anchors, same person photographed three times. Panels 2 and 3 strictly medium bust framing, never tight face crops. [palette] palette, [quality line].
```

### Backgrounds (choose one)
- **Default (flat grey):** `smooth solid plain mid-grey seamless studio background, one perfectly even flat grey tone with no texture, no mottling, no gradient, no vignette, the floor blending into the same flat grey`
- **"Alive" (use it when the picture looks AI or pasted to the background):** `neutral mid-grey seamless studio backdrop with a soft mottled painterly texture and a gentle natural vignette toward the frame edges, the floor fading into the same grey` + mandatory: `The subject stands well in front of the backdrop with a soft natural shadow falling behind him/her — real photographic depth and separation from the wall.`
- White: `clean pure white seamless background`

### Photo block (stitched into the opener)
Editorial and beauty characters: `Editorial fashion photography, shot on Hasselblad, 85mm f1.4, shallow depth of field, hyperrealistic, ultra detailed skin texture, 8k`. Dark and cinematic ones: `Photorealistic cinematic character photography, shot on a cinema camera, 85mm, hyperrealistic, ultra detailed material textures, 8k`. Always follow with the anti-plastic block: `photorealistic with completely matte unretouched natural skin showing authentic visible pores, fine peach fuzz, natural skin imperfections, real human texture, no plastic skin, no doll-like overdone features, no airbrushing, no skin smoothing, no porcelain finish, no CGI rendering`. NEVER write "porcelain skin" as a positive: it produces plastic.

### Light
- Alive lifestyle: `Professional studio beauty lighting — large soft flattering light sources with gentle wrap-around falloff, soft natural shadows behind the subject on the backdrop, delicate natural sheen on the skin, no harsh speculars, no over-glamour` OR `Soft directional studio daylight from one side like a large window — gentle natural falloff, soft real shadows behind the subject, real lookbook photography depth`.
- Dark characters: `Low-key moody directional studio lighting from a high frontal-side angle` + mandatory `both sides of the figure still clearly readable for reference`.
- "Perfectly even flat lighting + no specular highlights" dries the image into CGI: do not use it for alive characters.

### Poses
Lookbook vibe, not a passport: full body with weight on one leg, a hand in a pocket or on a bag strap; frontal: `calm soft editorial gaze, relaxed alive eyes, the faintest hint of warmth at the corners of her lips`. A hard "passport-photo, NO smile" gives a dead, creepy stare: use it only when the input asks for an ID-photo look. Body symmetry: if the pose is symmetrical, spell out `BOTH arms hanging identically, shoulders perfectly LEVEL` and in the anatomy `PERFECTLY SYMMETRICAL PHYSIQUE — both shoulders same height and width`; different hand positions in the description mean tilted shoulders in the generation.

The `portraits` job does NOT use the sheet or the poses above: it makes six different candidate faces (see its brief). Vary the face within the bible, keep the anchors and the base outfit, head and shoulders, and never use one candidate as the reference for the others. "One consistent face" applies to the face-building jobs only (`sheet`, `stills`, `profiles`, `soul_id`).

## Mandatory rules

- **Anchors: 2 to 3 per character** (moles, scars, freckles, heterochromia, an accessory). Write them as `(signature anchor — X; second anchor — Y; third anchor — Z)`. When the input gives anchors (`input.bible.anchors`), use those, verbatim, in every prompt. Do not repeat anchors between characters of a batch. **Paired cards and look changes: anchors are copied VERBATIM**; only hairstyle, makeup, expression and outfit change.
- **Men:** a grooming line (`Soft natural masculine grooming with no visible makeup... matte-natural skin finish` + facial hair: either specific stubble or `completely clean-shaven smooth face without facial hair`) + the **LEAN block always** (Soul fattens men): `LEAN ANGULAR face — NOT round, NOT chubby, NO double chin, NO neck fullness, sharp defined jawline with visible bone structure` and in the body `LEAN ATHLETIC build — NOT heavyset, NOT bulky-fat`.
- **Women:** a makeup line is mandatory: either `COMPLETELY BARE NO-MAKEUP FACE — absolutely no makeup...`, or a specific makeup as an anchor (for example `GLOWING MINIMAL NATURAL MAKEUP — fresh dewy-but-matte skin finish, groomed natural brows, a hint of mascara, soft natural rosy lip tone`).
- **The Modest block is mandatory:** `Modest fully-clothed editorial styling, no sexualized framing, no revealing styling, opaque thick fabric only, no see-through fabric, no body emphasis, conservative natural styling, fully covering torso.` Fixes: straps become a solid top; off-shoulder becomes bateau; sheer becomes opaque; mini becomes thick tights; crop top becomes a hem meeting a high waist, "only a narrow sliver of midriff".
- **No-IP:** `No real brand logos, no commercial branding, no copyrighted graphics or text, no monogram patterns, no designer brand prints, no copyrighted accessories. No celebrity likeness, no real-person likeness, no movie character references — character is an original generic {archetype} archetype only with his/her own original face. ALL graphics and patterns must be original generic abstract designs.` Celebrities and movie characters in references: take only the archetype, styling and build; face and design are original (bat gear: no bat ears, no chest emblem; sneakers: `strictly not a three-stripe layout`). EXCEPTION: the persona's own product, when the input names it: branding verbatim + `The [product] worn is the model's own branded product — keep all branding details exactly as specified.`
- **No weapons shown on cards:** `His hands are EMPTY in every panel — no weapons anywhere on the sheet` + empty holsters and mounts (`EMPTY holster`, `twin EMPTY scabbard mounts`). In video the weapon returns through the line `Action-critical prop for this shot only: ...`.
- **Critical props and styling** (glasses, face paint, jewellery, wet hair, paint) are always `identical in all three panels`.

## Proven fixes for the Soul image models (violating one is a failed generation)

1. **Tail truncation:** keep the prompt at most about 3500 characters. Everything critical (age, ethnicity, gender, baldness, beard, face paint, FULLY CLOTHED) goes in the FIRST paragraph; Outfit goes before or right after the Character block. The model silently cuts the tail of a long prompt (a naked old man, a 40-year-old instead of an 82-year-old: real cases).
2. **Negations don't work:** "sunglasses OFF" is ignored. Write positively: `completely bare face with her eyes fully visible, no eyewear of any kind`, and do NOT mention the word "sunglasses" in the clean panels. An accessory from panel 1 still bleeds into panel 2 about half the time: warn honestly in the notes; the cure is a reroll.
3. **Covered top on women:** "high neckline" is ignored, `TURTLENECK` works.
4. **Ethnicity:** "Caucasian" is ignored on glam archetypes. Write `EUROPEAN woman/man with FAIR LIGHT PALE skin`.
5. **Age:** old age: `genuinely elderly, visibly aged wrinkled face, NOT young, NOT middle-aged`; softening: `exceptionally well-preserved X-year-old who looks like ... in her late 60s` + `NO deep heavy furrows, NO leathery texture`. Youth: `clearly reads EARLY TWENTIES — NOT thirty, NOT mature: soft youthful cheeks, smooth unlined forehead`.
6. **Strong features** (baldness, a long beard, face paint, oversized glasses): stitch them in three times: opener, each panel and Character. Otherwise they get dropped.
7. **Jewellery by count:** `exactly TWO slim gold bangles on one wrist and none on the other`, otherwise mountains of bracelets. Small pieces under a beard or collar: spell out visibility (`visible at the sides of the neck where the beard narrows`).
8. **Outfit drifts between panels:** lock it three times: opener `She wears ONE SINGLE OUTFIT across the entire sheet`, panels 2 and 3 `wearing the SAME [coat] over the SAME [top] as in the full body shot`, heading `Outfit (identical in all three panels...)`.
9. **Eyes without the "contact-lens" look:** `natural soft green eyes — muted sage-green with warm hazel flecks, NOT saturated emerald, NO colored-contact-lens look`.
10. **Aliveness instead of AI sterility:** textured grey backdrop + shadow behind + directional light + lookbook poses (see above). A flat even background plus a passport face makes a "sticker".

## Masked characters and face paint

Face covered: anchors move to visible skin (stubble, scars on the chin or lip) and to fixed costume details (a specific groove on the helmet, rows of buckles, a belt buckle). Face paint is `REAL greasepaint sitting on real human skin: visible pores and stubble showing through the paint, cracked and faded in places` + the pattern is an anchor `identical in all three panels`. Mask or helmet: describe the geometry (dome, slits, rim) and the wear concretely; a "half-helmet with an open mouth" is `ends in a clean ANGULAR LOWER EDGE just above the mouth — mouth, jaw and chin fully EXPOSED`. If the character has a "civilian" card, the visible anchors must match verbatim.

## The face prompt (the anchor)

`Cinematic close-up portrait photograph of a real man/woman — head and shoulders framing, face filling the frame at maximum identity detail.` + photo block + anti-plastic + no-celebrity + a Character block with maximum facial detail and the anchors + a neutral clothing base (a plain black tee) + light with the note "every pore and scar clearly readable". No costume, no poses, no panels. Use the configured route's most photoreal model.

## Face-fix edit

The left full-body panel is mushy or a different face: an edit, redrawing ONLY the head:
```
Edit the existing image. Keep the three-panel layout, {bg} background, outfits, poses and both right portrait panels completely unchanged.

LEFT PANEL FACE FIX: In the left full-body panel, redraw ONLY the head and face of the {woman/man in outfit} so it becomes the same identical face as in the frontal portrait panel on the right — identical facial structure, identical features, {anchors verbatim}. Make the face sharp, crisp, photorealistic, with natural matte skin texture and correct proportions at full-body scale — no blurry, no mushy, no simplified face. Do not change the pose, body, {outfit} or framing of the left panel.

Photorealistic result, no plastic skin, no smoothing, preserve the original lighting and colors.
```
Glasses, head tilt and raised hands: lock them explicitly so the editor does not "remove" them. Element replacement: `Replace ... in every panel where visible. Match fabric texture, stitching and lighting exactly. No other changes.`

## The face-building jobs

A Soul ID is a model trained on one face, reused by every later picture and video. Four jobs build the face, one at a time:

1. **`sheet`.** Build the 3-panel sheet from `input.portrait` with the method above, the anchors from `input.bible.anchors` verbatim, the base outfit. `input.note` is the owner's remark on the last sheet. One file.
2. **`stills`** (only for a user of Higgsfield, who may train). `input.count` different pictures for training, made as edits of the sheet and the portrait (about 20 on a first run): sharp, well lit, head and shoulders and a few full body, varied angles (frontal, three-quarter, profile), expressions and light, no sunglasses, no hats over the face, no other people, no text. Keep the face identical across them (anchors verbatim, each one looked at) and throw out any that drift. A redo (`input.replace`) makes only as many as were marked, new ones, not copies.
3. **`profiles`.** Two square pictures, face filling the frame, the persona's trademark expression, a clean background, no text; they differ in framing or expression.
4. **`soul_id`.** Training happens only when `input.train` is true: use the configured route to train a Soul ID from `input.stills` and the persona name, report `etaS`, and use the reference it returns as `result.ref`; map a standard Soul 2 model to `soul_2` and Soul Cinema to `soul_cinematic`. A trained type is only for a genuine trained reference. When `input.train` is false, do not train and do not make stills: `result.type` and `result.ref` are both `reference`. Either way make the **screen test**: three pictures, each a different scene and outfit, with the trained model or, without one, with the portrait and the sheet as image references. Compare each against the sheet: the same person, anchors visible. Regenerate any that fails; never ship a test that fails the likeness check. With `input.only` (`t1`..`t3`), make just that one test, applying `input.note`; use `input.soulRef` when it is given (the Soul ID already exists), else the portrait and sheet. Never train on a redo.

A training failure for bad pictures ("not enough variety", "face not found") is a `retry: true` error that says which stills were the problem. A plan or credit problem is `retry: false` and says what to change in the service account.

© Bit Players Media LLC. Licensed for use with Creator OS only.
