# System Architecture: The 6 Markdown Blueprints (`/docs` Root Architecture)

**Concept:** The 6 Markdown Blueprint Lock
---

## Overview

Before writing a single line of production code or prompting AI coding assistants, establishing a solid documentation architecture ensures alignment, clarity, and scalability. 

The **`/docs` Root Architecture** acts as the central "single source of truth" for a software project. By locking down six core Markdown (`.md`) blueprints inside a root `/docs` directory, developers and AI agents can maintain strict context across the entire development lifecycle.

---

## Directory Structure

```text
project-root/
└── docs/
    ├── PRD.md        # 01. Product Requirements Document
    ├── AppFlow.md    # 02. Application & User Flow
    ├── UI_Spec.md    # 03. User Interface Specifications
    ├── TRD.md        # 04. Technical Requirements Document
    ├── Schema.md     # 05. Database & Data Models
    └── Plan.md       # 06. Execution & Implementation Plan
```

---

## The 6 Core Blueprints

### `#01` `PRD.md` — Product Requirements Document
* **Purpose:** Defines *what* you are building and *why*.
* **Key Contents:**
  * Problem statement and project vision.
  * Target audience and user personas.
  * Core features (MVP) vs. nice-to-have features.
  * Success metrics and business goals.

### `#02` `AppFlow.md` — Application & User Flow
* **Purpose:** Maps out *how* users navigate through the system.
* **Key Contents:**
  * Step-by-step user journeys (onboarding, authentication, core actions).
  * Screen-to-screen transitions and navigation logic.
  * Edge cases, error states, and empty states.

### `#03` `UI_Spec.md` — User Interface Specifications
* **Purpose:** Establishes the visual and interactive design rules.
* **Key Contents:**
  * Design system tokens (color palettes, typography, spacing).
  * Component states (hover, active, disabled, loading).
  * Responsive layout breakpoints and accessibility standards.

### `#04` `TRD.md` — Technical Requirements Document
* **Purpose:** Outlines *how* the system will be engineered under the hood.
* **Key Contents:**
  * Tech stack selection (frontend, backend, hosting, third-party services).
  * System architecture diagrams and API specifications.
  * Security protocols, authentication methods, and performance benchmarks.

### `#05` `Schema.md` — Database & Data Schema
* **Purpose:** Defines the structure and relationships of your data.
* **Key Contents:**
  * Database tables, collections, and fields (with data types).
  * Primary/foreign keys and entity relationships (1:1, 1:N, N:M).
  * Indexing strategies, validation rules, and data security policies (e.g., RLS).

### `#06` `Plan.md` — Implementation & Execution Plan
* **Purpose:** Breaks the entire project down into actionable development phases.
* **Key Contents:**
  * Milestone breakdown and sprint schedules.
  * Task checklists ordered by dependency.
  * Testing, deployment, and post-launch maintenance steps.

---

## Why Use This Architecture?

1. **Eliminates Scope Creep:** Locking down the requirements first keeps development focused.
2. **AI-Ready Context:** Feeding these structured `.md` files to AI coding tools (like Cursor, Windsurf, or Gemini) drastically reduces hallucinations and improves code accuracy.
3. **Seamless Collaboration:** Any developer joining the project can understand the entire system just by reading the `/docs` folder.