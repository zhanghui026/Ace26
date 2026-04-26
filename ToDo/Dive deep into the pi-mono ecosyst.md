<img src="https://r2cdn.perplexity.ai/pplx-full-logo-primary-dark%402x.png" style="height:64px;margin-right:32px"/>

# "I’m looking to dive deep into the pi-mono ecosystem. Could you provide a comprehensive list of resources? Specifically, I need at least 30 recommended repositories related to pi-mono, along with at least 20 high-quality community/blog posts and 20 informative YouTube videos. I want to get a full picture of its current landscape."

Here’s a curated deep-dive into the pi-mono ecosystem, structured so you can explore it systematically. The linked report attached to this chat contains all details, tables, and citations; below is a concise, directly-usable summary.

***

## 1. Core starting points

To get a solid mental model of pi-mono and Pi as a whole, begin with:

- **Main repo \& docs**
    - GitHub: `badlogic/pi-mono` – full monorepo with `pi-ai`, `pi-agent-core`, `pi-coding-agent`, `pi-tui`, `pi-web-ui`, `pi-mom`, plus docs and examples.[^1][^2]
    - Mintlify docs: Introduction + Packages overview – clear explanation of the stack and each package.[^3][^4]
    - Pi product site (`pi.dev` / `shittycodingagent.ai`) – install instructions, modes, and provider support.[^5][^6]
- **High-level ecosystem views**
    - Tao of Mac – Pi.dev Ecosystem page tracking Pi-centric projects, clients and adapters.[^7]
    - Openflows \& Evermx profiles – independent writeups on pi-mono’s architecture, adoption, and position vs LangChain/AutoGen.[^8][^9]
    - AgentLas “Pi (The Framework Behind OpenClaw)” – concise explanation of Pi as the framework powering OpenClaw.[^10]

Use these to understand what lives inside pi-mono, what Pi actually is (CLI + SDK + packages), and how it’s used in the wild.

***

## 2. At least 30 notable repositories

Below are 30+ repos tightly tied to pi-mono and Pi. I’ve grouped them by role so you can choose where to dive first.

### 2.1 Official / first‑party

1. **badlogic/pi-mono** – main AI agent toolkit monorepo: LLM abstraction, agent runtime, coding agent CLI, TUI, web UI, Slack bot, vLLM pods.[^2][^1]
2. **badlogic/pi-skills** – official skill collection compatible with Pi, Claude Code, Codex CLI, Amp, etc.[^11][^12]
3. **badlogic/pi-share-hf** – CLI to collect, redact, review and upload Pi session logs to a Hugging Face dataset.[^13]
4. **badlogic/agent-tools** – archived precursor agent-tool repo; many ideas migrated into `pi-skills`.[^14]

### 2.2 Skills \& extension packs

5. **jayshah5696/pi-agent-extensions** – large extension pack (files, review, loop, todos, context dashboard, notify, etc.) adapted from `agent-stuff`.[^15]
6. **ferologics/pi-skills** – advanced skills (Brave search, context packers, PR context, session analyzer, multimedia tools).[^16]
7. **PSPDFKit-labs/pi-skills** – PSPDFKit’s shared Pi skills used internally for team workflows.[^17]
8. **justinlevinedotme/pi-skills-sh** – `/skills` command for browsing and installing skills.sh skills from inside Pi.[^18]
9. **qualisero/pi-agent-scip** – SCIP-based tools wired into Pi for code intelligence.[^19]
10. **qualisero/rhubarb-pi** – assorted Pi hooks/extensions from the same author.[^19]
11. **LEUNGUU/pi-agent-config** – skill/config conventions repo for Pi, with SKILL.md standards and layout guidance.[^20]
12. **Dicklesworthstone/pi_agent_rust** – Rust-based Pi subagent orchestration with git logging and Mission Control.[^21][^22]
13. **nicobailon/pi-subagents** – extension for delegated subagents with chains, parallel execution, and TUI overlays.[^23][^24]
14. **nicobailon/pi-web-access** – web search, URL fetching, GitHub cloning, PDF extraction, and YouTube/video understanding for Pi.[^25][^26][^27]
15. **pi-agents** (npm: `pi-agents`) – generic framework for defining agents and workflows on top of Pi using markdown + JSON graphs.[^28]

### 2.3 Editor / IDE / tooling integrations

16. **dnouri/pi-coding-agent** – Emacs frontend for Pi using Tree-sitter to render markdown and code inside Emacs buffers.[^29][^30]
17. **tintinweb/vscode-pi-model-chat-provider** – VS Code language model provider that routes LLM calls through Pi (including tool execution).[^31]
18. **PiAgent VS Code extension (brijbyte/piagent-vscode)** – VS Code chat agent mirroring Pi’s four tools and sharing `~/.pi/agent` config.[^32]
19. **SawyerHood/gitclaw** – “OpenClaw but on GitHub Actions”, uses Pi to power an agent that lives entirely in GitHub issues.[^33]
20. **Homebrew formula `pi-coding-agent`** – brew formula to install Pi CLI (`pi.dev`), useful if you standardize on Homebrew.[^34]

### 2.4 Downstream systems and meta‑frameworks built on Pi

21. **openclaw/openclaw** – viral multi‑channel AI assistant that embeds Pi’s agent runtime via `createAgentSession` (`pi-agent-core`, `pi-ai`, `pi-coding-agent`, `pi-tui`).[^35][^36][^37]
22. **mergisi/awesome-openclaw-agents** – ~200 OpenClaw agent templates; many rely on Pi-powered coding agents underneath.[^38]
23. **snarktank/antfarm** – helper that spins up an OpenClaw agent team from one command; sits on top of the Pi‑powered runtime.[^39]
24. **coleam00/Archon** – open-source “AI coding harness builder” that treats Pi as one of its supported agents.[^40]
25. **coleam00/GitHubIssueTriager** – concrete Archon workflow repo including Pi + Plannotator integration.[^40]

### 2.5 Alternative harnesses and re‑implementations

26. **can1357/oh-my-pi** – alternative terminal coding agent inspired by Pi, with hash-anchored edits, subagents and richer UX.[^41]
27. **`@mariozechner/pi-agent`** – general-purpose agent CLI/SDK aligned with Pi’s design, published as a separate npm package.[^42]
28. **Python `pi-agent`** – Python port of the core Pi ideas: provider-agnostic agent runtime, event stream, and tools.[^43][^44][^45]
29. **rahulSailesh-shah/go-pi-agent** – Go implementation explicitly “inspired by pi-mono”, providing an agent runtime and tool execution.[^46]
30. **joelhooks/atproto-agent-network** – Cloudflare/AT Protocol agent network that uses a “pi-agent” runtime integration.[^47][^48]

### 2.6 Meta‑resource repos

31. **qualisero/awesome-pi-agent** – curated awesome-list of Pi add-ons, tools, skills, and resources (uses Discord scraping workflow to stay updated).[^49][^50][^51]
32. **awesome-pi.site** – auto‑discovered directory (not a GitHub repo, but key index) tracking 1,200+ Pi-related extensions, tools, and providers.[^52]

You can treat `pi-mono`, `pi-skills`, `pi-agent-extensions`, `pi-web-access`, and `pi-subagents` as the “core” of the extension ecosystem, then branch into editor integrations and OpenClaw/Archon once you’re comfortable.

***

## 3. At least 20 high‑quality community/blog posts

Here are the most useful long-form resources to understand design decisions, internals, and real-world use.

### 3.1 Architecture \& rationale

1. **Pi Mono Explained: The Anti-Framework for AI Coding Agents** – deep dive into pi-mono’s packages, mental model, and philosophy of “build the agent yourself”.[^53]
2. **Pi Monorepo: A Unified Toolkit for Building AI Agents (YUV.AI)** – explains each package (`pi-ai`, `pi-agent-core`, `pi-tui`, `pi-coding-agent`) and how they compose into full agents.[^54]
3. **Pi.dev Ecosystem – Tao of Mac** – ecosystem tracker listing Pi-centric projects, clients, and adapters around the core agent.[^7]
4. **pi-mono – Openflows** – independent profile of pi-mono’s architecture, license, and adoption metrics vs other frameworks.[^8]
5. **pi-mono – Evermx Open Source profile** – describes pi-mono as seven interconnected packages for a full agent stack with TypeScript extensions.[^9]
6. **Pi Coding Agent | Ry Walker Research** – concise research note on Pi powering OpenClaw, four-tool design, multi-provider switching, and session trees.[^55]
7. **Pi (The Framework Behind OpenClaw) – AgentLas** – analysis of Pi as the underlying framework for OpenClaw’s multi-channel assistant, and why the minimalist approach scales.[^10]

### 3.2 Practical guides \& tutorials

8. **Pi Coding Agent Setup Guide (GitHub Gist)** – step-by-step installation, configuration files, default tools, MCP integration, and example `mcp.json`.[^56]
9. **How to Build a Custom Agent Framework with PI (Nader’s Thoughts + gist)** – shows how to layer `pi-ai`, `pi-agent-core`, `pi-coding-agent`, and `pi-tui` to build your own framework (also echoed in Nader’s X thread).[^57][^58][^59]
10. **Pi-mono Extension Development Guide (GitCode/AtomGit)** – Chinese tutorial on the extensions system, describing how hooks and tools unified into a single extension model.[^60]
11. **Pi Coding Agent: A Self-Documenting, Extensible AI Partner (Dev.to)** – walks through letting Pi read its own docs and use that to modify its behavior.[^61]
12. **Pi.dev Review: Terminal Coding Agent for Regulated Teams (PetronellaTech)** – covers install, modes, and risk/controls for regulated organizations.[^62]
13. **What Is Pi Agent? (AI Software Systems)** – explainer of Pi as a minimalist terminal agent and how it automates development tasks.[^63]
14. **Pi Integration Architecture – OpenClaw Docs** – detailed docs on how OpenClaw embeds Pi via `createAgentSession`, including tool pipeline and differences vs Pi CLI.[^36][^64][^65]

### 3.3 Experience reports \& opinions

15. **My coding agent is better than yours (Federico Pereiro)** – strong opinionated piece on Pi’s YOLO/no-permission philosophy, minimal tool set, and transparency.[^66]
16. **Why pi is my new coding agent of choice (Daniel Koller)** – personal narrative about switching to Pi for daily coding, focusing on minimalism and open source.[^67]
17. **Supervising AI Agents Like Junior Developers (LinkedIn)** – discusses treating agents like Pi as junior devs; contrasts Pi with traditional copilot-style tools.[^68]
18. **Pi.dev coding agent is moving to Earendil (r/LocalLLaMA)** – community discussion on Pi’s future hosting and implications for local LLM usage.[^69]

### 3.4 Talks / formal write-ups

19. **Building Pi: A Minimal, Extensible Coding Agent Framework (ZenML)** – summarized talk outlining why Pi was built, benchmark results, and the four-package architecture.[^70]
20. **Building pi in a World of Slop — Mario Zechner (Daily.dev summary)** – article version of Mario’s talk criticizing bloated agent frameworks and motivating Pi’s design.[^71]
21. **Pi Coding Agent – Sandbox Analysis (Agent Safehouse)** – security/behavior analysis of the `pi-mono` repo and coding agent CLI.[^72]

Use these to understand both the “why” and “how” behind pi-mono, plus battle-tested workflows from people running it daily.

***

## 4. At least 20 informative YouTube resources

Here’s a focused list of Pi/pi-mono videos and playlists that are worth your time.

### 4.1 Core intros \& long-form courses

1. **Pi Coding Agent (Free Course)** – full installation, configuration, extensions, skills, and comparison to Claude Code in one long video.[^73]
2. **Pi Coding Agent: RIP Claude Code \& OpenCode!** – walkthrough of Pi’s capabilities as a coding agent replacement.[^74]
3. **Pi Coding Agent: Forget Claude Code \& OpenCode — This Open Source Agent Is Insane** – deep demo of context engineering and session trees.[^75]
4. **The \"PI\" (coding) agent is so much more than just another amazing coding agent!** – conceptual overview + use-cases.[^76]
5. **The Pi Coding Agent: The ONLY REAL Claude Code COMPETITOR** – focuses on Pi vs Claude Code and other commercial tools.[^77][^78]
6. **Pi Coding Agent – YouTube (David DevOnDuty)** – shorter intro to Pi via `pi.dev`, including basic usage.[^79]
7. **This 100% minimal AI Agent can do anything… just watch** – showcases Pi as a “minimal but powerful” agent in practice.[^80]

### 4.2 pi-mono architecture \& SDK

8. **Pi Mono: The AI Agent Toolkit That Does Everything** – overview of pi-mono as a full-stack toolkit (CLI, LLM layer, UIs, Slack, pods).[^81]
9. **How Pi Mono Actually Works: The Shared Agent Stack Behind Pi** – dissects how `pi-ai`, `pi-agent-core`, and the surfaces fit together.[^82]
10. **How Pi Mono Actually Works in Your App** – step-by-step embedding Pi in your own TypeScript app using the SDK.[^83]
11. **How to Use Pi as a Coding Agent (Standalone + SDK Basics)** – pairs CLI usage with SDK embedding examples.[^84]

### 4.3 Ecosystem, workflows, and comparisons

12. **Pi Coding Agent: The Unrestricted Alternative to Claude Code** – cross-platform setup, tmux/WSL workflows, subagent teams, and real coding demos.[^85]
13. **Pi Coding Agent + Archon: Build ANY AI Coding Workflow (No Claude Code Bloat)** – shows Pi integrated as a third supported agent in Archon.[^40]
14. **PI Agent + Ollama + Gemma4: Super Lightweight and ...** – uses Pi with local models and demonstrates skills/subagents; links to multiple Pi repos.[^86]
15. **Pi Coding Agent DESTROYS Openclaw?** – analysis of when to use Pi directly vs OpenClaw, including cost and control trade-offs.[^87]
16. **Pi-Mono: Minimalist AI Coding Agent \& Toolkit (Review)** – short video/shorts review of Pi-mono as a minimalist toolkit.[^88]
17. **badlogic/pi-mono – Gource visualisation** – visualizes the history of the pi-mono repo.[^89]

### 4.4 Talks \& playlists

18. **Building pi in a World of Slop — Mario Zechner** – conference talk by Mario explaining Pi’s design, extensions, skills and why he built it.[^90][^91]
19. **Beyond Claude Code: Multi-Agent Agentic Engineering (Playlist)** – playlist featuring Pi as one of the main harnesses for multi-agent setups.[^92]
20. **Anatomy of OpenClaw – PI segments** – playlist with episodes specifically about Pi (`pi-coding-agent`, `pi-ai`, `pi-agent-core`, `pi-tui`) in the OpenClaw architecture.[^93][^64]

If you want to keep video time manageable, start with: the Free Course, “Pi Mono: The AI Agent Toolkit That Does Everything”, and “Building pi in a World of Slop”.

***

## 5. Suggested learning path using these resources

If you want to systematically “master” the pi-mono ecosystem:

1. **Foundation**
    - Read Mintlify Intro + Packages, HoangYell’s *Pi Mono Explained*, and the YUV.AI post.[^53][^3][^54]
    - Skim the pi-mono README and coding-agent README for concrete commands.[^94][^2]
2. **Hands-on with the CLI**
    - Follow the Pi.dev instructions and the Setup Guide gist to get Pi running locally.[^6][^56][^5]
    - Use the Free Course or SDK Basics video to understand sessions, tools, and config.[^73][^84]
3. **Extensions \& skills**
    - Install `pi-skills`, `pi-agent-extensions`, `pi-web-access`, and `pi-subagents`; read their READMEs and try the showcased workflows.[^26][^15][^23][^11]
4. **Architecture \& embedding**
    - Watch the two “How Pi Mono Works” videos and read Nader’s “How to build a custom agent framework with PI”.[^58][^57][^82][^83]
    - Experiment with embedding Pi via the SDK in a small TS project.
5. **Ecosystem and products**
    - Study OpenClaw’s Pi integration docs and clone openclaw/openclaw and gitclaw to see how Pi is used in real products.[^37][^36][^33]
    - Explore Archon and the Archon+Pi workflow repo to see multi-harness patterns.[^40]
6. **Language ports and advanced orchestration**
    - Skim the Python `pi-agent` and Go `go-pi-agent` repos to see Pi’s design re-expressed in other languages.[^43][^46]
    - Look at `pi_agent_rust` and `pi-agents` if you want more structured orchestration on top of Pi.[^21][^28]
7. **Ongoing discovery**
    - Bookmark `awesome-pi-agent` and awesome-pi.site; check them periodically for new skills, tools, and clients.[^49][^52]

***

If you’d like, I can next:

- Turn this into a day‑by‑day curriculum based on your existing Agent Mastery Plan; or
- Filter these resources down to a “10 must-reads + 5 must-watch videos” shortlist tailored to the exact product you want to build with Pi.
<span style="display:none">[^100][^101][^102][^103][^104][^105][^106][^107][^108][^109][^110][^111][^112][^113][^114][^115][^116][^117][^118][^119][^120][^121][^122][^123][^124][^125][^126][^127][^128][^129][^130][^131][^132][^133][^134][^135][^136][^137][^138][^139][^140][^141][^142][^143][^144][^145][^146][^95][^96][^97][^98][^99]</span>

<div align="center">⁂</div>

[^1]: https://openflows.org/currency/currents/pi-mono/

[^2]: https://github.com/badlogic/pi-mono/blob/main/packages/ai/README.md

[^3]: https://agent-safehouse.dev/docs/agent-investigations/pi

[^4]: https://evermx.com/open-source/pi-mono-modular-ai-agent-toolkit

[^5]: https://github.com/badlogic/pi-mono

[^6]: https://docs.openclaw.ai/pi

[^7]: https://yuv.ai/blog/pi-mono

[^8]: https://libraries.io/npm/pi-agent-extensions

[^9]: https://libraries.io/pypi/pi-agent

[^10]: https://libraries.io/go/github.com%2FrahulSailesh-shah%2Fgo-pi-agent

[^11]: https://mintlify.com/pt-act/pi-mono/introduction

[^12]: https://mintlify.wiki/badlogic/pi-mono/concepts/packages

[^13]: https://contextqmd.com/libraries/pi-mono/versions/0.61.0/pages/packages/coding-agent/examples/sdk/README

[^14]: https://www.youtube.com/watch?v=YOuKskmEosQ

[^15]: https://gist.github.com/dabit3/e97dbfe71298b1df4d36542aceb5f158

[^16]: https://fossies.org/linux/www/openclaw-2026.2.17.tar.gz/openclaw-2026.2.17/docs/pi.md?m=b

[^17]: https://shittycodingagent.ai

[^18]: https://rywalker.com/research/pi

[^19]: https://www.youtube.com/watch?v=BZ0w0JhPQ9o

[^20]: https://www.youtube.com/watch?v=e5sRVJTQxK8

[^21]: https://hoangyell.com/pi-mono-explained/

[^22]: https://hoangyell.com/vi/pi-mono-explained/

[^23]: https://github.com/badlogic/pi-skills

[^24]: https://github.com/badlogic/pi-mono/blob/main/packages/coding-agent/docs/skills.md

[^25]: https://x.com/utopiazh/status/2005759994881532163

[^26]: https://github.com/badlogic/pi-share-hf

[^27]: https://github.com/badlogic/pi-share-hf/blob/main/AGENTS.md

[^28]: https://github.com/badlogic/agent-tools

[^29]: https://libraries.io/npm/@ferologics%2Fpi-skills

[^30]: https://github.com/PSPDFKit-labs/pi-skills

[^31]: https://libraries.io/npm/pi-skills-sh

[^32]: https://github.com/qualisero

[^33]: https://lobehub.com/de/skills/leunguu-pi-agent-config-pi-skill-developer

[^34]: https://lobehub.com/en/skills/dicklesworthstone-pi_agent_rust-pi-subagent-orchestration

[^35]: https://lobehub.com/bg/skills/dicklesworthstone-pi_agent_rust-pi-subagent-orchestration

[^36]: https://libraries.io/npm/pi-subagents

[^37]: https://x.com/nicopreme/status/2021004169885384974

[^38]: https://gitea.unrail.xyz/thomas/dotfiles/blame/commit/961676025bb346476ce7ceff40276bdf21c98c3b/pi/files/agent/extensions/pi-web-access/README.md

[^39]: https://x.com/nicopreme/status/2025952842293412037

[^40]: https://libraries.io/npm/pi-web-access

[^41]: https://www.jsdelivr.com/package/npm/pi-web-access

[^42]: https://libraries.io/npm/pi-agents

[^43]: https://github.com/dnouri/pi-coding-agent

[^44]: https://www.reddit.com/r/emacs/comments/1qa8xql/picodingagent_aiassisted_coding_in_emacs/

[^45]: https://marketplace.visualstudio.com/items?itemName=tintinweb.vscode-pi-model-chat-provider

[^46]: https://marketplace.visualstudio.com/items?itemName=brijbyte.piagent-vscode

[^47]: https://github.com/SawyerHood/gitclaw

[^48]: https://formulae.brew.sh/formula/pi-coding-agent

[^49]: https://github.com/openclaw/openclaw

[^50]: https://github.com/openclaw/openclaw/blob/main/docs/index.md

[^51]: https://github.com/mergisi/awesome-openclaw-agents

[^52]: https://github.com/snarktank/antfarm

[^53]: https://www.youtube.com/watch?v=XSmI7OYd7iM

[^54]: https://github.com/can1357/oh-my-pi

[^55]: https://www.npmjs.com/package/@mariozechner/pi-agent

[^56]: https://www.piwheels.org/project/pi-agent/

[^57]: https://lobehub.com/es/skills/joelhooks-atproto-agent-network-pi-agent

[^58]: https://lobehub.com/ru/skills/joelhooks-atproto-agent-network-pi-agent

[^59]: https://github.com/qualisero/awesome-pi-agent

[^60]: https://www.sourcepulse.org/projects/26235095

[^61]: https://awesome.ecosyste.ms/lists?topic=llm

[^62]: https://awesome-pi.site

[^63]: https://taoofmac.com/space/ai/agentic/pi

[^64]: https://agentlas.pro/frameworks/pi/

[^65]: https://gist.github.com/schpet/85531b6a05a5d8119e859bdec6b0e0b8

[^66]: https://nader.substack.com/p/how-to-build-a-custom-agent-framework

[^67]: https://x.com/dabit3/status/2023986942300627132

[^68]: https://blog.gitcode.com/3127e5ac59ebb7dce7c387be7b3c31ba.html

[^69]: https://dev.to/theoklitosbam7/pi-coding-agent-a-self-documenting-extensible-ai-partner-dn

[^70]: https://petronellatech.com/blog/pi-dev-platform-review/

[^71]: https://aisoftwaresystems.com/blog/what-is-pi-agent/

[^72]: https://federicopereiro.com/pi-ftw/

[^73]: https://danielkoller.me/en/blog/why-pi-is-my-new-coding-agent-of-choice

[^74]: https://www.reddit.com/r/LocalLLaMA/comments/1sg37af/pidev_coding_agent_is_moving_to_earendil/

[^75]: https://www.linkedin.com/posts/woleomotosho_ai-githubcopilot-engineeringleadership-activity-7434150124987105281--GFJ

[^76]: https://www.zenml.io/llmops-database/building-pi-a-minimal-extensible-coding-agent-framework

[^77]: https://app.daily.dev/posts/building-pi-in-a-world-of-slop-mario-zechner-jevewaayg

[^78]: https://www.youtube.com/watch?v=hv0V0GJpC78

[^79]: https://www.youtube.com/watch?v=wVe3XOnio7M

[^80]: https://www.youtube.com/watch?v=f8cfH5XX-XU

[^81]: https://podwise.ai/dashboard/episodes/7642284

[^82]: https://www.youtube.com/watch?v=O-96yYDPMOc

[^83]: https://www.youtube.com/watch?v=9KYfx_GzY1o

[^84]: https://www.youtube.com/watch?v=XpoUTtoQAeY

[^85]: https://www.youtube.com/watch?v=lWbEq1dEqKg

[^86]: https://www.youtube.com/watch?v=hV_hnPJ2r6k

[^87]: https://www.youtube.com/watch?v=KMTcJX89jFI

[^88]: https://www.youtube.com/watch?v=1cF_Afc5_tA

[^89]: https://www.youtube.com/watch?v=qdJIBZ3ENfg

[^90]: https://www.youtube.com/watch?v=2KInP-f2cCQ

[^91]: https://www.youtube.com/shorts/cCzPb4NeazQ

[^92]: https://www.youtube.com/watch?v=RjfbvDXpFls

[^93]: https://x.com/aiDotEngineer/status/2044915752072036420

[^94]: https://www.youtube.com/playlist?list=PLS_o2ayVCKvBmmVWTTlg4ug_X2XgxoRna

[^95]: https://www.youtube.com/playlist?list=PLViGundu0qShvtPBkt3LXu_MFM45D9YKi

[^96]: https://openclawlab.com/en/docs/concepts/agent/

[^97]: https://pi.dev

[^98]: https://mariozechner.at/posts/2025-11-30-pi-coding-agent/

[^99]: https://github.com/badlogic/pi-mono/blob/main/packages/coding-agent/README.md

[^100]: https://x.com/GitHubGPT/status/2016952542769676298

[^101]: https://www.reddit.com/r/PiCodingAgent/

[^102]: https://www.linkedin.com/posts/samx18_pi-is-a-minimal-blazing-fast-and-activity-7432988147732590592-82GQ

[^103]: https://github.com/badlogic/pi-mono/blob/main/packages/coding-agent/docs/sdk.md

[^104]: https://tomevault.io/tome/qualisero/awesome-pi-agent

[^105]: https://robu.in/5-best-ide-for-coders-on-raspberry-pi/

[^106]: https://www.reddit.com/r/PiCodingAgent/comments/1sn0tz6/sharing_some_pi_extensions_ive_been_working_on/

[^107]: https://github.com/badlogic/pi-mono/blob/main/packages/coding-agent/docs/extensions.md

[^108]: https://x.com/badlogicgames/status/2008008000309469665

[^109]: https://github.com/topics/pi-agent?l=python

[^110]: https://github.com/badlogic/pi-mono/

[^111]: https://github.com/badlogic/pi-mono/blob/main/packages/coding-agent/docs/rpc.md

[^112]: https://atalupadhyay.wordpress.com/2026/02/24/pi-agent-revolution-building-customizable-open-source-ai-coding-agents-that-outperform-claude-code/

[^113]: https://mariozechner.at/posts/2026-04-08-ive-sold-out/

[^114]: https://www.linkedin.com/posts/sukhad007_building-pi-in-a-world-of-slop-mario-zechner-activity-7451918950256369664-OkS_

[^115]: https://www.linkedin.com/posts/luebken_building-pi-in-a-world-of-slop-mario-zechner-activity-7450798788094365696-nxSq

[^116]: https://www.youtube.com/watch?v=O_OSZrarQlg

[^117]: https://www.facebook.com/groups/generativeaitechnicaldiscussion/posts/2684738128576592/

[^118]: https://www.youtube.com/@0xSero

[^119]: https://www.linkedin.com/posts/rubendominguezibar_the-fastest-growing-github-repos-this-month-activity-7438979830072799232-jlE7

[^120]: https://www.ivoox.com/building-pi-in-a-world-of-slop-8212-audios-mp3_rf_172062707_1.html

[^121]: https://shittycodingagent.ai/packages

[^122]: https://www.youtube.com/watch?v=RjPsl0zFPyw

[^123]: https://www.shittycodingagent.ai

[^124]: https://pi.dev/packages

[^125]: https://www.linkedin.com/posts/tiagrib_github-tiagribmetakitchen-toolkit-for-activity-7444378377920200704-teiB

[^126]: https://x.com/nicopreme/status/2018796776807968834

[^127]: https://www.linkedin.com/posts/khairold_github-khairoldpi-skills-activity-7445514360019431424-9zls

[^128]: https://libraries.io/npm/@tintinweb%2Fpi-subagents

[^129]: https://www.jsdelivr.com/package/npm/@ferologics/pi-skills

[^130]: https://news.ycombinator.com/item?id=47773470

[^131]: https://newreleases.io/project/github/badlogic/pi-mono/release/v0.63.1

[^132]: https://github.com/badlogic/pi-share-hf/pulls

[^133]: https://github.com/badlogic/pi-share-hf/blob/main/package.json

[^134]: https://bsky.app/profile/mahdiyusuf.com

[^135]: https://skywork.ai/skypage/en/openclaw-github-agent-framework-guide/2037016917617414144

[^136]: https://fossies.org/linux/www/openclaw-2026.2.17.tar.gz/openclaw-2026.2.17/docs/pi.md?m=t

[^137]: https://www.youtube.com/watch?v=Itmf-5TCRKE

[^138]: https://openclaw-7da05fa1.mintlify.app/pi

[^139]: https://github.com/VoltAgent/awesome-openclaw-skills

[^140]: https://github.com/openclaw/openclaw/blob/main/skills/coding-agent/SKILL.md

[^141]: https://getsafety.com/packages/pypi/pi-agent/

[^142]: https://www.perplexity.ai/search/8126686a-47d3-47d9-b4f6-2843cc1170cd

[^143]: https://www.perplexity.ai/search/a924f137-33cc-400c-83e9-d3aad3e94d8e

[^144]: https://www.perplexity.ai/search/335ea835-aec9-4a13-bc5a-410626831ca7

[^145]: https://www.perplexity.ai/search/638059c1-b814-429d-9d7c-eb6473fbbf64

[^146]: https://www.perplexity.ai/search/6275533f-d47a-453a-acec-c0d82092457a

