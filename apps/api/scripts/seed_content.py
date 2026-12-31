import asyncio
import sys
from pathlib import Path

from sqlalchemy import delete, select

sys.path.append(str(Path(__file__).resolve().parents[1]))

from app.db.models.content import ContentItem, ContentType, PublishingStatus
from app.db.session import AsyncSessionLocal

# Portfolio seed content aligned with public home-page highlights and case studies.
# STALE_ITEMS removes placeholder slugs superseded by the entries below.

SEED_ITEMS = [
    {
        "type": ContentType.PROJECT,
        "slug": "ai-engineering-portfolio-platform",
        "title": "AI-powered engineering portfolio platform",
        "description": (
            "A monorepo portfolio platform that combines Next.js, FastAPI, PostgreSQL, pgvector, and a grounded assistant to turn engineering work into an explorable knowledge system."
        ),
        "body": """
## Overview

This platform is not designed as a static portfolio. It is structured as a small product system with a public web application, a typed backend, a content model, and a retrieval layer that turns engineering writing into an explorable assistant surface.

## What it includes

- Next.js App Router frontend with public pages, content routes, and a same-origin assistant proxy
- FastAPI backend with typed content delivery, admin workflows, and assistant orchestration
- PostgreSQL content store with pgvector-backed retrieval
- markdown and CMS ingestion into a shared knowledge base

## Why it matters

The interesting part is not the technology list. It is the combination of editorial content, architecture notes, public case studies, and retrieval-backed guidance inside one coherent system. That makes the portfolio behave more like an engineering product than a brochure.

## Key decisions

- keep identity, branding, SEO defaults, and navigation static in config
- keep projects, case studies, articles, and experiments in the content system
- use markdown docs for deep architecture material that should feed retrieval
- keep the assistant grounded in indexed project and architecture content instead of generic chat behavior

## Current tradeoffs

- ingestion is still manual rather than event-driven
- media remains local-first
- streaming and retrieval evaluation are deferred until the platform needs them
""".strip(),
        "tags": ["Next.js", "FastAPI", "pgvector", "RAG"],
        "categories": ["project", "ai", "architecture"],
        "extra": {
            "stack": "Next.js, TypeScript, FastAPI, PostgreSQL, pgvector",
            "system_detail": "CMS content + docs ingestion + grounded assistant + recruiter-oriented UX",
            "key_decision": (
                "Keep identity and branding static, keep projects and writing in the content system, "
                "and use markdown plus pgvector retrieval to make the portfolio explorable instead of purely presentational."
            ),
            "architecture_summary": "Next.js App Router · FastAPI · PostgreSQL · pgvector · monorepo",
            "card_label": "Public Platform",
            "home_visual": "retrieval-pipeline",
            "visual_label": "Retrieval pipeline diagram showing indexed content flowing into a grounded assistant experience.",
            "featured": True,
            "caseStudy": "/case-studies/building-an-ai-native-engineering-portfolio",
        },
        "seo_title": "AI-powered engineering portfolio platform",
        "seo_description": "How this portfolio combines content systems, architecture docs, and grounded retrieval into an AI-native engineering showcase.",
        "published_at": "2026-05-19",
    },
    {
        "type": ContentType.PROJECT,
        "slug": "enterprise-booking-frontend-systems",
        "title": "Enterprise booking frontend systems",
        "description": (
            "Frontend architecture work for enterprise booking-style workflows where reliability, handoff quality, and incremental change mattered more than novelty."
        ),
        "body": """
## Context

This entry represents the kind of enterprise booking and workflow-heavy systems I have worked on publicly without exposing NDA-sensitive project details.

## Engineering focus

- React and TypeScript implementation across customer-facing flows
- collaboration with backend teams around contract stability and failure states
- incremental UI modernization instead of risky rewrites
- release coordination and delivery quality practices in sprint-based teams

## What made the work meaningful

Booking-style products are rarely impressive because of a single technical trick. They succeed when validation, state transitions, partial failures, and edge cases are handled consistently. The engineering work was about making those flows easier to trust and easier to evolve.
""".strip(),
        "tags": ["React", "TypeScript", "Frontend Systems"],
        "categories": ["project", "enterprise", "frontend"],
        "extra": {
            "stack": "React, TypeScript, REST APIs",
            "system_detail": "Validation, error handling, and release-safe UI evolution across customer-facing flows",
            "key_decision": (
                "Prefer explicit workflow boundaries, predictable state transitions, and backend-aware UI decisions "
                "over large rewrites or fragile shared abstractions."
            ),
            "architecture_summary": "React · TypeScript · REST APIs · workflow-heavy frontend systems",
            "card_label": "Enterprise Delivery",
            "home_visual": "rendering-pipeline",
            "visual_label": "Architecture fragment representing structured frontend delivery and runtime coordination.",
            "featured": True,
            "caseStudy": "/case-studies/frontend-architecture-for-enterprise-booking-workflows",
        },
        "seo_title": "Enterprise booking frontend systems",
        "seo_description": "Public-facing summary of frontend architecture work across booking-style enterprise workflows.",
        "published_at": "2026-05-19",
    },
    {
        "type": ContentType.PROJECT,
        "slug": "search-and-data-quality-tooling",
        "title": "Search and data-quality tooling for enterprise product data",
        "description": (
            "Enterprise search, filtering, and data-quality workflows built around product information systems and the daily realities of large structured datasets."
        ),
        "body": """
## Context

At Contentserv I worked on product information and search-heavy workflows where frontend usability depended directly on how well the system handled filtering, search state, and backend integration.

## Publicly shareable scope

- search and filter experience design
- reusable UI functionality around complex data views
- backend integration with Node.js, Express, Python, MySQL, and ElasticSearch-adjacent workflows
- product tooling for data quality and operational correctness

## Why this work matters

Enterprise tooling only feels simple when state, performance, and data integrity have already been handled. That kind of software taught me to value operational clarity over flashy interfaces.
""".strip(),
        "tags": ["Search", "Data Quality", "Enterprise Tooling"],
        "categories": ["project", "search", "enterprise"],
        "extra": {
            "stack": "React, Node.js, Python, MySQL",
            "system_detail": "Filtering behavior, backend-aligned queries, and UI support for data-quality-heavy systems",
            "key_decision": (
                "Build search and filtering as explicit product workflows so users can understand what the system is doing "
                "instead of treating complex data views as generic table controls."
            ),
            "architecture_summary": "React · JavaScript · Node.js · Python · enterprise search workflows",
            "card_label": "Enterprise Product",
            "home_visual": "cms-workflow",
            "visual_label": "Structured workflow diagram representing coordinated search, filtering, and data quality processes.",
            "featured": True,
        },
        "seo_title": "Search and data-quality tooling",
        "seo_description": "Frontend and integration work across enterprise search, filtering, and product data workflows.",
        "published_at": "2026-05-19",
    },
    {
        "type": ContentType.CASE_STUDY,
        "slug": "building-an-ai-native-engineering-portfolio",
        "title": "Building an AI-native engineering portfolio without turning it into a gimmick",
        "description": (
            "How this platform was structured as a real engineering system with CMS content, markdown knowledge sources, and a grounded assistant instead of a static portfolio shell."
        ),
        "body": """
## Problem

Most engineering portfolios show finished screens, list technologies, and stop there. That format hides the interesting work: architecture choices, delivery tradeoffs, and how the system evolved.

## Architecture approach

I treated the portfolio as a compact product platform:

- Next.js App Router for the public experience
- FastAPI for content delivery and assistant orchestration
- PostgreSQL for structured content
- pgvector for semantic retrieval
- markdown architecture docs as the primary long-form knowledge layer

## Implementation decisions

- keep identity, branding, and SEO defaults static in config
- keep projects, articles, and case studies in the CMS-compatible content model
- ingest both CMS records and markdown docs into one retrieval surface
- make the assistant behave like an engineering guide, not a general chatbot

## Tradeoffs

- manual ingestion keeps the system simpler today, but delays real-time freshness
- the assistant is grounded and useful, but intentionally narrow in scope
- local-first media handling is operationally simple, but not the final deployment story

## Why this matters

The platform becomes more trustworthy when the architecture itself is visible. Recruiters can read case studies, inspect decisions, and query the assistant against the same underlying knowledge base.

## Future scope

- streaming responses
- automated reindexing after content changes
- retrieval evaluation and observability
""".strip(),
        "tags": ["RAG", "Portfolio", "Architecture"],
        "categories": ["case-study", "ai", "platform"],
        "extra": {
            "read_time": "9 min",
            "system_area": "AI-native product architecture",
            "challenge": (
                "Most portfolios stop at screenshots and technology lists. That makes it hard for a recruiter or engineer "
                "to inspect how the system was actually designed or what tradeoffs shaped it."
            ),
            "decision": (
                "Treat the portfolio as a real product system: CMS-backed content, markdown architecture docs, "
                "retrieval-backed assistant behavior, and a public experience designed around technical trust."
            ),
            "operations": "Next.js + FastAPI · pgvector retrieval · markdown ingestion · recruiter-oriented assistant UX",
            "outcome": "A portfolio that behaves like an engineering knowledge system instead of a brochure.",
        },
        "seo_title": "AI-native engineering portfolio case study",
        "seo_description": "Case study on turning a portfolio into a CMS-backed engineering knowledge system with grounded retrieval.",
        "published_at": "2026-05-19",
    },
    {
        "type": ContentType.CASE_STUDY,
        "slug": "frontend-architecture-for-enterprise-booking-workflows",
        "title": "Frontend architecture for enterprise booking workflows",
        "description": (
            "A public case study on how to structure booking-style frontend systems for maintainability, predictable releases, and cross-team delivery."
        ),
        "body": """
## Problem

Booking and workflow-heavy applications accumulate state quickly: validation, conditional steps, partial failures, payment or confirmation edges, and coordination with backend availability rules.

## Implementation approach

The frontend work focused on keeping those flows understandable:

- TypeScript-first modeling around UI and API boundaries
- reusable form and validation patterns instead of ad hoc per-screen logic
- explicit handling for loading, retry, and fallback states
- close collaboration with backend teams on contract changes and release timing

## Technical decisions

- prefer incremental refactors to large rewrites
- make component boundaries reflect workflow responsibilities
- use code reviews to keep edge-case handling consistent across the product

## Constraints

The interesting constraint in enterprise systems is rarely raw scale. It is the cost of a broken edge case after release. That pushes the architecture toward predictable change, not novelty.

## Future improvements

- stronger design-system extraction
- more automated contract checks between frontend and backend
- clearer operational feedback for support and QA teams
""".strip(),
        "tags": ["React", "TypeScript", "Enterprise Frontend"],
        "categories": ["case-study", "frontend", "delivery"],
        "extra": {
            "read_time": "8 min",
            "system_area": "workflow architecture",
            "challenge": (
                "Workflow-heavy enterprise products accumulate validation, error handling, partial failure states, "
                "and backend-dependent steps faster than teams expect."
            ),
            "decision": (
                "Keep the frontend architecture explicit around workflow boundaries, state transitions, and API coordination "
                "instead of hiding everything behind generic shared abstractions."
            ),
            "operations": "React + TypeScript · workflow state modeling · backend contract alignment",
            "outcome": (
                "A product surface that is easier to change safely and easier for teams to reason about during delivery."
            ),
        },
        "seo_title": "Frontend architecture for enterprise booking workflows",
        "seo_description": "Case study on building resilient frontend architecture for workflow-heavy enterprise applications.",
        "published_at": "2026-05-19",
    },
    {
        "type": ContentType.CASE_STUDY,
        "slug": "same-origin-coordination-between-nextjs-and-fastapi",
        "title": "Same-origin coordination between Next.js and FastAPI",
        "description": (
            "Why the platform uses a same-origin proxy layer between the web app and the API, and what that simplifies for auth, routing, and assistant delivery."
        ),
        "body": """
## Problem

As soon as a frontend product grows beyond static pages, auth, API integration, timeouts, and browser-visible backend URLs start creating friction.

## Architecture choice

The platform uses a same-origin proxy pattern:

- browser requests go to the Next.js app
- Next.js route handlers forward selected requests to FastAPI
- backend URLs and auth-sensitive coordination stay out of the browser layer

## Why this was chosen

- simpler browser integration
- cleaner deployment boundaries
- easier room for stricter gateway behavior later
- assistant requests can be centralized in one route instead of leaking provider-specific behavior to the frontend

## Tradeoffs

- an extra proxy hop adds complexity in the web app
- route handlers need clear ownership to avoid becoming a second backend

## Future scope

- more explicit retry and timeout policies per route class
- better structured observability between proxy and API layers
""".strip(),
        "tags": ["Next.js", "FastAPI", "BFF"],
        "categories": ["case-study", "architecture", "integration"],
        "extra": {
            "read_time": "7 min",
            "system_area": "frontend/backend coordination",
            "challenge": (
                "As products grow, auth, backend URLs, timeout handling, and API coordination can leak too much "
                "complexity into the browser layer."
            ),
            "decision": (
                "Use a same-origin proxy pattern so the web app owns browser-facing integration while the API keeps "
                "retrieval, validation, and backend orchestration concerns."
            ),
            "operations": "Route handlers as BFF layer · typed contracts · assistant requests through one public endpoint",
            "outcome": (
                "Cleaner browser integration and a more intentional split between public UX and backend behavior."
            ),
        },
        "seo_title": "Same-origin coordination between Next.js and FastAPI",
        "seo_description": "Case study on using a BFF-style same-origin proxy to simplify a modern web and API stack.",
        "published_at": "2026-05-19",
    },
    {
        "type": ContentType.CASE_STUDY,
        "slug": "search-and-filtering-for-enterprise-product-tooling",
        "title": "Search and filtering for enterprise product tooling",
        "description": (
            "A practical look at building search-heavy UI flows where data quality, filtering behavior, and backend consistency matter as much as raw speed."
        ),
        "body": """
## Problem

Enterprise search interfaces break trust quickly when filters behave unpredictably, results feel inconsistent, or users cannot tell whether the issue is query logic or data quality.

## Implementation approach

- build search and filtering as explicit product workflows, not just reusable widgets
- align frontend state with backend query semantics
- reduce ambiguity around applied filters, empty states, and data quality gaps

## What made the work hard

The hard part was not rendering tables. It was making the system easier to understand for users who depended on it to do operational work every day.

## Why this still matters

That experience translates directly into later work on semantic retrieval and AI systems. Good retrieval starts with disciplined information architecture and honest feedback states.
""".strip(),
        "tags": ["Search", "Filtering", "Enterprise UX"],
        "categories": ["case-study", "search", "tooling"],
        "extra": {
            "read_time": "7 min",
            "system_area": "search workflows",
            "challenge": (
                "Search-heavy enterprise tooling becomes difficult to trust when filters feel inconsistent, result states "
                "are unclear, or users cannot tell whether a problem is in the query or the underlying data."
            ),
            "decision": (
                "Treat search and filtering as a product workflow with explicit state, backend alignment, and clear user "
                "feedback rather than just a set of table controls."
            ),
            "operations": "Search flows · filtering semantics · data-quality-aware UI behavior",
            "outcome": (
                "A more trustworthy enterprise tool where operational users can reason about results instead of guessing "
                "what the system is doing."
            ),
        },
        "seo_title": "Search and filtering for enterprise product tooling",
        "seo_description": "Case study on building trustworthy search and filtering experiences in enterprise product tooling.",
        "published_at": "2026-05-19",
    },
    {
        "type": ContentType.CASE_STUDY,
        "slug": "teamshastra",
        "title": "TeamShastra Case Study",
        "description": (
            "How I built TeamShastra, an offline-first field service app for Indian teams, using agentic AI development: features, challenges and results."
        ),
        "body": """
*A portfolio case study by Shriyash Sharma*

## Overview
TeamShastra is field service software I built for small and mid-size companies in India. It's for owners, managers and technicians who do installation and maintenance work, such as CCTV installers, electricians and maintenance teams.

Jobs, attendance, GST invoices, salary, purchases, expenses and reports all live in one Android and web workspace. A company admin sets up the workspace and invites the team, and one login can switch between more than one company.

It's live on the [TeamShastra website](https://teamshastra.com) and as an [Android app on Google Play](https://play.google.com/store/apps/details?id=com.teamshastra.mobile). There's no iOS app yet, but iPhone users can add the web app to their Home Screen.

## Why I built it
I built TeamShastra for field service teams, like CCTV installers and electricians, who were managing jobs, attendance and billing on paper and WhatsApp. I wanted to give them one place to use on the job, instead of paper notes, chat threads and a separate billing tool.

## What it does
- **Jobs.** Create a job, assign it, and move it from unassigned to completed and closed, with comments, photos, service report PDFs and cash collected on site.
- **Attendance and leave.** Check-in and check-out work offline and sync later. Location is taken only when someone checks in or out, optionally with a selfie or an office radius. The app doesn't track anyone all day.
- **Customers and contracts.** A customer and supplier directory, job history, due visits, an optional customer portal, and annual maintenance contracts.
- **Sales, payroll and money.** Catalog, quotations, GST invoices and payments, with PDFs you can share on WhatsApp and GST exports ready for a CA. Payroll can be monthly, daily or hourly. Purchase bills, expenses, staff cash and bank accounts sit alongside this.
- **Reports, languages and import.** Reports for jobs, performance, revenue, expenses and attendance. Available in English, Hindi, Gujarati, Marathi and Bengali. Data can be imported from Vyapar or a spreadsheet, and companies can switch whole modules on or off.

## How I built it
The Android and web apps are built with Flutter. The backend is FastAPI on Python, with PostgreSQL as the database. Photos and files go to cloud storage, and push notifications use Firebase.

It's offline-first. Most changes go into a queue on the phone and are sent to the server later, in order, through the same rules as an online request. If two people edit the same record, the server flags the conflict. New records get an ID on the device, so a retry doesn't create a duplicate.

In my day job I hand-code React and Next.js. For TeamShastra's Flutter app and FastAPI backend, I used agentic AI development: AI coding agents built features from detailed prompts I wrote, AI QA agents ran tests on staging and logged bugs, and human testers checked every build. Production was never touched during testing.

## Challenges I faced
None of these were one-time fixes. We found problems, fixed them, retested, and often found more.

**Offline sync under stress.** Technicians often work with no signal, so the offline queue is the heart of the app. In testing, many cases left someone blocked, seeing duplicates or losing work. One bad item could hold up every change after it. A job completed offline could get rejected, so the office still saw "Assigned". Logging out could delete unsent check-ins and photos. A retry after a dropped network could create a second money entry. The fix was a stricter queue: send items in order, return a clear result for each one, and don't let one failed item block unrelated work.

**Keeping money records consistent.** In October testing, two people could change a paid document at the same time, and cash or bank balances drifted when a paid invoice or expense was edited. I wrote fixes for locking and for keeping balances in line, and we retested on staging the same day.

**Attendance without tracking people all day.** I needed proof that a technician really checked in, without turning the app into a tracker. So it takes one location reading at check-in and check-out only, with an optional office radius and selfie. There's no background GPS.

**The big testing loop.** We ran large test rounds on staging, logged a lot of bugs, and shipped fixes in a new build. Some came back still broken or only partly fixed, so we fixed them again, shipped another build and retested. Going live didn't mean every bug was closed. It meant the app was good enough to ship, and we kept improving it after.

**Making it work for any field business.** I wanted it to work for field service companies in general, not just one type of business. Each company can switch modules on or off, and businesses already on a billing app can import their catalog and documents from Vyapar.

**Google Play payment rules.** Getting a business app onto Play and staying within Google's payment rules was a real constraint. The app went live on 8 November 2026, and on 12 November I removed the in-app payment screen to follow Google Play's payments policy. Upgrades now go through email or phone support.

**Building with AI agents.** The pace was fast. The first commit was on 23 May 2026, the app was live on Play in early November, and there were 937 commits by 12 November. That speed came from detailed prompts, AI coding and QA agents, and human testers. The cost of that speed showed up in testing: big batches of bugs, and gaps that turned up again after an earlier review had marked them closed.

## Results so far
- Went from first commit (23 May 2026) to live on Google Play (8 November 2026) in under 6 months.
- About 937 commits by 12 November 2026.
- 3 real companies use it today, with around 20 users.
- Pricing: Starter is free. Growth is ₹99 per user per month plus GST, with a 30-day free trial.

For a deeper look at the engineering behind these challenges, read [What building TeamShastra taught me about offline-first apps](/case-studies/teamshastra-offline-first-engineering-lessons).

## What I learned
In the field, the offline queue is where things break. Ordering, retries, conflicts and money records have to be core work, not something you tidy up at the end. "The fix is in" isn't the same as "it works". AI agents made the build much faster, but they didn't remove the need for clear prompts, human judgment and repeated testing.

## What's next
I want to make it useful for more kinds of field businesses, using the modules that already exist. A billing-only mode is planned for companies that mostly want invoicing. Right now my focus is reliability, smoother onboarding, and a clean path from job to payment.
""".strip(),
        "tags": ["Flutter", "FastAPI", "PostgreSQL", "Offline-first", "Agentic AI"],
        "categories": ["case-study", "product", "mobile"],
        "extra": {
            "read_time": "6 min",
            "challenge": (
                "Field service teams such as CCTV installers and electricians were running jobs, attendance and billing "
                "on paper and WhatsApp, often with weak or no signal on site."
            ),
            "decision": (
                "Build one offline-first Android and web workspace in Flutter and FastAPI, with an ordered sync queue, "
                "developed by AI coding and QA agents and checked by human testers."
            ),
            "outcome": (
                "Live on Google Play on 8 November 2026, under six months after the first commit, and used by 3 "
                "companies with around 20 users."
            ),
            "about_name": "TeamShastra",
            "about_url": "https://teamshastra.com",
        },
        "seo_title": "TeamShastra Case Study | Shriyash Sharma",
        "seo_description": "How I built TeamShastra, an offline-first field service app for Indian teams, using agentic AI development: features, challenges and results.",
        "published_at": "2026-11-18",
    },
    {
        "type": ContentType.CASE_STUDY,
        "slug": "teamshastra-offline-first-engineering-lessons",
        "title": "What building TeamShastra taught me about offline-first apps",
        "description": (
            "The engineering problems behind an offline-first field service app: sync queues, duplicate-safe retries, conflicts, money records and testing. Written as lessons you can reuse."
        ),
        "body": """
## Problem

[TeamShastra](https://teamshastra.com) is a field service app I built for small Indian businesses: CCTV installers, electricians, maintenance crews. The [product case study](/case-studies/teamshastra) covers what it does. This one covers what was hard to build, written so you can use the ideas in your own apps.

The short version: my users work in basements, on rooftops and in places with one bar of signal. If the app needs the network to save a check-in or close a job, it fails them right when they need it. So the phone has to keep working with no signal, and the server has to stay correct when a pile of changes arrives late, out of context, and sometimes twice.

That sounds simple. It wasn't.

## Implementation approach

### 1. Treat the phone as a queue, not a cache

My first idea was "save locally, sync when online". That's not a design, it's a wish. What worked was an **outbox**: every change the user makes offline becomes an item in a queue on the device, and the queue is sent to the server later, in order.

A few rules made it reliable:

- **Each item goes through the same rules as a live request.** No separate "sync endpoint" with looser checks. If the server would reject it online, it rejects it offline too, and the user finds out.
- **Every item gets its own result.** Sent, rejected (with a reason), or conflicted. A vague "sync failed" banner tells nobody what to do.
- **One bad item must not block the rest.** Early on, a single rejected item could hold up every change behind it. Now items wait only on things they actually depend on: a payment waits for its invoice, but an unrelated check-in doesn't.

If you remember one thing from this page, make it this: design the queue first, then the screens.

### 2. Make retries harmless

Networks drop halfway through a request all the time. The phone doesn't know if the server got it, so it sends it again. Without care, that's how you get two payments for one invoice.

The fix is an old idea that's easy to skip: **the device creates the record's ID**, not the server. If the same item arrives twice, the server sees an ID it already has and treats it as the same thing, not a new one. In plain terms, sending something twice should have the same effect as sending it once. That property is called idempotency, and for anything involving money it isn't optional.

### 3. Admit that conflicts happen

Two people edit the same customer. A manager reassigns a job while the technician, offline, marks it done. Who wins?

I decided the server should not quietly pick a winner. Each record carries a version, and if an offline change was made against an old version, the server flags it as a conflict instead of overwriting. Most conflicts are rare and harmless, but quietly losing someone's work hurts trust more than showing a small "this changed while you were offline" message.

### 4. Money gets stricter rules than everything else

Notes and photos can be a little messy. Money can't. In testing, two people could edit a paid invoice at the same time, and cash or bank balances slowly drifted away from the real total when paid documents were changed later.

What helped:

- **Lock the record while money changes**, so two edits can't interleave.
- **Change the document and its balance in one step.** Either both happen or neither does.
- **Treat a paid document as almost done.** Editing it is allowed, but it moves the balance in a clear, traceable way. It doesn't silently rewrite history.

If your app holds money, assume every rule you skip will show up later as a number that doesn't add up.

### 5. Respect people's privacy on purpose

Owners wanted proof that technicians really showed up. Technicians did not want to be tracked all day. Both are fair.

The design takes **one location reading at check-in and one at check-out**, with an optional office radius and selfie, and nothing in the background. It's less data than a tracker gives you, and that's the point. A smaller, clearly explained feature gets used. A creepy one gets uninstalled.

### 6. Never throw away unsent work

This one surprised me. Logging out used to clear local data, including check-ins and photos that hadn't been sent yet. In a shared-phone setup that happens a lot. Now the app warns you and holds unsent items until they're delivered or you choose to discard them. The rule I follow now: **data the user created is theirs until the server confirms it has it.**

## What made the work hard

The hard part wasn't any single bug. It was that offline bugs depend on **timing**. The same steps pass ten times and fail on the eleventh because the network dropped at a slightly different moment.

So testing became a loop: run big test rounds on a staging copy, log everything, fix, ship a new build, retest. Many bugs came back partly fixed. A few came back after a review had marked them closed. I learned to treat "the fix is merged" and "it works on a real phone with bad signal" as two different statements.

I also built most of the app with AI coding agents working from detailed prompts I wrote, plus AI QA agents and human testers on every build. That made me much faster. It didn't make the design decisions for me. The agents were only as good as the rules I spelled out: what order things sync in, what counts as a duplicate, what happens on conflict. When I was vague, the bugs told me.

## Lessons you can reuse

- **Design the sync queue before the UI.** Ordering, retries and conflicts are the core of an offline app, not polish for later.
- **Let the client create IDs** so retries can't create duplicates.
- **Give every queued change its own clear result** and never let one failure block unrelated work.
- **Flag conflicts, don't hide them.** Silent overwrites break trust.
- **Put money behind locks and single-step updates.** Balances drift quietly until someone notices.
- **Collect less data, and say exactly what you collect.**
- **Don't delete what the server hasn't confirmed.**
- **"Fixed" means tested in the real conditions,** not just merged.

## Why this still matters

Most apps assume a good connection, and most of the time they get away with it. Field work is where that assumption breaks, but the same ideas, queues, idempotent writes, versioned records and careful money handling, show up in payments, booking systems and anything that syncs. TeamShastra was where I had to learn them properly, because my users really were in a basement with no signal.
""".strip(),
        "tags": ["Offline-first", "Sync", "Idempotency", "Flutter", "FastAPI"],
        "categories": ["case-study", "product", "mobile"],
        "extra": {
            "read_time": "8 min",
            "system_area": "offline sync and data integrity",
            "challenge": (
                "Field technicians work with weak or no signal, so the app must save work offline and the server must stay "
                "correct when changes arrive late, out of order or more than once."
            ),
            "decision": (
                "Build around an ordered outbox queue with client-created IDs, per-item results, versioned conflict "
                "detection and stricter locking for anything that touches money."
            ),
            "operations": "Outbox queue · idempotent retries · conflict flags · locked money updates · check-in-only location",
            "outcome": (
                "A field app that keeps working without signal, doesn't double-count money on retries, and tells users "
                "clearly when something needs their attention."
            ),
            "about_name": "TeamShastra",
            "about_url": "https://teamshastra.com",
        },
        "seo_title": "Offline-first lessons from building TeamShastra | Shriyash Sharma",
        "seo_description": "Engineering lessons from TeamShastra, an offline-first field service app: sync queues, idempotent retries, conflicts, money records and testing.",
        "published_at": "2026-11-25T13:10:00Z",
    },
    # ── GenAI work: projects (AI parts only, product names left out) ──────────
    {
        "type": ContentType.PROJECT,
        "slug": "multilingual-rag-support-assistant",
        "title": "Multilingual RAG support assistant",
        "description": (
            "A retrieval-grounded support bot for a field service SaaS that answers in English, Hindi and Hinglish, admits when it doesn't know, and hands off to a human with a callback instead of guessing."
        ),
        "body": """
## Overview

This is the support assistant inside a field service product used by small businesses in India. Customers and website visitors type questions in the in-app chat, often in Hinglish, sometimes in Devanagari, and almost always with typos. The bot answers from the product's own help docs, and when it can't, it says so and flags a callback for the support team.

## What it includes

- a curated knowledge base built only from customer-facing help docs, chunked by heading and stored as vectors in PostgreSQL with pgvector
- a translate-and-detect step that turns the customer's message, plus a few recent turns, into one standalone English query
- top-k retrieval with a similarity floor and a relative-gap filter so weak matches don't sneak in
- an LLM rewrite step that turns the matched chunks into a short, warm reply in the customer's own language, without adding facts
- cheap rule-based guards (greetings, test pings, "call me on this number", "I want a human") that run before any model call
- a "did this help?" loop that closes the chat on yes and raises a callback on no
- a gap report listing every question the bot had to escalate, so the docs can be fixed where they fall short

## Why it matters

Most support bots fail in one of two ways: they make things up, or they hide the human behind ten menus. This one was built around the opposite rule: answer only from the docs, and when the docs don't cover it, get a real person involved quickly.

## Key decisions

- grounding beats fluency: if the rewrite fails, the bot posts the best-matching chunk as-is
- deterministic rules for anything that must never be wrong (escalation, callbacks, fixed product facts)
- a primary chat model with a second provider as fallback, but no fallback for embeddings, because vectors from different models can't be compared
- re-ingestion on every deploy, skipping unchanged chunks, so a doc edit reaches the bot without manual steps

## Current tradeoffs

- dense retrieval only; short or slangy questions still miss sometimes
- the quality checks are heuristic substring tests, not a full evaluation suite
- language detection leans on a mix of model output and simple script checks
""".strip(),
        "tags": ["RAG", "pgvector", "Multilingual", "LLM", "Customer Support"],
        "categories": ["project", "ai", "product"],
        "extra": {
            "stack": "FastAPI, PostgreSQL, pgvector, hosted embeddings, OpenAI-compatible chat models",
            "system_detail": "Translate → embed → retrieve → grounded rewrite → feedback loop → human handoff",
            "key_decision": (
                "Answer only from curated help docs, run cheap rules before any model call, and treat "
                "\"I don't know, here's a human\" as a correct answer rather than a failure."
            ),
            "architecture_summary": "FastAPI · pgvector · LLM rewrite with provider fallback · rule-based guards",
            "card_label": "Applied GenAI",
            "home_visual": "retrieval-pipeline",
            "visual_label": "Retrieval pipeline showing a customer question flowing through translation, vector search and a grounded reply.",
            "featured": False,
            "caseStudy": "/case-studies/building-a-multilingual-rag-support-bot",
        },
        "seo_title": "Multilingual RAG support assistant with human handoff",
        "seo_description": "A grounded RAG support bot that answers in English, Hindi and Hinglish, escalates to humans when unsure, and learns from its own gaps.",
        "published_at": "2026-10-08T14:15:00Z",
    },
    {
        "type": ContentType.PROJECT,
        "slug": "interactive-rag-learning-lab",
        "title": "Interactive RAG learning lab",
        "description": (
            "Hands-on browser tools that show how RAG actually works: chunking, embeddings, similarity scores, retrieval and context windows, powered by an open-source embedding model with an honest fallback."
        ),
        "body": """
## Overview

A set of small, interactive tools for people learning retrieval-augmented generation. You paste text or ask a question and watch each step happen: how text gets chunked, what the similarity scores look like, which chunks win and why, and how much of a context window they use.

## What it includes

- a RAG explorer that runs a real retrieval pipeline and shows every intermediate step
- a semantic search playground comparing keyword search with vector search on the same data
- an embedding visualizer and a context window visualizer
- short explainers on chunking, embeddings, cosine similarity and how many chunks to retrieve
- an open-source embedding model loaded lazily on first use, with a dependency-free fallback when it isn't available

## Why it matters

Most RAG tutorials stop at a diagram. Seeing the scores change when you rephrase a question teaches more than any slide, and it shows people why their own RAG answers go wrong.

## Key decisions

- open-source embeddings for the teaching surface, so nothing depends on a paid API key
- lazy model loading so the rest of the site pays nothing for it
- a clearly labelled fallback instead of a crash, because a teaching tool should never just break
- simple, cheap intent routing for "list" questions that vector search is bad at

## Current tradeoffs

- the heavy model makes cold starts slow on small hosting
- the fallback embedding is lexical, so it shows the mechanics but not true semantic similarity
""".strip(),
        "tags": ["RAG", "Embeddings", "Semantic Search", "Open Source", "AI Education"],
        "categories": ["project", "ai", "education"],
        "extra": {
            "stack": "Next.js, FastAPI, sentence-transformers, pgvector",
            "system_detail": "Interactive chunking, embedding, retrieval and context-window tools with step-by-step output",
            "key_decision": (
                "Use an open-source embedding model loaded only when needed, and fall back to a labelled "
                "lexical embedding instead of failing when the model isn't available."
            ),
            "architecture_summary": "Next.js tools · FastAPI · local open-source embeddings · honest fallback",
            "card_label": "AI Education",
            "home_visual": "retrieval-pipeline",
            "visual_label": "Diagram of text being chunked, embedded and ranked by similarity in an interactive tool.",
            "featured": False,
            "caseStudy": "/case-studies/teaching-rag-with-open-source-embeddings",
        },
        "seo_title": "Interactive RAG learning lab: chunking, embeddings and retrieval",
        "seo_description": "Browser tools that show how RAG works step by step, using open-source embeddings with a safe fallback.",
        "published_at": "2026-06-21T11:24:00Z",
    },
    {
        "type": ContentType.PROJECT,
        "slug": "multi-agent-build-and-qa-pipeline",
        "title": "Multi-agent build and QA pipeline",
        "description": (
            "How a solo developer shipped a production mobile and web product by orchestrating AI coding agents, parallel AI QA agents, a separate reviewer model and human testers, with clear lanes, gates and handoffs."
        ),
        "body": """
## Overview

This isn't a library. It's the working system I used to build and ship products with AI agents: who does what, in what order, and how work moves from a bug report to a verified fix without anyone touching production.

## What it includes

- a prompt queue where each task is a self-contained brief with a status and a dependency gate
- AI coding agents that pick up one task at a time, work on a branch-safe copy of the repo and report back
- two AI QA agents testing in parallel on staging, each owning a separate set of features
- QA agents that write standalone fix prompts, so a coding agent never needs the original bug sheet
- a separate reviewer model that marks a task "Done" only after checking it, different from the agent that marked it "Deployed"
- short progress pings after each phase, so the human in charge isn't reading logs all day
- human testers on every release build

## Why it matters

Agents are fast but they drift, overlap and declare victory early. The value here is in the structure around them, not in any single model.

## Key decisions

- split QA work by feature ownership so two agents never log the same bug twice
- separate "deployed" from "done", and let a different reviewer decide "done"
- every fix prompt must stand on its own, with a regression test named
- staging only for agents, production stays human-controlled

## Current tradeoffs

- writing good briefs takes real time, often more than the code
- fixes still come back "partly fixed" and need another loop
- coordination happens in docs and sheets, not a dedicated tool
""".strip(),
        "tags": [
            "Multi-Agent",
            "Agentic AI",
            "AI Coding Agents",
            "QA Automation",
            "Orchestration",
        ],
        "categories": ["project", "ai", "delivery"],
        "extra": {
            "stack": "AI coding agents, AI QA agents, reviewer model, staging environments, prompt queue",
            "system_detail": "Prompt queue → coding agent → staging deploy → parallel QA agents → fix prompts → independent review",
            "key_decision": (
                "Give every agent one lane, one written brief and one exit criterion, and never let the agent "
                "that did the work be the one that says it's done."
            ),
            "architecture_summary": "Prompt queue · dependency gates · parallel QA lanes · independent review",
            "card_label": "Agentic Delivery",
            "home_visual": "rendering-pipeline",
            "visual_label": "Workflow diagram of tasks moving between coding agents, QA agents and a reviewer.",
            "featured": False,
            "caseStudy": "/case-studies/orchestrating-ai-coding-and-qa-agents",
        },
        "seo_title": "Multi-agent build and QA pipeline for shipping real products",
        "seo_description": "How AI coding agents, parallel QA agents and an independent reviewer were orchestrated to ship a production app safely.",
        "published_at": "2026-11-02T13:29:00Z",
    },
    # ── GenAI work: case studies ──────────────────────────────────────────────
    {
        "type": ContentType.CASE_STUDY,
        "slug": "building-a-multilingual-rag-support-bot",
        "title": "Building a multilingual RAG support bot that knows when to hand off",
        "description": (
            "Lessons from a RAG support bot for Indian small businesses: Hinglish queries, follow-up questions, weak matches, hallucination guards, provider outages and when to escalate to a human."
        ),
        "body": """
## Problem

The product's customers are small business owners and their staff. When they're stuck, they open the chat and type things like *"invoice me GST kaise lagaye"* or *"what about the second one?"*. Before the bot, every one of those went to a person, usually me.

I wanted a bot that could handle the common questions, but I had a hard rule: it must never invent a feature, a price or a step. A wrong answer in a billing app costs more than no answer.

## Implementation approach

### Clean the knowledge base before you touch a model

The first decision wasn't about prompts. It was about **what the bot is allowed to read**. I used an explicit list of customer-facing help docs and a Q&A file, one heading per question. Internal engineering notes, QA docs and legal text were left out on purpose. A support bot that can read your internal docs will eventually quote them to a customer.

Docs are split by heading, with a little overlap, and each chunk is hashed. Re-ingestion runs on every deploy but only re-embeds chunks that actually changed, so it's cheap and safe to repeat.

### Turn messy input into one clear question

Embedding *"aur doosra wala?"* finds nothing. So before retrieval, one model call does three jobs at once:

- translate the message to English
- fix the obvious typos
- use the last few turns of the chat to rewrite a follow-up into a standalone question

The bot then replies in the language of the **current** message, not the language the conversation started in. A cheap script check corrects the model when it gets this wrong, for example replying in Devanagari to someone typing in Latin script.

### Retrieve a few chunks, not one, and not too many

Some questions span two topics, like importing data and then exporting a tax report. Returning only the top chunk misses half the answer. Returning the top five drags in noise. What worked: pull a small candidate pool, drop anything under a similarity floor, and keep extra chunks **only if they score close to the best one**. If nothing clears the floor, that's a signal, not an error.

### Rewrite, but never add

The matched chunks go to a chat model with strict instructions: answer the question using only this material, keep it short and friendly, and use the customer's language. Two safety nets sit behind it:

- if the model call fails on both providers, the bot posts the best chunk itself, lightly cleaned up. Less polished, still correct.
- if the reply looks like the model got confused (for example answering "you haven't asked a question"), it's thrown away and the chunk is used instead.

### Let rules handle what must never go wrong

Some things are too important to leave to a model:

- a plain greeting gets an instant canned reply with no API calls
- "call me on 98xxxxxxxx" is acknowledged and flags a callback, instead of going through retrieval where it matches nothing
- "I want to talk to a person" escalates right away
- a few fixed product facts that the model kept getting wrong are answered from a fixed reply

### Close the loop

After a real answer, the bot asks "did this help?". Yes closes the chat. No flags a callback and tells staff what the bot said, so they don't start from zero. Every escalation also lands in a gap report, which became my to-do list for the help docs.

## Pros and cons

**What worked well**

- answers stay grounded because the bot can only see curated docs
- rules in front of the model cut cost and remove whole classes of bad answers
- the fallback chain means a provider outage gives worse wording, not wrong facts or silence
- the gap report turns failures into doc improvements

**What it costs**

- more moving parts than "send the question to a chatbot"
- rules need care; a word list for "yes" and "no" in three languages is never finished
- dense retrieval still struggles with very short questions
- switching embedding models means a schema change and a full re-ingest

## What made the work hard

**Follow-ups.** People don't repeat context. Without the history-aware rewrite, many follow-ups retrieved nothing at all.

**Language drift.** The model, seeing an English history, would sometimes answer a Hindi message in English, or the other way round. The fix was to decide the reply language from the current message and let a small rule override the model.

**Over-escalation.** Early on, any unmatched message escalated, so "ok thanks" created a callback. Now unmatched messages are routed three ways: casual reply, one clarifying question, or a real escalation. Only escalation flags a callback.

**Testing something that rephrases everything.** Exact-match tests don't work when every answer is worded differently. I built a golden set of real-style questions (Hinglish, typos, Devanagari, clean English) and checked for facts that must survive the rewrite and phrases that must never appear.

## How to handle these scenarios

- **The user asks something your docs don't cover.** Don't let the model improvise. Ask one clarifying question if it's vague, otherwise hand off to a human and log the question.
- **The user writes in a mix of languages.** Translate to one language for retrieval, but answer in theirs, decided from the latest message.
- **A follow-up like "and the other one?"** Rewrite it into a standalone question with recent history before embedding.
- **Your LLM provider is down.** Fall back to a second provider for chat, and to the raw retrieved text if both fail. Never fall back to a different embedding model.
- **The bot keeps getting one fact wrong.** Stop fighting the prompt. Make it a fixed answer.
- **Customers say the answer didn't help.** Treat it as data. Show staff what the bot said and fix the doc behind it.

## Why this still matters

The model was the easy part. The work was in deciding what the bot may read, what it must never say, and when it should step aside. That applies to any RAG system that talks to real customers.
""".strip(),
        "tags": [
            "RAG",
            "Multilingual",
            "pgvector",
            "LLM Guardrails",
            "Customer Support AI",
        ],
        "categories": ["case-study", "ai", "product"],
        "extra": {
            "read_time": "9 min",
            "system_area": "RAG support assistant",
            "challenge": (
                "Customers ask in Hinglish, Hindi and English with typos and vague follow-ups, and a wrong answer in a "
                "billing product costs more than no answer."
            ),
            "decision": (
                "Curate what the bot can read, rewrite questions with chat history before retrieval, keep only close "
                "matches, put deterministic rules in front of the model and hand off to humans when unsure."
            ),
            "operations": "History-aware query rewrite · thresholded retrieval · grounded rewrite · provider fallback · gap report",
            "outcome": (
                "A bot that answers common questions in the customer's language, stays inside the docs, and turns every "
                "miss into a callback and a doc fix."
            ),
        },
        "seo_title": "Building a multilingual RAG support bot that knows when to hand off",
        "seo_description": "Practical lessons on RAG for customer support: Hinglish queries, follow-ups, retrieval thresholds, hallucination guards, fallbacks and human escalation.",
        "published_at": "2026-11-27T12:41:00Z",
    },
    {
        "type": ContentType.CASE_STUDY,
        "slug": "teaching-rag-with-open-source-embeddings",
        "title": "Teaching RAG with open-source embeddings and honest fallbacks",
        "description": (
            "What I learned building interactive RAG tools: running an open-source embedding model on small hosting, failing gracefully, and handling questions that vector search is bad at."
        ),
        "body": """
## Problem

I kept explaining RAG to people with diagrams, and I kept seeing the same blank look. Words like "embedding" and "cosine similarity" don't mean much until you watch them change. So I built tools where you can type a question and see every step: the chunks, the scores, the winners and what ends up in the prompt.

That raised a practical question. If the tools call a paid embedding API, every curious visitor costs money and a leaked key could cost a lot more. I wanted the teaching tools to run on an open-source model instead.

## Implementation approach

### Open-source model, loaded only when needed

The tools use an open-source embedding model that runs on the server. It's large, over a gigabyte, and slow to load. Loading it at startup would make every deploy and every cold start slower, even for people who never open the tools. So it loads **on first use** and stays in memory after that.

One detail that's easy to miss: this model family works better when queries get a short instruction prefix and documents don't. Leave it out and retrieval quality quietly drops.

### Fail honestly, not loudly

Small hosting plans don't always have room for the model. Instead of an error page, the tools fall back to a simple, dependency-free embedding based on word overlap, at the same vector size. The scores still move in sensible ways when you change words, so the mechanics are still visible. The UI says clearly that it's running in fallback mode. A teaching tool that lies about how it got its answer is worse than one that's down.

### Don't ask vector search to count

The site also has an assistant that answers questions about my work. Vector search is great for "how does X work?" and bad at "list all your projects". The nearest chunks to "list your projects" are whatever paragraphs happen to mention the word "projects". So a small rule-based router spots list-style questions and reads the list straight from the database. It costs nothing, runs instantly and is easy to test.

### Stop one long document from taking over

Early on, the assistant kept answering from one long architecture note, because many of its chunks scored well. The fix was to fetch a bigger candidate pool and cap how many chunks can come from one document. Variety in the context made answers noticeably better.

### Give each chunk its heading

Short chunks lose meaning without the heading above them. Embedding the document title and section heading together with the paragraph, while still showing only the paragraph, improved retrieval more than any prompt change I tried.

## Pros and cons

**Pros**

- no per-request API cost and no API key to protect for the teaching tools
- visitors can see exactly why a chunk was chosen
- the fallback keeps the tools usable on any hosting
- rule-based routing makes list questions fast and exact

**Cons**

- slow cold starts the first time the model loads
- the fallback embedding shows the mechanics but isn't truly semantic
- two embedding setups (open-source for teaching, hosted for the assistant) means two things to maintain
- rules for intent routing need updating as content types grow

## What made the work hard

The hardest part was being honest in the UI. It's tempting to hide the fallback and show nice-looking numbers. But the point of the tools is understanding, so the interface has to say which path produced the vectors.

Memory was the other constant fight. A large model plus a web server on a small instance leaves little headroom, so lazy loading wasn't an optimisation, it was the only way it fit.

## How to handle these scenarios

- **You want RAG without paying per query.** Use an open-source embedding model, but load it lazily and check its query/document prefix rules.
- **Your host can't fit the model.** Ship a labelled fallback instead of a hard failure, and keep the vector size the same so the rest of the pipeline doesn't care.
- **Users ask "list all X".** Detect it with simple rules and answer from the database, not from vector search.
- **One document dominates every answer.** Over-fetch candidates and cap chunks per document.
- **Short chunks retrieve badly.** Embed them with their title and heading path.

## Why this still matters

Good RAG is mostly about the inputs and the plumbing: what you embed, how you pick chunks and what you do when something isn't available. Building tools that show those steps made me better at debugging real RAG systems, and it gives learners something to poke at instead of something to memorise.
""".strip(),
        "tags": [
            "RAG",
            "Open-Source Embeddings",
            "Semantic Search",
            "Intent Routing",
            "AI Education",
        ],
        "categories": ["case-study", "ai", "education"],
        "extra": {
            "read_time": "7 min",
            "system_area": "RAG teaching tools and assistant retrieval",
            "challenge": (
                "Teach RAG with real, inspectable retrieval without paying per query, while running a large open-source "
                "model on small hosting and handling questions vector search answers badly."
            ),
            "decision": (
                "Load an open-source embedding model lazily, fall back to a clearly labelled lexical embedding, route "
                "list-style questions to the database and cap chunks per document."
            ),
            "operations": "Lazy model loading · labelled fallback · rule-based intent routing · per-document caps · heading-aware embeddings",
            "outcome": (
                "Interactive tools that show every step of retrieval, stay usable on any hosting and give more varied, "
                "accurate answers."
            ),
        },
        "seo_title": "Teaching RAG with open-source embeddings and honest fallbacks",
        "seo_description": "Lessons from building interactive RAG tools: open-source embeddings, lazy loading, graceful fallbacks, intent routing and better chunk retrieval.",
        "published_at": "2026-07-09T15:08:00Z",
    },
    {
        "type": ContentType.CASE_STUDY,
        "slug": "orchestrating-ai-coding-and-qa-agents",
        "title": "Orchestrating AI coding and QA agents on a real product",
        "description": (
            "How I coordinated AI coding agents, parallel AI QA agents, an independent reviewer and human testers to ship a production app, and what goes wrong when agents work without structure."
        ),
        "body": """
## Problem

I was building a full mobile and web product mostly alone, outside my day job. AI coding agents made it possible to move fast, but speed wasn't the problem for long. The problems were coordination problems:

- two agents fixing the same thing in different ways
- an agent saying "fixed" when it was only partly fixed
- QA findings that only made sense to whoever wrote them
- me spending more time reading agent logs than deciding anything

It looked a lot like managing a team, so I started treating it like one.

## Implementation approach

### One brief per task, written to stand alone

Every task is a written brief that a fresh agent can pick up with no other context: what to change, why, how to test it and what "done" looks like. If a brief needs me to explain it in chat, it isn't finished. This is the single biggest lever. Vague briefs produce confident, wrong code.

### A queue with gates

Tasks sit in a shared queue with a status and a **dependency gate** like "needs task 7 done". An agent only picks up work whose gate is open. That stopped agents building on top of changes that hadn't landed yet.

### Deployed is not done

An agent can mark its own task "Deployed". Only a **separate reviewer model** can mark it "Done", after checking the result. The agent that wrote the code is the worst judge of whether it works. Splitting those two words removed a whole category of false "it's fixed" reports.

### Parallel QA with clear lanes

Two AI QA agents test each release at the same time on staging. Each owns a list of features, for example one takes money and reports, the other takes jobs, sync and security. They don't test or log outside their lane. Before starting, each sends **all** its questions in one message, then works without interrupting.

QA agents don't touch code. They reproduce, document and write a **standalone fix prompt** for each batch of bugs: steps, expected vs actual, likely files, and the regression test to add. A coding agent can then fix bugs without ever seeing the bug sheet.

### Hard safety rails

- agents work on staging only; production is off limits to them
- no secrets in briefs, ever; test accounts are placeholders filled in locally
- one commit per bug, so a bad fix can be reverted alone
- human testers check every release build, because agents miss things people notice in seconds

### Short updates, not dashboards

After each phase, the agent sends a one-line progress message. I read updates instead of transcripts and only step in when something is blocked.

## Pros and cons

**Pros**

- far more output than I could produce alone
- parallel QA covers a release much faster than one tester could
- standalone briefs make agents interchangeable
- independent review catches "fixed" claims that aren't

**Cons**

- writing good briefs is real work, often slower than writing the code would be
- agents still overlap, drift from the brief or fix the symptom instead of the cause
- many bugs come back partly fixed and need a second or third loop
- coordination lives in documents and sheets, which gets messy at scale

## What made the work hard

**Agents are optimistic.** They report success readily. The fix wasn't a better prompt, it was a different agent checking the work.

**Context doesn't travel.** A finding that makes perfect sense in one agent's session is useless to the next. Every handoff has to be written down in full.

**Volume.** A single QA round could produce dozens of bugs. Without priorities and one-commit-per-bug, the fix phase turned into a tangle.

**Knowing when to stop.** "All bugs closed" never happened. Shipping meant deciding that what remained was acceptable, then continuing to fix after launch.

## How to handle these scenarios

- **Two agents keep doing the same work.** Give each a written lane and make overlap a rule violation.
- **An agent says it's fixed but it isn't.** Separate "deployed" from "done" and let a different agent or person decide "done".
- **Fixes break other things.** Ask for one commit per bug and a named regression test in every brief.
- **QA reports are hard to act on.** Have QA write the fix prompt itself, complete enough that the fixer needs nothing else.
- **You're drowning in agent output.** Ask for one-line updates per phase and only read the full log when something is blocked.
- **You're worried about production.** Keep agents on staging with placeholder credentials, and keep production deploys human.

## Why this still matters

Multi-agent work is mostly management, not magic. Clear briefs, lanes, gates and independent checks matter more than which model you use. The same habits that make human teams work make agent teams work, and skipping them hurts much faster when the "team" can produce dozens of commits a week.
""".strip(),
        "tags": [
            "Multi-Agent Orchestration",
            "Agentic AI",
            "AI QA",
            "AI Coding Agents",
            "Software Delivery",
        ],
        "categories": ["case-study", "ai", "delivery"],
        "extra": {
            "read_time": "8 min",
            "system_area": "agentic build and QA workflow",
            "challenge": (
                "AI coding and QA agents moved fast but overlapped, over-reported success and produced findings that "
                "didn't carry between sessions."
            ),
            "decision": (
                "Run every task from a standalone brief in a gated queue, split QA into feature lanes, have QA write the "
                "fix prompts and let an independent reviewer decide when work is done."
            ),
            "operations": "Standalone briefs · dependency gates · parallel QA lanes · independent review · staging-only agents",
            "outcome": (
                "A repeatable way to ship a production app with AI agents, with fewer false fixes and far less time "
                "spent reading logs."
            ),
        },
        "seo_title": "Orchestrating AI coding and QA agents on a real product",
        "seo_description": "Practical multi-agent orchestration: standalone briefs, gated queues, parallel AI QA agents, independent review and staging-only safety rails.",
        "published_at": "2026-11-30T10:18:00Z",
    },
    # ── GenAI work from team projects: concepts only, no client details ───────
    {
        "type": ContentType.PROJECT,
        "slug": "isolated-rag-for-confidential-documents",
        "title": "Isolated RAG for confidential document drafting",
        "description": (
            "A retrieval-augmented drafting system where every deal has its own sealed knowledge base, every claim must cite a source, and the system refuses to write anything it can't ground."
        ),
        "body": """
## Overview

A document workflow for advisory teams who draft reports from large sets of confidential files. I worked on it as part of a delivery team. The GenAI part retrieves the right passages for a draft, re-ranks them, generates text, and then checks that every statement is backed by a real source before anything is saved.

## What it includes

- one physically separate vector collection per deal, plus a second software check that a query never crosses deals
- a retrieve, re-rank, generate pipeline, with a cross-encoder re-ranker as its own explicit step
- different retrieval strategies depending on the type of document being drafted
- a grounding validator that scores the draft and rejects it if any citation points to a chunk that doesn't exist
- a mock language model in every development and test setup, with the real provider only switched on when fully configured

## Why it matters

In confidential work, a nice-sounding paragraph with no source is worse than no paragraph. The system treats "I can't ground this" as a valid outcome.

## Key decisions

- isolation by design, not by filter: separate collections first, checks second
- no ungrounded fallback: if retrieval is down, generation doesn't run
- fail closed on configuration: missing settings select the mock, never a half-configured real client
- re-ranking as a visible step, so it can be measured and tuned on its own

## Current tradeoffs

- separate collections per deal add operational overhead
- the grounding threshold needs calibration per document type
- strict refusal sometimes blocks drafts a human would accept
""".strip(),
        "tags": ["RAG", "Re-ranking", "Grounding", "Data Isolation", "Citations"],
        "categories": ["project", "ai", "enterprise"],
        "extra": {
            "stack": "Python, FastAPI, vector store, sentence-transformers, cross-encoder re-ranker, hosted LLM",
            "system_detail": "Per-deal corpus → retrieve → re-rank → generate → grounding and citation check → save or refuse",
            "key_decision": (
                "Keep each deal's documents physically separate and refuse to save any generated text that can't "
                "be traced to a real, retrieved source."
            ),
            "architecture_summary": "Isolated vector collections · cross-encoder re-rank · grounding validator · fail-closed config",
            "card_label": "Enterprise RAG",
            "home_visual": "retrieval-pipeline",
            "visual_label": "Pipeline showing isolated document stores feeding retrieval, re-ranking and a grounding check.",
            "featured": False,
            "caseStudy": "/case-studies/grounded-rag-for-confidential-documents",
        },
        "seo_title": "Isolated RAG for confidential document drafting",
        "seo_description": "A RAG drafting system with per-client data isolation, re-ranking, citation checks and a strict no-ungrounded-output rule.",
        "published_at": "2026-12-12T12:06:00Z",
    },
    {
        "type": ContentType.PROJECT,
        "slug": "human-in-the-loop-agent-orchestrator",
        "title": "Human-in-the-loop agent orchestrator",
        "description": (
            "A multi-agent orchestration architecture for checking whether a large program is ready for its next milestone: specialised agents in a checkpointed state graph, with a human decision gate."
        ),
        "body": """
## Overview

Big enterprise programs have milestones, and before each one someone has to answer: are we actually ready? This system splits that job across specialised agents that each own one step, runs them as a state graph, and stops to ask a person when a decision needs authority.

To be clear about what it is: the agents today are deterministic services, not LLM prompts. The project is about the orchestration layer, meaning state, checkpoints, human gates and resuming, and the graph is designed so LLM-powered steps can be plugged into any node later. We built it as a team.

## What it includes

- separate agents for ingesting project data, mapping dependencies, scoring readiness, spotting gaps, suggesting recovery steps, reporting and escalating, and capturing lessons learned
- a state-graph runtime where each agent is a node and the whole session can be checkpointed
- a "pause for human" step that suspends the session and resumes only after an authorised person records a decision
- events for every node run, pause and resume, so the whole session can be audited
- evaluation cases that report "incomplete" when interrupted, never a fake pass or fail

## Why it matters

Agents are good at gathering and comparing information. They shouldn't be the ones signing off on a go or no-go. This design gives each side the part it's good at.

## Key decisions

- one responsibility per agent, with clear boundaries between them
- durable checkpoints so a paused or crashed session picks up where it stopped
- resume only after the human decision is safely recorded, never before
- authorisation as the first check on any decision

## Current tradeoffs

- more components to wire and test than a single agent
- the human step adds waiting time by design
- getting the graph topology right takes several iterations
""".strip(),
        "tags": [
            "Multi-Agent",
            "LangGraph",
            "Human-in-the-Loop",
            "Agent Orchestration",
            "Checkpointing",
        ],
        "categories": ["project", "ai", "enterprise"],
        "extra": {
            "stack": "Python, LangGraph, event-driven services, durable checkpoint store",
            "system_detail": "Specialised agents as graph nodes → checkpoints → pause for human → authorised decision → resume",
            "key_decision": (
                "Let agents gather, compare and recommend, but pause the graph and wait for an authorised human "
                "whenever a decision carries real accountability."
            ),
            "architecture_summary": "State graph · specialised agents · durable checkpoints · human decision gate",
            "card_label": "Agent Orchestration",
            "home_visual": "rendering-pipeline",
            "visual_label": "Graph of specialised agents with a human decision gate between stages.",
            "featured": False,
            "caseStudy": "/case-studies/human-in-the-loop-multi-agent-orchestration",
        },
        "seo_title": "Human-in-the-loop multi-agent orchestrator with LangGraph",
        "seo_description": "A multi-agent readiness system built as a state graph with checkpoints, audit events and an authorised human decision gate.",
        "published_at": "2026-10-20T09:46:00Z",
    },
    {
        "type": ContentType.PROJECT,
        "slug": "governed-genai-content-pipeline",
        "title": "Governed GenAI content pipeline for product catalogs",
        "description": (
            "An agent pipeline that writes product descriptions at catalog scale, in a brand's voice and several languages, with budgets, schema checks, cost tracking and a human review queue."
        ),
        "body": """
## Overview

Retail catalogs have thousands of products and every one needs a good description, often in several languages. I worked on this pipeline with a team. It generates that content from product attributes, keeps it on brand, and puts a person in charge of what gets published.

## What it includes

- an agent graph with fixed steps: receive request, fetch product attributes, build the prompt from a template and brand voice, call the model, validate the output
- a mandatory budget for every run: maximum steps, tokens and time
- per-tenant spending limits and an append-only cost record for every model call
- input guardrails before the call and strict output schema validation after it
- a review queue with locks, so two reviewers never edit the same item
- localization, scheduled nightly batches, and regeneration when product data goes stale

## Why it matters

Generating one good description is easy. Generating fifty thousand without blowing the budget, breaking the brand voice or publishing something wrong is the real problem.

## Key decisions

- no run without a budget and a durable checkpoint, enforced at construction time
- cost is tracked per call and clearly marked as estimated when exact usage data isn't available
- humans approve before anything is published
- prompts and brand voice live as data, not code

## Current tradeoffs

- estimated costs are less precise until real usage data is available from the provider
- review queues can become the bottleneck at high volume
- every new language multiplies review effort
""".strip(),
        "tags": [
            "GenAI",
            "Content Generation",
            "LangGraph",
            "LLM Cost Control",
            "Human Review",
        ],
        "categories": ["project", "ai", "enterprise"],
        "extra": {
            "stack": "Python, LangGraph, serverless queues, NoSQL store, hosted LLM platform, React review UI",
            "system_detail": "Attributes → templated prompt with brand voice → LLM → schema check → review queue → localize → publish",
            "key_decision": (
                "Refuse to start any generation run without a step, token and time budget, and keep a human "
                "approval step between the model and the storefront."
            ),
            "architecture_summary": "Agent graph · run budgets · tenant cost limits · schema validation · locked review queue",
            "card_label": "GenAI at Scale",
            "home_visual": "rendering-pipeline",
            "visual_label": "Pipeline of product data flowing through prompt assembly, generation, validation and review.",
            "featured": False,
            "caseStudy": "/case-studies/scaling-genai-content-with-budgets-and-review",
        },
        "seo_title": "Governed GenAI content pipeline for product catalogs",
        "seo_description": "Generating catalog content at scale with LLM budgets, cost tracking, schema validation, brand voice and human review.",
        "published_at": "2026-11-14T11:55:00Z",
    },
    {
        "type": ContentType.PROJECT,
        "slug": "llm-governance-layer",
        "title": "LLM governance layer for a regulated-industry analytics tool",
        "description": (
            "LLM-powered lead classification and company profiles for a regulated-industry analytics tool, built on a vendor-neutral layer with mandatory timeouts, strict output validation and a zero-data-retention gate."
        ),
        "body": """
## Overview

An analytics product for a regulated industry uses LLMs for two jobs: classifying incoming business leads, and generating structured company profiles from the data it collects. Both had to work without letting sensitive data leak or bad output slip through. I worked on it as part of a team, and the part I describe here is the shared layer between the product's services and whichever model provider is configured.

## What it includes

- LLM lead classification that returns a fixed, validated structure instead of free text
- LLM-generated company profiles, again checked against a schema before they're stored
- one provider interface for all services, with model, endpoint and region coming from configuration only
- a timeout on every call, with no option for "wait forever"
- strict schema validation on every response, where partly valid output is rejected exactly like broken output
- retries and a circuit breaker for transient provider failures
- a zero-data-retention check that blocks deployment if the provider's no-retention agreement can't be confirmed

## Why it matters

In regulated work, "the model said so" is not good enough, and "we think the vendor doesn't keep our data" isn't either. Governance has to be built into the code path, not left in a policy document.

## Key decisions

- vendor-neutral by design, so changing providers is a config change
- fail closed everywhere: missing timeout, unverifiable retention or invalid output all stop the flow
- treat governance checks as deployment gates, not runtime warnings

## Current tradeoffs

- strict validation rejects some answers a human would find usable
- deployment gates can block releases on paperwork as well as code
""".strip(),
        "tags": [
            "LLM Governance",
            "Responsible AI",
            "Data Privacy",
            "Resilience",
            "Schema Validation",
        ],
        "categories": ["project", "ai", "enterprise"],
        "extra": {
            "stack": "Python microservices, shared LLM library, infrastructure as code, managed LLM service",
            "system_detail": "Vendor-neutral provider → mandatory timeout → retry and circuit breaker → schema validation → retention gate",
            "key_decision": (
                "Make every safety rule fail closed: no call without a timeout, no output without a full schema pass "
                "and no deployment without verified zero data retention."
            ),
            "architecture_summary": "Provider abstraction · mandatory timeouts · fail-closed validation · retention gate",
            "card_label": "Responsible AI",
            "home_visual": "rendering-pipeline",
            "visual_label": "Governance layer sitting between product services and an LLM provider.",
            "featured": False,
            "caseStudy": "/case-studies/building-an-llm-governance-layer",
        },
        "seo_title": "LLM governance layer: timeouts, validation and zero data retention",
        "seo_description": "How to put LLMs into regulated products safely: vendor-neutral providers, strict output validation, circuit breakers and retention checks.",
        "published_at": "2026-09-26T10:37:00Z",
    },
    {
        "type": ContentType.CASE_STUDY,
        "slug": "grounded-rag-for-confidential-documents",
        "title": "Grounded RAG for confidential documents: isolation, re-ranking and refusing to guess",
        "description": (
            "How to build RAG for confidential work: separate knowledge bases per client, a re-ranking step, citation checks and a hard rule against ungrounded output."
        ),
        "body": """
## Problem

This was a team project, and I worked mainly on the retrieval and grounding side. The users draft long reports from piles of confidential files, and each set of files belongs to a different deal. Two things could never happen: text from one deal showing up in another, and the model filling gaps with confident but made-up statements.

Most RAG demos ignore both. They put everything in one index and let the model write whatever sounds right.

## Implementation approach

### Isolation first, filters second

The easy approach is one big vector index with a "deal id" filter on every query. It works until someone forgets the filter. We used **one physically separate collection per deal**, and on top of that a second check that refuses any query whose scope doesn't match. Invalid deal ids are rejected before the storage layer is even touched.

### Retrieve, then re-rank, then generate

Vector search is fast but rough. It finds passages that look similar, not always the ones that answer the question. So retrieval pulls a wider set, then a **cross-encoder re-ranker** reads each passage together with the question and reorders them. Keeping re-ranking as its own visible step made it easy to measure and tune separately.

Different document types also got different retrieval strategies. A financial summary and a risk memo need different evidence.

### Check the output, not just the input

After generation, a grounding validator scores the draft against the retrieved passages and checks every citation. If a citation points to a passage that doesn't exist, or the score falls below a threshold, the draft is **rejected and never saved**.

### No ungrounded fallback

If the retrieval layer is down, the system doesn't "just ask the model". It returns nothing and says why. Same with configuration: if any setting for the real model is missing, the system uses a mock instead of a half-configured client.

## Pros and cons

**Pros**

- strong guarantees against cross-client data leaks
- every saved statement traces back to a real source
- re-ranking noticeably improves which evidence reaches the model
- safe defaults in development, since real providers are opt-in

**Cons**

- more infrastructure: many collections instead of one
- the grounding threshold needs tuning per document type
- some useful drafts get rejected
- re-ranking adds latency

## What made the work hard

Picking the threshold. Too low and weak drafts get through. Too high and the system refuses almost everything. It isn't one number either: different document types behave differently.

The other challenge was cultural. People expect AI to always produce something. Explaining that "no draft, here's why" is the correct answer in confidential work took as much effort as the code.

## How to handle these scenarios

- **Multiple clients share one system.** Separate their data physically where you can, and add a software check on top.
- **Retrieval returns related but wrong passages.** Add a re-ranking step and measure it on its own.
- **The model cites sources that don't exist.** Validate every citation against what was actually retrieved.
- **Your vector store is down.** Refuse to generate. Don't fall back to the model's general knowledge.
- **Developers might hit real models by accident.** Make the mock the default and require full configuration for the real provider.

## Why this still matters

Trust in enterprise AI comes from boring guarantees: data stays where it belongs, and every claim has a source. Fluent writing is the easy part.
""".strip(),
        "tags": [
            "RAG",
            "Re-ranking",
            "Grounding",
            "Hallucination Prevention",
            "Enterprise AI",
        ],
        "categories": ["case-study", "ai", "enterprise"],
        "extra": {
            "read_time": "7 min",
            "system_area": "enterprise RAG and grounding",
            "challenge": (
                "Draft reports from confidential files without ever mixing data between clients or letting the model "
                "fill gaps with unsupported claims."
            ),
            "decision": (
                "Separate collections per client, re-rank retrieved passages, validate every citation and refuse to save "
                "anything that fails the grounding check."
            ),
            "operations": "Per-client collections · cross-encoder re-rank · citation validation · no ungrounded fallback",
            "outcome": (
                "A drafting system where every saved statement is traceable and cross-client leaks are blocked by design."
            ),
        },
        "seo_title": "Grounded RAG for confidential documents",
        "seo_description": "Building trustworthy enterprise RAG: per-client data isolation, cross-encoder re-ranking, citation validation and no ungrounded output.",
        "published_at": "2026-12-16T15:21:00Z",
    },
    {
        "type": ContentType.CASE_STUDY,
        "slug": "human-in-the-loop-multi-agent-orchestration",
        "title": "Human-in-the-loop multi-agent orchestration: when agents should stop and ask",
        "description": (
            "Lessons from building a multi-agent system as a state graph: splitting work across agents, durable checkpoints, pausing for human decisions and honest evaluation."
        ),
        "body": """
## Problem

Before each milestone of a large program, someone has to collect status from many sources, check dependencies, find gaps and decide whether the team is ready. It's slow, repetitive and easy to get wrong. It also ends in a decision someone is accountable for.

We wanted agents to do the legwork without pretending to own the decision.

One honest note before the details: in this version the agents are deterministic services, not LLM calls. That was deliberate. Orchestration problems like state, checkpoints, pauses and resuming are the same whether a node runs a rule or a model, and they're much easier to get right before adding the unpredictability of an LLM. Every node can take an LLM step later without changing the graph.

## Implementation approach

### One agent, one job

Instead of one big agent with a long prompt, the work is split across specialised agents: one ingests project data, one maps dependencies, one scores readiness, one finds gaps, one suggests recovery steps, one handles reporting and escalation, and one records lessons learned. Each owns a clear boundary, which makes it testable on its own.

### A state graph, not a chat loop

The agents run as nodes in a **state graph**. The graph defines what runs next and what data passes along. That's much easier to reason about than agents messaging each other freely.

### Checkpoint everything

Every node run writes a durable checkpoint. If the process crashes or a session is paused for days, it picks up exactly where it stopped instead of starting over.

### Pause for a human, resume on a recorded decision

Some points in the graph are marked as human decision slots. When the graph reaches one, the session is **suspended** and an escalation goes to the right person. When that person records their decision:

1. authorisation is checked first
2. the decision is saved
3. only then does the session resume

If saving the decision fails, the session stays paused. Resuming on a decision that wasn't recorded would leave no audit trail.

### Evaluate honestly

The evaluation cases have three outcomes, not two. A run that got interrupted is reported as **incomplete**, never as a pass or a fail.

## Pros and cons

**Pros**

- each agent is small enough to test and improve on its own
- checkpoints make long-running sessions reliable
- humans stay accountable for decisions that matter
- events at every step give a full audit trail

**Cons**

- more moving parts than a single agent
- human pauses make sessions slower by design
- the graph structure takes a few iterations to get right

## What made the work hard

The order of operations around the human step. The first version resumed the session and recorded the decision in the wrong order, which could leave the system running on a decision that was never saved. Small detail, big consequence.

Keeping agent boundaries clean was the other ongoing effort. It's tempting to let one agent "just also do" the next step.

## How to handle these scenarios

- **One agent prompt keeps growing.** Split it into specialised agents with clear inputs and outputs.
- **Agents talk to each other in unpredictable ways.** Put them in a state graph with explicit edges.
- **Long sessions crash halfway.** Checkpoint after every node and resume from the last one.
- **A decision needs human accountability.** Pause the graph, escalate, and resume only after the decision is authorised and saved.
- **Test runs get interrupted.** Report them as incomplete instead of guessing a result.

## Why this still matters

The best multi-agent systems know their limits. Agents gather, compare and suggest. People decide. Designing that handoff carefully is what makes the system trustworthy enough to use.
""".strip(),
        "tags": [
            "Multi-Agent Orchestration",
            "LangGraph",
            "Human-in-the-Loop",
            "Agentic AI",
            "AI Evaluation",
        ],
        "categories": ["case-study", "ai", "enterprise"],
        "extra": {
            "read_time": "7 min",
            "system_area": "multi-agent orchestration",
            "challenge": (
                "Automate the legwork of milestone readiness across many data sources while keeping humans accountable "
                "for the final decision."
            ),
            "decision": (
                "Split the work across specialised agents in a checkpointed state graph, with human decision slots that "
                "pause the session until an authorised decision is saved."
            ),
            "operations": "Specialised agents · state graph · durable checkpoints · authorised human resume · three-state evaluation",
            "outcome": (
                "A reliable multi-agent workflow with a full audit trail, where agents do the research and people make "
                "the call."
            ),
        },
        "seo_title": "Human-in-the-loop multi-agent orchestration with state graphs",
        "seo_description": "How to design multi-agent systems that pause for human decisions: specialised agents, state graphs, checkpoints and honest evaluation.",
        "published_at": "2026-10-31T16:03:00Z",
    },
    {
        "type": ContentType.CASE_STUDY,
        "slug": "scaling-genai-content-with-budgets-and-review",
        "title": "Scaling GenAI content generation with budgets, cost tracking and human review",
        "description": (
            "What it takes to generate product content at catalog scale: run budgets, tenant cost limits, brand voice templates, schema validation, review queues and stale-content refresh."
        ),
        "body": """
## Problem

This was a team build, and these are the lessons I took from it. A retailer with a large catalog needs product descriptions that are accurate, on brand and available in several languages. Writing them by hand doesn't scale. Letting a model write them unchecked is risky and can get expensive fast.

## Implementation approach

### Fixed steps, not a free-roaming agent

Each generation runs through the same graph: receive the request, fetch the product's attributes, build the prompt from a template plus the brand's voice guide, call the model, validate the result. A fixed path is easier to debug, cost and audit than an agent deciding its own steps.

### No budget, no run

Every run must have a **budget for steps, tokens and wall-clock time**, and a durable checkpoint store. Building the graph without either throws an error. That one rule removed a whole class of runaway jobs.

On top of that, each tenant has a **spending limit**. If the limit is reached, or the system can't check it, generation stops.

### Track cost on every call

Each successful model call writes an append-only cost record. When the provider doesn't return exact usage data, the cost is estimated from text length and clearly **marked as estimated**. Finance teams care a lot about the difference.

### Guard both ends

Input guardrails check what goes into the prompt. Strict schema validation checks what comes out. A response that's only partly in the right shape is rejected.

### Humans publish, not the model

Generated content goes into a **review queue**. Items are locked while someone is reviewing them, so two people never edit the same item. Only approved content gets localized and published.

### Keep content fresh

Product data changes. The system tracks when the content was generated compared with the latest attributes and schedules regeneration for stale items in nightly batches, with awareness of the commercial calendar.

## Pros and cons

**Pros**

- predictable costs per run and per tenant
- consistent brand voice through templates stored as data
- no unreviewed content reaches customers
- stale content gets refreshed automatically

**Cons**

- review becomes the bottleneck at very high volume
- estimated costs are less accurate until exact usage data is available
- more infrastructure than a simple script calling a model
- each extra language multiplies review work

## What made the work hard

Cost visibility. Early on, nobody could say what a batch actually cost. Making cost a first-class record, with honest "estimated" flags, changed the conversation with stakeholders.

Brand voice was the other challenge. A generic prompt produces generic copy. Templates plus a resolved brand voice per tenant got much closer, but still needed human editing.

## How to handle these scenarios

- **A generation job runs away.** Require step, token and time budgets before a run can even start.
- **Several clients share one platform.** Give each tenant a spending limit and stop when it can't be checked.
- **Finance asks what AI costs.** Record cost per call, and label estimates clearly.
- **Output sometimes comes back in the wrong format.** Validate against a schema and reject partial matches.
- **You're worried about publishing bad content.** Put a locked review queue between generation and publishing.
- **Product data changes after content is generated.** Track staleness and regenerate on a schedule.

## Why this still matters

At scale, GenAI is less about clever prompts and more about operations: budgets, costs, validation and review. Get those right and the content quality has room to improve. Get them wrong and the project gets shut down over the bill.
""".strip(),
        "tags": [
            "GenAI at Scale",
            "LLM Cost Control",
            "Content Generation",
            "Human Review",
            "Guardrails",
        ],
        "categories": ["case-study", "ai", "enterprise"],
        "extra": {
            "read_time": "8 min",
            "system_area": "GenAI content operations",
            "challenge": (
                "Generate accurate, on-brand product content in several languages at catalog scale without runaway costs "
                "or unreviewed output."
            ),
            "decision": (
                "Run a fixed agent graph with mandatory run budgets, tenant spending limits, per-call cost records, "
                "schema validation and a locked human review queue."
            ),
            "operations": "Run budgets · tenant cost limits · cost records · schema validation · review locks · staleness refresh",
            "outcome": (
                "Predictable, auditable content generation where costs are visible and nothing reaches customers without "
                "human approval."
            ),
        },
        "seo_title": "Scaling GenAI content with budgets, cost tracking and human review",
        "seo_description": "How to run LLM content generation at catalog scale: run budgets, tenant cost limits, schema checks, brand voice and review queues.",
        "published_at": "2026-11-22T14:37:00Z",
    },
    {
        "type": ContentType.CASE_STUDY,
        "slug": "building-an-llm-governance-layer",
        "title": "Building an LLM governance layer that fails closed",
        "description": (
            "How to use LLMs in a regulated industry: vendor-neutral providers, mandatory timeouts, strict schema validation, circuit breakers and a zero-data-retention gate."
        ),
        "body": """
## Problem

The product serves a regulated industry and handles sensitive business data. It uses LLMs to classify incoming leads and to write structured company profiles, and more services wanted to use them. I worked on this as part of a team. Without a shared approach, each team would pick its own provider, its own timeout (or none) and its own idea of what counts as a valid answer.

## Implementation approach

### Ask for structure, not prose

Neither job needs a creative essay. Lead classification needs a category and a reason. A company profile needs specific fields. So every prompt comes with a schema, and the model is asked to fill it in. That makes the output testable, and it's what makes strict validation possible later.

### One interface for every service

All services call LLMs through one shared library. It defines a single provider interface. The vendor, model, endpoint and region all come from configuration. Nothing is hard-coded, so switching providers doesn't touch product code.

### No call without a timeout

Every call must pass a timeout. There's no default that means "wait forever". Hung model calls are one of the most common causes of stuck requests in AI features, and this rule removes them.

### Partial is the same as wrong

Every response is checked against a schema. If it's malformed, if only some fields match, or if the validator itself fails or times out, the response is **rejected**. Partly valid output is the most dangerous kind, because it looks fine at a glance.

### Expect the provider to fail

Transient failures are retried, and a **circuit breaker** stops calling a provider that keeps failing, so one outage doesn't drag every service down with it.

### Make data retention a deployment gate

The provider must have a confirmed **zero-data-retention** agreement, meaning it doesn't store or train on the data sent. A governance check verifies this, and if it can't, **deployment is blocked**. Unauthenticated requests to the check are rejected.

## Pros and cons

**Pros**

- consistent safety rules across every service
- changing provider is a configuration change
- no hung calls, and outages are contained
- data retention is enforced, not just promised

**Cons**

- strict validation rejects some answers people could have used
- deployment gates can be blocked by paperwork, not just code
- a shared library needs an owner and versioning discipline

## What made the work hard

Agreeing on "fail closed" everywhere. Every rule has a moment where someone wants an exception: "just let the partial answer through", "skip the retention check for this demo". The value of the layer comes from not making those exceptions.

Testing failure paths was the other big effort. Timeouts, malformed output, validator errors and circuit-breaker states all needed tests, because they're the paths that matter most in production.

## How to handle these scenarios

- **You need the LLM to classify or extract.** Ask for a fixed structure with a schema, not free text.
- **Several teams want to use LLMs.** Give them one shared provider interface instead of letting each wire its own.
- **Requests hang on model calls.** Make timeouts mandatory, with no "unlimited" option.
- **The model sometimes returns half-valid JSON.** Treat partial matches as failures.
- **One provider outage takes down everything.** Add retries and a circuit breaker.
- **Legal asks whether the vendor keeps your data.** Verify zero data retention and block deployment if you can't.

## Why this still matters

Responsible AI is mostly plumbing. The policies only mean something when the code refuses to run without them.
""".strip(),
        "tags": [
            "LLM Governance",
            "Responsible AI",
            "Zero Data Retention",
            "Circuit Breaker",
            "Output Validation",
        ],
        "categories": ["case-study", "ai", "enterprise"],
        "extra": {
            "read_time": "6 min",
            "system_area": "LLM governance and resilience",
            "challenge": (
                "Let several services in a regulated product use LLMs without inconsistent timeouts, unvalidated output "
                "or unverified data retention."
            ),
            "decision": (
                "Route every call through a vendor-neutral library with mandatory timeouts, fail-closed schema validation, "
                "circuit breakers and a zero-data-retention deployment gate."
            ),
            "operations": "Provider abstraction · mandatory timeouts · fail-closed validation · circuit breaker · retention gate",
            "outcome": (
                "Consistent, enforceable LLM safety rules across services, with provider changes reduced to configuration."
            ),
        },
        "seo_title": "Building an LLM governance layer that fails closed",
        "seo_description": "How to use LLMs safely in regulated products: vendor-neutral providers, mandatory timeouts, schema validation, circuit breakers and zero data retention.",
        "published_at": "2026-10-04T13:52:00Z",
    },
    {
        "type": ContentType.ARTICLE,
        "slug": "heading-aware-embeddings-improve-rag-quality",
        "title": "A small RAG quality lever: embedding the heading, not just the paragraph",
        "description": (
            "Why short chunks often underperform in semantic retrieval, and how adding document and heading context improved retrieval quality in this platform."
        ),
        "body": """
## The issue

Chunking markdown into short passages is useful, but short passages lose the structural context that often explains what the text is actually about.

## What changed here

Instead of embedding only `chunk.content`, the ingestion pipeline now embeds:

- document title
- heading path
- chunk content

The stored chunk body remains unchanged for display and citation. Only the embedding input is enriched.

## Why this matters

That change improved retrieval for queries like current limitations, vector search, and session revocation because the semantic model could finally see the section title that made the paragraph meaningful.

## Lesson

Many RAG quality issues come from impoverished retrieval inputs, not from the LLM. Fix retrieval first.
""".strip(),
        "tags": ["RAG", "Embeddings", "Retrieval Quality"],
        "categories": ["article", "ai", "engineering-notes"],
        "extra": {"read_time": "5 min"},
        "seo_title": "Heading-aware embeddings for practical RAG",
        "seo_description": "Why embedding document and heading context can materially improve retrieval quality in a manual RAG pipeline.",
        "published_at": "2026-05-19",
    },
    {
        "type": ContentType.ARTICLE,
        "slug": "shipping-frontend-systems-with-clear-boundaries",
        "title": "Shipping frontend systems with clearer boundaries",
        "description": (
            "Notes on where frontend systems usually become hard to maintain, and what boundary decisions help delivery hold up over time."
        ),
        "body": """
## Good frontend systems are mostly boundary work

Most frontend pain is not caused by React itself. It is caused by muddy responsibilities between routes, components, shared utilities, backend contracts, and release ownership.

## What helps

- make shared abstractions earn their existence
- keep workflow-specific logic close to the workflow
- treat API states as first-class UI states
- use review and planning rituals to keep architecture decisions visible

## Why this matters in product teams

The goal is not elegant component trees. The goal is a codebase that can absorb change without making every delivery cycle slower than the last one.
""".strip(),
        "tags": ["Frontend Architecture", "React", "Delivery"],
        "categories": ["article", "frontend", "engineering-notes"],
        "extra": {"read_time": "4 min"},
        "seo_title": "Shipping frontend systems with clearer boundaries",
        "seo_description": "Practical notes on boundary decisions that make frontend systems easier to ship and maintain.",
        "published_at": "2026-05-19",
    },
    {
        "type": ContentType.ARTICLE,
        "slug": "when-ai-belongs-in-product-workflows",
        "title": "When AI belongs in product workflows, and when it does not",
        "description": (
            "A practical view of AI integration from a product engineering perspective: useful where it improves navigation, summarization, or retrieval, and harmful when it weakens trust."
        ),
        "body": """
## The wrong way to add AI

Adding a chatbot to a product without clear boundaries usually produces noise, false confidence, and brittle UX.

## The more useful pattern

AI works better when it has a specific job:

- summarize a body of content
- retrieve relevant information faster
- explain a system using grounded sources
- reduce friction in an otherwise structured workflow

## The engineering constraint

The real job is not to call a model. It is to decide what the system may say, what it must cite, and where it should fail safely instead of improvising.
""".strip(),
        "tags": ["AI Integration", "Product Engineering", "RAG"],
        "categories": ["article", "ai", "product"],
        "extra": {"read_time": "5 min"},
        "seo_title": "When AI belongs in product workflows",
        "seo_description": "A practical engineering view on where AI product features genuinely help and where they erode trust.",
        "published_at": "2026-05-19",
    },
    {
        "type": ContentType.ARCHITECTURE_NOTE,
        "slug": "manual-rag-over-general-frameworks",
        "title": "Manual RAG over general-purpose frameworks",
        "description": (
            "A short architecture note on why this platform uses a small direct RAG implementation instead of reaching for a heavier orchestration layer."
        ),
        "body": """
## Decision

Use a direct retrieval pipeline built from FastAPI, pgvector, explicit prompts, and small provider abstractions.

## Why

- the system behavior stays easy to inspect
- retrieval bugs are easier to diagnose
- the code path from query to embedding to retrieval to generation stays short

## What is deferred

- agents
- memory
- orchestration frameworks
- multi-stage retrieval pipelines

Those tools may become useful later, but they are not necessary to make this platform credible today.
""".strip(),
        "tags": ["Architecture", "RAG", "FastAPI"],
        "categories": ["architecture-note", "ai"],
        "extra": {"read_time": "4 min"},
        "seo_title": "Manual RAG over general-purpose frameworks",
        "seo_description": "Architecture note on choosing a direct, inspectable RAG pipeline over heavier orchestration frameworks.",
        "published_at": "2026-05-19",
    },
    {
        "type": ContentType.EXPERIMENT,
        "slug": "retrieval-tuning-notes",
        "title": "Retrieval tuning notes: chunk context, thresholds, and recall",
        "description": (
            "Short experiment notes from improving retrieval quality in the portfolio assistant by enriching embeddings and adjusting recall thresholds."
        ),
        "body": """
## Change log

1. Enriched embedding input with document title and heading path
2. Lowered minimum similarity threshold
3. Increased top-k retrieval window

## Observed result

Queries about current limitations and architecture sections began retrieving the correct document more consistently instead of only broader summaries.

## Next experiments

- compare retrieval before and after reranking
- add a lightweight evaluation set for known questions
- track source coverage per answer
""".strip(),
        "tags": ["Experiment", "Retrieval", "pgvector"],
        "categories": ["experiment", "ai"],
        "extra": {"read_time": "3 min"},
        "seo_title": "Retrieval tuning notes",
        "seo_description": "Experiment notes from tuning retrieval quality in the portfolio assistant.",
        "published_at": "2026-05-19",
    },
]

STALE_ITEMS = [
    (ContentType.PROJECT, "platform-infrastructure-rewrite"),
    (ContentType.CASE_STUDY, "monorepo-scaling"),
    (ContentType.CASE_STUDY, "testing-case-study"),
    (ContentType.ARTICLE, "retrieval-ready-content"),
]


def _upsert_fields(item: dict) -> dict:
    return {
        **item,
        "locale": "en",
        "status": PublishingStatus.PUBLISHED,
        "body": item.get("body"),
        "seo_title": item.get("seo_title"),
        "seo_description": item.get("seo_description"),
        "canonical_url": item.get("canonical_url"),
        "ai_indexable": item.get("ai_indexable", True),
        "published_at": item.get("published_at", "2026-05-19"),
    }


async def upsert_item(session, item: dict) -> None:
    exists = await session.scalar(
        select(ContentItem).where(
            ContentItem.type == item["type"],
            ContentItem.locale == "en",
            ContentItem.slug == item["slug"],
        )
    )

    fields = _upsert_fields(item)
    if exists:
        for key, value in fields.items():
            setattr(exists, key, value)
        return

    session.add(ContentItem(**fields))


async def seed() -> None:
    async with AsyncSessionLocal() as session:
        for content_type, slug in STALE_ITEMS:
            await session.execute(
                delete(ContentItem).where(
                    ContentItem.type == content_type,
                    ContentItem.locale == "en",
                    ContentItem.slug == slug,
                )
            )

        for item in SEED_ITEMS:
            await upsert_item(session, item)

        await session.commit()


if __name__ == "__main__":
    asyncio.run(seed())
