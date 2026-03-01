---
tags: [project, insightpulse, analysis, skills, mcp]
created: 2026-01-22
status: active
source: insightpulse-odoo
---

# InsightPulse Odoo Skills Deep Dive

> **Summary**: A detailed analysis of the "Skills" ecosystem within the [InsightPulse Odoo](https://github.com/jgtolentino/insightpulse-odoo) project. This project treats "AI Skills" as first-class citizens, split into **Documentation Skills** (Cognitive/System Prompts) and **Executable Skills** (MCP Tools/Code).

## 1. Skill Architecture Overview

InsightPulse distinguishes between *knowing* (Documentation) and *doing* (Execution).

| Skill Type | Description | Implementation | Examples |
|:--- |:--- |:--- |:--- |
| **Documentation Skills** | Defines the AI's persona, knowledge base, and evaluation criteria. Essentially complex "System Prompts". | Markdown (`SKILL.md`) | `repo-architect-ai-engineer`, `testing-expert` |
| **Executable Skills** | Tools that the AI can call to perform actions. Implemented via the Model Context Protocol (MCP). | Python Code + MCP Server | `odoo-developer-agent`, `drawio-adapter` |
| **Integration Skills** | Connectors to external systems. | MCP + External API | `sap-process-intelligence` |

---

## 2. Documentation Skills (The "Brain")

These skills are located in `skills/core/`. They are structured Markdown files that "program" the AI's behavior by defining competencies, evaluation metrics, and output formats.

### 2.1 `repo-architect-ai-engineer` (Repository Architect)
*   **Purpose**: Design enterprise-grade Odoo repository structures (Monorepo vs. Polyrepo).
*   **Key Competencies**:
    *   **Architecture**: Monorepo patterns (Nx/TurboRepo), Microservices.
    *   **AI/LLM Engineering**: RAG pipeline design, Prompt Engineering, LLMOps.
    *   **DevOps**: CI/CD pipeline design.
*   **Use Case**: When a user asks "How should I structure this new module?", the AI loads this skill to answer like an expert architect.

### 2.2 `testing-expert` (QA Lead)
*   **Purpose**: Design comprehensive testing strategies.
*   **Key Competencies**:
    *   **Test Pyramid**: Unit (Base), Integration (Middle), E2E (Top).
    *   **Performance**: Benchmarking and Load Testing strategies.
*   **Code Examples**: Includes Python snippets for `pytest` fixtures, coverage reporting, and performance assertion.

### 2.3 `validation-expert` (Compliance Officer)
*   **Purpose**: Ensure the repository meets strict quality and structure standards.
*   **Key Competencies**:
    *   **Structure Validation**: Checking for required directories/files.
    *   **Health Scoring**: Calculating a "Health Score" (0-100) for the repo based on metrics.
    *   **Automated Reporting**: Generating JSON health reports.

### 2.4 `automation-devops-expert` (DevOps Engineer)
*   **Purpose**: Implement CI/CD and Infrastructure as Code (IaC).
*   **Key Competencies**:
    *   **GitHub Actions**: Workflow design for automated testing/deployment.
    *   **IaC**: Terraform and Ansible scripts for DigitalOcean deployment.
    *   **Auto-Healing**: Scripts to restart services upon failure.

---

## 3. Executable Skills / MCP Tools (The "Hands")

The core power of this project lies in its **MCP Servers**, particularly the `odoo-developer-agent` (`agents/mcp-servers/odoo-developer-agent/`). This server exposes powerful tools to the AI.

### 3.1 `odoo-developer-agent` (The Core Engine)

This MCP server (`server.py`) exposes the following tools:

#### A. `generate_odoo_module` (**The Killer Feature**)
*   **Function**: Generates a *complete*, production-ready Odoo module from a natural language description.
*   **Mechanism**:
    1.  Uses `anthropic` client to call Claude model.
    2.  Uses RAG (`knowledge/rag_client.py`) to fetch Odoo context.
    3.  **Iteratively generates**:
        *   `__manifest__.py` (Manifest)
        *   `models/*.py` (Python Models with fields/methods)
        *   `views/*.xml` (Form/Tree/Search views)
        *   `security/ir.model.access.csv` (Access Rights)
        *   `tests/*.py` (Unit Tests)
        *   `README.rst` (OCA-compliant documentation)
*   **Code Reference**: `tools/module_generator.py`

#### B. `debug_odoo_error`
*   **Function**: Analyzes Odoo traceback logs and attempts to *auto-fix* the code.
*   **Mechanism**: Parses the stack trace, identifies the module/file, and uses LLM to propose and apply a patch.

#### C. `optimize_odoo_code`
*   **Function**: Optimizes existing Python code.
*   **Targets**: N+1 query problems, inefficient loops, missing SQL constraints.

#### D. `review_code_changes`
*   **Function**: Automated Code Reviewer.
*   **Checks**: OCA compliance, security vulnerabilities (SQLi/XSS), performance antipatterns.

#### E. `search_odoo_knowledge`
*   **Function**: RAG-based search over Odoo 18 documentation and OCA best practices.

### 3.2 Integration Skills

#### `drawio-adapter`
*   **Location**: `skills/integrations/drawio-adapter/`
*   **Function**: Generates `.drawio` diagram files from text descriptions or process graphs.
*   **Use Case**: Visualizing process mining results or architecture diagrams.

#### `sap-process-intelligence`
*   **Location**: `skills/integrations/sap-process-intelligence/`
*   **Function**: Connects to SAP S/4HANA via OData/BAPI to extract event logs for Process Mining.

---

## 4. Key Takeaways for 2026 AI OS

1.  **"Skill" as a Standard Unit**: We should adopt the `SKILL.md` format for our own tools. It creates a standardized way to "install" new capabilities into an AI agent.
2.  **MCP is the Future of Tooling**: Instead of writing standalone Python scripts, wrapping them in an MCP Server makes them universally accessible to Claude Desktop, IDEs, and other Agents.
3.  **Generative Workflows**: The `generate_odoo_module` tool proves that we can build "Generators" for our own domain (e.g., "Generate a new generic Skill structure") by combining LLM + RAG + File I/O.

---
*Created by Gemini Analysis on 2026-01-22*
