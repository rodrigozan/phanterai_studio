Skip to main content

menu\_open [arrow\_back](https://aistudio.google.com/welcome)

[Get API key](https://aistudio.google.com/api-keys)

# Release notes

content\_copy  check Copy page

This page documents updates to the Gemini API.

## December 1, 2026   link

- **Gemini 2.5 Pro deprecation and automatic routing**: [`gemini-2.5-pro`](https://aistudio.google.com/docs/models/gemini-2.5-pro) is [deprecated](https://aistudio.google.com/docs/deprecations#gemini-2.5-pro-models). Effective December 1,2026, API requests to `gemini-2.5-pro` automatically route to [`gemini-3.8-flash`](https://aistudio.google.com/docs/models/gemini-3.8-flash) at [Gemini 3.8 Flash rates](https://aistudio.google.com/docs/pricing#gemini-3.8-flash). Update your modelstring to `gemini-3.8-flash` and review the [Gemini 3.8 Flash migration guide](https://aistudio.google.com/docs/whats-new-gemini-3.8#migrate-to-gemini-3-8-flash) for breaking API changes.
- **Gemini 2.5 Flash deprecation and automatic routing**: [`gemini-2.5-flash`](https://aistudio.google.com/docs/models/gemini-2.5-flash) is [deprecated](https://aistudio.google.com/docs/deprecations#gemini-2.5-flash-models). Effective December1, 2026, API requests to `gemini-2.5-flash` automatically route to [`gemini-3.5-flash-lite`](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite) at [Gemini 3.5 Flash-Lite rates](https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite). Updateyour model string to `gemini-3.5-flash-lite` and review the [Gemini 3.5 Flash-Lite migration guide](https://aistudio.google.com/docs/whats-new-gemini-3.6#migrate-to-gemini-3-5-flash-lite) for breaking API changes. [`gemini-2.5-flash-lite`](https://aistudio.google.com/docs/models/gemini-2.5-flash-lite) is notdeprecated and remains available through the API.
- **Gemini 4 Carbon and Gemini 4 Argon standard pricing**: The introductorypricing period for [Gemini 4 Carbon](https://aistudio.google.com/docs/models/gemini-4-carbon)(`gemini-4-carbon`) and [Gemini 4 Argon](https://aistudio.google.com/docs/models/gemini-4-argon)(`gemini-4-argon`) ended on November 30, 2026. Standard paid-tier rates arenow $4.00 per 1M input tokens, $20.00 per 1M output tokens (includingthinking tokens), and $0.20 per 1M cached input tokens, with correspondingBatch, Flex, and Priority rates. See [Gemini 4 Carbon pricing](https://aistudio.google.com/docs/pricing#gemini-4-carbon) and [Gemini 4 Argon pricing](https://aistudio.google.com/docs/pricing#gemini-4-argon).

## November 19, 2026   link

- **Genie 4 (`genie-4`) generally available (GA)**: Released [Genie 4](https://aistudio.google.com/docs/models/genie-4) (`genie-4`) on the [Interactions API](https://aistudio.google.com/docs/genie) (`v1beta`) for real-time interactive worldgeneration, streaming steerable 24 fps 16:9 video with synchronized48 kHz stereo audio over WebRTC and WebSockets. Seed worlds from text, a16:9 reference image, or both, and steer live with WASD/arrow keys andmid-session text events. Available on the paid tier at [pricing](https://aistudio.google.com/docs/pricing#genie-4) of $1.50 per 1M input tokens, $9.00per 1M text output tokens, and $17.50 per 1M video output tokens(~$0.10/sec, stereo audio included); see [Interactive world generation with Genie 4](https://aistudio.google.com/docs/genie), the [Genie 4 prompt and controls guide](https://aistudio.google.com/docs/genie-prompting), and [rate limits](https://aistudio.google.com/docs/rate-limits#genie-4).

- **Tool retrieval (Preview)**: The Interactions API can now search your toollibrary and load function schemas on demand, so large tool sets no longerhave to be sent in full on every request. Mark tools with `defer_loading:
true` and add a `{"type": "tool_search"}` tool to let Gemini retrieveschemas for you, or set `execution: "client"` to run your own retrievallogic. Remote MCP servers support `defer_loading` as well.

Tool Retrieval works with Gemini 3.6 and later models, including all Gemini4 models, in the Interactions API. See the [Tool retrieval](https://aistudio.google.com/docs/tool-retrieval) guide.


## November 18, 2026   link

- **Gemini 4 Neon (`gemini-4-neon`) generally available (GA)**: Released [Gemini 4 Neon](https://aistudio.google.com/docs/models/gemini-4-neon) (`gemini-4-neon`), bringingfrontier-level intelligence with fast end-to-end task completion acrosscomplex software engineering, knowledge work, and science workflows.Available on the paid tier at [pricing](https://aistudio.google.com/docs/pricing#gemini-4-neon) of$3.00 per 1M input tokens and $15.00 per 1M output tokens, `gemini-4-neon`supports four [thinking levels](https://aistudio.google.com/docs/thinking#understanding-thinking-levels)(`low`, `medium`, default `high`, and `xhigh`), a unified 1M-token contextwindow, and long decode up to 1M tokens. See [What's new in Gemini 4 Neon](https://aistudio.google.com/docs/whats-new-gemini-4-neon) to get started.

- **Multimodal file processing and slicing**: You can now pass MicrosoftOffice and OpenDocument files (Word, PowerPoint, and Excel) directly to theGemini API, and slice documents, spreadsheets, videos, and audio in userprompts and [function responses](https://aistudio.google.com/docs/function-calling#file-inspection-options).Select specific page ranges, worksheet tabs, cell ranges, time intervals, orcontent layers (such as page images, extracted text, formulas, or videotranscripts) so you only process and pay for the content you need.

To get started, see [Document understanding](https://aistudio.google.com/docs/document-processing#customize-document-processing), [Video understanding](https://aistudio.google.com/docs/video-understanding#customize-video-processing),and [Audio understanding](https://aistudio.google.com/docs/audio#clipping-intervals).


## November 17, 2026   link

- **Voice editing in Gemini 3.5 Transcribe**: [`gemini-3.5-transcribe`](https://aistudio.google.com/docs/models/gemini-3.5-transcribe) and`gemini-3.5-transcribe-live` now support voice-driven editing, rewriting,and formatting of dictated speech or pre-existing text (`source_text`). Seethe [Audio transcription](https://aistudio.google.com/docs/transcribe#voice-editing) and [Live transcription](https://aistudio.google.com/docs/live-api/live-transcribe#voice-editing) guides.

## November 12, 2026   link

- **Gemini 4 Hydrogen (`gemini-4-hydrogen`) generally available (GA)**: Released [Gemini 4 Hydrogen](https://aistudio.google.com/docs/models/gemini-4-hydrogen) (`gemini-4-hydrogen`),bringing cutting-edge intelligence to everyone, with speed and efficiencyfor everyday coding and agentic workflows.Available on the free tier and at paid-tier [pricing](https://aistudio.google.com/docs/pricing#gemini-4-hydrogen) of $1.50 per 1M input tokens and$7.50 per 1M output tokens, `gemini-4-hydrogen` introduces a fourth [`xhigh`](https://aistudio.google.com/docs/thinking#understanding-thinking-levels) thinking level alongside `low`,`medium`, and default `high`, and is now the default model for the [Antigravity agent](https://aistudio.google.com/docs/antigravity-agent) in Gemini Managed Agents. See [What's new in Gemini 4 Hydrogen](https://aistudio.google.com/docs/whats-new-gemini-4-hydrogen) for APIchanges and migration guidance from Gemini 3.8 Flash.

## November 11, 2026   link

- **Gemini Decision 1 and the Decisions API**: Released [Gemini Decision 1](https://aistudio.google.com/docs/models/gemini-decision-1) (`gemini-decision-1`) andthe [Decisions API](https://aistudio.google.com/docs/decisions-api) for fast, calibrated binary,categorical, and rubric decisions across text, images, audio, video, andPDFs with zero output tokens. View [pricing](https://aistudio.google.com/docs/pricing#gemini-decision) and [rate limits](https://aistudio.google.com/docs/rate-limits#gemini-decision), or see the [Decisions API guide](https://aistudio.google.com/docs/decisions-api) to get started.

## November 10, 2026   link

- **Gemini 4 Carbon (`gemini-4-carbon`) generally available (GA)**: Released [Gemini 4 Carbon](https://aistudio.google.com/docs/models/gemini-4-carbon) (`gemini-4-carbon`), ourmost capable reasoning model built for sustained agentic coding, multimodalknowledge work, scientific reasoning, and cybersecurity defense, availableat introductory [pricing](https://aistudio.google.com/docs/pricing#gemini-4-carbon) of $2.00 per 1Minput tokens and $10.00 per 1M output tokens through November 30, 2026. See [What's new in Gemini 4 Carbon](https://aistudio.google.com/docs/whats-new-gemini-4-carbon) to get started.

## November 6, 2026   link

- **Gemini Embedding 2 Preview deprecation**: [`gemini-embedding-2-preview`](https://aistudio.google.com/docs/models/gemini-embedding-2-preview) is [deprecated](https://aistudio.google.com/docs/deprecations#embedding-deprecated-models). EffectiveNovember 6, 2026, API requests to `gemini-embedding-2-preview` route to [`gemini-embedding-2`](https://aistudio.google.com/docs/models/gemini-embedding-2) at [Gemini Embedding 2 rates](https://aistudio.google.com/docs/pricing#gemini-embedding-2). Update yourmodel string to `gemini-embedding-2`. `gemini-embedding-2` uses the same APIschema, pricing, and embedding space, so no other code changes or vectorre-indexing are needed.

## November 5, 2026   link

- **Gemini Omni 1.2 Flash generally available (GA)**: Released [Gemini Omni 1.2 Flash](https://aistudio.google.com/docs/models/gemini-omni-flash)(`gemini-omni-1.2-flash`), featuring up to 15-second video generation andconversational editing (3 to 10 seconds for first and last frameinterpolation, and 3 to 10 seconds per-turn video extension up to 30 secondstotal length), improved character and subject consistency across up to 6reference images, 30% lower video output [pricing](https://aistudio.google.com/docs/pricing#gemini-omni-1.2-flash) ($12.00 per 1M tokens), anddoubled paid-tier [rate limits](https://aistudio.google.com/docs/rate-limits#gemini-omni-flash-rate-limits).See the [Gemini Omni Flash guide](https://aistudio.google.com/docs/omni) to get started.

- **Gemini Omni 1.1 Flash automatic routing notice**: Effective **December 3,2026**, API requests to `gemini-omni-1.1-flash` will automatically route to`gemini-omni-1.2-flash` at [Gemini Omni 1.2 Flash rates](https://aistudio.google.com/docs/pricing#gemini-omni-1.2-flash).

- **Expanded Office and OpenDocument file support**: The Gemini API nowaccepts PowerPoint 97-2003 (PPT), OpenDocument Presentation (ODP), andOpenDocument Spreadsheet (ODS) files as input, and adds page-imageprocessing for Word 97-2003 (DOC) files. DOC, PPT, and ODP files arerendered as page images. For ODS files, the model receives the data andformulas from the first sheet.Processing for DOCX, DOTX, ODT, PPTX, XLSX, and XLS files is unchanged. See [Office and OpenDocument files](https://aistudio.google.com/docs/document-processing#office-documents) for how each format is processed.

- **More file types and file URIs in function responses**: Tools can nowreturn Office and OpenDocument files, audio, and video to the model.


  - **GenerateContent API**: Function response parts now accept audio,video, and Office and OpenDocument files, in addition to images, PDFs,and plain text. They also accept `fileData`, so tools can return aFiles API URI instead of inline bytes. `displayName` is now availableon both `inlineData` and `fileData`, and video parts accept`mediaProcessing` (`STATIC` or `AGENTIC`).
  - **Interactions API**: `function_result` steps now accept `document`,`audio`, and `video` content blocks, in addition to `text` and `image`,by inline `data` or `uri`. Video blocks are available in `v1beta` and`v1alpha` and accept `processing`.

See [Multimodal function responses](https://aistudio.google.com/docs/function-calling#multimodal) for details.

## November 4, 2026   link

- **Voice remixing for Gemini 3.8 TTS**: Released [Voice remixing](https://aistudio.google.com/docs/voice-remixing), which lets you modify an existingprebuilt or [designed](https://aistudio.google.com/docs/voice-design) voice using natural-languageinstructions to create a new, independent stored voice. Use`POST /v1beta/voices` with `gemini-3.8-flash-tts` (or remix interactively in [Google AI Studio](https://aistudio.google.com/generate-speech)) to generatea `voice_...` ID, then synthesize speech with [Gemini 3.8 Flash TTS](https://aistudio.google.com/docs/models/gemini-3.8-flash-tts) or [Gemini 3.8 Flash-Lite TTS](https://aistudio.google.com/docs/models/gemini-3.8-flash-lite-tts). See the [Voice remixing guide](https://aistudio.google.com/docs/voice-remixing) to get started.

## November 2, 2026   link

- **Gemini 2.5 Pro deprecation**: [`gemini-2.5-pro`](https://aistudio.google.com/docs/models/gemini-2.5-pro) is [deprecated](https://aistudio.google.com/docs/deprecations#gemini-2.5-pro-models) and is no longeravailable to select in Google AI Studio. Effective December 1, 2026, all APIrequests to `gemini-2.5-pro` will automatically route to [`gemini-3.8-flash`](https://aistudio.google.com/docs/models/gemini-3.8-flash) and be billed at [Gemini 3.8 Flash rates](https://aistudio.google.com/docs/pricing#gemini-3.8-flash). Before December 1,2026, update your model string to `gemini-3.8-flash` and review the [Gemini 3.8 Flash migration guide](https://aistudio.google.com/docs/whats-new-gemini-3.8#migrate-to-gemini-3-8-flash).Breaking API changes include function calling and `thought_signature`validation, `thinking_level` replacing `thinking_budget`, and removedsampling parameters and prefilled model turns.
- **Gemini 2.5 Flash deprecation**: [`gemini-2.5-flash`](https://aistudio.google.com/docs/models/gemini-2.5-flash) is [deprecated](https://aistudio.google.com/docs/deprecations#gemini-2.5-flash-models) and is no longeravailable to select in Google AI Studio. Effective December 1, 2026, all APIrequests to `gemini-2.5-flash` will automatically route to [`gemini-3.5-flash-lite`](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite) and be billedat [Gemini 3.5 Flash-Lite rates](https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite).Before December 1, 2026, update your model string to `gemini-3.5-flash-lite`and review the [Gemini 3.5 Flash-Lite migration guide](https://aistudio.google.com/docs/whats-new-gemini-3.6#migrate-to-gemini-3-5-flash-lite).Breaking API changes include function calling and `thought_signature`validation, `thinking_level` replacing `thinking_budget`, and removedsampling parameters and prefilled model turns.

## October 30, 2026   link

- **Computer Use generally available (GA)**: Released the [Computer Use](https://aistudio.google.com/docs/computer-use) tool to general availability (GA) acrossthe Interactions and GenerateContent APIs.

## October 27, 2026   link

- **Gemini API CLI (`gemini-api`) beta**: Released the [Gemini APICLI](https://aistudio.google.com/docs/cli) (`gemini-api`), a stateless, zero-dependency command-lineclient for AI coding agents, scripts, and CI pipelines. Use `gemini-api` onthe [Interactions API](https://aistudio.google.com/docs/interactions-overview) to generate text andmedia, analyze files, and run [Gemini managed agents](https://aistudio.google.com/docs/agents). See the [Gemini API CLI guide](https://aistudio.google.com/docs/cli) to get started.

## October 26, 2026   link

- **Generate Content API storage on by default**: New projects using theGenerate Content API (`generateContent`, `streamGenerateContent`, and`batchGenerateContent`) on the paid tier now store requests by default(`store=true`), matching the Interactions API. Existing projectskeep their current setting. To opt out, set `store=false` on individualrequests or turn off Generate Content API logging in the **Settings** panelof the [Logs and Datasets](https://aistudio.google.com/logs) dashboard. See [Logs and datasets](https://aistudio.google.com/docs/logs-datasets#configure-logging) for details.

## October 13, 2026   link

- **Gemini 4 Argon (`gemini-4-argon`) generally available (GA)**: Released [Gemini 4 Argon](https://aistudio.google.com/docs/models/gemini-4-argon) (`gemini-4-argon`), our mostcapable model built for complex coding, agentic, math, and science tasks.

For API changes, pricing, and migration guidance, see [What's new in Gemini 4 Argon](https://aistudio.google.com/docs/whats-new-gemini-4-argon).


## October 8, 2026   link

- **Gemini 3.7 Flash deprecation**: [`gemini-3.7-flash`](https://aistudio.google.com/docs/whats-new-gemini-3.7) is deprecated and has beenreplaced by [`gemini-3.8-flash`](https://aistudio.google.com/docs/whats-new-gemini-3.8). It is no longeravailable to select in Google AI Studio, and API requests to`gemini-3.7-flash` are automatically routed to `gemini-3.8-flash`. Updateyour model string to `gemini-3.8-flash` and review the [Gemini 3.8 Flash guide](https://aistudio.google.com/docs/whats-new-gemini-3.8).

- **Gemini 3.5 Flash deprecation**: [`gemini-3.5-flash`](https://aistudio.google.com/docs/whats-new-gemini-3.5) is deprecated and has beenreplaced by [`gemini-3.6-flash`](https://aistudio.google.com/docs/whats-new-gemini-3.6). It is nolonger available to select in Google AI Studio, and API requests to`gemini-3.5-flash` are automatically routed to `gemini-3.6-flash`. Updateyour model string to `gemini-3.6-flash` (or [`gemini-3.8-flash`](https://aistudio.google.com/docs/whats-new-gemini-3.8)) and review the [Gemini 3.6 Flash guide](https://aistudio.google.com/docs/whats-new-gemini-3.6).

- **Deep Research Agent `deep-research-pro-preview-12-2025` deprecation**:The `deep-research-pro-preview-12-2025` agent is deprecated and will be [shut down](https://aistudio.google.com/docs/deprecations#managed-agents) on **October 23, 2026**.

Migrate your requests to one of the newer [DeepResearch](https://aistudio.google.com/docs/deep-research) agent versions:


  - [`deep-research-preview-04-2026`](https://aistudio.google.com/docs/models/deep-research-preview-04-2026):Designed for speed and efficiency, ideal to be streamed back to a clientUI.
  - [`deep-research-max-preview-04-2026`](https://aistudio.google.com/docs/models/deep-research-max-preview-04-2026):Maximum comprehensiveness for automated context gathering and synthesis.

To migrate, update the `agent` parameter in your `interactions.create`requests from `deep-research-pro-preview-12-2025` to`deep-research-preview-04-2026` (or `deep-research-max-preview-04-2026`).

## October 6, 2026   link

- **Gemini Nano Banana 2.1 generally available (GA)**: Released [Gemini Nano Banana 2.1](https://aistudio.google.com/docs/models/gemini-nano-banana-2.1)(`gemini-nano-banana-2.1`), the latest high-efficiency image generation andconversational editing model. An update to Nano Banana 2( [`gemini-3.1-flash-image`](https://aistudio.google.com/docs/models/gemini-3.1-flash-image)), itmaintains Flash-level speed and cost efficiency while delivering significantimprovements in visual quality, prompt adherence, multi-turn characterconsistency, text rendering, and wide and panoramic aspect ratio generation(`1:4`, `4:1`, `1:8`, `8:1`) across `1K`, `2K`, and `4K` resolutions.

See the [Image generation guide](https://aistudio.google.com/docs/image-generation) to get started.

- **Deprecation announcement**: The `gemini-3.1-flash-image` model isdeprecated (no shutdown date announced). Migrate to [`gemini-nano-banana-2.1`](https://aistudio.google.com/docs/models/gemini-nano-banana-2.1).


## September 22, 2026   link

- **Gemini 3.8 Flash TTS and Gemini 3.8 Flash-Lite TTS generally available(GA)**: Released our next-generation text-to-speech (TTS) audio models andthe Gemini API Voices endpoint (`/v1beta/voices`):


  - **[Gemini 3.8 Flash TTS](https://aistudio.google.com/docs/models/gemini-3.8-flash-tts)(`gemini-3.8-flash-tts`)**: Flagship creative TTS model engineered forstudio-grade voice fidelity, nuanced acting, regional dialects, andlong-form multi-turn stability.
  - **[Gemini 3.8 Flash-Lite TTS](https://aistudio.google.com/docs/models/gemini-3.8-flash-lite-tts)(`gemini-3.8-flash-lite-tts`)**: Fast, cost-efficient TTS model built toreplace `gemini-3.1-flash-tts-preview` for high-throughput productionand real-time voice agent cascades.
  - **[Voice design](https://aistudio.google.com/docs/voice-design), [Voice replication](https://aistudio.google.com/docs/voice-replication), and the [Extended Voice Library](https://aistudio.google.com/docs/speech-generation#voice-library)**:Create persistent custom vocal personas from text prompts, replicatevoices with consent verification, and query 150+ prebuilt and customvoices.

See the [Text-to-speech guide](https://aistudio.google.com/docs/speech-generation) to get started.

## September 18, 2026   link

- **Gemini 2.5 models access update**: To ensure reliable performance foreveryone, we are limiting access to the 2.5 models to users who haveactively used them in the past. These models are not deprecated and willcontinue to be served until further notice through the API. For any newprojects, use our latest models: 3.5 Flash-Lite or 3.8 Flash. Thishelps us maintain sufficient capacity for both ongoing legacy workflows andnew applications.

## September 17, 2026   link

- **Antigravity Agent 09-2026**: Released `antigravity-preview-09-2026`,which replaces and deprecates `antigravity-preview-05-2026`.

If you run on a remote sandbox (`environment: "remote"`) and read only`output_text` or `model_output` steps, update the agent string and nothingelse changes.

If you run tools locally (`local_environment`) or parse `function_call`steps, the built-in tools changed. Parameters use PascalCase instead ofsnake\_case, and file edits use line-range replacements instead of fullrewrites.



| Capability | 05-2026 | 09-2026 |
| --- | --- | --- |
| File creation | `write_file(path, content)` | `write_to_file(TargetFile, CodeContent, Overwrite, Description)` |
| File editing | `write_file(path, content)`, full rewrite | `replace_file_content(TargetFile, StartLine, EndLine, TargetContent, ReplacementContent)` |
| File reading | `read_file(path, offset, limit)`, byte offsets | `view_file(AbsolutePath, StartLine, EndLine, ContentOffset)` |
| Directory listing | `list_files(path)` | `list_dir(DirectoryPath)` |
| File and code search | None, agents used shell commands | `find_by_name(SearchDirectory, Pattern, MaxDepth)` and `grep_search(SearchPath, Query, IsRegex)` |
| Shell execution | `code_execution(command, timeout_seconds)` | Unchanged |
| Web search | `google_search(queries)` | Unchanged |


See the [Antigravity Agent](https://aistudio.google.com/docs/antigravity-agent) guide.`antigravity-preview-05-2026` shuts down on October 5, 2026, tracked on the [deprecations](https://aistudio.google.com/docs/deprecations#managed-agents) page.


## September 15, 2026   link

- **Gemini 3.8 Live and Gemini 3.8 Live Extended Thinking generally available(GA)**: Released our next-generation Live API models for real-timemultimodal dialogue and agentic tool use:


  - **[Gemini 3.8 Live](https://aistudio.google.com/docs/models/gemini-3.8-live) (`gemini-3.8-live`)**:Engineered for sub-second conversational latency with native audiounderstanding, affective dialogue, proactive audio, andsynchronous/asynchronous function calling.
  - **[Gemini 3.8 Live Extended Thinking](https://aistudio.google.com/docs/models/gemini-3.8-live-extended-thinking)(`gemini-3.8-live-extended-thinking`)**: Specialized for complexreasoning, multi-step planning, and long-horizon state tracking withconfigurable thinking levels (`MINIMAL`, `LOW`, `MEDIUM`, `HIGH`) andasynchronous function calling.

To get started, see the [Thinking in the Live API guide](https://aistudio.google.com/docs/live-api/thinking) and the [Live API overview](https://aistudio.google.com/docs/live-api).

## September 3, 2026   link

- **Lyria 3.5 generally available (GA)**: Released the next generation ofGoogle's music generation model:


  - [`lyria-3.5`](https://aistudio.google.com/docs/models/lyria-3.5):Full-length song generation with improved musical coherence, naturalvocals, and fine-grained duration and structural control.

The model supports text and image inputs and generates high-fidelity 44.1kHz stereo audio. See the [Music generation](https://aistudio.google.com/docs/music-generation) guide for details and code samples.

## September 2, 2026   link

- **Gemini 3.8 Flash generally available (GA)**: Released `gemini-3.8-flash`,our most intelligent Flash model, engineered for long-horizon softwareengineering, autonomous agents, and complex enterprise workflows.

To get started, see the [Gemini 3.8 Flash](https://aistudio.google.com/docs/models/gemini-3.8-flash) model page and the [Gemini 3.8 Flash guide](https://aistudio.google.com/docs/whats-new-gemini-3.8).


## September 1, 2026   link

- **Agentic video understanding**: Released agentic video understanding forGemini 3.7 Flash, 3.6 Flash, and 3.5 Flash-Lite across the Interactions andGenerateContent APIs. The model dynamically navigates video timelines,requesting transcripts, frames, or audio tracks on demand. This approachuses up to 88% fewer tokens for long-form content compared to staticprocessing.

To get started, see the [Agentic videounderstanding](https://aistudio.google.com/docs/video-understanding#agentic-video-understanding) guide.


## August 27, 2026   link

- **Gemini Omni Flash generally available (GA)**: Released`gemini-omni-1.1-flash`, the GA version of our fast, conversational videogeneration and editing model. This release includes significant newcapabilities:


  - **Video extension**: Seamlessly extend existing videos by generatingcontinuations at the end of a clip using the `extend` task or directlywith a prompt.
  - **Interpolation (first + last frame)**: Generate a video transitioningbetween two images using the `image_to_video` task with up to 2 images.
  - **Resolution control**: New `resolution` parameter in `video_config`supports `360p`, `720p` (default), `1080p`, and `4k` outputs.1080p and 4K outputs are generated using upscaling.

The existing `gemini-omni-flash-preview` endpoint will be deprecated onSeptember 30, 2026.

To get started, see the [Gemini Omni Flash](https://aistudio.google.com/docs/models/gemini-omni-flash) model page and the [omni guide](https://aistudio.google.com/docs/omni).

## August 26, 2026   link

- **Gemini 3.5 Transcribe generally available (GA)**: Released two dedicatedspeech-to-text models based on Gemini's audio understanding:


  - **Gemini 3.5 Transcribe** (`gemini-3.5-transcribe`): High-accuracy,low-latency non-streaming speech-to-text with utterance-based languagedetection across 80+ languages, speaker diarization, word-leveltimestamps, and custom vocabulary biasing (up to 1,000 terms).
  - **Gemini 3.5 Transcribe Live** (`gemini-3.5-transcribe-live`):Low-latency, bidirectional streaming speech-to-text over WebSocketsusing the Live API, supporting interim and finalized transcriptionevents, Smart transcription mode, and multiple Voice Activity Detection(VAD) strategies.

To get started, see the [Audio transcription guide](https://aistudio.google.com/docs/transcribe), the [Live transcription guide](https://aistudio.google.com/docs/live-api/live-transcribe), and the [Gemini 3.5 Transcribe model page](https://aistudio.google.com/docs/models/gemini-3.5-transcribe).

## August 13, 2026   link

- **Gemini 3.7 Flash generally available (GA)**: Released our most intelligentworkhorse model yet for coding and agents:


  - **Gemini 3.7 Flash** (`gemini-3.7-flash`): Substantial improvementsacross software engineering, web development, and agentic workflows,available at an introductory price through December 31, 2026.

To get started, see the [Gemini 3.7 Flash](https://aistudio.google.com/docs/models/gemini-3.7-flash) model page and the [Latest model guide](https://aistudio.google.com/docs/latest-model).

## July 30, 2026   link

- **Gemini Robotics ER 2 in public preview**: Released two new embodiedreasoning model endpoints for robotics:


  - `gemini-robotics-er-2-preview`: Advanced spatial reasoning, agentic codeexecution, multi-step tool orchestration, video moment finding, progressclassification, and multi-robot coordination.
  - `gemini-robotics-er-2-streaming-preview`: Optimized for real-time textstreaming using the Live API, enabling low-latency robot agents withbidirectional audio and video input.

Both model endpoints accept text, image, video, and audio inputs and supportfunction calling with blocking behavior for physical robot actions. To getstarted, see the [Gemini Robotics ER overview](https://aistudio.google.com/docs/robotics-overview).For real-time streaming use cases, see [Robotics withstreaming](https://aistudio.google.com/docs/robotics-streaming).

- **Deprecation announcement**: The `gemini-robotics-er-1.6-preview` modelwill be [shut down](https://aistudio.google.com/docs/deprecations) on August 31, 2026.


## July 21, 2026   link

- **Gemini 3.6 Flash and Gemini 3.5 Flash-Lite generally available (GA)**:Released stable, production-ready versions of our latest 3.x Flash models:


  - **Gemini 3.6 Flash** (`gemini-3.6-flash`): Features improved tokenefficiency and code/agentic planning capabilities at a lower price pointthan 3.5 Flash, resolving developer feedback around output verbosity.
  - **Gemini 3.5 Flash-Lite** (`gemini-3.5-flash-lite`): Offers alow-latency, highly cost-effective subagent option designed forhigh-volume automation.

To learn more, see the [Gemini 3.6 Flash guide](https://aistudio.google.com/docs/whats-new-gemini-3.6).

- **Deprecated parameters**: The sampling parameters `temperature`, `top_p`and `top_k` are now deprecated. See the [Gemini 3.6 Flashguide](https://aistudio.google.com/docs/whats-new-gemini-3.6#sampling-parameter-deprecation) fordetails.


## July 6, 2026   link

- [Developer logs](https://aistudio.google.com/docs/logs-datasets) support for the Interactions API: logsfor supported Interactions API calls are now viewable in the [AI Studiodashboard](https://aistudio.google.com/logs).

## June 30, 2026   link

- **Gemini Omni Flash in public preview**: Released`gemini-omni-flash-preview`, a high-performance multimodal model designedfor high-speed video generation and conversational video editing. Using the [Interactions API](https://aistudio.google.com/docs/interactions-overview), you can generate 3–10second videos at 720p from text descriptions or animate still images, andthen conversationally edit and refine the outputs. To get started, see the [Gemini Omni Flash](https://aistudio.google.com/docs/omni) guide and the [Gemini OmniFlash](https://aistudio.google.com/docs/models/gemini-omni-flash) model card.

- Released `gemini-3.1-flash-lite-image` (Nano Banana 2 Lite) to generalavailability (GA), our built-in multimodal model optimized for ultra-lowlatency and cost-effective image generation and editing. See the [Gemini 3.1Flash Lite Image](https://aistudio.google.com/docs/models/gemini-3.1-flash-lite-image) model card andthe [Image generation](https://aistudio.google.com/docs/image-generation) guide.


## June 24, 2026   link

- **Computer Use**: Launched public preview support for the [ComputerUse](https://aistudio.google.com/docs/computer-use) tool in Gemini 3.5 Flash. This release includessimplified actions with intents, built-in support for browser, mobile, anddesktop environments, configurable safety policies, and advanced promptinjection detection.

## June 17, 2026   link

- **Streaming support for speech generation**: Streaming via`streamGenerateContent` (and `stream: true` in the Interactions API) is nowsupported for the `gemini-3.1-flash-tts-preview` model. To learn more, seethe [Text-to-Speech](https://aistudio.google.com/docs/speech-generation#streaming) guide.

## June 15, 2026   link

- **Deprecation announcement**: The following image generation models arebeing deprecated and will be [shut down](https://aistudio.google.com/docs/deprecations) on **August 17, 2026**:


  - **Imagen 4 and Gemini 3 Image models**:
    - `imagen-4.0-generate-001`
    - `imagen-4.0-ultra-generate-001`
    - `imagen-4.0-fast-generate-001`

To migrate your code to newer stable or preview endpoints, refer to the [Gemini deprecations](https://aistudio.google.com/docs/deprecations#imagen-models) page.

- **Deprecation announcement**: The following video generation models arebeing deprecated and will be [shut down](https://aistudio.google.com/docs/deprecations) on **June 30, 2026**:


  - **Veo models**:
    - `veo-2.0-generate-001`
    - `veo-3.0-generate-001`
    - `veo-3.0-fast-generate-001`

Update your integration to either use the Veo 3.1 preview model IDs(`veo-3.1-generate-preview`, `veo-3.1-fast-generate-preview`) or the3.1 GA models available through the [Gemini Enterprise Agent Platform](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/veo/3-1-generate) to avoid service interruptions.

- **Deprecation announcement**: The experimental GMP Contextual View tool (afixed interface for Grounding with Google Maps outputs) will [shutdown](https://aistudio.google.com/docs/deprecations) on **June 15, 2026**:


## June 1, 2026   link

- The following Gemini 2.0 models are now [shut down](https://aistudio.google.com/docs/deprecations):


  - `gemini-2.0-flash`
  - `gemini-2.0-flash-001`
  - `gemini-2.0-flash-lite`
  - `gemini-2.0-flash-lite-001`

Use [`gemini-3.5-flash`](https://aistudio.google.com/docs/models/gemini-3.5-flash) or [`gemini-3.1-flash-lite`](https://aistudio.google.com/docs/models/gemini-3.1-flash-lite) instead.

## May 28, 2026   link

- Released `gemini-3.1-flash-image` (Nano Banana 2) and `gemini-3-pro-image`(Nano Banana Pro), the generally available (GA) versions of our nativevisual models, [Gemini 3.1 Flash Image](https://aistudio.google.com/docs/models/gemini-3.1-flash-image) and [Gemini 3 Pro Image](https://aistudio.google.com/docs/models/gemini-3-pro-image).

- **Video-to-image generation support**: You can now pass a video file (viadirect upload or as a public YouTube URL) as multimodal context alongside atext prompt to generate high-quality thumbnails, cinematic movie posters, orsummary infographics. This feature is supported exclusively on the`gemini-3.1-flash-image` model. To learn more, see the [Video-to-imagegeneration](https://aistudio.google.com/docs/image-generation#video-to-image) guide.

- Deprecation announcement: The `gemini-3.1-flash-image-preview` and`gemini-3-pro-image-preview` models are deprecated and will be [shutdown](https://aistudio.google.com/docs/deprecations) on June 25, 2026.


## May 25, 2026   link

- The `gemini-3.1-flash-lite-preview` model has been [shutdown](https://aistudio.google.com/docs/deprecations). Use [`gemini-3.1-flash-lite`](https://aistudio.google.com/docs/models/gemini-3.1-flash-lite) instead.

## May 19, 2026   link

- Released `gemini-3.5-flash`, the generally available (GA) version of [Gemini3.5 Flash](https://aistudio.google.com/docs/models/gemini-3.5-flash), our most intelligent model forsustained frontier performance on agentic and coding tasks.

- Launched the **Managed Agents in the Gemini API** in public preview. Thisenables developers to build and deploy autonomous, stateful agents that runin secure, isolated Google-hosted Linux sandbox environments. To learn more,see the [Agents overview](https://aistudio.google.com/docs/agents) page and the [Quickstart](https://aistudio.google.com/docs/managed-agents-quickstart).

- Released the general-purpose **Antigravity Agent** managed agent, [`antigravity-preview-05-2026`](https://aistudio.google.com/docs/models/antigravity-preview-05-2026),in public preview. The Antigravity agent can autonomously plan, reason,write and execute code, manage files, and browse the web inside its sandboxcontainer. See the [Antigravity Agent](https://aistudio.google.com/docs/antigravity-agent) guide forcode samples and specifications.


## May 7, 2026   link

- Released `gemini-3.1-flash-lite`, the generally available (GA) version of [Gemini 3.1 Flash-Lite](https://aistudio.google.com/docs/models/gemini-3.1-flash-lite), optimized forspeed, scale, and cost efficiency.

- Deprecation announcement: The `gemini-3.1-flash-lite-preview` model isdeprecating on 5/11/26 and will be [shut down](https://aistudio.google.com/docs/deprecations) on May25, 2026.


## May 6, 2026   link

- **Upcoming breaking change**: The [Interactions API](https://aistudio.google.com/docs/interactions-overview) request and response schema (`outputs` → `steps`) and output formatconfiguration (`response_format`) are changing. The new schema becomes thedefault on **May 26** and the legacy schema will be removed on **June 8**.See the [migration guide](https://aistudio.google.com/docs/interactions-breaking-changes-may-2026) fordetails.

## May 5, 2026   link

- Updated **File Search** to support multimodal search. You can now nativelyembed and search through images using the `gemini-embedding-2` model.Grounding metadata now includes `media_id` for visual citations and`page_numbers` that indicate where information is found. To learn more, seethe [File Search](https://aistudio.google.com/docs/file-search) guide.

## May 4, 2026   link

- Launched event-driven [Webhooks](https://aistudio.google.com/docs/webhooks) support in the Gemini APIto replace polling workflows for the Batch API and long-running operations.

## April 30, 2026   link

- The `gemini-robotics-er-1.5-preview` model has been [shutdown](https://aistudio.google.com/docs/deprecations). Use [`gemini-robotics-er-1.6-preview`](https://aistudio.google.com/docs/models/gemini-robotics-er-1.6-preview) instead.

## April 22, 2026   link

- Released `gemini-embedding-2` as generally available (GA). To learn more,see the [Embeddings](https://aistudio.google.com/docs/embeddings) page.

## April 21, 2026   link

- Released new versions of the [Deep Research](https://aistudio.google.com/docs/deep-research) agent withcollaborative planning, visualization support, MCP server integration, andFile Search:

  - [`deep-research-preview-04-2026`](https://aistudio.google.com/docs/models/deep-research-preview-04-2026):Designed for speed and efficiency, ideal to be streamed back to a clientUI.

  - [`deep-research-max-preview-04-2026`](https://aistudio.google.com/docs/models/deep-research-max-preview-04-2026):Maximum comprehensiveness for automated context gathering and synthesis.

## April 15, 2026   link

- Launched [Gemini 3.1 Flash TTSPreview](https://aistudio.google.com/docs/models/gemini-3.1-flash-tts-preview), our cost-efficient,expressive, and steerable text to speech model. Read the [Text-to-Speech](https://aistudio.google.com/docs/speech-generation) docs to learn more.

## April 14, 2026   link

- Released `gemini-robotics-er-1.6-preview`, our updated robotics model. Itnow has new capabilities like instrument reading, improved spatial andphysical reasoning capabilities. To learn more, see [GeminiRobotics-ER](https://aistudio.google.com/docs/robotics-overview) page and the [blog](https://deepmind.google/blog/gemini-robotics-er-1-6).

- Deprecation announcement: The `gemini-robotics-er-1.5-preview` model will be [shut down](https://aistudio.google.com/docs/deprecations) on April 30, 2026 at 9AM PST.


## April 2, 2026   link

- Released `gemma-4-26b-a4b-it` and `gemma-4-31b-it`, available on [AIStudio](https://aistudio.google.com/) and through the Gemini API, as part ofthe [Gemma 4](https://gemma.ai/models/gemma-4/) launch.

## April 1, 2026   link

- Introduced the new [Flex](https://aistudio.google.com/docs/flex-inference) and [Priority](https://aistudio.google.com/docs/priority-inference) inference tiers, offering more optionsfor optimizing cost or latency.

## March 31, 2026   link

- Launched Veo 3.1 Lite Preview, [`veo-3.1-lite-generate-preview`](https://aistudio.google.com/docs/models/veo-3.1-lite-generate-preview),our most cost-efficient [video generation](https://aistudio.google.com/docs/video) model, designed forrapid iteration and building high-volume applications.

- The `gemini-2.5-flash-lite-preview-09-2025` model has been shut down. Use [`gemini-3.1-flash-lite-preview`](https://aistudio.google.com/docs/models/gemini-3.1-flash-lite-preview) instead.


## March 26, 2026   link

- Released [`gemini-3.1-flash-live-preview`](https://aistudio.google.com/docs/models/gemini-3.1-flash-live-preview),the latest audio-to-audio (A2A) model designed for real-time dialogue andvoice-first AI applications. Read the [Live API](https://aistudio.google.com/docs/live-api) docs to getstarted.

## March 25, 2026   link

- Launched [Lyria 3](https://aistudio.google.com/docs/music-generation) music generation models: [`lyria-3-clip-preview`](https://aistudio.google.com/docs/models/lyria-3-clip-preview) (30-secondclips) and [`lyria-3-pro-preview`](https://aistudio.google.com/docs/models/lyria-3-pro-preview)(full-length songs). Both models accept text and image inputs and generatehigh-quality, 48kHz stereo audio. See the [Musicgeneration](https://aistudio.google.com/docs/music-generation) guide for details and code samples.

## March 23, 2026   link

- Rolled out [Prepay and Postpay billing plans](https://aistudio.google.com/docs/billing) in AI Studio.Existing accounts may be affected; read the [Billing](https://aistudio.google.com/docs/billing) documentation for more information.

## March 18, 2026   link

- Released the new [Built-in Tools and Function CallingCombination](https://aistudio.google.com/docs/tool-combination) feature, making it possible to useGemini's built-in tools alongside custom function calling tools in a singleAPI call.

- [Grounding with Google Maps](https://aistudio.google.com/docs/maps-grounding#supported-models) is nowsupported for Gemini 3 models going forward.


## March 16, 2026   link

- Introduced revamped [Usage Tiers](https://aistudio.google.com/docs/billing#about-billing) and [BillingAccount spend caps](https://aistudio.google.com/docs/billing#tier-spend-caps) for a better user billingexperience.

## March 12, 2026   link

- Introduced [project-level spend caps](https://aistudio.google.com/docs/billing#project-spend-caps) tobilling in AI Studio.

## March 10, 2026   link

- Released `gemini-embedding-2-preview`, our first multimodal embedding model.It supports text, image, video, audio, and PDF inputs, mapping allmodalities into a unified embedding space. To learn more, see [Embeddings](https://aistudio.google.com/docs/embeddings).

- Deprecation announcement: The `gemini-2.5-flash-lite-preview-09-2025` modelwill be [shut down](https://aistudio.google.com/docs/deprecations) on March 31, 2026.


## March 9, 2026   link

- The Gemini 3 Pro Preview model has been [shut down](https://aistudio.google.com/docs/deprecations). The`gemini-3-pro-preview` now points to [`gemini-3.1-pro-preview`](https://aistudio.google.com/docs/models/gemini-3.1-pro-preview).

## March 3, 2026   link

- Launched Gemini 3.1 Flash-Lite Preview, the first Flash-Lite model in theGemini 3 series. Read the [modelpage](https://aistudio.google.com/docs/models/gemini-3.1-flash-lite-preview) for specs, specificupdates, and developer guidance.

## February 26, 2026   link

- Launched Nano Banana 2, [Gemini 3.1 Flash ImagePreview](https://aistudio.google.com/docs/models/gemini-3.1-flash-image), a high-efficiencymodel optimized for speed and high-volume use cases.

- Deprecation announcement: Gemini 3 Pro Preview (`gemini-3-pro-preview`) willbe [shut down](https://aistudio.google.com/docs/deprecations) March 9, 2026.


## February 19, 2026   link

- Released [Gemini 3.1 Pro Preview](https://aistudio.google.com/docs/models/gemini-3.1-pro-preview), ourlatest iteration in the new Gemini 3 series family.

- Launched a separate endpoint `gemini-3.1-pro-preview-customtools`, which isbetter at prioritizing custom tools, for users building with a mix of bashand tools.


## February 18, 2026   link

- Deprecation announcement: The following models will be [shutdown](https://aistudio.google.com/docs/deprecations) June 1, 2026:

  - `gemini-2.0-flash`
  - `gemini-2.0-flash-001`
  - `gemini-2.0-flash-lite`
  - `gemini-2.0-flash-lite-001`

## February 17, 2026   link

- The following models are [shut down](https://aistudio.google.com/docs/deprecations):

  - `gemini-2.5-flash-preview-09-25`
  - `imagen-4.0-generate-preview-06-06`
  - `imagen-4.0-ultra-generate-preview-06-06`

## January 29, 2026   link

- Launched support for the Computer Use tool in `gemini-3-pro-preview` and`gemini-3-flash-preview`.

## January 21, 2026   link

- Changed the `latest` aliases:

  - `gemini-pro-latest` switched to `gemini-3-pro-preview`
  - `gemini-flash-latest` switched to `gemini-3-flash-preview`

## January 15, 2026   link

- Deprecation announcement: The following models will be [shutdown](https://aistudio.google.com/docs/deprecations) February 17, 2026:

  - `gemini-2.5-flash-preview-09-25`
  - `imagen-4.0-generate-preview-06-06`
  - `imagen-4.0-ultra-generate-preview-06-06`
- The `gemini-2.5-flash-image-preview` model has been shut down.


## January 14, 2026   link

- The `text-embedding-004` model has been [shut down](https://aistudio.google.com/docs/deprecations).

## January 13, 2026   link

- Added 4k output resolutions for [Veo](https://aistudio.google.com/docs/video) and more support forportrait videos in all resolutions.

## January 12, 2026   link

- Launched model lifecycle feature. Some models will now specify the lifecyclestage and deprecation timeline. See the following documentation for moreinformation:

  - [Model stages](https://aistudio.google.com/api-reference/generate-content)

## January 8, 2026   link

- Launched support for Cloud Storage buckets and any public and private DBpre-signed URL as data input source for the Gemini API. The file size limithas also increased from 20MB to 100MB. For details, see [File input methodsguide](https://aistudio.google.com/docs/file-input-methods).

## December 19, 2025   link

- Introduced a breaking change to the Interactions API in v1beta. The`total_reasoning_tokens` field has been renamed to `total_thought_tokens` tobetter align with the concept of "thoughts" in thinking models.

## December 17, 2025   link

- Launched Gemini 3 Flash Preview, `gemini-3-flash-preview`, delivering fastfrontier-class performance that rivals larger models at a fraction of thecost. With upgraded visual and spatial reasoning, and agentic codingcapabilities. Read the documentation on some new features, including:

  - [Multimodal function responses](https://aistudio.google.com/docs/function-calling#multimodal)
  - [Code execution with images](https://aistudio.google.com/docs/code-execution#images)

## December 12, 2025   link

- Released `gemini-2.5-flash-native-audio-preview-12-2025`, a new native audiomodel for the Live API. This update improves the model's ability to handlecomplex workflows. To learn more, see the [Live APIguide](https://aistudio.google.com/docs/live-api/capabilities) and [Gemini 2.5 Flash NativeAudio](https://aistudio.google.com/docs/models/gemini-2.5-flash-native-audio-preview-12-2025).

## December 11, 2025   link

- Launched the Interactions API. This API provides a unified interface forinteracting with Gemini models and agents. To learn more, see the [Interactions API](https://aistudio.google.com/docs/interactions-overview) guide.

- Launched the Gemini Deep Research agent in preview. It can autonomouslyplan, execute, and synthesize results for multi-step research tasks. See the [Deep Research](https://aistudio.google.com/docs/deep-research) guide for details.


## December 10, 2025   link

- Launched enhancements to our [text-to-speechmodels](https://aistudio.google.com/docs/speech-generation), Gemini 2.5 Flash TTS preview (optimizedfor low latency) and Gemini 2.5 Pro TTS preview (optimized for quality),including enhanced expressivity, precision pacing, and seamless dialogue.

## December 9, 2025   link

- The following Gemini Live API models are now shut down:
  - `gemini-2.0-flash-live-001`
  - `gemini-live-2.5-flash-preview`

## December 5, 2025   link

- Gemini 3 billing for [Grounding with Google Search](https://aistudio.google.com/docs/google-search) will begin on January 5, 2026.

## December 4, 2025   link

- Deprecation announcement: The `gemini-2.5-flash-image-preview` model will beshut down January 15, 2026.

## December 3, 2025   link

- Deprecation announcement: The `text-embedding-004` model will be shut downJanuary 14, 2026.

## November 20, 2025   link

- Released Gemini 3 Pro Image Preview, `gemini-3-pro-image-preview`, the nextiteration to the Nano Banana model. Read the [Imagegeneration](https://aistudio.google.com/docs/image-generation) page for more details.

## November 18, 2025   link

- Launched the first Gemini 3 series model, `gemini-3-pro-preview`, ourstate-of-the-art reasoning and multimodal understanding model with powerfulagentic and coding capabilities.

In addition to improvements in intelligence and performance, Gemini 3 ProPreview introduces new behavior around:


  - [Media resolution](https://aistudio.google.com/docs/media-resolution)
  - [Thought signatures](https://aistudio.google.com/docs/thinking#signatures)
  - [Thinking levels](https://aistudio.google.com/docs/thinking#thinking-levels)

Read the Gemini 3 Developer Guide for migration, new features, and specs.

## November 11, 2025   link

- Deprecation announcement: The following models will be shut down:

  - November 12:

    - `veo-3.0-fast-generate-preview`
    - `veo-3.0-generate-preview`
  - November 14:

    - `gemini-2.0-flash-exp-image-generation`
    - `gemini-2.0-flash-preview-image-generation`

## November 10, 2025   link

- The following model is shut down:


  - `imagen-3.0-generate-002`

Use [Imagen 4](https://aistudio.google.com/docs/image-generation) instead. Refer to the [Gemini deprecations table](https://aistudio.google.com/docs/deprecations) for more details.

## November 6, 2025   link

- Launched the File Search API to public preview, enabling developers toground responses in their own data. Read the new [FileSearch](https://aistudio.google.com/docs/file-search) page for more info.

## November 4, 2025   link

- For [Gemini 2.5 Flash Image](https://aistudio.google.com/docs/image-generation), the input token countfor images has been reduced from 1290 to 258, lowering the cost of imageediting.

- Deprecation announcement: The following models will be shut down:

  - November 18th:

    - `gemini-2.5-flash-lite-preview-06-17`
    - `gemini-2.5-flash-preview-05-20`
  - December 2nd:

    - `gemini-2.0-flash-thinking-exp`
    - `gemini-2.0-flash-thinking-exp-01-21`
    - `gemini-2.0-flash-thinking-exp-1219`
    - `gemini-2.5-pro-preview-03-25`
    - `gemini-2.5-pro-preview-05-06`
    - `gemini-2.5-pro-preview-06-05`
  - December 9th:

    - `gemini-2.0-flash-lite-preview`
    - `gemini-2.0-flash-lite-preview-02-05`
    - `gemini-2.0-flash-exp`
    - `gemini-2.0-pro-exp`
    - `gemini-2.0-pro-exp-02-05`

## October 29, 2025   link

- Launched the new [logging and datasets](https://aistudio.google.com/docs/logs-datasets) tool for theGemini API.

## October 20, 2025   link

- The following Gemini Live API models are now shut down:


  - `gemini-2.5-flash-preview-native-audio-dialog`
  - `gemini-2.5-flash-exp-native-audio-thinking-dialog`

You can use `gemini-2.5-flash-native-audio-preview-09-2025` instead.

- Deprecation announcement: Shut down for `gemini-2.0-flash-live-001` and`gemini-live-2.5-flash-preview` coming December 09, 2025.


## October 17, 2025   link

- **Grounding with Google Maps** is now generally available. For moreinformation, see [Grounding with Google Maps](https://aistudio.google.com/docs/maps-grounding) documentation.

## October 15, 2025   link

- Released [Veo 3.1 and 3.1 Fast](https://aistudio.google.com/docs/video) models in publicpreview, with new features including:


  - Extending Veo-created videos.
  - Referencing up to three images to generate a video.
  - Providing first and last frame images to generate videos from.

This launch also added more options for Veo 3 output video durations: 4, 6,and 8 seconds.

- Deprecation announcement: Shut down for `veo-3.0-generate-preview` and`veo-3.0-fast-generate-preview` coming November 12, 2025.


## October 7, 2025   link

- Launched [Gemini 2.5 Computer Use Preview](https://aistudio.google.com/docs/computer-use)

## October 2, 2025   link

- Launched Gemini 2.5 Flash Image GA: [Image Generation with Gemini](https://aistudio.google.com/docs/image-generation)

## September 29, 2025   link

- The following Gemini 1.5 models are now shut down:
  - `gemini-1.5-pro`
  - `gemini-1.5-flash-8b`
  - `gemini-1.5-flash`

## September 25, 2025   link

- Released Gemini Robotics-ER 1.5 model in preview. See the [Roboticsoverview](https://aistudio.google.com/docs/robotics-overview) to learn about how to use the model foryour robotics application.

- Launched following preview models:


  - `gemini-2.5-flash-preview-09-2025`
  - `gemini-2.5-flash-lite-preview-09-2025`

See the [Models](https://aistudio.google.com/docs/models) page for details.

## September 23, 2025   link

- Released `gemini-2.5-flash-native-audio-preview-09-2025`, a new native audiomodel for the Live API with improved function calling and speech cut offhandling. To learn more, see the [Live APIguide](https://aistudio.google.com/docs/live-api/capabilities) and [Gemini 2.5 Flash NativeAudio](https://aistudio.google.com/docs/models).

## September 16, 2025   link

- Deprecation announcement: The following models will be shut down in October2025:


  - `embedding-001`
  - `embedding-gecko-001`
  - `gemini-embedding-exp-03-07` (`gemini-embedding-exp`)

See the [Embeddings](https://aistudio.google.com/docs/embeddings) page for details on the latest embeddingsmodel.

## September 10, 2025   link

- Released support for the [Embeddings model in BatchAPI](https://aistudio.google.com/docs/batch-api#batch-embedding), and added Batch API to the [OpenAIcompatibility library](https://aistudio.google.com/docs/openai#batch) for even easier ways to getstarted with batch queries.

## September 9, 2025   link

- Launched Veo 3 and Veo 3 Fast GA, with lower pricing and new options foraspect ratios, resolution, and seeding. Read the [Veodocumentation](https://aistudio.google.com/docs/video) for more information.

## August 26, 2025   link

- Launched [Gemini 2.5 ImagePreview](https://aistudio.google.com/docs/models), our latest nativeimage generation model.

## August 18, 2025   link

- Released [URL context tool](https://aistudio.google.com/docs/url-context) to general availability (GA),a tool for providing URLs as additional context to prompts. Support forusing URL context with the `gemini-2.0-flash` model (available duringexperimental release) will be discontinued in one week.

## August 14, 2025   link

- Released Imagen 4 Ultra, Standard and Fast models as generally available(GA). To learn more, see the [Imagen](https://aistudio.google.com/docs/image-generation) page.

## August 7, 2025   link

- `allow_adult` setting in Image to Video generation are now available inrestricted regions. See the [Veo](https://aistudio.google.com/docs/video?example=dialogue) page for details.

## July 31, 2025   link

- Launched image-to-video generation for the Veo 3 Preview model.
- Released Veo 3 Fast Preview model.
- To learn more about Veo 3, visit the [Veo](https://aistudio.google.com/docs/video) page.

## July 22, 2025   link

- Released `gemini-2.5-flash-lite`, our fast, low-cost, high-performanceGemini2.5 model. To learn more, see [Gemini 2.5Flash-Lite](https://aistudio.google.com/docs/models#gemini-25-flash-lite).

## July 17, 2025   link

- Launched `veo-3.0-generate-preview`, the latest update to Veo introducingvideo with audio generation. To learn more about Veo 3, visit the [Veo](https://aistudio.google.com/docs/video) page.

- Increased rate limits for Imagen 4 Standard and Ultra. Visit the [Ratelimits](https://aistudio.google.com/docs/rate-limits) page for more details.


## July 14, 2025   link

- Released `gemini-embedding-001`, the stable version of our text embeddingmodel. To learn more, see [embeddings](https://aistudio.google.com/docs/embeddings). The`gemini-embedding-exp-03-07` model will be deprecated on August 14, 2025.

## July 7, 2025   link

- Launched Gemini API Batch Mode. Batch up requests and send them to processasynchronously. To learn more, see [Batch Mode](https://aistudio.google.com/docs/batch-api).

## June 26, 2025   link

- The preview models `gemini-2.5-pro-preview-05-06` and`gemini-2.5-pro-preview-03-25` are now redirecting to the latest stableversion `gemini-2.5-pro`.

- `gemini-2.5-pro-exp-03-25` is shut down.


## June 24, 2025   link

- Released Imagen 4 Ultra and Standard Preview models. To learn more, see the [Image generation](https://aistudio.google.com/docs/image-generation) page.

## June 17, 2025   link

- Released `gemini-2.5-pro`, the stable version of our most powerful model,now with adaptive thinking. To learn more, see [Gemini 2.5Pro](https://aistudio.google.com/docs/models#gemini-25-pro) and [Thinking](https://aistudio.google.com/docs/thinking).`gemini-2.5-pro-preview-05-06` will be redirected to `gemini-2.5-pro` onJune 26, 2025.

- Released `gemini-2.5-flash`, our first stable 2.5 Flash model. To learnmore, see [Gemini 2.5 Flash](https://aistudio.google.com/docs/models#gemini-25-flash).`gemini-2.5-flash-preview-04-17` will be deprecated on July 15, 2025.

- Released `gemini-2.5-flash-lite-preview-06-17`, a low-cost, high-performanceGemini 2.5 model. To learn more, see [Gemini 2.5 Flash-LitePreview](https://aistudio.google.com/docs/models#gemini-25-flash-lite).


## June 05, 2025   link

- Released `gemini-2.5-pro-preview-06-05`, a new version of our most powerfulmodel, now with adaptive thinking. To learn more, see [Gemini 2.5 ProPreview](https://aistudio.google.com/docs/models) and [Thinking](https://aistudio.google.com/docs/thinking). `gemini-2.5-pro-preview-05-06` will beredirected to `gemini-2.5-pro` on June 26, 2025.

## May 27, 2025   link

- The last available tuning model, Gemini 1.5 Flash 001, has been shut down.Tuning is no longer supported on any models. See [Fine tuning with theGemini API](https://aistudio.google.com/docs/model-tuning).

## May 20, 2025   link

**API updates:**

- Launched support for [custom video preprocessing](https://aistudio.google.com/docs/video-understanding#customize-video-processing) using clipping intervals and configurable frame rate sampling.

- Launched multi-tool use, which supports configuring [codeexecution](https://aistudio.google.com/docs/code-execution) and [Grounding with GoogleSearch](https://aistudio.google.com/docs/google-search) on the same `generateContent` request.

- Launched support for [asynchronous function calls](https://aistudio.google.com/docs/live-api/tools#async-function-calling) in the Live API.

- Launched an experimental [URL context tool](https://aistudio.google.com/docs/url-context) for providingURLs as additional context to prompts.


**Model updates:**

- Released `gemini-2.5-flash-preview-05-20`, a Gemini [preview](https://aistudio.google.com/docs/models#model-versions) model optimized for price-performanceand adaptive thinking. To learn more, see [Gemini 2.5 FlashPreview](https://aistudio.google.com/docs/models) and [Thinking](https://aistudio.google.com/docs/thinking).

- Released the [`gemini-2.5-pro-preview-tts`](https://aistudio.google.com/docs/models) and [`gemini-2.5-flash-preview-tts`](https://aistudio.google.com/docs/models) models, which are capable of [generating speech](https://aistudio.google.com/docs/speech-generation) with one or two speakers.

- Released the `lyria-realtime-exp` model, which [generatesmusic](https://aistudio.google.com/docs/music-generation) in real time.

- Released `gemini-2.5-flash-preview-native-audio-dialog` and`gemini-2.5-flash-exp-native-audio-thinking-dialog`, new Gemini models forthe Live API with native audio output capabilities. To learn more, see the [Live API guide](https://aistudio.google.com/docs/live-api/capabilities#native-audio-output) and [Gemini 2.5 Flash Native Audio](https://aistudio.google.com/docs/models).

- Released `gemma-3n-e4b-it` preview, available on [AIStudio](https://aistudio.google.com/) and through the Gemini API, as part ofthe [Gemma 3n](https://gemma.ai/models/gemma-3n/) launch.


## May 7, 2025   link

- Released `gemini-2.0-flash-preview-image-generation`, a preview model forgenerating and editing images. To learn more, see [Imagegeneration](https://aistudio.google.com/docs/image-generation) and [Gemini 2.0Flash Preview ImageGeneration](https://aistudio.google.com/docs/models).

## May 6, 2025   link

- Released `gemini-2.5-pro-preview-05-06`, a new version of our most powerfulmodel, with improvements on code and function calling.`gemini-2.5-pro-preview-03-25` will automatically point to the new versionof the model.

## April 17, 2025   link

- Released `gemini-2.5-flash-preview-04-17`, a Gemini [preview](https://aistudio.google.com/docs/models#model-versions) model optimized for price-performanceand adaptive thinking. To learn more, see [Gemini 2.5 FlashPreview](https://aistudio.google.com/docs/models) and [Thinking](https://aistudio.google.com/docs/thinking).

## April 16, 2025   link

- Launched context caching for [Gemini 2.0Flash](https://aistudio.google.com/docs/models).

## April 9, 2025   link

**Model updates:**

- Released `veo-2.0-generate-001`, a generally available (GA) text- andimage-to-video model, capable of generating detailed and artisticallynuanced videos. To learn more, see the [Veo docs](https://aistudio.google.com/docs/video).

- Released `gemini-2.0-flash-live-001`, a public preview version of the [LiveAPI](https://aistudio.google.com/docs/live-api) model with billing enabled.

  - **Enhanced Session Management and Reliability**

    - **Session Resumption:** Keep sessions alive across temporary networkdisruptions. The API now supports server-side session state storage(for up to 24 hours) and provides handles (session\_resumption) toreconnect and resume where you left off.

    - **Longer Sessions via Context Compression:** Enable extendedinteractions beyond previous time limits. Configure context windowcompression with a sliding window mechanism to automatically managecontext length, preventing abrupt terminations due to context limits.

    - **Graceful Disconnect Notification:** Receive a `GoAway` servermessage indicating when a connection is about to close, allowing forgraceful handling before termination.
  - **More Control over Interaction Dynamics**

  - **Configurable Voice Activity Detection (VAD):** Choose sensitivitylevels or disable automatic VAD entirely and use new client events(`activityStart`, `activityEnd`) for manual turn control.

  - **Configurable Interruption Handling:** Decide whether user input shouldinterrupt the model's response.

  - **Configurable Turn Coverage:** Choose whether the API processes allaudio and video input continuously or only captures it when the end-useris detected speaking.

  - **Configurable Media Resolution:** Optimize for quality or token usageby selecting the resolution for input media.

  - **Richer Output and Features**

  - **Expanded Voice & Language Options:** Choose from two new voices and30 new languages for audio output. The output language is now configurablewithin `speechConfig`.

  - **Text Streaming:** Receive text responses incrementally as they aregenerated, enabling faster display to the user.

  - **Token Usage Reporting:** Gain insights into usage with detailed tokencounts provided in the `usageMetadata` field of server messages, brokendown by modality and prompt or response phases.

## April 4, 2025   link

- Released `gemini-2.5-pro-preview-03-25`, a public preview Gemini 2.5 Proversion with billing enabled. You can continue to use`gemini-2.5-pro-exp-03-25` on sthe free tier.

## March 25, 2025   link

- Released `gemini-2.5-pro-exp-03-25`, a public experimental Gemini model withthinking mode always on by default. To learn more, see [Gemini 2.5 ProExperimental](https://aistudio.google.com/docs/models).

## March 12, 2025   link

**Model updates:**

- Launched an experimental [Gemini 2.0 Flash](https://aistudio.google.com/docs/image-generation) model capable of image generation and editing.

- Released `gemma-3-27b-it`, available on [AIStudio](https://aistudio.google.com/) and through the Gemini API, as part ofthe [Gemma 3](https://gemma.ai/models/gemma-3/) launch.


**API updates:**

- Added support for [YouTube URLs](https://aistudio.google.com/docs/image-understanding) as amedia source.

- Added support for including an [inlinevideo](https://aistudio.google.com/docs/image-understanding) of less than 20MB.


## March 11, 2025   link

**SDK updates:**

- Released the [Google Gen AI SDK for TypeScript and JavaScript](https://googleapis.github.io/js-genai) to public preview.

## March 7, 2025   link

**Model updates:**

- Released `gemini-embedding-exp-03-07`, an [experimental](https://aistudio.google.com/docs/models) Gemini-based embeddings model in public preview.

## February 28, 2025   link

**API updates:**

- Support for [Search as a tool](https://aistudio.google.com/docs/google-search) added to`gemini-2.0-pro-exp-02-05`, an experimental model based on Gemini 2.0 Pro.

## February 25, 2025   link

**Model updates:**

- Released `gemini-2.0-flash-lite`, a generally available (GA) version of [Gemini 2.0 Flash-Lite](https://aistudio.google.com/docs/models), which isoptimized for speed, scale, and cost efficiency.

## February 19, 2025   link

**AI Studio updates:**

- Support for [additional regions](https://aistudio.google.com/docs/available-regions)(Kosovo, Greenland and Faroe Islands).

**API updates:**

- Support for [additional regions](https://aistudio.google.com/docs/available-regions)(Kosovo, Greenland and Faroe Islands).

## February 18, 2025   link

**Model updates:**

- Gemini 1.0 Pro is no longer supported. For the list of supported models, see [Gemini models](https://aistudio.google.com/docs/models).

## February 11, 2025   link

**API updates:**

- Updates on the [OpenAI librariescompatibility](https://aistudio.google.com/docs/openai).

## February 6, 2025   link

**Model updates:**

- Released `imagen-3.0-generate-002`, a generally available (GA) version of [Imagen 3 in the Gemini API](https://aistudio.google.com/docs/image-generation).

**SDK updates:**

- Released the [Google Gen AI SDK for Java](https://github.com/googleapis/java-genai) for public preview.

## February 5, 2025   link

**Model updates:**

- Released `gemini-2.0-flash-001`, a generally available (GA) version of [Gemini 2.0 Flash](https://aistudio.google.com/docs/models) that supports text-onlyoutput.

- Released `gemini-2.0-pro-exp-02-05`, an [experimental](https://aistudio.google.com/docs/models) publicpreview version of Gemini 2.0 Pro.

- Released `gemini-2.0-flash-lite-preview-02-05`, an experimental publicpreview [model](https://aistudio.google.com/docs/models) optimized for costefficiency.


**API updates:**

- Added [file input and graph output](https://aistudio.google.com/docs/code-execution#input-output) support to code execution.

**SDK updates:**

- Released the [Google Gen AI SDK for Python](https://googleapis.github.io/python-genai/) to general availability (GA).

## January 21, 2025   link

**Model updates:**

- Released `gemini-2.0-flash-thinking-exp-01-21`, the latest preview versionof the model behind the [Gemini 2.0 Flash Thinking Model](https://aistudio.google.com/docs/thinking).

## December 19, 2024   link

**Model updates:**

- Released Gemini 2.0 Flash Thinking Mode for public preview. Thinking Mode isa test-time compute model that lets you see the model's thought processwhile it generates a response, and produces responses with strongerreasoning capabilities.

Read more about Gemini 2.0 Flash Thinking Mode in our [overviewpage](https://aistudio.google.com/docs/thinking).


## December 11, 2024   link

**Model updates:**

- Released [Gemini 2.0 Flash Experimental](https://aistudio.google.com/docs/models) forpublic preview. Gemini 2.0 Flash Experimental's partial list of featuresincludes:

  - Twice as fast as Gemini 1.5 Pro
  - Bidirectional streaming with our Live API
  - Multimodal response generation in the form of text, images, and speech
  - Built-in tool use with multi-turn reasoning to use features like codeexecution, Search, function calling, and more

Read more about Gemini 2.0 Flash in our [overview page](https://aistudio.google.com/docs/models).

## November 21, 2024   link

**Model updates:**

- Released `gemini-exp-1121`, an even more powerful experimental Gemini APImodel.

**Model updates:**

- Updated the `gemini-1.5-flash-latest` and `gemini-1.5-flash` model aliasesto use `gemini-1.5-flash-002`.

  - Change to `top_k` parameter: The `gemini-1.5-flash-002` model supports`top_k` values between 1 and 41 (exclusive). Values greater than 40 willbe changed to 40.

## November 14, 2024   link

**Model updates:**

- Released `gemini-exp-1114`, a powerful experimental Gemini API model.

## November 8, 2024   link

**API updates:**

- Added [support for Gemini](https://aistudio.google.com/docs/openai) in the OpenAI libraries / REST API.

## October 31, 2024   link

**API updates:**

- Added [support for Grounding with Google Search](https://aistudio.google.com/docs/google-search).

## October 3, 2024   link

**Model updates:**

- Released `gemini-1.5-flash-8b-001`, a stable version of our smallest GeminiAPI model.

## September 24, 2024   link

**Model updates:**

- Released `gemini-1.5-pro-002` and `gemini-1.5-flash-002`, two new stableversions of Gemini 1.5 Pro and 1.5 Flash, for general availability.

- Updated the `gemini-1.5-pro-latest` model code to use `gemini-1.5-pro-002`and the `gemini-1.5-flash-latest` model code to use `gemini-1.5-flash-002`.

- Released `gemini-1.5-flash-8b-exp-0924` to replace`gemini-1.5-flash-8b-exp-0827`.

- Released the [civic integrity safety filter](https://aistudio.google.com/docs/safety-settings#safety-filters) for the Gemini API and AI Studio.

- Released support for two new parameters for Gemini 1.5 Pro and 1.5 Flash inPython and NodeJS: [`frequencyPenalty`](https://aistudio.google.com/api-reference/generate-content/generate-content#request-body) and [`presencePenalty`](https://aistudio.google.com/api-reference/generate-content/generate-content#request-body).


## September 19, 2024   link

**AI Studio updates:**

- Added thumb-up and thumb-down buttons to model responses, to enable users toprovide feedback on the quality of a response.

**API updates:**

- Added support for Google Cloud credits, which can now be used towards GeminiAPI usage.

## September 17, 2024   link

**AI Studio updates:**

- Added an **Open in Colab** button that exports a prompt – and the codeto run it – to a Colab notebook. The feature doesn't yet supportprompting with tools (JSON mode, function calling, or code execution).

## September 13, 2024   link

**AI Studio updates:**

- Added support for compare mode, which lets you compare responses acrossmodels and prompts to find the best fit for your use case.

## August 30, 2024   link

**Model updates:**

- Gemini 1.5 Flash supports [supplying JSON schema through modelconfiguration](https://aistudio.google.com/docs/structured-output).

## August 27, 2024   link

**Model updates:**

- Released the following [experimental models](https://aistudio.google.com/docs/models):

  - `gemini-1.5-pro-exp-0827`
  - `gemini-1.5-flash-exp-0827`
  - `gemini-1.5-flash-8b-exp-0827`

## August 9, 2024   link

**API updates:**

- Added support for [PDF processing](https://aistudio.google.com/docs/document-processing).

## August 5, 2024   link

**Model updates:**

- Fine-tuning support released for Gemini 1.5 Flash.

## August 1, 2024   link

**Model updates:**

- Released `gemini-1.5-pro-exp-0801`, a new experimental version of [Gemini1.5 Pro](https://aistudio.google.com/docs/models).

## July 12, 2024   link

**Model updates:**

- Support for Gemini 1.0 Pro Vision removed from Google AI services and tools.

## June 27, 2024   link

**Model updates:**

- General availability release for Gemini 1.5 Pro's 2M context window.

**API updates:**

- Added support for [code execution](https://aistudio.google.com/docs/code-execution).

## June 18, 2024   link

**API updates:**

- Added support for [context caching](https://aistudio.google.com/docs/caching).

## June 12, 2024   link

**Model updates:**

- Gemini 1.0 Pro Vision deprecated.

## May 23, 2024   link

**Model updates:**

- [Gemini 1.5 Pro](https://aistudio.google.com/docs/models) (`gemini-1.5-pro-001`) isgenerally available (GA).

- [Gemini 1.5 Flash](https://aistudio.google.com/docs/models) (`gemini-1.5-flash-001`)is generally available (GA).


## May 14, 2024   link

**API updates:**

- Introduced a 2M context window for Gemini 1.5 Pro (waitlist).

- Introduced pay-as-you-go [billing](https://aistudio.google.com/docs/billing) for Gemini 1.0 Pro, withGemini 1.5 Pro and Gemini 1.5 Flash billing coming soon.

- Introduced increased rate limits for the upcoming paid tier of Gemini 1.5Pro.

- Added built-in video support to the [FileAPI](https://aistudio.google.com/api-reference/files).

- Added plain text support to the [FileAPI](https://aistudio.google.com/api-reference/files).

- Added support for parallel function calling, which returns more than onecall at a time.


## May 10, 2024   link

**Model updates:**

- Released [Gemini 1.5 Flash](https://aistudio.google.com/docs/models)(`gemini-1.5-flash-latest`) in preview.

## April 9, 2024   link

**Model updates:**

- Released [Gemini 1.5 Pro](https://aistudio.google.com/docs/models)(`gemini-1.5-pro-latest`) in preview.

- Released a new text embedding model, `text-embeddings-004`, which supports [elastic embedding](https://aistudio.google.com/docs/embeddings) sizes under 768.


**API updates:**

- Released the [File API](https://aistudio.google.com/api-reference/files) fortemporarily storing media files for use in prompting.

- Added support for prompting with text, image, and audio data, also known as _multimodal_ prompting. To learn more, see [Prompting withmedia](https://aistudio.google.com/docs/files#prompt-guide).

- Released [System instructions](https://aistudio.google.com/docs/text-generation) in beta.

- Added [Function calling mode](https://aistudio.google.com/docs/function-calling#function_calling_modes),which defines the execution behavior for function calling.

- Added support for the `response_mime_type` configuration option, which letsyou request responses in [JSON format](https://aistudio.google.com/api-reference/generate-content/generate-content#request-body).


## March 19, 2024   link

**Model updates:**

- Added support for [tuning Gemini 1.0 Pro](https://developers.googleblog.com/en/tune-gemini-pro-in-google-ai-studio-or-with-the-gemini-api/) in Google AI Studio or with the Gemini API.

## December 13 2023   link

**Model updates:**

- gemini-pro: New text model for a wide variety of tasks. Balances capabilityand efficiency.

- gemini-pro-vision: New multimodal model for a wide variety of tasks.Balances capability and efficiency.

- embedding-001: New embeddings model.

- aqa: A new specially tuned model that is trained to answer questions usingtext passages for grounding generated answers.


See [Gemini models](https://aistudio.google.com/docs/models) for more details.

**API version updates:**

- v1: The stable API channel.
- v1beta: Beta channel. This channel has features that may be underdevelopment.

See [the API versions topic](https://aistudio.google.com/api-reference/api-versions) for more details.

**API updates:**

- `GenerateContent` is a single unified endpoint for chat and text.

- Streaming available through the `StreamGenerateContent` method.

- Multimodal capability: Image is a new supported modality

- New beta features:

  - [Function Calling](https://aistudio.google.com/docs/function-calling)
  - Semantic Retriever
  - Attributed Question Answering (AQA)
- Updated candidate count: Gemini models only return 1 candidate.

- Different Safety Settings and SafetyRating categories. See [safetysettings](https://aistudio.google.com/docs/safety-settings) for more details.

- Tuning models is not yet supported for Gemini models (Work in progress).


On this page  expand\_less

- [December 1, 2026](https://aistudio.google.com/docs/changelog#12-01-2026)

- [November 19, 2026](https://aistudio.google.com/docs/changelog#11-19-2026)

- [November 18, 2026](https://aistudio.google.com/docs/changelog#11-18-2026)

- [November 17, 2026](https://aistudio.google.com/docs/changelog#11-17-2026)

- [November 12, 2026](https://aistudio.google.com/docs/changelog#11-12-2026)

- [November 11, 2026](https://aistudio.google.com/docs/changelog#11-11-2026)

- [November 10, 2026](https://aistudio.google.com/docs/changelog#11-10-2026)

- [November 6, 2026](https://aistudio.google.com/docs/changelog#11-06-2026)

- [November 5, 2026](https://aistudio.google.com/docs/changelog#11-05-2026)

- [November 4, 2026](https://aistudio.google.com/docs/changelog#11-04-2026)

- [November 2, 2026](https://aistudio.google.com/docs/changelog#11-02-2026)

- [October 30, 2026](https://aistudio.google.com/docs/changelog#10-30-2026)

- [October 27, 2026](https://aistudio.google.com/docs/changelog#10-27-2026)

- [October 26, 2026](https://aistudio.google.com/docs/changelog#10-26-2026)

- [October 13, 2026](https://aistudio.google.com/docs/changelog#10-13-2026)

- [October 8, 2026](https://aistudio.google.com/docs/changelog#10-08-2026)

- [October 6, 2026](https://aistudio.google.com/docs/changelog#10-06-2026)

- [September 22, 2026](https://aistudio.google.com/docs/changelog#09-22-2026)

- [September 18, 2026](https://aistudio.google.com/docs/changelog#09-18-2026)

- [September 17, 2026](https://aistudio.google.com/docs/changelog#09-17-2026)

- [September 15, 2026](https://aistudio.google.com/docs/changelog#09-15-2026)

- [September 3, 2026](https://aistudio.google.com/docs/changelog#09-03-2026)

- [September 2, 2026](https://aistudio.google.com/docs/changelog#09-02-2026)

- [September 1, 2026](https://aistudio.google.com/docs/changelog#09-01-2026)

- [August 27, 2026](https://aistudio.google.com/docs/changelog#08-27-2026)

- [August 26, 2026](https://aistudio.google.com/docs/changelog#08-26-2026)

- [August 13, 2026](https://aistudio.google.com/docs/changelog#08-13-2026)

- [July 30, 2026](https://aistudio.google.com/docs/changelog#07-30-2026)

- [July 21, 2026](https://aistudio.google.com/docs/changelog#07-21-2026)

- [July 6, 2026](https://aistudio.google.com/docs/changelog#07-06-2026)

- [June 30, 2026](https://aistudio.google.com/docs/changelog#06-30-2026)

- [June 24, 2026](https://aistudio.google.com/docs/changelog#06-24-2026)

- [June 17, 2026](https://aistudio.google.com/docs/changelog#06-17-2026)

- [June 15, 2026](https://aistudio.google.com/docs/changelog#06-15-2026)

- [June 1, 2026](https://aistudio.google.com/docs/changelog#06-01-2026)

- [May 28, 2026](https://aistudio.google.com/docs/changelog#05-28-2026)

- [May 25, 2026](https://aistudio.google.com/docs/changelog#05-25-2026)

- [May 19, 2026](https://aistudio.google.com/docs/changelog#05-19-2026)

- [May 7, 2026](https://aistudio.google.com/docs/changelog#05-07-2026)

- [May 6, 2026](https://aistudio.google.com/docs/changelog#05-06-2026)

- [May 5, 2026](https://aistudio.google.com/docs/changelog#05-05-2026)

- [May 4, 2026](https://aistudio.google.com/docs/changelog#05-04-2026)

- [April 30, 2026](https://aistudio.google.com/docs/changelog#04-30-2026)

- [April 22, 2026](https://aistudio.google.com/docs/changelog#04-22-2026)

- [April 21, 2026](https://aistudio.google.com/docs/changelog#04-21-2026)

- [April 15, 2026](https://aistudio.google.com/docs/changelog#04-15-2026)

- [April 14, 2026](https://aistudio.google.com/docs/changelog#04-14-2026)

- [April 2, 2026](https://aistudio.google.com/docs/changelog#04-02-2026)

- [April 1, 2026](https://aistudio.google.com/docs/changelog#04-01-2026)

- [March 31, 2026](https://aistudio.google.com/docs/changelog#03-31-2026)

- [March 26, 2026](https://aistudio.google.com/docs/changelog#03-26-2026)

- [March 25, 2026](https://aistudio.google.com/docs/changelog#03-25-2026)

- [March 23, 2026](https://aistudio.google.com/docs/changelog#03-23-2026)

- [March 18, 2026](https://aistudio.google.com/docs/changelog#03-18-2026)

- [March 16, 2026](https://aistudio.google.com/docs/changelog#03-16-2026)

- [March 12, 2026](https://aistudio.google.com/docs/changelog#03-12-2026)

- [March 10, 2026](https://aistudio.google.com/docs/changelog#03-10-2026)

- [March 9, 2026](https://aistudio.google.com/docs/changelog#03-09-2026)

- [March 3, 2026](https://aistudio.google.com/docs/changelog#03-03-2026)

- [February 26, 2026](https://aistudio.google.com/docs/changelog#02-26-2026)

- [February 19, 2026](https://aistudio.google.com/docs/changelog#02-19-2026)

- [February 18, 2026](https://aistudio.google.com/docs/changelog#02-18-2026)

- [February 17, 2026](https://aistudio.google.com/docs/changelog#02-17-2026)

- [January 29, 2026](https://aistudio.google.com/docs/changelog#01-29-2026)

- [January 21, 2026](https://aistudio.google.com/docs/changelog#01-21-2026)

- [January 15, 2026](https://aistudio.google.com/docs/changelog#01-15-2026)

- [January 14, 2026](https://aistudio.google.com/docs/changelog#01-14-2026)

- [January 13, 2026](https://aistudio.google.com/docs/changelog#01-13-2026)

- [January 12, 2026](https://aistudio.google.com/docs/changelog#01-12-2026)

- [January 8, 2026](https://aistudio.google.com/docs/changelog#01-08-2026)

- [December 19, 2025](https://aistudio.google.com/docs/changelog#12-19-2025)

- [December 17, 2025](https://aistudio.google.com/docs/changelog#12-17-2025)

- [December 12, 2025](https://aistudio.google.com/docs/changelog#12-12-2025)

- [December 11, 2025](https://aistudio.google.com/docs/changelog#12-11-2025)

- [December 10, 2025](https://aistudio.google.com/docs/changelog#12-10-2025)

- [December 9, 2025](https://aistudio.google.com/docs/changelog#12-09-2025)

- [December 5, 2025](https://aistudio.google.com/docs/changelog#12-05-2025)

- [December 4, 2025](https://aistudio.google.com/docs/changelog#12-04-2025)

- [December 3, 2025](https://aistudio.google.com/docs/changelog#12-03-2025)

- [November 20, 2025](https://aistudio.google.com/docs/changelog#11-20-2025)

- [November 18, 2025](https://aistudio.google.com/docs/changelog#11-18-2025)

- [November 11, 2025](https://aistudio.google.com/docs/changelog#11-11-2025)

- [November 10, 2025](https://aistudio.google.com/docs/changelog#11-10-2025)

- [November 6, 2025](https://aistudio.google.com/docs/changelog#11-06-2025)

- [November 4, 2025](https://aistudio.google.com/docs/changelog#11-04-2025)

- [October 29, 2025](https://aistudio.google.com/docs/changelog#10-29-2025)

- [October 20, 2025](https://aistudio.google.com/docs/changelog#10-20-2025)

- [October 17, 2025](https://aistudio.google.com/docs/changelog#10-17-2025)

- [October 15, 2025](https://aistudio.google.com/docs/changelog#10-15-2025)

- [October 7, 2025](https://aistudio.google.com/docs/changelog#10-07-2025)

- [October 2, 2025](https://aistudio.google.com/docs/changelog#10-02-2025)

- [September 29, 2025](https://aistudio.google.com/docs/changelog#09-29-2025)

- [September 25, 2025](https://aistudio.google.com/docs/changelog#09-25-2025)

- [September 23, 2025](https://aistudio.google.com/docs/changelog#09-23-2025)

- [September 16, 2025](https://aistudio.google.com/docs/changelog#09-16-2025)

- [September 10, 2025](https://aistudio.google.com/docs/changelog#09-10-2025)

- [September 9, 2025](https://aistudio.google.com/docs/changelog#09-09-2025)

- [August 26, 2025](https://aistudio.google.com/docs/changelog#08-26-2025)

- [August 18, 2025](https://aistudio.google.com/docs/changelog#08-18-2025)

- [August 14, 2025](https://aistudio.google.com/docs/changelog#08-14-2025)

- [August 7, 2025](https://aistudio.google.com/docs/changelog#08-07-2025)

- [July 31, 2025](https://aistudio.google.com/docs/changelog#07-31-2025)

- [July 22, 2025](https://aistudio.google.com/docs/changelog#07-22-2025)

- [July 17, 2025](https://aistudio.google.com/docs/changelog#07-17-2025)

- [July 14, 2025](https://aistudio.google.com/docs/changelog#07-14-2025)

- [July 7, 2025](https://aistudio.google.com/docs/changelog#07-07-2025)

- [June 26, 2025](https://aistudio.google.com/docs/changelog#06-26-2025)

- [June 24, 2025](https://aistudio.google.com/docs/changelog#06-24-2025)

- [June 17, 2025](https://aistudio.google.com/docs/changelog#06-17-2025)

- [June 05, 2025](https://aistudio.google.com/docs/changelog#06-05-2025)

- [May 27, 2025](https://aistudio.google.com/docs/changelog#05-27-2025)

- [May 20, 2025](https://aistudio.google.com/docs/changelog#05-20-2025)

- [May 7, 2025](https://aistudio.google.com/docs/changelog#05-07-2025)

- [May 6, 2025](https://aistudio.google.com/docs/changelog#05-06-2025)

- [April 17, 2025](https://aistudio.google.com/docs/changelog#04-17-2025)

- [April 16, 2025](https://aistudio.google.com/docs/changelog#04-16-2025)

- [April 9, 2025](https://aistudio.google.com/docs/changelog#04-09-2025)

- [April 4, 2025](https://aistudio.google.com/docs/changelog#04-04-2025)

- [March 25, 2025](https://aistudio.google.com/docs/changelog#03-25-2025)

- [March 12, 2025](https://aistudio.google.com/docs/changelog#03-12-2025)

- [March 11, 2025](https://aistudio.google.com/docs/changelog#03-11-2025)

- [March 7, 2025](https://aistudio.google.com/docs/changelog#03-07-2025)

- [February 28, 2025](https://aistudio.google.com/docs/changelog#02-28-2025)

- [February 25, 2025](https://aistudio.google.com/docs/changelog#02-25-2025)

- [February 19, 2025](https://aistudio.google.com/docs/changelog#02-19-2025)

- [February 18, 2025](https://aistudio.google.com/docs/changelog#02-18-2025)

- [February 11, 2025](https://aistudio.google.com/docs/changelog#02-11-2025)

- [February 6, 2025](https://aistudio.google.com/docs/changelog#02-06-2025)

- [February 5, 2025](https://aistudio.google.com/docs/changelog#02-05-2025)

- [January 21, 2025](https://aistudio.google.com/docs/changelog#01-21-2025)

- [December 19, 2024](https://aistudio.google.com/docs/changelog#12-19-2024)

- [December 11, 2024](https://aistudio.google.com/docs/changelog#12-11-2024)

- [November 21, 2024](https://aistudio.google.com/docs/changelog#11-21-24)

- [November 14, 2024](https://aistudio.google.com/docs/changelog#11-14-24)

- [November 8, 2024](https://aistudio.google.com/docs/changelog#11-08-24)

- [October 31, 2024](https://aistudio.google.com/docs/changelog#10-31-24)

- [October 3, 2024](https://aistudio.google.com/docs/changelog#10-03-24)

- [September 24, 2024](https://aistudio.google.com/docs/changelog#09-24-24)

- [September 19, 2024](https://aistudio.google.com/docs/changelog#09-19-24)

- [September 17, 2024](https://aistudio.google.com/docs/changelog#09-17-24)

- [September 13, 2024](https://aistudio.google.com/docs/changelog#09-13-24)

- [August 30, 2024](https://aistudio.google.com/docs/changelog#08-30-24)

- [August 27, 2024](https://aistudio.google.com/docs/changelog#08-27-24)

- [August 9, 2024](https://aistudio.google.com/docs/changelog#08-09-24)

- [August 5, 2024](https://aistudio.google.com/docs/changelog#08-05-24)

- [August 1, 2024](https://aistudio.google.com/docs/changelog#08-01-24)

- [July 12, 2024](https://aistudio.google.com/docs/changelog#07-12-24)

- [June 27, 2024](https://aistudio.google.com/docs/changelog#06-27-24)

- [June 18, 2024](https://aistudio.google.com/docs/changelog#06-18-24)

- [June 12, 2024](https://aistudio.google.com/docs/changelog#06-12-204)

- [May 23, 2024](https://aistudio.google.com/docs/changelog#05-23-24)

- [May 14, 2024](https://aistudio.google.com/docs/changelog#05-14-24)

- [May 10, 2024](https://aistudio.google.com/docs/changelog#05-10-24)

- [April 9, 2024](https://aistudio.google.com/docs/changelog#04-09-24)

- [March 19, 2024](https://aistudio.google.com/docs/changelog#03-09-24)

- [December 13 2023](https://aistudio.google.com/docs/changelog#12-13-23)


Press / to filter

Enable Build notifications

Disable Build notifications

Enable autocomplete suggestions while typing

Disable autocomplete suggestions

Submit: Ctrl + Enter
Newline: Enter

Submit: Enter
Newline: Shift + Enter

Status

Cookbook

Copy page as markdown
