var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/shared/schema/core.ts
function make(kind, run, optional2) {
  return optional2 ? { kind, optional: optional2, run, parse: (v) => run(v, "") } : { kind, run, parse: (v) => run(v, "") };
}
function string(min, max, pattern) {
  return make("string", (v, p) => {
    if (typeof v !== "string") return fail(p, "must be a string");
    if (v.length < min) return fail(p, min === 1 ? "is required" : `must be at least ${min} characters`);
    if (v.length > max) return fail(p, `must be at most ${max} characters`);
    if (pattern && !pattern.test(v)) return fail(p, "has the wrong format");
    return ok(v);
  });
}
function int(min, max) {
  return make("int", (v, p) => {
    if (typeof v !== "number" || !Number.isInteger(v)) return fail(p, "must be a whole number");
    if (v < min || v > max) return fail(p, `must be between ${min} and ${max}`);
    return ok(v);
  });
}
function number(min = -Infinity, max = Infinity) {
  return make("number", (v, p) => {
    if (typeof v !== "number" || !Number.isFinite(v)) return fail(p, "must be a number");
    if (v < min || v > max) return fail(p, `must be between ${min} and ${max}`);
    return ok(v);
  });
}
function bool() {
  return make("bool", (v, p) => typeof v === "boolean" ? ok(v) : fail(p, "must be true or false"));
}
function literal(value) {
  return make("literal", (v, p) => v === value ? ok(value) : fail(p, `must be ${JSON.stringify(value)}`));
}
function enumeration(values) {
  return make(
    "enum",
    (v, p) => typeof v === "string" && values.includes(v) ? ok(v) : fail(p, `must be one of ${values.join(", ")}`)
  );
}
function unknown() {
  return make("unknown", (v, p) => v === void 0 ? fail(p, "is required") : ok(v));
}
function array(item, min = 0, max = Infinity) {
  return make("array", (v, p) => {
    if (!Array.isArray(v)) return fail(p, "must be a list");
    if (v.length < min || v.length > max) {
      return fail(p, min === max ? `must have exactly ${min} items` : `must have ${min} to ${max} items`);
    }
    const out = [];
    const issues = [];
    v.forEach((x, i) => {
      const r = item.run(x, atIndex(p, i));
      if (r.ok) out.push(r.value);
      else issues.push(...r.issues);
    });
    return issues.length ? { ok: false, issues } : ok(out);
  });
}
function tuple(items) {
  return make("tuple", (v, p) => {
    if (!Array.isArray(v) || v.length !== items.length) return fail(p, `must have exactly ${items.length} items`);
    const out = [];
    const issues = [];
    items.forEach((schema, i) => {
      const r = schema.run(v[i], atIndex(p, i));
      if (r.ok) out.push(r.value);
      else issues.push(...r.issues);
    });
    return issues.length ? { ok: false, issues } : ok(out);
  });
}
function optional(schema) {
  return make("optional", (v, p) => v === void 0 ? ok(void 0) : schema.run(v, p), true);
}
function nullable(schema) {
  return make("nullable", (v, p) => v === null ? ok(null) : schema.run(v, p));
}
function record(value, keys) {
  return make("record", (v, p) => {
    if (typeof v !== "object" || v === null || Array.isArray(v)) return fail(p, "must be an object");
    const out = {};
    const issues = [];
    for (const [k, x] of Object.entries(v)) {
      const here = at(p, k);
      const kr = k === "__proto__" ? fail(here, "is not an allowed key") : keys ? keys.run(k, here) : ok(k);
      if (!kr.ok) {
        issues.push(...kr.issues);
        continue;
      }
      const r = value.run(x, here);
      if (r.ok) Object.defineProperty(out, k, { value: r.value, enumerable: true, writable: true, configurable: true });
      else issues.push(...r.issues);
    }
    return issues.length ? { ok: false, issues } : ok(out);
  });
}
var ok, fail, at, atIndex;
var init_core = __esm({
  "src/shared/schema/core.ts"() {
    "use strict";
    ok = (value) => ({ ok: true, value });
    fail = (path, message) => ({ ok: false, issues: [{ path, message }] });
    at = (path, key) => path ? `${path}.${key}` : key;
    atIndex = (path, i) => `${path}[${i}]`;
  }
});

// src/shared/schema/object.ts
function object(shape) {
  const keys = Object.keys(shape);
  return make("object", (v, p) => {
    if (!isPlain(v)) return fail(p, "must be an object");
    const out = {};
    const issues = [];
    for (const k of keys) {
      const child = shape[k];
      const x = v[k];
      if (x === void 0 && child.optional) continue;
      const r = child.run(x, at(p, k));
      if (r.ok) out[k] = r.value;
      else issues.push(...r.issues);
    }
    for (const k of Object.keys(v)) {
      if (!Object.hasOwn(shape, k)) issues.push({ path: at(p, k), message: "is not an allowed field" });
    }
    return issues.length ? { ok: false, issues } : ok(out);
  });
}
function union(tag, variants) {
  const names = Object.keys(variants);
  return make("union", (v, p) => {
    if (!isPlain(v)) return fail(p, "must be an object");
    const t = v[tag];
    if (typeof t !== "string" || !Object.hasOwn(variants, t)) {
      return fail(at(p, tag), `must be one of ${names.join(", ")}`);
    }
    return variants[t].run(v, p);
  });
}
var isPlain, s;
var init_object = __esm({
  "src/shared/schema/object.ts"() {
    "use strict";
    init_core();
    isPlain = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
    s = {
      string,
      int,
      number,
      bool,
      literal,
      enum: enumeration,
      unknown,
      array,
      tuple,
      optional,
      nullable,
      record,
      object,
      union
    };
  }
});

// src/shared/enums.ts
var PERSONA_STATUS_VALUES, MEDIA_STATUS_VALUES, VIDEO_STEP_VALUES, VIDEO_FORMAT_VALUES, PLATFORM_VALUES, HISTORY_SUBJECT_VALUES, HISTORY_KIND_VALUES, MEASURE_VALUES;
var init_enums = __esm({
  "src/shared/enums.ts"() {
    "use strict";
    PERSONA_STATUS_VALUES = ["setup", "locked"];
    MEDIA_STATUS_VALUES = ["pending", "new", "picked", "approved", "rejected", "kept"];
    VIDEO_STEP_VALUES = ["script", "beats", "generate", "review", "post", "posted"];
    VIDEO_FORMAT_VALUES = ["talking", "narrated"];
    PLATFORM_VALUES = ["tiktok", "instagram", "facebook", "youtube"];
    HISTORY_SUBJECT_VALUES = ["persona", "video", "media", "post"];
    HISTORY_KIND_VALUES = [
      "decided",
      "edited",
      "prompted",
      "generated",
      "posted",
      "failed",
      "idea",
      "imported"
    ];
    MEASURE_VALUES = ["views", "likes", "comments", "saves", "shares", "follows", "store_visits", "sales"];
  }
});

// src/shared/bible.ts
var BIBLE_LIMITS, L, SLUG_RE, outfit, location, BIBLE_SHAPE, BibleSchema, BIBLE_KEYS;
var init_bible = __esm({
  "src/shared/bible.ts"() {
    "use strict";
    init_object();
    BIBLE_LIMITS = {
      name: [1, 60],
      age: [0, 150],
      niche: [1, 80],
      usp: [0, 400],
      ethnicity: [0, 200],
      look: [1, 300],
      backstory: [1, 2e3],
      reasonOnline: [0, 400],
      signoff: [0, 200],
      gesture: [0, 200],
      guardrail: [1, 400],
      anchor: [1, 200],
      outfitName: [1, 60],
      outfitDescription: [0, 400],
      outfitRule: [0, 300],
      specialRule: [0, 300],
      locationName: [1, 60],
      locationNotes: [0, 300],
      voice: [0, 300],
      displayName: [1, 60],
      username: [1, 30],
      bioLine: [1, 150],
      bioTikTok: [0, 80]
    };
    L = BIBLE_LIMITS;
    SLUG_RE = /^[a-z0-9_]{1,40}$/;
    outfit = s.object({
      name: s.string(...L.outfitName),
      description: s.string(...L.outfitDescription)
    });
    location = s.object({
      slug: s.string(1, 40, SLUG_RE),
      name: s.string(...L.locationName),
      notes: s.string(...L.locationNotes)
    });
    BIBLE_SHAPE = {
      name: s.string(...L.name),
      age: s.int(...L.age),
      niche: s.string(...L.niche),
      usp: s.string(...L.usp),
      ethnicity: s.string(...L.ethnicity),
      look: s.string(...L.look),
      backstory: s.string(...L.backstory),
      reasonOnline: s.string(...L.reasonOnline),
      signoff: s.string(...L.signoff),
      gesture: s.string(...L.gesture),
      guardrail: s.string(...L.guardrail),
      anchors: s.tuple([s.string(...L.anchor), s.string(...L.anchor), s.string(...L.anchor)]),
      outfits: s.tuple([
        s.object({ name: s.literal("Base"), description: s.string(1, L.outfitDescription[1]) }),
        outfit,
        outfit,
        outfit
      ]),
      outfitRule: s.string(...L.outfitRule),
      specialRule: s.string(...L.specialRule),
      locations: s.tuple([location, location, location, location]),
      voice: s.object({
        accent: s.string(...L.voice),
        age: s.string(...L.voice),
        delivery: s.string(...L.voice),
        texture: s.string(...L.voice),
        seedLine: s.string(...L.voice),
        rule: s.string(...L.voice)
      }),
      bio: s.object({
        displayName: s.string(...L.displayName),
        username: s.string(...L.username),
        lines: s.array(s.string(...L.bioLine), 1, 5),
        tiktok: s.string(...L.bioTikTok)
      })
    };
    BibleSchema = s.object(BIBLE_SHAPE);
    BIBLE_KEYS = Object.keys(BIBLE_SHAPE);
  }
});

// src/shared/kit.ts
var ZOOM_VALUES, CAPTION_PRESET_VALUES, SOUL_TYPE_VALUES, SOUL_STATUS_VALUES, MediaIdSchema, CaptionStyleSchema, FinishChoicesSchema, KitSchema;
var init_kit = __esm({
  "src/shared/kit.ts"() {
    "use strict";
    init_bible();
    init_object();
    ZOOM_VALUES = ["soft", "hard"];
    CAPTION_PRESET_VALUES = ["persona", "bold", "clean"];
    SOUL_TYPE_VALUES = ["soul_2", "soul_cinematic", "reference"];
    SOUL_STATUS_VALUES = ["training", "ready", "approved", "rejected"];
    MediaIdSchema = s.string(1, 60);
    CaptionStyleSchema = s.object({
      font: s.string(1, 80),
      size: s.int(8, 300),
      primary: s.string(1, 40),
      outline: s.string(1, 40),
      highlight: s.string(1, 40),
      box: s.string(0, 40),
      positionY: s.number(0, 1e4),
      hookSeconds: s.number(0, 30),
      uppercase: s.bool(),
      maxWords: s.int(1, 20)
    });
    FinishChoicesSchema = s.object({
      zoom: s.enum(ZOOM_VALUES),
      broll: s.bool(),
      captions: s.object({ preset: s.enum(CAPTION_PRESET_VALUES), style: s.optional(CaptionStyleSchema) })
    });
    KitSchema = s.object({
      portrait: s.optional(MediaIdSchema),
      sheet: s.optional(MediaIdSchema),
      profile: s.optional(MediaIdSchema),
      soul: s.optional(
        s.object({
          ref: s.string(1, 200),
          type: s.enum(SOUL_TYPE_VALUES),
          status: s.enum(SOUL_STATUS_VALUES),
          tests: s.array(MediaIdSchema, 0, 12)
        })
      ),
      voice: s.optional(s.object({ sample: MediaIdSchema, cloneRef: s.optional(s.string(1, 200)) })),
      locations: s.record(MediaIdSchema, s.string(1, 40, SLUG_RE)),
      post: FinishChoicesSchema,
      shotPreset: s.optional(s.object({ talking: s.optional(s.string(0, 4e3)), narrated: s.optional(s.string(0, 4e3)) }))
    });
  }
});

// src/shared/job-io/spend.ts
var SPEND_MAX_SERVICES, record2, SpendSchema;
var init_spend = __esm({
  "src/shared/job-io/spend.ts"() {
    "use strict";
    init_core();
    init_object();
    SPEND_MAX_SERVICES = 8;
    record2 = s.record(s.number(0, 1e5), s.string(1, 40, /^[a-z0-9-]+$/));
    SpendSchema = s.optional(
      make("spend", (v, p) => {
        const r = record2.run(v, p);
        if (!r.ok) return r;
        return Object.keys(r.value).length > SPEND_MAX_SERVICES ? fail(p, `must name at most ${SPEND_MAX_SERVICES} services`) : ok(r.value);
      })
    );
  }
});

// src/shared/job-io/persona.ts
var text, slug, baseOutfit, look, anchors, ethnicity, outfits, voice, bibleLook, PERSONA_INPUT, PERSONA_RESULT;
var init_persona = __esm({
  "src/shared/job-io/persona.ts"() {
    "use strict";
    init_bible();
    init_kit();
    init_object();
    init_spend();
    text = s.string(0, 2e3);
    slug = s.string(1, 40, SLUG_RE);
    baseOutfit = s.object({ name: s.literal("Base"), description: s.string(1, BIBLE_LIMITS.outfitDescription[1]) });
    ({ look, anchors, ethnicity, outfits, voice } = BIBLE_SHAPE);
    bibleLook = s.object({ look, anchors, ethnicity });
    PERSONA_INPUT = {
      bible: s.object({ prompt: text, current: s.optional(BibleSchema), change: s.optional(text) }),
      // The first outfit (the base one in the character sheet) is all the portraits need: outfits is a list of one.
      portraits: s.object({
        bible: s.object({ look, anchors, ethnicity, outfits: s.tuple([baseOutfit]) }),
        round: s.int(1, 1e3),
        prompt: s.optional(text),
        count: s.literal(6)
      }),
      sheet: s.object({
        bible: s.object({ look, anchors, ethnicity, outfits }),
        portrait: MediaIdSchema,
        note: s.optional(text)
      }),
      // A redo: `replace` lists the marked stills, `count` is their number. `then: 'train'` queues the Soul ID on completion.
      stills: s.object({
        bible: bibleLook,
        portrait: MediaIdSchema,
        sheet: MediaIdSchema,
        count: s.int(1, 30),
        replace: s.optional(s.array(MediaIdSchema, 0, 30)),
        then: s.optional(s.literal("train"))
      }),
      profiles: s.object({ portrait: MediaIdSchema, sheet: MediaIdSchema, count: s.literal(2) }),
      // `only` (t1|t2|t3) redoes one test; `soulRef` is the existing kit.soul.ref for that redo.
      soul_id: s.object({
        bible: s.object({ look, anchors, ethnicity, outfits }),
        portrait: MediaIdSchema,
        sheet: MediaIdSchema,
        stills: s.array(MediaIdSchema, 0, 30),
        train: s.bool(),
        soulRef: s.optional(s.string(1, 200)),
        only: s.optional(slug),
        note: s.optional(text)
      }),
      locations: s.object({
        locations: s.array(s.object({ slug, name: s.string(1, 60), notes: s.string(0, 300) }), 1, 4),
        only: s.optional(slug),
        prompt: s.optional(text)
      }),
      voices: s.object({ voice, signoff: s.string(0, 200), count: s.literal(3) })
    };
    PERSONA_RESULT = {
      bible: s.object({ bible: BibleSchema }),
      portraits: s.object({ media: s.array(MediaIdSchema, 6, 6), spend: SpendSchema }),
      sheet: s.object({ sheet: MediaIdSchema, spend: SpendSchema }),
      stills: s.object({ media: s.array(MediaIdSchema, 1, 30), spend: SpendSchema }),
      profiles: s.object({ media: s.array(MediaIdSchema, 2, 2), spend: SpendSchema }),
      soul_id: s.object({
        ref: s.string(1, 200),
        type: s.enum(SOUL_TYPE_VALUES),
        tests: s.array(MediaIdSchema, 1, 3),
        spend: SpendSchema
      }),
      locations: s.object({ media: s.array(s.object({ slug, id: MediaIdSchema }), 1, 4), spend: SpendSchema }),
      voices: s.object({
        media: s.array(s.object({ id: MediaIdSchema, wpm: s.int(1, 400), check: s.string(0, 400) }), 3, 3),
        spend: SpendSchema
      })
    };
  }
});

// src/shared/beats.ts
var CheckSchema, BeatRowSchema, BEAT_ROWS_MAX, BeatSheetSchema;
var init_beats = __esm({
  "src/shared/beats.ts"() {
    "use strict";
    init_object();
    CheckSchema = s.object({ name: s.string(1, 100), ok: s.bool(), note: s.string(0, 400) });
    BeatRowSchema = s.object({
      start: s.number(0, 120),
      end: s.number(0, 120),
      shot: s.string(1, 60),
      action: s.string(1, 300),
      line: s.string(0, 300),
      face: s.string(0, 120)
    });
    BEAT_ROWS_MAX = 8;
    BeatSheetSchema = s.object({
      rows: s.array(BeatRowSchema, 1, BEAT_ROWS_MAX),
      sound: s.string(0, 200),
      loopPose: s.string(0, 200),
      agentChecks: s.array(CheckSchema, 0, 20)
    });
  }
});

// src/shared/caption.ts
var CAPTION_MAX_CHARS, CAPTION_MAX_TAGS;
var init_caption = __esm({
  "src/shared/caption.ts"() {
    "use strict";
    CAPTION_MAX_CHARS = 2200;
    CAPTION_MAX_TAGS = 30;
  }
});

// src/shared/script.ts
var WPM_MIN, WPM_MAX, SCRIPT_SHAPE, VideoScriptSchema, SCRIPT_KEYS;
var init_script = __esm({
  "src/shared/script.ts"() {
    "use strict";
    init_caption();
    init_object();
    WPM_MIN = 110;
    WPM_MAX = 170;
    SCRIPT_SHAPE = {
      hook: s.string(1, 300),
      setting: s.string(0, 400),
      lines: s.array(s.string(1, 300), 1, 12),
      guardrail: s.string(1, 400),
      wpm: s.int(WPM_MIN, WPM_MAX),
      caption: s.string(0, CAPTION_MAX_CHARS),
      hashtags: s.array(s.string(1, 100), 0, CAPTION_MAX_TAGS),
      guidance: s.string(0, 1e3),
      tiktokTrack: s.optional(s.string(0, 200)),
      youtubeTrack: s.optional(s.string(0, 200))
    };
    VideoScriptSchema = s.object(SCRIPT_SHAPE);
    SCRIPT_KEYS = Object.keys(SCRIPT_SHAPE);
  }
});

// src/shared/drive-link.ts
function refOf(url) {
  let kind;
  let id;
  if (url.hostname === "drive.google.com") {
    const m = DRIVE_PATH.exec(url.pathname);
    kind = "file";
    id = m ? m[1] : url.pathname === "/open" || url.pathname === "/uc" ? url.searchParams.get("id") : null;
  } else if (url.hostname === "docs.google.com") {
    const m = DOCS_PATH.exec(url.pathname);
    kind = m?.[1] ?? "document";
    id = m?.[2];
  } else {
    return null;
  }
  return id && DRIVE_ID_RE.test(id) ? { kind, id } : null;
}
function parseDriveLink(text4) {
  const raw = text4.trim();
  let url;
  try {
    url = new URL(raw);
  } catch {
    return refused;
  }
  const authority = /^https:\/\/([^/?#]*)/i.exec(raw)?.[1] ?? "";
  if (url.protocol !== "https:" || url.username || url.password || url.port || authority.includes(":") || authority.includes("@")) {
    return refused;
  }
  const ref = refOf(url);
  return ref ? { ok: true, ref } : refused;
}
var MESSAGE, DRIVE_ID_RE, DRIVE_PATH, DOCS_PATH, refused, DriveLinkSchema;
var init_drive_link = __esm({
  "src/shared/drive-link.ts"() {
    "use strict";
    init_core();
    MESSAGE = "Paste a Google Drive or Docs file link";
    DRIVE_ID_RE = /^[A-Za-z0-9_-]{10,200}$/;
    DRIVE_PATH = /^\/file\/d\/([^/]+)(?:\/.*)?$/;
    DOCS_PATH = /^\/(document|spreadsheets|presentation)\/d\/([^/]+)(?:\/.*)?$/;
    refused = { ok: false, message: MESSAGE };
    DriveLinkSchema = make("string", (v, p) => {
      if (typeof v !== "string") return fail(p, "must be a string");
      const r = parseDriveLink(v);
      return r.ok ? ok(r.ref) : fail(p, "must be a Google Drive or Docs file link");
    });
  }
});

// src/shared/job-io/master.ts
var MASTER_MAX_BYTES, MasterSchema;
var init_master = __esm({
  "src/shared/job-io/master.ts"() {
    "use strict";
    init_drive_link();
    init_object();
    MASTER_MAX_BYTES = 64 * 1024 ** 3;
    MasterSchema = s.object({
      driveFileId: s.string(10, 200, DRIVE_ID_RE),
      sizeBytes: s.int(1, MASTER_MAX_BYTES),
      sha256: s.string(64, 64, /^[0-9a-f]{64}$/)
    });
  }
});

// src/shared/job-io/video.ts
var CAPTION_MATCH_MIN, format, look2, anchors2, ethnicity2, VIDEO_INPUT, VIDEO_RESULT;
var init_video = __esm({
  "src/shared/job-io/video.ts"() {
    "use strict";
    init_bible();
    init_beats();
    init_kit();
    init_enums();
    init_script();
    init_object();
    init_master();
    init_spend();
    CAPTION_MATCH_MIN = 0.6;
    format = s.enum(VIDEO_FORMAT_VALUES);
    ({ look: look2, anchors: anchors2, ethnicity: ethnicity2 } = BIBLE_SHAPE);
    VIDEO_INPUT = {
      // prompt is always the topic (empty: the agent picks one); `note`, when present, is the owner's rejection comment on `current`.
      script: s.object({
        bible: BibleSchema,
        kit: s.object({ locations: s.array(s.string(1, 60), 0, 4), outfits: s.array(s.string(1, 60), 0, 4) }),
        format,
        prompt: s.string(0, 2e3),
        current: s.optional(VideoScriptSchema),
        note: s.optional(s.string(0, 2e3))
      }),
      beats: s.object({
        bible: s.object({ anchors: anchors2, look: look2 }),
        script: VideoScriptSchema,
        format,
        prompt: s.optional(s.string(0, 2e3))
      }),
      // kit.locations is the Kit's own map: slug -> media id.
      generate: s.object({
        bible: s.object({ anchors: anchors2, ethnicity: ethnicity2, look: look2 }),
        kit: s.object({
          soulRef: s.string(1, 200),
          soulType: s.optional(s.enum(SOUL_TYPE_VALUES)),
          profile: s.optional(MediaIdSchema),
          tests: s.optional(s.array(MediaIdSchema, 0, 3)),
          voiceRef: s.optional(s.string(1, 200)),
          portrait: MediaIdSchema,
          sheet: MediaIdSchema,
          locations: s.record(MediaIdSchema, s.string(1, 40, SLUG_RE)),
          shotPreset: s.optional(s.object({ talking: s.optional(s.string(0, 4e3)), narrated: s.optional(s.string(0, 4e3)) }))
        }),
        format,
        script: VideoScriptSchema,
        beats: BeatSheetSchema,
        attempt: s.int(1, 1e3),
        note: s.optional(s.string(0, 2e3)),
        previousTake: s.optional(MediaIdSchema)
      }),
      finish: s.object({
        take: MediaIdSchema,
        format,
        script: VideoScriptSchema,
        beats: BeatSheetSchema,
        choices: FinishChoicesSchema,
        captionStyle: CaptionStyleSchema,
        hook: s.string(1, 300)
      })
    };
    VIDEO_RESULT = {
      script: s.object({ script: VideoScriptSchema }),
      beats: s.object({ beats: BeatSheetSchema }),
      generate: s.object({
        take: MediaIdSchema,
        master: s.optional(MasterSchema),
        meta: s.object({ durationS: s.number(0, 36e3), model: s.string(1, 100), notes: s.optional(s.string(0, 600)) }),
        spend: SpendSchema
      }),
      finish: s.object({
        clip: MediaIdSchema,
        master: s.optional(MasterSchema),
        preview: MediaIdSchema,
        thumb: MediaIdSchema,
        qc: s.object({
          seamSsim: s.optional(s.number(0, 1)),
          captionMatch: s.number(CAPTION_MATCH_MIN, 1),
          loop: s.bool()
        }),
        spend: SpendSchema
      })
    };
  }
});

// src/shared/jobs.ts
var JOB_INPUT, JOB_RESULT;
var init_jobs = __esm({
  "src/shared/jobs.ts"() {
    "use strict";
    init_persona();
    init_video();
    JOB_INPUT = { ...PERSONA_INPUT, ...VIDEO_INPUT };
    JOB_RESULT = { ...PERSONA_RESULT, ...VIDEO_RESULT };
  }
});

// src/shared/platforms.ts
function facebookId(u) {
  if (u.hostname.toLowerCase() === "fb.watch") return null;
  const v = FB_WATCH.test(u.pathname) ? u.searchParams.get("v") : null;
  if (v !== null) return FB_DIGITS.test(v) ? v : null;
  return (FB_REEL.exec(u.pathname) ?? FB_VIDEOS.exec(u.pathname))?.[1] ?? null;
}
function videoId(platform, u) {
  if (platform === "tiktok") return TIKTOK_VIDEO.exec(u.pathname)?.[1] ?? null;
  if (platform === "facebook") return facebookId(u);
  if (platform === "instagram") return null;
  const host = u.hostname.toLowerCase();
  const path = /^\/(?:shorts|embed|live|v)\/([^/]+)/.exec(u.pathname)?.[1];
  const part = host === "youtu.be" ? u.pathname.split("/")[1] : u.searchParams.get("v") ?? path;
  return typeof part === "string" && YT_ID.test(part) ? part : null;
}
function check(platform, raw) {
  const text4 = raw.trim();
  const name = SLOT_NAMES[platform];
  const aName = `${platform === "instagram" ? "an" : "a"} ${name}`;
  if (text4.length === 0 || text4.length > URL_MAX_CHARS) return { ok: false, message: `Paste the ${name} link.` };
  let u;
  try {
    u = new URL(text4);
  } catch {
    return { ok: false, message: `That is not a link. Paste the ${name} link.` };
  }
  if (u.protocol !== "https:") return { ok: false, message: "The link must start with https://" };
  if (u.username || u.password || u.port) return { ok: false, message: `That is not ${aName} link.` };
  const host = u.hostname.toLowerCase();
  if (!IMPORT_HOSTS[platform].includes(host)) return { ok: false, message: `That is not ${aName} link.` };
  return { ok: true, url: text4, host, externalId: videoId(platform, u) };
}
function parseImportUrl(platform, raw) {
  return check(platform, raw);
}
var SLOT_NAMES, URL_MAX_CHARS, URL_HOSTS, YT_ID, TIKTOK_VIDEO, FB_DIGITS, FB_REEL, FB_VIDEOS, FB_WATCH, IMPORT_HOSTS;
var init_platforms = __esm({
  "src/shared/platforms.ts"() {
    "use strict";
    init_enums();
    SLOT_NAMES = {
      tiktok: "TikTok",
      instagram: "Instagram",
      facebook: "Facebook",
      youtube: "YouTube",
      store: "Store"
    };
    URL_MAX_CHARS = 2048;
    URL_HOSTS = {
      tiktok: ["tiktok.com", "www.tiktok.com", "vm.tiktok.com"],
      youtube: ["youtube.com", "www.youtube.com", "youtu.be", "m.youtube.com"],
      instagram: ["instagram.com", "www.instagram.com", "instagr.am"],
      facebook: ["facebook.com", "www.facebook.com", "m.facebook.com", "fb.watch", "fb.com", "www.fb.com"]
    };
    YT_ID = /^[A-Za-z0-9_-]{11}$/;
    TIKTOK_VIDEO = /\/video\/(\d{6,25})(?:\/|$)/;
    FB_DIGITS = /^\d{1,25}$/;
    FB_REEL = /^\/reel\/(\d{1,25})\/?$/;
    FB_VIDEOS = /^\/[^/]+\/videos\/(?:[^/]+\/)?(\d{1,25})\/?$/;
    FB_WATCH = /^\/(?:watch|video\.php)\/?$/;
    IMPORT_HOSTS = URL_HOSTS;
  }
});

// src/shared/records.ts
var str, MediaMetaSchema, JobErrorSchema, ConnectionLinesSchema, ConnectionFieldsSchema, TestSchema, SourceStateSchema, ConnectionStatsSchema, PostWorkSchema, HistoryDataSchemas, rowOf, HistoryRowSchema;
var init_records = __esm({
  "src/shared/records.ts"() {
    "use strict";
    init_enums();
    init_object();
    str = (max) => s.string(0, max);
    MediaMetaSchema = s.object({
      width: s.optional(s.int(1, 2e4)),
      height: s.optional(s.int(1, 2e4)),
      durationS: s.optional(s.number(0, 36e3)),
      wpm: s.optional(s.int(1, 400)),
      check: s.optional(str(400)),
      qc: s.optional(s.object({ seamSsim: s.optional(s.number(0, 1)), captionMatch: s.number(0, 1), loop: s.bool() })),
      quality: s.optional(s.enum(["master", "review_copy"]))
    });
    JobErrorSchema = s.object({ what: str(300), why: str(600), todo: str(600) });
    ConnectionLinesSchema = s.record(
      s.object({ done: s.bool(), skipped: s.optional(s.literal(true)), value: s.optional(str(2e3)), at: s.string(1, 40) }),
      s.string(1, 40)
    );
    ConnectionFieldsSchema = s.object({
      igUserId: s.optional(str(100)),
      pageId: s.optional(str(100)),
      openId: s.optional(str(200)),
      channelId: s.optional(str(100)),
      channelUrl: s.optional(str(500)),
      storeUrl: s.optional(str(500)),
      gaProperty: s.optional(str(100)),
      scopes: s.optional(s.array(s.string(1, 200), 0, 50))
    });
    TestSchema = s.object({
      ok: s.bool(),
      note: str(600),
      checks: s.array(s.object({ name: s.string(1, 100), ok: s.bool(), detail: str(600) }), 0, 30)
    });
    SourceStateSchema = s.object({
      status: s.enum(["ok", "scope_missing", "not_approved", "not_connected", "error", "simulated", "unavailable"]),
      note: str(600),
      at: s.string(1, 40)
    });
    ConnectionStatsSchema = s.record(SourceStateSchema, s.enum(MEASURE_VALUES));
    PostWorkSchema = s.object({
      step: s.string(1, 60),
      containerId: s.optional(str(200)),
      mediaId: s.optional(str(200)),
      fbVideoId: s.optional(str(200)),
      publishId: s.optional(str(300)),
      uploaded: s.optional(s.bool()),
      inboxAt: s.optional(s.string(1, 40)),
      tries: s.int(0, 100),
      startedAt: s.string(1, 40),
      /** The outbound call a runner is making now (src/posting/claim.ts): set by a compare-and-set before it, cleared by the save after. */
      claim: s.optional(s.object({ step: s.string(1, 40), at: s.string(1, 40) }))
    });
    HistoryDataSchemas = {
      decided: s.object({ decision: s.enum(["pick", "approve", "reject", "reopen"]), note: str(2e3), what: s.optional(s.enum(["script", "video"])) }),
      edited: s.object({ key: s.string(1, 80), was: s.unknown() }),
      prompted: s.object({ prompt: str(2e3) }),
      generated: s.object({ jobId: s.string(1, 60), previous: s.optional(s.unknown()) }),
      posted: s.object({ platform: s.enum(PLATFORM_VALUES), url: str(2e3) }),
      failed: JobErrorSchema,
      idea: s.object({ hook: str(300), format: str(60), setting: str(400), why: str(600) }),
      imported: s.object({ source: str(300) })
    };
    rowOf = (kind) => s.object({
      id: s.string(1, 60),
      subjectKind: s.enum(HISTORY_SUBJECT_VALUES),
      subjectId: s.string(1, 60),
      kind: s.literal(kind),
      data: HistoryDataSchemas[kind],
      by: s.string(1, 100),
      at: s.string(1, 40)
    });
    HistoryRowSchema = s.union("kind", {
      decided: rowOf("decided"),
      edited: rowOf("edited"),
      prompted: rowOf("prompted"),
      generated: rowOf("generated"),
      posted: rowOf("posted"),
      failed: rowOf("failed"),
      idea: rowOf("idea"),
      imported: rowOf("imported")
    });
  }
});

// src/shared/setup.ts
var SETUP_TOOL_VALUES, SETUP_STORAGE_VALUES;
var init_setup = __esm({
  "src/shared/setup.ts"() {
    "use strict";
    SETUP_TOOL_VALUES = ["ready", "missing"];
    SETUP_STORAGE_VALUES = ["drive", "local", "missing"];
  }
});

// src/shared/time.ts
var isIso, toIso;
var init_time = __esm({
  "src/shared/time.ts"() {
    "use strict";
    isIso = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?Z$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v.slice(0, 10);
    toIso = (v) => isIso(v) ? new Date(v).toISOString() : null;
  }
});

// src/shared/machine.ts
var MACHINE_CONTRACT, CONTRACT_HEADER, MACHINE_BASE, MAX_FILE_BYTES, lease, SetupSchema, JobClaimBodySchema, HeartbeatBodySchema, CompleteBodySchema, FailBodySchema, PairBodySchema, sourceRef, medias, ImportPersonaBodySchema, isoAt, postShape, importPost, ImportVideoBodySchema;
var init_machine = __esm({
  "src/shared/machine.ts"() {
    "use strict";
    init_enums();
    init_jobs();
    init_platforms();
    init_records();
    init_setup();
    init_core();
    init_object();
    init_time();
    MACHINE_CONTRACT = 3;
    CONTRACT_HEADER = "x-cos-contract";
    MACHINE_BASE = "/machine/v1";
    MAX_FILE_BYTES = 95 * 1024 * 1024;
    lease = s.string(1, 100);
    SetupSchema = s.object({
      images: s.enum(SETUP_TOOL_VALUES),
      video: s.enum(SETUP_TOOL_VALUES),
      storage: s.enum(SETUP_STORAGE_VALUES),
      /** Optional (wi196), so an older plugin's report still parses; never gates a job. */
      recipes: s.optional(s.object({ images: s.enum(SETUP_TOOL_VALUES), video: s.enum(SETUP_TOOL_VALUES), voice: s.enum(SETUP_TOOL_VALUES) })),
      /** Optional (seven steps), so an older plugin's report still parses: whether the user makes pictures and video with Higgsfield. */
      higgsfield: s.optional(s.bool())
    });
    JobClaimBodySchema = s.object({ version: s.string(1, 40) });
    HeartbeatBodySchema = s.object({
      version: s.string(1, 40),
      running: s.array(s.object({ id: s.string(1, 60), lease, phase: s.optional(s.string(1, 60)), pct: s.optional(s.number(0, 1)) }), 0, 4),
      setup: s.optional(SetupSchema)
    });
    CompleteBodySchema = s.object({ lease, result: s.unknown() });
    FailBodySchema = s.object({ lease, error: JobErrorSchema, retry: s.bool() });
    PairBodySchema = s.object({ code: s.string(1, 20), name: s.string(1, 60), setup: s.optional(SetupSchema) });
    sourceRef = s.string(1, 300);
    medias = s.array(s.object({ mediaId: s.string(1, 60), status: s.enum(MEDIA_STATUS_VALUES) }), 0, 200);
    ImportPersonaBodySchema = s.object({
      sourceRef,
      prompt: s.string(0, 2e3),
      bible: s.unknown(),
      kit: s.unknown(),
      status: s.enum(PERSONA_STATUS_VALUES),
      filed: s.object({ who: s.optional(s.bool()), look: s.optional(s.bool()), locations: s.optional(s.bool()), voice: s.optional(s.bool()) }),
      media: medias
    });
    isoAt = make("string", (v, p) => {
      const iso = toIso(v);
      return iso === null ? fail(p, "must be a UTC time such as 2026-10-16T12:00:00.000Z") : ok(iso);
    });
    postShape = s.object({
      sourceRef,
      platform: s.enum(PLATFORM_VALUES),
      url: s.string(1, 2048),
      postedAt: isoAt,
      aiLabel: s.bool(),
      musicTrack: s.string(0, 200),
      postedBy: s.string(0, 100)
    });
    importPost = make("object", (v, p) => {
      const r = postShape.run(v, p);
      if (!r.ok) return r;
      const link = parseImportUrl(r.value.platform, r.value.url);
      return link.ok ? ok({ ...r.value, url: link.url }) : fail(at(p, "url"), link.message);
    });
    ImportVideoBodySchema = s.object({
      sourceRef,
      personaRef: sourceRef,
      number: s.optional(s.int(1, 1e5)),
      step: s.enum(VIDEO_STEP_VALUES),
      format: s.enum(["talking", "narrated"]),
      script: s.unknown(),
      beats: s.unknown(),
      choices: s.unknown(),
      attempt: s.int(0, 1e3),
      redoNote: s.optional(s.string(0, 2e3)),
      media: s.array(s.object({ mediaId: s.string(1, 60), status: s.enum(MEDIA_STATUS_VALUES), round: s.int(1, 1e3) }), 0, 200),
      history: s.array(s.object({
        sourceRef,
        kind: s.enum(HISTORY_KIND_VALUES),
        data: s.unknown(),
        by: s.string(1, 100),
        at: isoAt
      }), 0, 500),
      posts: s.array(importPost, 0, 50)
    });
  }
});

// machine/config.ts
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
async function writePrivate(dir, file, text4) {
  await mkdir(dir, { recursive: true, mode: 448 });
  const tmp = join(dir, `${file}.tmp`);
  await writeFile(tmp, text4, { mode: 384 });
  await rename(tmp, join(dir, file));
}
var defaultDir, BaseSchema, LastSchema, LastJobsSchema, queue;
var init_config = __esm({
  "machine/config.ts"() {
    "use strict";
    init_object();
    init_machine();
    defaultDir = () => join(homedir(), ".config", "creator-os");
    BaseSchema = s.object({
      site: s.string(1, 300),
      token: s.string(1, 300),
      machineId: s.string(1, 100),
      workspace: s.object({ id: s.string(1, 100), name: s.string(1, 200) }),
      agentCommand: s.optional(s.string(1, 2e3)),
      statsAgentCommand: s.optional(s.string(1, 2e3)),
      skillsDir: s.optional(s.string(1, 1e3)),
      spendCap: s.optional(s.int(0, 1e5))
    });
    LastSchema = s.object({ id: s.string(1, 100), type: s.string(1, 40), at: s.string(1, 40), outcome: s.string(1, 40) });
    LastJobsSchema = s.object({ text: s.optional(LastSchema), media: s.optional(LastSchema) });
    queue = Promise.resolve();
  }
});

// plugin/src/store.ts
var store_exports = {};
__export(store_exports, {
  dataDirOf: () => dataDirOf,
  deleteToken: () => deleteToken,
  readSetup: () => readSetup,
  readToken: () => readToken,
  writeSetup: () => writeSetup,
  writeToken: () => writeToken
});
import { readFile as readFile2, rm } from "node:fs/promises";
import { join as join2 } from "node:path";
function workspaceOf(v) {
  return isRecord(v) && text2(v.id) !== null && typeof v.name === "string" ? { id: String(v.id), name: v.name } : null;
}
async function readSetup(dir) {
  let raw;
  try {
    raw = JSON.parse(await readFile2(join2(dir, "setup.json"), "utf8"));
  } catch {
    return { version: 1 };
  }
  if (!isRecord(raw)) return { version: 1 };
  const out = { version: 1 };
  for (const key of ["site", "machineId", "jobsDir", "setupAt", "lastWorkAt"]) {
    const v = text2(raw[key]);
    if (v !== null) out[key] = v;
  }
  if (typeof raw.spendCap === "number" && raw.spendCap >= 0 && Number.isFinite(raw.spendCap)) out.spendCap = raw.spendCap;
  if (isRecord(raw.tools)) {
    const tools = {};
    for (const k of ["images", "video", "voice"]) {
      const c = raw.tools[k];
      if (isRecord(c) && text2(c.tool) !== null && typeof c.answers === "boolean" && text2(c.checkedAt) !== null) {
        tools[k] = { tool: String(c.tool), answers: c.answers, balance: typeof c.balance === "number" ? c.balance : null, checkedAt: String(c.checkedAt) };
      }
    }
    out.tools = tools;
  }
  if (raw.storage === "local") out.storage = "local";
  if (typeof raw.higgsfield === "boolean") out.higgsfield = raw.higgsfield;
  const workspace = workspaceOf(raw.workspace);
  if (workspace !== null) out.workspace = workspace;
  return out;
}
async function writeSetup(dir, patch) {
  const next = { ...await readSetup(dir), ...patch, version: 1 };
  await writePrivate(dir, "setup.json", `${JSON.stringify(next, null, 2)}
`);
  return next;
}
async function readToken(dir) {
  try {
    return text2((await readFile2(join2(dir, "token"), "utf8")).trim());
  } catch {
    return null;
  }
}
var dataDirOf, isRecord, text2, writeToken, deleteToken;
var init_store = __esm({
  "plugin/src/store.ts"() {
    "use strict";
    init_config();
    dataDirOf = (env = process.env) => env.CLAUDE_PLUGIN_DATA || defaultDir();
    isRecord = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
    text2 = (v) => typeof v === "string" && v !== "" ? v : null;
    writeToken = (dir, token) => writePrivate(dir, "token", `${token}
`);
    deleteToken = (dir) => rm(join2(dir, "token"), { force: true });
  }
});

// machine/api.ts
async function refusal(res) {
  let code = "error";
  let message = `The site answered ${res.status}.`;
  try {
    const body = await res.json();
    code = body.error?.code ?? code;
    message = body.error?.message ?? message;
  } catch {
  }
  return new ApiError(res.status, code, message);
}
async function send(fetcher, url, init) {
  let res;
  try {
    res = await fetcher(url, { ...init, redirect: "error" });
  } catch (e) {
    throw new NetworkError(e instanceof Error ? e.message : String(e));
  }
  if (!res.ok) throw await refusal(res);
  return res;
}
function createApi(o) {
  const f = o.fetch ?? fetch;
  const base = `${root(o.site)}${MACHINE_BASE}`;
  const post = (path, body, signal) => send(f, `${base}${path}`, jsonInit(o.token, body, signal));
  return {
    /** Take the one job a GitLab issue named. Throws ApiError 404 (no such job here) or 409 (not waiting any more). */
    async claimJob(jobId, signal, version = MACHINE_VERSION) {
      return await (await post(`/jobs/${encodeURIComponent(jobId)}/claim`, { version }, signal)).json();
    },
    /** The one regular call: holds the leases of `running` and learns the GitLab project and the jobs to drop. */
    async heartbeat(running, signal, version = MACHINE_VERSION) {
      return await (await post("/heartbeat", { version, running, ...o.setup ? { setup: o.setup } : {} }, signal)).json();
    },
    /** Revoke this machine's own token on the site; its running jobs go back to queued. Throws ApiError 401 when already revoked. */
    async revoke() {
      await post("/revoke", {});
    },
    /** The ids and types of this workspace's queued jobs, oldest first (`want` 1..10). Grants nothing: a claim is separate. */
    async waiting(want = 10) {
      const res = await send(f, `${base}/jobs?want=${want}`, { headers: { [CONTRACT_HEADER]: String(MACHINE_CONTRACT), authorization: `Bearer ${o.token}` } });
      return await res.json();
    },
    /** PUT one result file; returns its media id. */
    async putFile(jobId, lease2, file) {
      const q = new URLSearchParams({ role: file.role, ...file.slot === void 0 ? {} : { slot: file.slot } });
      const streaming = !(file.body instanceof Uint8Array);
      const res = await send(f, `${base}/jobs/${jobId}/files/${encodeURIComponent(file.name)}?${q}`, {
        method: "PUT",
        body: file.body,
        ...streaming ? { duplex: "half" } : {},
        headers: {
          [CONTRACT_HEADER]: String(MACHINE_CONTRACT),
          authorization: `Bearer ${o.token}`,
          "x-lease": lease2,
          "x-sha256": file.sha256,
          "content-type": file.type,
          "content-length": String(file.size)
        }
      });
      return (await res.json()).mediaId;
    },
    async complete(jobId, lease2, result) {
      await post(`/jobs/${jobId}/complete`, { lease: lease2, result });
    },
    async fail(jobId, lease2, error, retry) {
      await post(`/jobs/${jobId}/fail`, { lease: lease2, error, retry });
    },
    /** GET a claimed job's media by the `path` the claim gave (`/machine/v1/media/<id>`). */
    async media(path) {
      if (!path.startsWith("/") || path.startsWith("//")) throw new NetworkError("The site sent an invalid media path.");
      return send(f, `${root(o.site)}${path}`, { headers: { [CONTRACT_HEADER]: String(MACHINE_CONTRACT), authorization: `Bearer ${o.token}` } });
    }
  };
}
var MACHINE_VERSION, ApiError, NetworkError, root, jsonInit;
var init_api = __esm({
  "machine/api.ts"() {
    "use strict";
    init_machine();
    MACHINE_VERSION = "reference-2";
    ApiError = class extends Error {
      status;
      code;
      constructor(status, code, message) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.code = code;
      }
    };
    NetworkError = class extends Error {
      constructor(message) {
        super(message);
        this.name = "NetworkError";
      }
    };
    root = (site) => site.replace(/\/+$/, "");
    jsonInit = (token, body, signal) => ({
      method: "POST",
      body: JSON.stringify(body),
      ...signal ? { signal } : {},
      headers: { [CONTRACT_HEADER]: String(MACHINE_CONTRACT), "content-type": "application/json", ...token ? { authorization: `Bearer ${token}` } : {} }
    });
  }
});

// plugin/src/held.ts
import { readFile as readFile3, rm as rm2 } from "node:fs/promises";
import { join as join3 } from "node:path";
function uploadedOf(v) {
  if (typeof v !== "object" || v === null || Array.isArray(v)) return null;
  const out = {};
  for (const [k, id] of Object.entries(v)) {
    if (typeof id !== "string") return null;
    out[k] = id;
  }
  return out;
}
async function readHeld(dir) {
  try {
    const raw = JSON.parse(await readFile3(join3(dir, FILE), "utf8"));
    if (typeof raw !== "object" || raw === null) return null;
    const uploaded = uploadedOf(raw.uploaded);
    const { id, type, lease: lease2, folder, leaseUntil, attempt } = raw;
    if (!text3(id) || !text3(type) || !text3(lease2) || !text3(folder) || !text3(leaseUntil)) return null;
    if (typeof attempt !== "number" || !Number.isInteger(attempt) || attempt < 1 || uploaded === null) return null;
    return { id, type, lease: lease2, folder, leaseUntil, attempt, uploaded };
  } catch {
    return null;
  }
}
var FILE, text3, chain;
var init_held = __esm({
  "plugin/src/held.ts"() {
    "use strict";
    init_config();
    init_machine();
    FILE = "held.json";
    text3 = (v) => typeof v === "string" && v !== "";
    chain = Promise.resolve();
  }
});

// plugin/src/site.ts
import { isIPv4 } from "node:net";
function safeSite(raw) {
  try {
    const url = new URL(raw.trim());
    const { hostname } = url;
    const loopback = hostname === "localhost" || hostname === "[::1]" || isIPv4(hostname) && hostname.startsWith("127.");
    if (url.protocol !== "https:" && !(url.protocol === "http:" && loopback)) return null;
    if (url.username || url.password || url.search || url.hash) return null;
    return url.origin + url.pathname.replace(/\/+$/, "");
  } catch {
    return null;
  }
}
var init_site = __esm({
  "plugin/src/site.ts"() {
    "use strict";
  }
});

// plugin/src/tools/deps.ts
async function linkOf(dir) {
  const [setup, token] = await Promise.all([readSetup(dir), readToken(dir)]);
  const { machineId, workspace } = setup;
  const site = setup.site ? safeSite(setup.site) : null;
  if (!token || site === null || !machineId || !workspace) return null;
  return { site, token, machineId, workspace, setup };
}
var REVOKED;
var init_deps = __esm({
  "plugin/src/tools/deps.ts"() {
    "use strict";
    init_site();
    init_store();
    REVOKED = "This link was revoked or idle for 30 days. Run /creator-os:setup again.";
  }
});

// plugin/src/tools/job-errors.ts
var NEWER_PLUGIN;
var init_job_errors = __esm({
  "plugin/src/tools/job-errors.ts"() {
    "use strict";
    init_api();
    init_held();
    init_store();
    init_deps();
    NEWER_PLUGIN = "Creator OS needs a newer plugin. Update it, then run /creator-os:work again.";
  }
});

// plugin/src/tools/wait.ts
function watchWait(streak, lastWorkAt, now) {
  const base = WAITS[Math.min(streak, WAITS.length - 1)] ?? 600;
  const last = lastWorkAt === null || lastWorkAt === void 0 ? NaN : Date.parse(lastWorkAt);
  const since = (Date.parse(now) - last) / 1e3;
  return since >= 0 && since < ACTIVE_S ? Math.min(base, ACTIVE_CAP_S) : base;
}
var WAITS, IDLE_LIMIT_S, ACTIVE_S, ACTIVE_CAP_S;
var init_wait = __esm({
  "plugin/src/tools/wait.ts"() {
    "use strict";
    WAITS = [60, 120, 300, 600];
    IDLE_LIMIT_S = 2 * 60 * 60;
    ACTIVE_S = 30 * 60;
    ACTIVE_CAP_S = 120;
  }
});

// plugin/src/watch.ts
var watch_exports = {};
__export(watch_exports, {
  IDLE_STOP: () => IDLE_STOP,
  JOB_WAITING: () => JOB_WAITING,
  NOT_PAIRED: () => NOT_PAIRED,
  waitForJob: () => waitForJob
});
function ending(e) {
  if (e instanceof NetworkError) return null;
  if (!(e instanceof ApiError)) throw e;
  if (e.status === 401 || e.status === 403) return { code: 1, line: REVOKED };
  if (e.status === 426) return { code: 1, line: NEWER_PLUGIN };
  if (e.status >= 400 && e.status < 500) return { code: 1, line: `Creator OS refused the look (${e.status}). Run /creator-os:work watch again later.` };
  return null;
}
async function waitForJob(deps, args) {
  const deadline = Date.parse(deps.now()) + IDLE_LIMIT_S * 1e3;
  let streak = args.streak;
  for (; ; ) {
    const link = await linkOf(deps.dataDir);
    if (link === null) return notPaired;
    if (await readHeld(deps.dataDir) !== null) return waiting;
    const s2 = watchWait(streak, link.setup.lastWorkAt, deps.now());
    streak += 1;
    const left = (deadline - Date.parse(deps.now())) / 1e3;
    if (left <= 0) return idle;
    await deps.sleep(Math.min(s2, left));
    if (Date.parse(deps.now()) >= deadline) return idle;
    if (await readHeld(deps.dataDir) !== null) return waiting;
    const again = await linkOf(deps.dataDir);
    if (again === null) return notPaired;
    try {
      const { jobs } = await createApi({ site: again.site, token: again.token, fetch: deps.fetch }).waiting(10);
      if (jobs.some((j) => (args.type === void 0 || j.type === args.type) && (args.personaId === void 0 || j.personaId === args.personaId))) return waiting;
    } catch (e) {
      const end = ending(e);
      if (end !== null) return end;
    }
  }
}
var JOB_WAITING, IDLE_STOP, NOT_PAIRED, idle, waiting, notPaired;
var init_watch = __esm({
  "plugin/src/watch.ts"() {
    "use strict";
    init_api();
    init_held();
    init_deps();
    init_job_errors();
    init_wait();
    JOB_WAITING = "A job is waiting.";
    IDLE_STOP = "No job came in 2 hours: watch mode stopped after 2 hours idle. Run /creator-os:work watch to start again.";
    NOT_PAIRED = "This computer is not linked to Creator OS. Run /creator-os:setup.";
    idle = { code: 0, line: IDLE_STOP };
    waiting = { code: 0, line: JOB_WAITING };
    notPaired = { code: 1, line: NOT_PAIRED };
  }
});

// plugin/src/node-version.ts
var MIN_NODE = "22.18.0";
var parts = (version) => version.replace(/^v/, "").split(".").slice(0, 3).map((p) => Number.parseInt(p, 10) || 0);
var nodeTooOld = (version) => {
  const have = parts(version);
  const need = parts(MIN_NODE);
  for (let i = 0; i < 3; i++) {
    const a = have[i] ?? 0;
    const b = need[i] ?? 0;
    if (a !== b) return a < b;
  }
  return false;
};

// plugin/src/wait.ts
if (nodeTooOld(process.versions.node)) {
  process.stderr.write(`creator-os: needs Node 22.18 or newer, found ${process.versions.node}
`);
  process.exit(1);
}
var [{ parseArgs }, { dataDirOf: dataDirOf2 }, { waitForJob: waitForJob2 }] = await Promise.all([
  import("node:util"),
  Promise.resolve().then(() => (init_store(), store_exports)),
  Promise.resolve().then(() => (init_watch(), watch_exports))
]);
var fail2 = (line) => {
  process.stderr.write(`${line}
`);
  process.exit(1);
};
try {
  const { values } = parseArgs({
    args: process.argv.slice(2),
    options: { data: { type: "string" }, streak: { type: "string" }, type: { type: "string" }, persona: { type: "string" } }
  });
  if (values.streak !== void 0 && !/^\d+$/.test(values.streak)) fail2("wait: --streak must be a whole number");
  const end = await waitForJob2(
    {
      dataDir: values.data ?? dataDirOf2(),
      fetch: (url, init) => fetch(url, init),
      now: () => (/* @__PURE__ */ new Date()).toISOString(),
      sleep: (s2) => new Promise((resolve) => setTimeout(resolve, s2 * 1e3))
    },
    {
      streak: values.streak === void 0 ? 0 : Number(values.streak),
      ...values.type === void 0 ? {} : { type: values.type },
      ...values.persona === void 0 ? {} : { personaId: values.persona }
    }
  );
  (end.code === 0 ? process.stdout : process.stderr).write(`${end.line}
`, () => process.exit(end.code));
} catch (e) {
  fail2(`wait: ${e instanceof Error ? e.message : String(e)}`);
}
