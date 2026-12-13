# Forward Deployed Engineer (FDE): the role, the roadmap and the interview

[← Back to README](../README.md)

This page is the hub for moving from a Java/Spring backend role to a Forward Deployed Engineer (FDE) role at an enterprise-software company.
It explains what the job is and who pays for it. It maps every topic on the roadmap.sh FDE roadmap to a section of this guide, and works through each FDE interview round with full sample answers.
It ends with a resume makeover, two portfolio projects and a 6-week plan.

**Related pages:** [Python for Java engineers](python-for-java-engineers.md), [Data engineering](data-engineering.md), [Enterprise integration](enterprise-integration.md), [Customer skills for FDEs](fde-customer-skills.md), [AI and LLM basics](ai-llm-basics.md), [RAG](ai-rag.md), [Inference and training](ai-inference-training.md), [AI coding assistants](ai-coding-assistants.md).

**A rule for this page:** pay numbers and interview loops are **reported** by other people. They are labelled with their source. Check the company's own page before you rely on them.

**Contents**

- [What a Forward Deployed Engineer is](#what-a-forward-deployed-engineer-is)
- [Where the role came from](#where-the-role-came-from)
- [The Delta](#the-delta)
- [What an FDE does: audit, evals, deploy](#what-an-fde-does-audit-evals-deploy)
- [FDE vs software engineer vs solutions architect vs sales engineer](#fde-vs-software-engineer-vs-solutions-architect-vs-sales-engineer)
- [The three kinds of FDE jobs](#the-three-kinds-of-fde-jobs)
- [Who hires FDEs and what they pay](#who-hires-fdes-and-what-they-pay)
- [Is the FDE role right for you](#is-the-fde-role-right-for-you)
- [The roadmap.sh FDE roadmap, mapped to this guide](#the-roadmapsh-fde-roadmap-mapped-to-this-guide)
- [What a Java and Spring engineer already has, and what is missing](#what-a-java-and-spring-engineer-already-has-and-what-is-missing)
- [AI skills through an FDE lens](#ai-skills-through-an-fde-lens)
- [Customer skills in short](#customer-skills-in-short)
- [The FDE interview loop](#the-fde-interview-loop)
- [The decomposition round](#the-decomposition-round)
- [Customer-framed system design](#customer-framed-system-design)
- [Client simulation round](#client-simulation-round)
- [The take-home assignment](#the-take-home-assignment)
- [Behavioral questions for FDEs](#behavioral-questions-for-fdes)
- [Your resume for FDE roles](#your-resume-for-fde-roles)
- [Two portfolio projects](#two-portfolio-projects)
- [Finding and applying for FDE jobs](#finding-and-applying-for-fde-jobs)
- [Questions to ask an FDE interviewer](#questions-to-ask-an-fde-interviewer)
- [6-week FDE plan](#6-week-fde-plan)
- [Interview questions](#interview-questions)
- [Sources](#sources)

---

## What a Forward Deployed Engineer is

**In one line:** A Forward Deployed Engineer is a software engineer who works inside a customer's environment to build, deploy and keep running the systems (today, mostly AI systems) that make the product useful for that customer.

**Story:** A wedding caterer.
- The caterer has a standard menu and a central kitchen. That is the product.
- Every wedding is different. One family wants Jain food, another has 800 guests in a hall with one power socket.
- The caterer sends a senior cook to the venue a few days early. The cook sees the hall, talks to the family, adjusts the menu and sets up a field kitchen.
- On the wedding day the cook runs that kitchen and fixes whatever breaks.
- After the wedding, the cook tells the head office: "Every hall now asks for a live dosa counter. Put it on the menu."
- That cook is the FDE. Half engineer, half consultant, full owner of the result.

**Why an FDE needs it:** You must be able to explain the role in one minute. The first round with a recruiter or hiring manager often starts with "What do you think this job is?" A vague answer ("it is like solutions engineering") is a red flag.

**How it works:**
- **Where you work:** inside the customer's world. Their Slack, their stand-ups, their cloud account, their codebase, sometimes their office. Travel at Palantir is reported at 25–50% (Teki guide, 2026); the Aced guide reports that AI-lab FDEs are usually hybrid with some customer visits.
- **What you build:** production code, not slides. Data pipelines, integrations with old systems, custom backend services, RAG systems, agents and internal tools (reported by the Aced guide, 2026), plus the eval suites that prove they work.
- **What you own:** the outcome. "The claims team now closes 30% more tickets per day", not "I merged 40 PRs".
- **Who you talk to:** everyone from an analyst to the CTO. On Monday you debug a SAML login with their IT team; on Tuesday you explain token costs to a VP.
- **What you feed back:** patterns you see at many customers go back to the product team, so the next customer needs less custom work.
- **What you do not have:** a sales quota. FDEs work after the sale. An analysis of 1,000 FDE job postings, cited by the Aced guide, reports that 0% had a sales quota.

| Part of the job | Share of a typical week (rough, varies a lot) |
|---|---|
| Writing and shipping code in the customer's environment | 50–60% |
| Customer meetings: discovery, demos, status, UAT | 20–30% |
| Debugging production issues and data problems | 10–20% |
| Writing docs, runbooks, feedback for the product team | 5–10% |

The split above is a reasonable picture from the sources, not a measured number. Ask each company about its own split.

**Diagram:**

```mermaid
flowchart LR
    P["Product: works for most customers"] --> G{"Gap for this customer?"}
    G -->|"yes"| F["FDE builds the missing piece inside the customer's environment"]
    F --> V["Customer gets value"]
    F --> L["FDE tells product team what repeats"]
    L --> P
    G -->|"no"| V
```

**Worked example:** a one-minute answer to "What is an FDE?"

> "An FDE is a software engineer who sits with the customer and makes the product actually work in their world. That means connecting it to their old systems and data, building the AI pieces like RAG or agents, measuring whether they work with evals, and taking them to production. The FDE owns the outcome, not just the code. And the FDE brings back what they learn, so the product needs less custom work next time."

**Common mistakes:**
- Calling it "a sales role with some coding". FDEs write production code and have no quota.
- Calling it "a normal SWE role at a client". The customer talking, the ambiguity and the ownership are the job, not side effects.
- Only talking about AI. Most of the hard work is data and integration, not the model.

| Good | Bad |
|---|---|
| "I own the outcome at the customer, and I ship production code to get there" | "I help sales close deals" |
| "Most of the work is data, integration and trust" | "I write prompts all day" |

**Practice task:** Write your own one-minute FDE definition. Say it out loud three times, recording yourself.

**Done when:** it is under 60 seconds, it mentions production code, the customer's environment, ownership of outcomes and the feedback loop to product, and it has no buzzwords.

**Learn more:** [roadmap.sh: Forward Deployed Engineer](https://roadmap.sh/forward-deployed-engineer), [Wikipedia: Forward Deployed Engineer](https://en.wikipedia.org/wiki/Forward_Deployed_Engineer).

**Say this in the interview:**

> "To me, an FDE is the engineer who makes the product work for one real customer, and then makes it easier for the next one. I would sit with their team, learn how they actually work, connect the product to their data and old systems, and ship code into their environment. I measure success by what changes for their business, like hours saved or errors avoided. And I bring the patterns back to our product team so the custom part keeps getting smaller."

**They may ask next:**
- **Is it a pre-sales role?** No. It is mostly post-sale. Solutions architects and sales engineers do most of the pre-sale work.
- **How much do you code?** Most of the week. But the code only matters if the customer adopts it.
- **What is the hardest part?** Usually data and integration with legacy systems, and earning trust from skeptics. Not the model.

---

## Where the role came from

**In one line:** The role started at Palantir, where engineers embedded with government and business customers to make the software fit their real work. In 2025–2026 AI companies and the big clouds copied the model.

**Story:** A railway booking counter.
- Head office designs one booking system for the whole country.
- But the clerk at a small junction knows that farmers come at 5 AM, that the printer jams in the rain, and that half the people speak only the local language.
- Someone has to stand at that counter, watch, and change the system so it works there.
- Palantir decided to send engineers to the counter. That idea is the FDE.

**Why an FDE needs it:** Interviewers at Palantir, OpenAI and Anthropic like candidates who understand why the role exists. Knowing the history helps you answer "Why FDE, and why now?".

**How it works:** the timeline, with sources.

| When | What happened | Source |
|---|---|---|
| By 2009 | Palantir used the "forward deployed" title. The term comes from US military jargon (troops "forward deployed" near the front) | Wikipedia |
| Early years | Palantir called these engineers **Deltas**. Engineers embedded with clients, sometimes on military bases, and shipped code overnight based on feedback from the field that same day | roadmap.sh, Teki guide |
| At one point | Palantir's FDEs reportedly outnumbered its regular software engineers | Teki guide |
| Today at Palantir | Titles reported as **Forward Deployed Software Engineer (FDSE)** and **Deployment Strategist** | Aced guide |
| 2025–2026 | OpenAI, Anthropic and many AI startups built FDE teams to get AI into large enterprises | roadmap.sh, Aced guide |
| 2026 | AWS, Microsoft, Google, OpenAI and Anthropic announced new divisions built around forward deployed engineering (for example, AWS in June 2026 and Microsoft in July 2026, as reported by CNBC) | Wikipedia |
| 2026 | The venture firm a16z, quoted on Wikipedia, called the title "title arbitrage": a way to make roles once called solutions engineer or integration engineer sound more important | Wikipedia |

- **Why AI made it popular again:** a model that scores well on a benchmark still fails on one company's messy data, odd workflows and strict security rules. Someone has to close that gap on site. That gap is called the Delta (next section).
- **What "title arbitrage" means for you:** some jobs called "FDE" are really pre-sales or support jobs. Read the job description. Ask who owns production code (see [Questions to ask an FDE interviewer](#questions-to-ask-an-fde-interviewer)).

**Diagram:**

```mermaid
flowchart LR
    A["2009: Palantir forward deployed engineers, called Deltas"] --> B["2010s: embedded teams in government and industry"]
    B --> C["2025: AI labs and startups hire FDEs"]
    C --> D["2026: AWS, Microsoft, Google announce FDE divisions"]
```

**Common mistakes:**
- Saying "OpenAI invented the FDE role". It came from Palantir.
- Treating every "FDE" job title as the same job. Check what the team actually does.

**Practice task:** Find two current FDE job posts from two different companies. Write down, for each: who owns production code, what share is customer-facing, and whether there is a quota.

**Done when:** you can say in two sentences how the two jobs differ.

**Learn more:** [Wikipedia: Forward Deployed Engineer](https://en.wikipedia.org/wiki/Forward_Deployed_Engineer), [roadmap.sh: Introduction](https://roadmap.sh/forward-deployed-engineer).

**Say this in the interview:**

> "The role started at Palantir, where engineers called Deltas worked inside client sites and shipped fixes based on what they saw that day. AI brought it back, because a strong model still fails on one company's messy data and rules unless someone closes that gap on site. That is why AI labs and now the big clouds are building FDE teams. I like this model because it puts the engineer next to the real problem."

**They may ask next:**
- **Why did the role grow again in 2025–2026?** Because enterprise AI adoption stalls at the last mile: data, integration, security and trust. FDEs fix the last mile.
- **What is a Deployment Strategist at Palantir?** The Aced guide only names the two titles. Third-party guides (for example, Paraform) report the Deployment Strategist as the more customer- and adoption-focused partner to the FDSE, and the FDSE as the more technical one. Check Palantir's own job posts for the exact duties.

---

## The Delta

**In one line:** The Delta is the gap between what the product does out of the box and what this one customer actually needs. Palantir also used "Delta" as the name of the engineer who closes that gap.

**Story:** A ready-made kurta.
- The shop sells a good kurta in size L. That is the product.
- Your uncle is size L, but his arms are longer and he wants a pocket for his phone.
- The tailor measures him, adds two inches to the sleeves and stitches a pocket.
- The sleeves and the pocket are the Delta. The tailor is the Delta engineer.
- A good tailor also tells the shop: "Half my customers want a phone pocket." Next season the pocket is standard, and the Delta shrinks.

**Why an FDE needs it:** In interviews you may be asked straight out: "Here is a customer scenario. What is the Delta?" (roadmap.sh). On the job, naming the Delta early is how you avoid building the wrong thing.

**How it works:** the Delta has a few common types. Name the type, then size it.

| Type of Delta | Example | Who usually fixes it |
|---|---|---|
| **Data** | Their customer records live in three systems with different ids | FDE: pipeline + entity matching |
| **Integration** | Their ERP has no API, only a nightly CSV on SFTP | FDE: connector, sync job |
| **Workflow** | Approvals go through email and a manager's Excel sheet | FDE + customer: fit the tool into that flow |
| **Security and compliance** | Data cannot leave their VPC; HIPAA applies | FDE + their security team |
| **Domain logic** | Their refund rule depends on contract type and region | FDE: rules, prompts, evals |
| **Trust and adoption** | Analysts do not believe the AI's answers | FDE: evals, demos, training, a skeptic on your side |
| **Product gap** | The product cannot do X for anyone | Product team. FDE writes the feedback |

- **Size the Delta:** small (config), medium (a connector or pipeline), large (a new feature). Large Deltas that repeat across customers belong in the product.
- **Find it by watching, not only asking:** people describe their process one way and do it another way. See [Finding the Delta](fde-customer-skills.md#finding-the-delta) and [Requirements gathering](fde-customer-skills.md#requirements-gathering).

**Diagram:**

```mermaid
flowchart TD
    N["What the customer needs"] --> D["The Delta"]
    O["What the product does out of the box"] --> D
    D --> C{"Seen at 3 or more customers?"}
    C -->|"yes"| PR["Feed back to product team"]
    C -->|"no"| FD["FDE builds it for this customer, reusable if possible"]
```

**Worked example:** a short "Delta note" for a fictional customer, Northwind Logistics.

```text
Customer: Northwind Logistics. Product: our claims-handling AI assistant.
Goal they told us: "answer late-delivery claims automatically".

Out of the box: reads a claim email, looks up the shipment in our standard
  TMS connector, drafts a reply.
What they need, and the Delta:
  1. Data: shipments are in an Oracle TMS from 2011, no API.           -> nightly CDC to Postgres (medium)
  2. Domain: credit % depends on 14 contract types in a PDF.          -> rules table + eval cases (medium)
  3. Workflow: every credit above 50,000 INR needs a manager approval -> approval step in their ServiceNow (small)
  4. Trust: claims leads think AI "makes up numbers".                  -> golden set from 300 past claims, weekly score (medium)
Product feedback: item 3 (approval step) was also needed at 2 earlier customers.
```

**Common mistakes:**
- Assuming the Delta is the AI model. Usually it is data, integration or trust.
- Building every Delta as custom code. Look for config, or for a reusable connector.
- Forgetting to send the repeating Deltas to the product team.

| Good | Bad |
|---|---|
| "The Delta is in data and approvals. The model is fine" | "We need a bigger model" |
| Sizes each Delta and says who fixes it | One long list with no owner |

**Practice task:** Take a product you know well (for example, your company's main service). Pick an imagined big customer. Write a Delta note like the one above with 4 items.

**Done when:** each item has a type, a size and an owner, and at least one is marked as product feedback.

**Learn more:** [roadmap.sh: The Delta](https://roadmap.sh/forward-deployed-engineer), [Finding the Delta](fde-customer-skills.md#finding-the-delta).

**Say this in the interview:**

> "The Delta is the gap between what our product does out of the box and what this customer needs. I find it by watching how people really work, not only by reading the requirements. I sort it into data, integration, workflow, security, domain logic and trust, and I size each piece. Then I close the small and medium gaps myself, and if a gap shows up at three customers, I push it into the product."

**They may ask next:**
- **How do you find the Delta fast?** Sit with the people who do the work for a day, look at the real data, and ask "show me the last time this went wrong".
- **What if the Delta is too big?** Say so early. Offer a smaller first scope and a written option memo. See [Presenting options](fde-customer-skills.md#presenting-options).

---

## What an FDE does: audit, evals, deploy

**In one line:** An FDE engagement has three phases: **audit** (find where AI can help), **evals** (prove it works the way a skilled human would), and **deploy** (ship it, starting with the smallest unit of autonomy).

**Story:** A new cook in a kirana-cum-tiffin shop.
- **Audit:** for a week the cook watches. Which dishes sell out, which go to waste, where the queue gets stuck.
- **Evals:** before changing the menu, the cook makes the new dal for ten regular customers and asks them to rate it against the old one.
- **Deploy:** first the new dal goes on the menu only on Mondays. Only when people like it does it become daily. Only later does the cook change the whole thali.

**Why an FDE needs it:** This is the roadmap.sh definition of the job, and interviewers use the same words. If you are asked "Walk me through how you would run an engagement", these three phases are your skeleton.

**How it works:**

| Phase | What you do | What you produce | Common trap |
|---|---|---|---|
| **Audit** | Embed with teams, map workflows, find bottlenecks, decide where AI helps and where it does **not** | Workflow map, Delta note, ranked use cases with value and risk | Falling in love with the first use case |
| **Evals** | Build a golden dataset from real cases, label ideal outputs, grade every step a skilled human would take | Eval suite, baseline score of the current process, target score | Only checking "does the final answer look right" |
| **Deploy** | Ship the smallest useful piece, measure, then add autonomy step by step | Running system, runbook, dashboard, adoption numbers | Going straight to a fully autonomous agent |

**The autonomy ladder** (start at the bottom and climb only when evals and users say yes):

| Level | The AI... | Example at a bank |
|---|---|---|
| 0 | Does nothing. Humans work as today. You only log data | Record which alerts analysts close and why |
| 1 | **Suggests** in a side panel. Human does the work | "These 3 past cases look similar" |
| 2 | **Drafts**. Human edits and sends | Drafts the case summary |
| 3 | **Acts with approval**. Human clicks approve | Proposes "close as false positive"; analyst approves |
| 4 | **Acts alone on low-risk cases**, human reviews a sample | Auto-closes alerts under 5,000 INR with a known pattern; 5% audited |
| 5 | Acts alone widely | Rare in regulated industries |

**Diagram:**

```mermaid
flowchart LR
    A["Audit: watch, map, rank use cases"] --> E["Evals: golden set and step grading"]
    E --> D1["Deploy level 1: suggest"]
    D1 --> D2["Level 2: draft"]
    D2 --> D3["Level 3: act with approval"]
    D3 --> D4["Level 4: act alone on low risk"]
    D1 -.->|"evals and user feedback"| E
    D3 -.->|"evals and user feedback"| E
```

**Worked example:** a 6-week engagement plan for Sahyadri Bank's fraud-alert team (fictional).

```text
Week 1  AUDIT   Sit with 4 analysts. Time each step of an alert. Finding: 40% of time is
                copying data from 3 screens into a case note.
Week 2  AUDIT   Rank use cases. #1 auto-draft the case note (high value, low risk).
                #2 suggest close/escalate (high value, medium risk). Not doing: auto-block cards.
Week 2  EVALS   Golden set: 250 past alerts with the final case note an expert wrote.
                Grade 4 steps: right customer pulled, right transactions, right rule cited, right summary.
Week 3  EVALS   Baseline: today a note takes 11 minutes. Target: draft accepted with small edits in 80% of cases.
Week 4  DEPLOY  Level 2 (draft) for 4 analysts. Log every edit.
Week 5  DEPLOY  Fix top 3 failure types from logs. Re-run evals. 86% accepted.
Week 6  DEPLOY  Roll out to 25 analysts. Start level 1 for close/escalate suggestions.
```

**Common mistakes:**
- Skipping the audit because "the customer already told us what they want".
- Evals that only grade the final answer, so you cannot see **where** the agent went wrong.
- Starting at autonomy level 4 to impress the customer. One bad automated action can end the engagement.

| Good | Bad |
|---|---|
| "We start with drafts, and add actions after evals pass" | "The agent will handle alerts end to end from day one" |
| Baseline the current human process first | Only measure the AI |

**Practice task:** Pick a process at your current job (for example, triaging production alerts). Write the audit findings, a 5-step eval rubric and an autonomy ladder from level 0 to 4.

**Done when:** each ladder step has a clear "move up when..." rule tied to an eval score or user number.

**Learn more:** [roadmap.sh: Roles and Responsibilities](https://roadmap.sh/forward-deployed-engineer), [Evaluating LLM features](ai-llm-basics.md#evaluating-llm-features-evals), [Limits and human in the loop](ai-llm-basics.md#limits-and-human-in-the-loop).

**Say this in the interview:**

> "I run an engagement in three phases. In the audit I sit with the teams, time the real workflow and rank use cases by value and risk, including where AI should not be used. In evals I build a golden set from their real cases and grade each step a skilled person would take, and I baseline the current human process. Then I deploy the smallest unit of autonomy, usually suggestions or drafts, and only add actions when the evals and the users say it is ready."

**They may ask next:**
- **What if the customer wants full automation now?** Show the risk of one wrong action, offer level 3 (act with approval) with a date to revisit, and tie the next step to an eval score.
- **How long is each phase?** It varies. Often 1–2 weeks of audit, evals built in parallel, and the first deploy in weeks, not months.

---

## FDE vs software engineer vs solutions architect vs sales engineer

**In one line:** The FDE is the only one of these four who owns production code **inside the customer's environment**, works deeply with the customer, works mostly after the sale, and has no sales quota.

**Story:** Building a house.
- The **software engineer** works at the cement factory. Great cement, never meets the family.
- The **sales engineer** is at the showroom. Shows the cement, answers questions, helps close the sale.
- The **solutions architect** draws the plan for the buyer and maybe builds one sample wall.
- The **FDE** goes to the site and builds the house with the family living next door, then fixes the leak in the monsoon.

**Why an FDE needs it:** "How is this different from a solutions architect?" is asked in almost every recruiter screen. A clear table answer shows you know what you are signing up for.

**How it works:** comparison reported by the Aced guide (2026).

| Role | Owns production code? | Customer-facing? | Pre- or post-sale? | Sales quota? |
|---|---|---|---|---|
| Software engineer | Yes | Rarely | n/a | No |
| Solutions architect | Sometimes, proof-of-concept only | Yes | Pre-sale | Often |
| Sales engineer | No | Yes | Pre-sale | Yes |
| **FDE** | **Yes, in the customer's environment** | **Yes, deeply** | **Post-sale** | **No** |

More differences that come up in interviews:

| | Software engineer | FDE |
|---|---|---|
| Who sets the problem | Product manager, with a ticket | Often you, from a vague customer goal |
| Codebase | One you know well | Theirs and yours, often new each quarter |
| Success | Feature shipped, metrics on your service | Customer outcome and adoption |
| Environment | Your cloud, your CI | Their VPC, their IAM, their change board |
| Tech breadth | Deep in one stack | Wide: Python, SQL, data, cloud, auth, AI, a bit of frontend |
| Hard days | A hard bug | A hard bug **and** an upset VP on the same day |

**Diagram:**

```mermaid
flowchart LR
    S["Sales engineer: pre-sale demos"] --> SA["Solutions architect: pre-sale design, PoC"]
    SA --> F["FDE: post-sale build and run in customer env"]
    F --> SW["Software engineer: core product"]
    F -.->|"feedback"| SW
```

**Common mistakes:**
- Saying "FDE is a solutions architect who codes more". The ownership after the sale is the real difference.
- Hiding that you like customer work. This role needs you to enjoy it.

**Practice task:** Explain the table above to a non-engineer friend in 90 seconds.

**Done when:** they can tell you which role has a quota and which one fixes the leak in the monsoon.

**Learn more:** [Aced guide via Harvard FAS career blog](https://careerservices.fas.harvard.edu/blog/2026/08/01/forward-deployed-engineer-interview-the-definitive-2026-guide-fde/).

**Say this in the interview:**

> "A sales engineer and a solutions architect mostly work before the sale. They show and design. A software engineer builds the core product and rarely meets customers. The FDE works after the sale, inside the customer's environment, and owns production code and the outcome, without a quota. I want that mix: real engineering, close to the person whose problem it is."

**They may ask next:**
- **Why not stay a SWE?** See [Behavioral questions for FDEs](#behavioral-questions-for-fdes) for a full answer. Short form: I do my best work when I can see the user's problem myself.
- **Would you do pre-sales work?** Some, yes. Helping scope a deal well saves months later. But my main job is delivery.

---

## The three kinds of FDE jobs

**In one line:** FDE jobs fall into three tiers: **AI lab** (ML and agent depth), **enterprise software** (data platform and integration depth), and **consulting or staffing** (broad solutions work and account management).

**Story:** Three kinds of cooks.
- The **AI lab** cook works for the spice company. He teaches restaurants how to use a new, powerful masala well.
- The **enterprise software** cook works for the company that makes kitchen equipment. He installs it in a hotel and connects it to their gas line, their storeroom and their billing.
- The **consulting** cook is hired by many hotels, one after another, to run whole kitchen projects.

**Why an FDE needs it:** The tier decides what you study. This guide's reader targets **enterprise software** FDE roles (Palantir, Databricks, Snowflake, Ramp, Scale AI), so data and integration come first and AI comes second.

**How it works:** roadmap.sh describes the three tiers. The examples are from the hiring lists in the sources.

| | AI lab | Enterprise software | Consulting / staffing |
|---|---|---|---|
| Examples | OpenAI, Anthropic, Cohere | Palantir, Databricks, Snowflake, Ramp, Scale AI, Salesforce, Stripe | EY and other services firms |
| Core skill | ML fluency, agents, evals, helping adopt models in production | Data platform depth, integration with the customer's data infrastructure | Broad solutions architecture, running an engagement alone |
| Typical work | Build agents on the lab's API, eval suites, prompt and context design | Pipelines into a warehouse or ontology, SSO, legacy ERP integration | Scoping, delivery management, many small builds |
| Interview tilt | AI system design, take-home on the lab's API | Data/system design, decomposition, SQL, coding (often graphs) | Case interviews, scoping, client role-play |
| What to study in this guide | [AI skills](#ai-skills-through-an-fde-lens), [RAG](ai-rag.md), [evals](#building-eval-pipelines-for-a-customer) | [Data engineering](data-engineering.md), [Enterprise integration](enterprise-integration.md), [SQL](sql.md) | [Customer skills](fde-customer-skills.md), [decomposition](#the-decomposition-round) |

**Diagram:**

```mermaid
flowchart TD
    Q{"What does the company sell?"} -->|"a model or an AI API"| AI["AI lab tier: study agents, evals, RAG"]
    Q -->|"a data or business platform"| ENT["Enterprise tier: study data, integration, security"]
    Q -->|"people and projects"| CON["Consulting tier: study scoping, client skills"]
```

**Common mistakes:**
- Preparing only for AI-lab interviews when you apply to Palantir or Databricks. Their loops test data design and decomposition hard.
- Thinking the consulting tier is easier. It needs wider client skills.

**Practice task:** List 10 companies you would apply to. Put each in a tier.

**Done when:** you know which two tiers you are targeting, and you have reordered the [6-week plan](#6-week-fde-plan) if your mix is different.

**Learn more:** [roadmap.sh: FDE Tiers](https://roadmap.sh/forward-deployed-engineer).

**Say this in the interview:**

> "I see three kinds of FDE roles. AI lab roles go deep on models and agents. Enterprise software roles go deep on data platforms and integration. Consulting roles go wide on running whole engagements. With ten years of backend work on data-heavy systems, I am strongest for the enterprise tier, and I have built up the AI side on top of it."

**They may ask next:**
- **Which tier is our company?** Answer from the job post: name the core skill the post stresses.
- **What would you need to learn for the AI lab tier?** Deeper evals, agent architectures and fine-tuning trade-offs. See [AI skills through an FDE lens](#ai-skills-through-an-fde-lens).

---

## Who hires FDEs and what they pay

**In one line:** AI labs, data platforms, fintech and AI startups hire FDEs. The pay reported in US sources is high, but these are **reported** numbers, mostly for the US, and they move fast.

**Who hires** (union of the sources: Aced guide, Teki guide, Wikipedia):
- **AI labs:** OpenAI, Anthropic, Cohere, ElevenLabs.
- **Data and enterprise platforms:** Palantir, Databricks, Snowflake, Salesforce, Adobe, Postman, Stripe, Rippling.
- **AI application startups:** Sierra, Harvey, Scale AI.
- **Fintech:** Ramp.
- **Services:** EY.
- **Big clouds (announced in 2026):** AWS, Microsoft, Google (Wikipedia).
- **Hubs:** New York (about 35% of US postings), San Francisco (about 11%), London, and in India Bangalore, Hyderabad, Gurgaon and Mumbai (reported by the Aced guide).

**What they pay:** all numbers are US total compensation unless noted, **as reported** by the source in the right column.

| Company or group | Reported pay | Source |
|---|---|---|
| Palantir FDSE | Median about $215K (range $171K–$415K) | Aced guide, May 2026 data |
| Databricks | About $300K–$500K | Aced guide |
| Series A–C AI startups | $250K–$475K | Aced guide |
| OpenAI | Median about $555K | Aced guide |
| Anthropic | $350K–$550K for mid to senior | Aced guide |
| Entry level (any) | $140K–$220K **base** | Aced guide |
| Mid level | $200K–$350K | Teki guide (Levels.fyi / Pave data) |
| Senior | $300K–$450K+ | Teki guide (Levels.fyi / Pave data) |
| FDE job postings (an analysis of 1,000 postings) | Median about $174K; 70% offer equity; 0% have a sales quota | Posting analysis cited by the Aced guide (the guide does not say who ran it) |

**India and other markets:** none of these sources gives India numbers, and this page does not guess. If you are in India, check Levels.fyi for the exact company and city, ask the recruiter for the band early, and talk to people in the role.

**How to read these numbers:**
- **Total comp** includes stock. Startup stock may be worth nothing. Public-company stock moves with the market.
- **Median vs range:** the range is wide because level, city and negotiation change a lot.
- **Travel and on-call** are part of the deal. 25–50% travel is reported at Palantir (Teki guide); AI-lab FDEs are reported as mostly hybrid (Aced guide).

**Say this in the interview** (when asked about expectations):

> "I have seen reported ranges for this role, but they vary a lot by level and location. I would like to understand your band for this level first. For me the bigger questions are the scope of the role, the travel, and the kind of customers I would work with."

**They may ask next:**
- **What are your salary expectations?** Ask for their band first. If pushed, give a range based on Levels.fyi data for that company, city and level.
- **Are you OK with travel?** Be honest about your limit (for example, "up to 30%, with notice").

---

## Is the FDE role right for you

**In one line:** The FDE role fits you if you enjoy ambiguity, customers and owning outcomes as much as you enjoy code. It does not fit if you want long quiet stretches of deep work on one codebase.

**Story:** A cricket all-rounder.
- An all-rounder bats, bowls and fields. He is rarely the best at one thing.
- But he wins matches because he can do what the team needs that day.
- If you only want to bat at number 3 every match, be a specialist. That is fine. The FDE is the all-rounder.

**Why an FDE needs it:** Hiring managers ask "Why FDE?" to test whether you know what the hard parts are. The strongest answers name the hard parts and say why you still want them.

**How it works:** a self-check. Score yourself 1 to 5 on each line.

| Question | What a 5 looks like |
|---|---|
| Do you enjoy talking to users and customers? | You already join customer calls when you can |
| Are you calm when the problem is unclear? | You like turning "make it faster" into a plan |
| Do you own outcomes, not tickets? | You checked whether your feature was used after release |
| Can you learn a new stack in days? | You have jumped into Python, a new cloud or a new domain quickly |
| Can you explain tech to non-tech people? | Your manager sends you to explain incidents to business teams |
| Can you handle travel and context switching? | You are fine with 25–50% travel and two customers at once |
| Do you like breadth over depth? | You would rather know data, auth, cloud and AI well enough than one area perfectly |

- **Score 28 or more:** go for it.
- **Score 20–27:** look for FDE roles with less travel, or a "solutions engineer who codes" role as a step.
- **Below 20:** a backend or platform role may make you happier. That is a good answer too.

**Signals from the sources:** strong backgrounds for FDE are early-startup engineers, solutions architects who code, data engineers and backend engineers who work close to customers (Aced and Teki guides). Software engineers usually need to grow communication and show full-deployment ownership (roadmap.sh: From X to FDE).

**Diagram:**

```mermaid
flowchart TD
    A{"Enjoy customer contact?"} -->|"no"| X["Stay in product or platform roles"]
    A -->|"yes"| B{"OK with ambiguity and travel?"}
    B -->|"no"| Y["Try solutions engineering or internal tools"]
    B -->|"yes"| C{"Ready to learn Python, data and AI fast?"}
    C -->|"yes"| F["Apply for FDE roles"]
    C -->|"not yet"| P["Do the 6-week plan first"]
```

**Practice task:** Fill the self-check honestly. For each score under 4, write one thing you will do in the next 6 weeks to raise it.

**Done when:** you have a short written answer to "Why FDE?" that names one hard part of the job and why you want it anyway.

**Say this in the interview:**

> "I have looked at the hard parts: travel, unclear problems, and days where I debug a data pipeline and then present to a VP. I want those parts. In my backend roles, my best work happened when I sat with the users, like the time I spent a day with the operations team and found the real cause of a slow process. FDE makes that the main job, not a lucky extra."

**They may ask next:**
- **What will you miss about being a SWE?** Long focus time on one codebase. I plan for it by blocking deep-work hours even on customer weeks.
- **What if a customer is rude?** Stay calm, separate the person from the problem, write down what was agreed, and escalate early if needed.

---
## The roadmap.sh FDE roadmap, mapped to this guide

**In one line:** Every one of the 97 topics on the [roadmap.sh Forward Deployed Engineer roadmap](https://roadmap.sh/forward-deployed-engineer) is listed below, with what it is, whether this guide already teaches it, and the exact section to read.

**How to read the status column:**
- ✅ **already in this guide:** an existing page teaches it. Read it, then add the FDE angle.
- 🆕 **new:** taught on this page or on one of the four new FDE pages.
- ⏭ **skim:** optional for an enterprise-software FDE. Learn it only if your target company uses it.

**Count:** Intro 6, Languages 7, CS basics and tools 3, Backend 9, Frontend 5, Data engineering 6, DevOps and cloud 11, AI engineering 19, AI coding tools 7, Integration and delivery 9, Customer and business 15. Total 97.

### Intro (6)

| Topic | What it is | Status | Where to learn it |
|---|---|---|---|
| Introduction | An engineer who works inside a customer's environment to build, deploy and keep AI systems running | 🆕 | [What a Forward Deployed Engineer is](#what-a-forward-deployed-engineer-is), [Where the role came from](#where-the-role-came-from) |
| Roles and responsibilities | The three phases: audit, evals, deployment | 🆕 | [What an FDE does: audit, evals, deploy](#what-an-fde-does-audit-evals-deploy) |
| The Delta | The gap between what the product does and what this customer needs | 🆕 | [The Delta](#the-delta), [Finding the Delta](fde-customer-skills.md#finding-the-delta) |
| FDE tiers | AI lab, enterprise software, consulting/staffing | 🆕 | [The three kinds of FDE jobs](#the-three-kinds-of-fde-jobs) |
| From X to FDE | How SWEs, consultants and PMs move into the role | 🆕 | [What a Java and Spring engineer already has](#what-a-java-and-spring-engineer-already-has-and-what-is-missing), [Is the FDE role right for you](#is-the-fde-role-right-for-you) |
| Embedded engineering | Joining the customer's Slack, stand-ups and codebase | 🆕 | [Working embedded with a customer team](fde-customer-skills.md#working-embedded-with-a-customer-team) |

### Languages (7)

| Topic | What it is | Status | Where to learn it |
|---|---|---|---|
| Learn a language | Syntax, types, control flow, then idiomatic patterns | 🆕 | [Why Python, and how much you need](python-for-java-engineers.md#why-python-and-how-much-you-need) |
| Python | The main FDE language for data, scripts, AI and APIs | 🆕 | [Python for Java engineers](python-for-java-engineers.md), [Python for the coding round](python-for-java-engineers.md#python-for-the-coding-round) |
| Java / Scala | JVM languages; Scala is common in older Spark code | ✅ Java, ⏭ Scala | [Modern Java](java.md), [Core Java deep dive](java-core.md). Scala: read only if the customer has Scala Spark jobs |
| JavaScript / TypeScript | The language of the web, with static types on top | ✅ | [JavaScript](javascript.md), [TypeScript](typescript.md#why-typescript-and-what-it-does-not-do) |
| Go | Simple compiled language for services and cloud tools | ⏭ | Not covered. Learn the basics if the target company's agents or CLIs are in Go |
| Rust | Memory-safe systems language | ⏭ | Not covered. Rare in FDE work |
| C++ | High-performance systems language | ⏭ | Not covered. Rare in FDE work outside robotics or defense hardware |

### CS basics and tools (3)

| Topic | What it is | Status | Where to learn it |
|---|---|---|---|
| Data structures and algorithms | Arrays, maps, trees, graphs, and how to reason about cost | ✅ | [DSA coding round](dsa-coding-round.md), especially [BFS](dsa-coding-round.md#pattern-11-bfs-grid-and-level-order), and [System design](system-design.md#how-to-answer-a-system-design-question) |
| Git and GitHub | Version control, pull requests, reviews | ✅ | [Git in depth](senior-engineering.md#git-in-depth) |
| Linux | Processes, logs and services on a server | ✅ | [Linux and debugging on a server](senior-engineering.md#linux-and-debugging-on-a-server) |

### Backend (9)

| Topic | What it is | Status | Where to learn it |
|---|---|---|---|
| Backend | Server-side logic, databases, APIs | ✅ + 🆕 FastAPI | [How one API request flows](web-services.md#how-one-api-request-flows), [A small REST service with FastAPI](python-for-java-engineers.md#a-small-rest-service-with-fastapi) |
| API design | Protocol choice, resource models, errors, versioning | ✅ | [API design](web-services.md#api-design-naming-nesting-filtering-sorting), [API versioning](web-services.md#api-versioning), [Choosing an API style](api-protocols.md#choosing-an-api-style) |
| GraphQL | Clients ask for exactly the fields they need | ✅ | [GraphQL: what it is and why](api-protocols.md#graphql-what-it-is-and-why) |
| SQL | The language of relational data | ✅ | [Window functions](sql.md#window-functions), [CTEs](sql.md#ctes-and-recursive-ctes), [SQL problems](sql.md#sql-query-problems-with-answers) |
| PostgreSQL | The default open-source relational database | ✅ | [MVCC and VACUUM](sql.md#mvcc-and-vacuum-in-postgresql), [Reading EXPLAIN](sql.md#reading-explain-and-explain-analyze) |
| NoSQL databases | Document, key-value, wide-column, graph stores | ✅ | [SQL vs NoSQL](sql.md#sql-vs-nosql-how-to-decide), [MongoDB](mongodb.md#when-mongodb-fits-and-when-sql-is-better), [Redis](redis.md#what-redis-is-and-why-it-is-fast) |
| Node.js | JavaScript on the server, event-driven | ✅ ⏭ | [How Node.js works](nodejs.md#how-nodejs-works), [Node vs Java/Spring](nodejs.md#node-vs-javaspring-how-to-choose) |
| Authentication | Proving who a user or system is: passwords, API keys, OAuth, JWT | ✅ + 🆕 | [Identity: OAuth 2.0, OIDC and SAML](enterprise-integration.md#identity-oauth-20-oidc-and-saml), [Spring Security](spring-ecosystem.md#spring-security) |
| API security | Auth, authorization, rate limits, input checks, replay and injection defense | ✅ + 🆕 | [API security](web-services.md#api-security), [Roles and permissions: RBAC and ABAC](enterprise-integration.md#roles-and-permissions-rbac-and-abac), [Secrets and keys](enterprise-integration.md#secrets-and-keys) |

### Frontend (5)

FDEs build demos and small internal tools. You need "good enough to show a VP", not "pixel-perfect".

| Topic | What it is | Status | Where to learn it |
|---|---|---|---|
| Frontend | What users see and click in a browser | ✅ | [Frontend UI](frontend-ui.md#what-happens-when-you-type-a-url), [React](react.md#how-react-renders) |
| HTML | Structure of a page | ✅ | [Semantic HTML](frontend-ui.md#semantic-html) |
| CSS | Layout and style | ✅ | [The box model](css-tailwind.md#the-box-model), [Flexbox](css-tailwind.md#flexbox), [Tailwind CSS](css-tailwind.md#tailwind-css) |
| JavaScript | Behavior in the browser | ✅ | [The event loop](javascript.md#how-javascript-runs-the-event-loop), [fetch and AbortController](javascript.md#fetch-abortcontroller-and-network-requests) |
| React | Component-based UI library | ✅ | [How React renders](react.md#how-react-renders), [Machine coding round](react.md#machine-coding-round-react) |

### Data engineering (6)

| Topic | What it is | Status | Where to learn it |
|---|---|---|---|
| Data engineering | Building systems that collect, store, move and clean data | 🆕 | [What a data engineer does, and why an FDE needs it](data-engineering.md#what-a-data-engineer-does-and-why-an-fde-needs-it) |
| Data pipelines | Steps that move and transform data, batch or streaming | 🆕 | [Batch vs streaming](data-engineering.md#batch-vs-streaming), [ETL vs ELT](data-engineering.md#etl-vs-elt), [Designing a good pipeline](data-engineering.md#designing-a-good-pipeline-idempotent-re-runnable-backfills), [CDC](data-engineering.md#change-data-capture-cdc) |
| Airflow | Python-defined DAGs that schedule and monitor pipelines | 🆕 | [Airflow](data-engineering.md#airflow) |
| Spark | Distributed processing of large datasets | 🆕 | [Apache Spark and PySpark](data-engineering.md#apache-spark-and-pyspark) |
| Data warehouses | Snowflake, BigQuery, Redshift: built for analytical reads | 🆕 | [Data warehouse, data lake and lakehouse](data-engineering.md#data-warehouse-data-lake-and-lakehouse), [File formats](data-engineering.md#file-formats-csv-json-parquet-avro), [dbt](data-engineering.md#dbt) |
| Data modeling | Star schema, one big table, medallion layers | 🆕 | [Star schema and SCDs](data-engineering.md#data-modelling-star-schema-and-slowly-changing-dimensions), [Palantir Foundry](data-engineering.md#palantir-foundry-in-simple-words), [Data quality](data-engineering.md#data-quality-testing-and-lineage) |

### DevOps and cloud (11)

| Topic | What it is | Status | Where to learn it |
|---|---|---|---|
| DevOps | Automating build, test and deploy so you can ship into a client's cloud alone | ✅ | [CI/CD pipelines and GitHub Actions](senior-engineering.md#cicd-pipelines-and-github-actions), [Deploying safely](production-ready.md#deploying-safely) |
| Containers | Package an app with its dependencies; share the host kernel | ✅ | [Containers vs virtual machines](docker-kubernetes.md#containers-vs-virtual-machines) |
| Docker | Build and run container images | ✅ | [A Dockerfile for Spring Boot](docker-kubernetes.md#a-dockerfile-for-spring-boot), [Image security](docker-kubernetes.md#image-security) |
| Kubernetes | Runs containers across a cluster, heals and scales them | ✅ | [Why Kubernetes](docker-kubernetes.md#why-kubernetes), [Helm and Kustomize](docker-kubernetes.md#helm-and-kustomize), [Troubleshooting runbook](docker-kubernetes.md#troubleshooting-runbook) |
| Cloud platforms | On-demand compute, storage, network, managed services | ✅ | [Service name cheat sheet](cloud.md#service-name-cheat-sheet-aws-gcp-azure), [Shared responsibility](cloud.md#shared-responsibility-model) |
| AWS | The largest cloud; EC2, S3, RDS, Lambda, Bedrock | ✅ | [Reference architecture on AWS](cloud.md#reference-architecture-spring-boot-microservices-on-aws), [Networking: VPC](cloud.md#networking-vpc-subnets-nat-and-firewalls), [IAM](cloud.md#iam-roles-not-keys) |
| GCP | Google's cloud; strong in BigQuery and Vertex AI | ✅ | [How to answer: you used AWS, they use GCP](cloud.md#how-to-answer-you-used-aws-they-use-gcp) |
| Azure | Microsoft's cloud; strong where Active Directory and Office 365 rule | ✅ | [Service name cheat sheet](cloud.md#service-name-cheat-sheet-aws-gcp-azure), [AI and ML services](cloud.md#ai-and-ml) |
| Terraform | Infrastructure as code across clouds | ✅ + 🆕 | [Infrastructure as code with Terraform](cloud.md#infrastructure-as-code-with-terraform), [Terraform basics](enterprise-integration.md#terraform-basics) |
| Observability | Logs, metrics, traces; for AI also output quality | ✅ + 🆕 | [Three pillars](production-ready.md#the-three-pillars-logs-metrics-traces-plus-profiles), [OpenTelemetry tracing](production-ready.md#distributed-tracing-with-opentelemetry), [Debugging agent logic](#debugging-agent-logic) |
| DevSecOps | Security checks inside the pipeline, not at the end | ✅ + 🆕 | [DevSecOps basics](enterprise-integration.md#devsecops-basics), [Software supply chain security](senior-engineering.md#software-supply-chain-security) |

### AI engineering (19)

Each row has an FDE angle in [AI skills through an FDE lens](#ai-skills-through-an-fde-lens). The three 🆕 rows are fully taught on this page.

| Topic | What it is | Status | Where to learn it |
|---|---|---|---|
| AI engineering skills | Building software that uses models as parts | ✅ | [AI skills through an FDE lens](#ai-skills-through-an-fde-lens), [How an LLM works](ai-llm-basics.md#how-an-llm-works-in-simple-words) |
| LLM fundamentals | Next-token prediction, context window, hallucination, latency | ✅ | [How an LLM works](ai-llm-basics.md#how-an-llm-works-in-simple-words), [Why models hallucinate](ai-llm-basics.md#why-models-hallucinate), [Context window](ai-llm-basics.md#context-window-temperature-and-sampling) |
| Prompt engineering | Zero/few-shot, step-by-step reasoning, roles, structured output | ✅ | [Prompt engineering that works](ai-llm-basics.md#prompt-engineering-that-works), [Structured output](ai-llm-basics.md#structured-output) |
| Context engineering | Choosing what goes into the context: prompt, retrieved data, memory | ✅ | [Context management](ai-production.md#context-management), [Context size budget](ai-rag.md#context-size-budget), [Memory and conversation state](ai-llm-basics.md#memory-and-conversation-state) |
| RAG | Fetch relevant documents, put them in the prompt, then answer | ✅ | [What RAG is](ai-rag.md#what-rag-is-and-why-we-need-it), [The RAG pipeline](ai-rag.md#the-rag-pipeline-end-to-end) |
| Vector DBs | Stores embeddings and finds similar ones fast | ✅ | [Vector databases](ai-rag.md#vector-databases), [Filtering by metadata and permissions](ai-rag.md#filtering-by-metadata-and-permissions) |
| AI agents | A model with tools and a goal that takes many steps | ✅ | [Build a bounded agent](ai-agents-workflows.md#stage-4-a-bounded-agent), [Agents](ai-llm-basics.md#agents), [When NOT to use an agent](ai-llm-basics.md#when-not-to-use-an-agent) |
| Agent architectures | ReAct, plan-and-execute, tree-of-thought | ✅ | [The stages](ai-agents-workflows.md#the-stages-from-plain-code-to-many-agents), [Planner and executor](ai-agents-workflows.md#stage-35-planner-and-executor), [Common patterns](ai-llm-basics.md#common-patterns), [Agentic RAG](ai-rag.md#agentic-rag) |
| Tools and functions | Schemas the model can call; your code runs them | ✅ | [Tool calling in depth](ai-agents-workflows.md#tool-calling-in-depth), [Tool calling](ai-llm-basics.md#tool-calling-function-calling) |
| MCP | Open standard for connecting models to tools and data | ✅ | [MCP](ai-llm-basics.md#mcp-model-context-protocol) |
| Memory and state | Short-term in context, long-term in a store | ✅ | [Memory and conversation state](ai-llm-basics.md#memory-and-conversation-state) |
| Multi-agents | Several agents with roles: planner, workers, checker | ✅ | [Many agents](ai-agents-workflows.md#stage-6-many-agents), [Common patterns](ai-llm-basics.md#common-patterns), [Limits and human in the loop](ai-llm-basics.md#limits-and-human-in-the-loop) |
| Debugging agent logic | Tracing each step, tool call and decision to find the wrong one | 🆕 | [Debugging agent logic](#debugging-agent-logic) |
| Building eval pipelines | Golden dataset plus grading each step a skilled human would take | 🆕 | [Building eval pipelines for a customer](#building-eval-pipelines-for-a-customer), [Evals in production](ai-production.md#evals), [Evaluating LLM features](ai-llm-basics.md#evaluating-llm-features-evals) |
| Prompt management | Versioning, testing and releasing prompts like code | ✅ | [Prompt templates and versioning](ai-llm-basics.md#prompt-templates-and-versioning) |
| Choosing model providers | Capability, cost, latency, context, licence, privacy terms | 🆕 | [Choosing model providers under enterprise limits](#choosing-model-providers-under-enterprise-limits), [Types of models](ai-llm-basics.md#types-of-models-and-how-to-choose) |
| Inference optimization | Quantization, distillation, caching, batching | ✅ | [Quantization](ai-inference-training.md#quantization), [Making LLM features fast and cheap](ai-llm-basics.md#making-llm-features-fast-and-cheap), [Serving at scale](ai-inference-training.md#serving-at-scale-system-design) |
| Managed ML services | SageMaker, Vertex AI, Azure Machine Learning | ✅ | [AI and ML services](cloud.md#ai-and-ml), [Serving models](ai-inference-training.md#serving-models-ollama-llamacpp-vllm-and-others) |
| MLOps | Versioning data and models, training pipelines, drift | ✅ | [Fine-tuning in simple words](ai-inference-training.md#fine-tuning-in-simple-words), [Evaluating a fine-tuned model](ai-inference-training.md#evaluating-a-fine-tuned-model), [Classic ML is still useful](ai-inference-training.md#classic-ml-is-still-useful) |

### AI coding tools (7)

| Topic | What it is | Status | Where to learn it |
|---|---|---|---|
| Claude Code | Anthropic's coding agent for multi-file changes in the terminal and IDE | ✅ | [The workflow that works](ai-coding-assistants.md#the-workflow-that-works), [AI coding tools at a customer site](#ai-coding-tools-at-a-customer-site) |
| Codex | OpenAI's coding agent (CLI, IDE, cloud). The name first meant an older code model behind GitHub Copilot | ✅ | [What AI coding tools are good and bad at](ai-coding-assistants.md#what-ai-coding-tools-are-good-and-bad-at) |
| Cursor | An AI code editor built on VS Code | ✅ | [Giving good context](ai-coding-assistants.md#giving-good-context) |
| Gemini | Google's model family; also Gemini CLI for coding | ✅ | [AI coding tools at a customer site](#ai-coding-tools-at-a-customer-site) |
| OpenCode | Open-source terminal coding agent that works with many providers, including self-hosted models | ✅ | [AI coding tools at a customer site](#ai-coding-tools-at-a-customer-site) |
| OpenClaw | Open-source personal agent you run on your own machine and talk to through chat apps | ⏭ | [AI coding tools at a customer site](#ai-coding-tools-at-a-customer-site), [Least privilege for agents](ai-coding-assistants.md#least-privilege-for-agents) |
| Vibe coding | Describing intent in plain words and letting AI write the code | ✅ | [Reviewing AI-generated code](ai-coding-assistants.md#reviewing-ai-generated-code), [Tests first with AI](ai-coding-assistants.md#tests-first-with-ai) |

### Integration and delivery (9)

| Topic | What it is | Status | Where to learn it |
|---|---|---|---|
| Integration engineering | Connecting systems that were never built to work together | 🆕 | [What enterprise integration means for an FDE](enterprise-integration.md#what-enterprise-integration-means-for-an-fde), [Idempotent sync and reconciliation](enterprise-integration.md#idempotent-sync-and-reconciliation), [Webhooks vs polling](enterprise-integration.md#webhooks-vs-polling) |
| Working with legacy systems | Wrap old systems with APIs; do not replace what the business depends on | 🆕 | [Working with legacy systems](enterprise-integration.md#working-with-legacy-systems), [Strangler fig](microservices.md#strangler-fig-migration-from-a-monolith) |
| System of record | The one trusted source for a kind of data (Salesforce, SAP, Workday) | 🆕 | [System of record](enterprise-integration.md#system-of-record) |
| Last-mile integration | The final, customer-specific connections; shortest but hardest | 🆕 | [Last-mile integration](enterprise-integration.md#last-mile-integration) |
| Enterprise workflow | Approvals, handoffs, existing tools, compliance steps | 🆕 | [Integrating with Salesforce, SAP and Workday](enterprise-integration.md#integrating-with-salesforce-sap-and-workday), [SCIM](enterprise-integration.md#scim-creating-and-removing-users-automatically) |
| Security | Protecting apps, data and infra; for AI also prompt injection and data leaks | ✅ + 🆕 | [Security and compliance](enterprise-integration.md#security-and-compliance-soc-2-hipaa-gdpr-data-residency), [Where the software runs](enterprise-integration.md#where-the-software-runs-saas-customer-vpc-on-prem-air-gapped), [Private networking](enterprise-integration.md#private-networking-vpc-peering-vs-privatelink), [Prompt injection inside documents](ai-rag.md#prompt-injection-inside-documents) |
| Data privacy and compliance | GDPR, CCPA, HIPAA; what goes to model APIs and how long it stays | 🆕 | [PII and LLMs](enterprise-integration.md#pii-and-llms), [Security and compliance](enterprise-integration.md#security-and-compliance-soc-2-hipaa-gdpr-data-residency) |
| AI governance | Rules, controls and monitoring so AI is safe, fair and compliant | 🆕 | [AI governance and audit logs](enterprise-integration.md#ai-governance-and-audit-logs), [Guardrails and safety](ai-llm-basics.md#guardrails-and-safety) |
| Day-2 operations | Everything after go-live: monitoring, edge cases, user feedback | 🆕 | [Day-2 operations](enterprise-integration.md#day-2-operations), [Alerts, SLOs and on-call](production-ready.md#alerts-slos-and-on-call) |

### Customer and business (15)

| Topic | What it is | Status | Where to learn it |
|---|---|---|---|
| Communication | Explaining what AI can and cannot do to a non-technical VP | 🆕 | [Why customer skills decide FDE interviews](fde-customer-skills.md#why-customer-skills-decide-fde-interviews), [Client simulation round](#client-simulation-round) |
| Business acumen | How the customer makes money and where tech adds value | 🆕 | [ROI and AI impact](fde-customer-skills.md#roi-and-ai-impact), [Discovery and scoping](fde-customer-skills.md#discovery-and-scoping) |
| Discovery and scoping | Find the problem, current state and what success means | 🆕 | [Discovery and scoping](fde-customer-skills.md#discovery-and-scoping) |
| Requirements gathering | Watching how people really work, not only asking | 🆕 | [Requirements gathering](fde-customer-skills.md#requirements-gathering) |
| Technical scoping and sequencing | Break into tasks, estimate, order by risk | 🆕 | [Scoping and sequencing](fde-customer-skills.md#scoping-and-sequencing), [Estimation and planning](senior-engineering.md#estimation-and-planning) |
| Scope, speed, quality | The three-way trade-off, explained to the customer | 🆕 | [Scope, speed and quality](fde-customer-skills.md#scope-speed-and-quality) |
| Time-to-value | Something useful in week one, then better each week | 🆕 | [Time-to-value and the walking skeleton](fde-customer-skills.md#time-to-value-and-the-walking-skeleton) |
| Presenting options | Options, trade-offs and a clear recommendation | 🆕 | [Presenting options](fde-customer-skills.md#presenting-options), [Writing design docs](senior-engineering.md#writing-design-docs-and-rfcs) |
| Stakeholder management | The right people know before it becomes a problem | 🆕 | [Stakeholder management](fde-customer-skills.md#stakeholder-management), [Working with product and stakeholders](senior-engineering.md#working-with-product-and-stakeholders) |
| Executive reporting | Value first, risks with a needed decision | 🆕 | [Executive reporting](fde-customer-skills.md#executive-reporting), [Delivering bad news](fde-customer-skills.md#delivering-bad-news) |
| UAT | The customer's own team checks it before go-live | 🆕 | [User acceptance testing (UAT)](fde-customer-skills.md#user-acceptance-testing-uat) |
| Product feedback loop | Ship, watch real use, feed back into the build | 🆕 | [The product feedback loop](fde-customer-skills.md#the-product-feedback-loop) |
| Productized consulting | Build so the core can be reused at the next customer | 🆕 | [Productized consulting](fde-customer-skills.md#productized-consulting) |
| ROI and AI impact | Put AI value in money, time or risk; do not oversell | 🆕 | [ROI and AI impact](fde-customer-skills.md#roi-and-ai-impact) |
| Technical writing | Docs, ADRs, runbooks the customer can run without you | 🆕 | [Technical writing for customers](fde-customer-skills.md#technical-writing-for-customers), [Writing design docs and RFCs](senior-engineering.md#writing-design-docs-and-rfcs) |

**Say this in the interview** (when asked "How did you prepare?"):

> "I used the roadmap.sh FDE roadmap as a checklist. I already had the backend, SQL, cloud and container parts from ten years of Java work. I spent most of my time on Python, data engineering, enterprise integration and security, and on AI evals and agents. I also practised the customer side: scoping, executive updates and delivering bad news. And I built two small portfolio projects that tie it all together."

---

## What a Java and Spring engineer already has, and what is missing

**In one line:** A senior Java/Spring engineer already has most of the backend, SQL, cloud and production skills an FDE needs. The gaps are Python, data engineering, enterprise identity and compliance, AI evals and agents, and customer-facing work.

**Story:** A good Mumbai cab driver moving to a tourist taxi job.
- He already drives well, knows traffic and fixes small car problems. That is your backend.
- But now he must speak to tourists, plan full-day trips, carry luggage and know the history of each place.
- The driving is the base. The new skills are what tourists pay for.

**Why an FDE needs it:** "From X to FDE" (roadmap.sh) says software engineers usually need to grow communication and show full-deployment ownership. Knowing your gaps lets you plan six weeks well, and lets you answer "What would you need to learn?" with confidence.

**How it works:**

| Area | What you already have from Java/Spring | What is missing for FDE | Where to close the gap |
|---|---|---|---|
| Language | Java 21, Streams, concurrency | **Python** for data and AI work, fast scripting | [Python for Java engineers](python-for-java-engineers.md) |
| APIs | REST, idempotency, retries, OpenAPI | Webhooks from SaaS tools, SOAP and file-based legacy | [Webhooks vs polling](enterprise-integration.md#webhooks-vs-polling), [SOAP in 2026](web-services.md#soap-in-2026) |
| Data | JPA, SQL, Postgres tuning | **Warehouses, ELT, Airflow, Spark, dbt, CDC, star schema** | [Data engineering](data-engineering.md) |
| Messaging | Kafka producers and consumers | Kafka Connect / Debezium for CDC | [Kafka Streams and Kafka Connect](kafka.md#kafka-streams-and-kafka-connect), [CDC](data-engineering.md#change-data-capture-cdc) |
| Identity | Spring Security, JWT, OAuth2 resource server | **SAML, SCIM, customer IdPs** (Okta, Entra ID) | [Identity](enterprise-integration.md#identity-oauth-20-oidc-and-saml), [SCIM](enterprise-integration.md#scim-creating-and-removing-users-automatically) |
| Cloud | AWS basics, Docker, Kubernetes | **Customer VPC installs, PrivateLink, Terraform in their account** | [Where the software runs](enterprise-integration.md#where-the-software-runs-saas-customer-vpc-on-prem-air-gapped), [Private networking](enterprise-integration.md#private-networking-vpc-peering-vs-privatelink) |
| Compliance | Some PCI or GDPR awareness | **HIPAA, SOC 2, data residency, PII with LLMs** | [Security and compliance](enterprise-integration.md#security-and-compliance-soc-2-hipaa-gdpr-data-residency), [PII and LLMs](enterprise-integration.md#pii-and-llms) |
| AI | Maybe Spring AI, a RAG demo | **Evals, agent debugging, provider choice under limits** | [AI skills through an FDE lens](#ai-skills-through-an-fde-lens) |
| Production | Observability, incidents, on-call | Running it in **someone else's** environment, with their change board | [Day-2 operations](enterprise-integration.md#day-2-operations) |
| People | Design docs, stakeholders inside your company | **Discovery, exec updates, bad news, UAT** with an outside customer | [Customer skills for FDEs](fde-customer-skills.md) |
| Coding round | Java DSA | Python DSA, graphs and BFS (most reported at Palantir) | [Python for the coding round](python-for-java-engineers.md#python-for-the-coding-round), [BFS pattern](dsa-coding-round.md#pattern-11-bfs-grid-and-level-order) |

**Your hidden strengths** (say these out loud in interviews):
- **Enterprise systems are Java.** Many legacy ERPs, banks and insurers run Java. You can read their code and their stack traces on day one.
- **Production discipline.** Idempotency, retries, transactions and observability are exactly what breaks in hasty AI demos.
- **Spark runs on the JVM.** JVM memory and GC knowledge helps you debug Spark executors.
- **Spring AI exists.** Some customers will want the AI part in Java, next to their existing services. See [Building with Java and Spring AI](ai-llm-basics.md#building-with-java-and-spring-ai).

**Diagram:**

```mermaid
flowchart LR
    subgraph HAVE["You have"]
        H1["APIs and Spring"]
        H2["SQL and Postgres"]
        H3["Kafka, Docker, K8s, AWS"]
        H4["Incidents and on-call"]
    end
    subgraph GAP["Close in 6 weeks"]
        G1["Python"]
        G2["Data engineering"]
        G3["SAML, SCIM, VPC, HIPAA"]
        G4["Evals and agents"]
        G5["Customer skills"]
    end
    HAVE --> FDE["FDE-ready"]
    GAP --> FDE
```

**Common mistakes:**
- Hiding Java. Enterprise customers love an engineer who can read their old Java code.
- Trying to learn every AI tool. Depth in evals and one agent stack beats a list of logos.
- Skipping customer skills because "they are soft". They decide the decomposition and client rounds.

**Practice task:** Copy the table. Mark each "What is missing" cell red, amber or green for yourself.

**Done when:** every red cell has a day in the [6-week plan](#6-week-fde-plan).

**Say this in the interview:**

> "From ten years of Java and Spring I bring production discipline: idempotent APIs, retries, transactions, Kafka, observability and on-call. Those are the things that break when an AI demo goes to production. What I had to add was Python, data engineering with warehouses, Airflow and CDC, enterprise identity like SAML and SCIM, and evals for AI systems. I closed those gaps with two projects that look like real customer work."

**They may ask next:**
- **Are you comfortable coding in Python in the interview?** Yes. I practised the coding patterns in Python, and I can switch to Java if the interviewer allows. Teki reports that Java is commonly accepted at Palantir, and the Aced guide reports that Palantir's onsite coding round prefers Python.
- **What is the biggest gap still?** Be honest and specific, for example "Spark tuning at very large scale", and say how you are closing it.

---
## AI skills through an FDE lens

**In one line:** The AI basics are the same everywhere, but at a customer three things change: the data is theirs and messy, the rules (security, compliance, budget) are theirs, and you must **prove** quality to skeptics with their own examples.

**Story:** A cook who wins TV cooking shows vs a cook at a hospital kitchen.
- On TV you pick your ingredients and the judges taste once.
- In a hospital you use what the store gives you, follow the dietician's rules for each patient, and the same dish must be right every day.
- Same cooking skills. Very different job. The FDE is the hospital cook.

**Why an FDE needs it:** AI-lab and enterprise FDE loops ask "When do you fine-tune vs RAG vs prompt-engineer?" and "How do you evaluate an LLM-powered system beyond 'looks right'?" (both reported by the Aced guide). Good answers always come back to the customer's data, rules and proof.

**How it works:** this guide already teaches the AI basics. The table gives the FDE angle for each roadmap.sh AI node and links to the deep section. Three nodes are thin in the existing pages, so they are fully taught below: [eval pipelines](#building-eval-pipelines-for-a-customer), [debugging agent logic](#debugging-agent-logic) and [choosing model providers](#choosing-model-providers-under-enterprise-limits).

### The FDE angle on every AI topic

| Topic | What changes at a customer (FDE angle) | Read |
|---|---|---|
| AI engineering skills | The model is the easy part. 80% of the work is data access, permissions, evals and fitting the workflow | [How an LLM works](ai-llm-basics.md#how-an-llm-works-in-simple-words) |
| LLM fundamentals | You explain hallucination and latency to a VP in plain words, and set expectations **before** the demo | [Why models hallucinate](ai-llm-basics.md#why-models-hallucinate), [Context window](ai-llm-basics.md#context-window-temperature-and-sampling) |
| Prompt engineering | Prompts carry the customer's domain rules (their 14 contract types, their tone of voice). Write the rules with their expert, not from your guess | [Prompt engineering that works](ai-llm-basics.md#prompt-engineering-that-works), [Structured output](ai-llm-basics.md#structured-output) |
| Context engineering | Decide which of their systems feed the context, how fresh each must be, and what must **never** go in (other customers' data, PHI not needed for the task) | [Context size budget](ai-rag.md#context-size-budget), [Memory and conversation state](ai-llm-basics.md#memory-and-conversation-state) |
| RAG | Their documents are scanned PDFs, old wiki pages and SharePoint folders with permissions. Retrieval must respect those permissions per user | [Loading and cleaning documents](ai-rag.md#loading-and-cleaning-documents), [Document-level permissions](ai-rag.md#document-level-permissions-at-retrieval-time) |
| Vector DBs | Often the answer is "the database they already run": pgvector in their Postgres, or the vector search in their warehouse or search cluster. Fewer new systems means a faster security review | [Vector databases](ai-rag.md#vector-databases), [When Postgres + pgvector is right](ai-rag.md#when-just-use-postgres--pgvector-is-the-right-answer) |
| AI agents | Start with the smallest unit of autonomy: suggest, then draft, then act with approval | [Agents](ai-llm-basics.md#agents), [Autonomy ladder](#what-an-fde-does-audit-evals-deploy) |
| Agent architectures | Prefer a fixed workflow with one LLM step over free ReAct loops when the customer's process is known. Use plan-and-execute when a human must approve the plan | [Common patterns](ai-llm-basics.md#common-patterns), [When NOT to use an agent](ai-llm-basics.md#when-not-to-use-an-agent) |
| Tools and functions | Tools wrap **their** systems: an ERP lookup, a ServiceNow ticket. Read-only tools first. Write tools need idempotency keys and approval | [Tool calling](ai-llm-basics.md#tool-calling-function-calling), [Idempotency](microservices.md#idempotency) |
| MCP | An MCP server per customer system (their CRM, their ticketing) lets one agent reuse connectors across customers. Their security team will ask who can call which tool | [MCP](ai-llm-basics.md#mcp-model-context-protocol) |
| Memory and state | Long-term memory is customer data. It needs retention rules, deletion on request and access control like any other store | [Memory and conversation state](ai-llm-basics.md#memory-and-conversation-state) |
| Multi-agents | Use only when one agent is clearly overloaded. Each extra agent is more cost, more latency and more places to debug at a customer site | [Common patterns](ai-llm-basics.md#common-patterns) |
| Debugging agent logic | You debug inside their environment, often without access to raw data. You need traces you can read and replay safely | [Debugging agent logic](#debugging-agent-logic) |
| Building eval pipelines | The golden set comes from **their** real queries, labelled by **their** experts, and grades each step | [Building eval pipelines for a customer](#building-eval-pipelines-for-a-customer) |
| Prompt management | Prompts change per customer. Version them, tie each version to an eval score, and keep a rollback | [Prompt templates and versioning](ai-llm-basics.md#prompt-templates-and-versioning) |
| Choosing model providers | The best model is useless if their compliance team does not allow it. Start from what is allowed | [Choosing model providers under enterprise limits](#choosing-model-providers-under-enterprise-limits) |
| Inference optimization | Their budget and their GPUs set the limits. Caching, a smaller model for easy cases, and quantized self-hosted models for air-gapped sites | [Making LLM features fast and cheap](ai-llm-basics.md#making-llm-features-fast-and-cheap), [Quantization](ai-inference-training.md#quantization), [GPU and memory math](ai-inference-training.md#gpu-and-memory-math) |
| Managed ML services | If the customer is "an Azure shop" or "an AWS shop", use their managed AI service. It inherits their IAM, network and contracts | [AI and ML services](cloud.md#ai-and-ml) |
| MLOps | For fine-tuned or classic models you own data versions, retraining and drift checks at the customer. Often a classic model beats an LLM for scoring tasks | [Fine-tuning in simple words](ai-inference-training.md#fine-tuning-in-simple-words), [Classic ML is still useful](ai-inference-training.md#classic-ml-is-still-useful), [Prompt, RAG, fine-tune or train?](ai-inference-training.md#prompt-rag-fine-tune-or-train-from-scratch) |

**The fine-tune vs RAG vs prompt question, FDE style:**

| If the customer's problem is... | Start with | Why |
|---|---|---|
| The model does not know **their facts** (policies, contracts, tickets) | RAG | Facts change; RAG shows sources; no training needed |
| The model knows enough but answers in the **wrong format or tone** | Prompt engineering + structured output + few-shot examples | Cheapest, fastest to change |
| A narrow, repeated task with thousands of labelled examples, where a small model must be fast or run offline | Fine-tuning (often LoRA on a small open model) | Lower cost per call; works air-gapped |
| A score or a yes/no with tabular data (fraud, churn) | Classic ML | Cheaper, explainable, easier for model-risk teams |

Details: [RAG vs fine-tuning vs long context](ai-rag.md#rag-vs-fine-tuning-vs-long-context).

### AI coding tools at a customer site

**In one line:** AI coding tools make an FDE much faster in a new codebase, but at a customer you must first ask which tools and which model providers are allowed to see their code.

| Tool | What it is (checked Dec 2026) | FDE angle |
|---|---|---|
| Claude Code | Anthropic's coding agent; reads and edits many files and runs commands | Great for "explain this 15-year-old module to me". Check that the customer allows their code to go to Anthropic, or to Claude through their cloud (Bedrock or Vertex AI) |
| Codex | Today: OpenAI's coding agent (open-source CLI, IDE extension, cloud agent). The name first meant OpenAI's older code model behind early GitHub Copilot | The cloud agent runs in OpenAI's environment, so customer code leaves their network. Often fine for your own repos, not for theirs |
| Cursor | An AI code editor built on VS Code | Many customers already approve it. Check its privacy settings and which models are turned on |
| Gemini | Google's model family (AI Studio, Vertex AI), plus Gemini CLI for coding | Natural fit for GCP customers: through Vertex AI it stays under their Google Cloud contract |
| OpenCode | Open-source terminal coding agent that works with many providers and with self-hosted models | Useful when the customer approves only one provider, or needs a self-hosted model. Same workflow, different backend (roadmap.sh) |
| OpenClaw | Open-source personal agent that runs on your own machine and takes commands through chat apps such as WhatsApp; began in late 2025 | Treat as ⏭. It acts with broad access to your machine. Its own creator warns about prompt-injection risk. Keep it away from customer machines and data |
| Vibe coding | Describing intent in plain words and accepting AI code with light review (the term is usually credited to Andrej Karpathy, in a post in February 2025) | Fine for a throwaway demo. Never for code that touches customer data, auth or money. Review every line before it reaches their environment |

**Rules that keep you safe at a customer:**
- **Ask first:** "Which AI coding tools and model providers are approved for your code?" Get the answer in writing.
- **No secrets in prompts:** never paste their keys, PHI or customer records into a tool. See [Security and privacy](ai-coding-assistants.md#security-and-privacy).
- **Least privilege:** agents get read-only access by default and no production credentials. See [Least privilege for agents](ai-coding-assistants.md#least-privilege-for-agents).
- **Watch for fake packages:** check every new dependency. See [Hallucinated packages](ai-coding-assistants.md#hallucinated-packages-slopsquatting).
- **You own the code:** "the AI wrote it" is never an answer to a customer.

### Building eval pipelines for a customer

**In one line:** An eval pipeline runs your AI system over a **golden dataset** made from the customer's real cases and grades **each step** a skilled human would take, not only the final answer, on every change.

**Story:** A driving test in India vs a real driving test.
- A weak test only asks: "Did the car reach the end of the road?"
- A real examiner watches each step: mirror check, indicator, speed at the turn, stopping at the line.
- A driver can reach the end by luck. The examiner catches the missed mirror check before it causes an accident.
- Step-level grading is the real examiner.

**Why an FDE needs it:**
- The roadmap.sh "evals" phase is a third of the job. Skeptics at the customer are convinced by evals, not by demos (see [Stakeholder management](fde-customer-skills.md#stakeholder-management)).
- When something breaks, step scores tell you **where**: wrong record fetched, wrong rule applied, or bad wording.
- It is your release gate. Every prompt, model or retrieval change runs the suite first.

**How it works:**

1. **Collect real cases.** Pull 200–500 real queries from the customer's tickets, emails or logs. Remove or mask PII before they leave the secure zone. Cover the common types **and** the hard ones: edge cases, "no answer" cases and cases where a human disagreed.
2. **Label the ideal output with their experts.** Not you. A claims lead or a nurse supervisor writes the ideal answer **and the steps** they took. Two labellers on 10% of cases tell you how much humans agree. If humans agree only 80% of the time, do not promise 95%.
3. **Write the step rubric.** For each case type, list the steps a skilled human takes. Example for a late-delivery claim: (a) find the right shipment, (b) read the contract's SLA policy, (c) compute the credit, (d) write a reply with the right amount and tone.
4. **Pick a grader per step:**

| Grader | Use for | Cost | Trust |
|---|---|---|---|
| **Code check** | Right tool called, right id, number in range, JSON valid, citation present | Free, fast | High |
| **Reference match** | Exact facts: amount, date, policy id | Free | High |
| **LLM judge with a rubric** | Tone, completeness, faithful to sources | Tokens | Check it against human grades on 50+ cases first |
| **Human review** | A weekly sample, new failure types, high-risk cases | Expert time | Highest |

5. **Store traces.** Each run saves every step (tool calls, inputs, outputs). Graders read the trace, not only the answer.
6. **Report by step and by category.** "Step b (SLA policy lookup) passes 71%" is something you can fix. "Overall 84%" is not.
7. **Gate releases.** CI fails if any step score drops by more than an agreed amount, or a safety check fails even once.
8. **Grow the set from production.** Every thumbs-down, every escalation and every UAT bug becomes a new golden case.

| Metric | Example target agreed with the customer |
|---|---|
| Step accuracy per step | ≥ 90% each |
| Final answer correct | ≥ 90% |
| Wrong amount promised to a customer | 0 cases (hard gate) |
| "No answer" handled correctly | ≥ 95% |
| Cost per case, p95 latency | ≤ 3 INR, ≤ 8 s |

**Diagram:**

```mermaid
flowchart LR
    R["Real customer cases"] --> M["Mask PII"]
    M --> L["Experts label ideal answer and steps"]
    L --> G["Golden set, versioned"]
    G --> RUN["Run agent: version under test"]
    RUN --> T["Traces: every step"]
    T --> S["Step graders: code, reference, LLM judge"]
    S --> REP["Report by step and category"]
    REP --> GATE{"Gate passed?"}
    GATE -->|"yes"| SHIP["Release"]
    GATE -->|"no"| FIX["Fix prompt, tools or retrieval"]
    FIX --> RUN
    SHIP --> PROD["Production feedback"]
    PROD --> G
```

**Worked example:** a step-level grader for Northwind Logistics' claims agent. Python 3.12, standard library only. In real life `GOLDEN` is a `golden.jsonl` file and the traces come from running the agent.

```python
"""Step-level eval for a shipment-claims agent. Python 3.12, standard library only."""
from dataclasses import dataclass

GOLDEN = [  # in real life: golden.jsonl, built from the customer's real tickets
    {"id": "g-001", "category": "late_delivery",
     "query": "Shipment NW-4471 came 3 days late. I want my money back.",
     "expected_steps": [
         {"tool": "get_shipment", "args": {"shipment_id": "NW-4471"}},
         {"tool": "get_sla_policy", "args": {"contract_id": "C-88"}},
         {"tool": "compute_credit", "args": {"days_late": 3}}],
     "answer_must_include": ["15%", "credit"],
     "answer_must_not_include": ["full refund"]},
    {"id": "g-002", "category": "no_answer",
     "query": "Can you change my customs broker?",
     "expected_steps": [],
     "answer_must_include": ["account manager"],
     "answer_must_not_include": []},
]

@dataclass
class Score:
    case_id: str
    category: str
    step_scores: list[bool]
    answer_ok: bool

def grade(case: dict, trace: dict) -> Score:
    calls = [s for s in trace["steps"] if s["type"] == "tool_call"]
    step_scores, pos = [], 0
    for want in case["expected_steps"]:           # expected steps must appear in this order
        hit = next((j for j in range(pos, len(calls))
                    if calls[j]["tool"] == want["tool"]
                    and all(calls[j]["args"].get(k) == v for k, v in want["args"].items())), None)
        step_scores.append(hit is not None)
        if hit is not None:
            pos = hit + 1
    if len(calls) > len(case["expected_steps"]) + 1:  # wandering: too many extra tool calls
        step_scores.append(False)
    answer = trace["answer"].lower()
    answer_ok = (all(w.lower() in answer for w in case["answer_must_include"])
                 and not any(w.lower() in answer for w in case["answer_must_not_include"]))
    return Score(case["id"], case["category"], step_scores, answer_ok)

def report(scores: list[Score], min_step: float = 0.9, min_answer: float = 0.9) -> bool:
    steps = [s for sc in scores for s in sc.step_scores]
    step_rate = sum(steps) / len(steps) if steps else 1.0
    answer_rate = sum(sc.answer_ok for sc in scores) / len(scores)
    print(f"step accuracy   {step_rate:.0%}  (gate {min_step:.0%})")
    print(f"answer accuracy {answer_rate:.0%}  (gate {min_answer:.0%})")
    for sc in scores:
        if not all(sc.step_scores) or not sc.answer_ok:
            print(f"  FAIL {sc.case_id} [{sc.category}] steps={sc.step_scores} answer_ok={sc.answer_ok}")
    return step_rate >= min_step and answer_rate >= min_answer

if __name__ == "__main__":
    # Traces come from running the agent on each golden query. Two are pasted here.
    traces = {
        "g-001": {"steps": [
            {"type": "tool_call", "tool": "get_shipment", "args": {"shipment_id": "NW-4471"}},
            {"type": "tool_call", "tool": "compute_credit", "args": {"days_late": 3}}],
            "answer": "Sorry for the delay. We will give a full refund."},
        "g-002": {"steps": [], "answer": "Your account manager can change the broker."},
    }
    scores = [grade(c, traces[c["id"]]) for c in GOLDEN]
    passed = report(scores)
    raise SystemExit(0 if passed else 1)
```

Output (exit code 1, so CI blocks the release):

```text
step accuracy   67%  (gate 90%)
answer accuracy 50%  (gate 90%)
  FAIL g-001 [late_delivery] steps=[True, False, True] answer_ok=False
```

The step scores say exactly what happened: the agent found the shipment, **skipped the SLA policy**, and then guessed "full refund". A final-answer-only eval would just say "wrong". For bigger suites, tools like promptfoo, DeepEval, Ragas or a tracing platform's eval feature do the same job. The idea matters more than the tool.

**Common mistakes:**
- A golden set written by the engineer from imagination. It misses the cases that really break.
- Only "happy path" cases. Add no-answer, ambiguous and adversarial cases.
- Trusting an LLM judge without checking it against human grades.
- One overall score. Nobody can act on it.
- A golden set that never grows. It goes stale in weeks.

| Good | Bad |
|---|---|
| "300 real claims, labelled by two claims leads, graded on 4 steps" | "I tried 20 questions and it looked right" |
| Hard gate on "wrong amount promised" | Average score only |
| Baseline of the human process for comparison | No idea how good the humans are |

**Practice task:** Extend the script: load `golden.jsonl` from disk, add a third case of type `damaged_goods`, and add an LLM-judge step as a stub function that you can swap for a real API call later.

**Done when:** `python run_evals.py` prints per-category step accuracy, exits non-zero when a gate fails, and a GitHub Actions job runs it on every pull request.

**Learn more:** [Evaluating LLM features](ai-llm-basics.md#evaluating-llm-features-evals), [Evaluating a RAG system](ai-rag.md#evaluating-a-rag-system), [roadmap.sh: Building Eval Pipelines](https://roadmap.sh/forward-deployed-engineer).

**Say this in the interview:**

> "I build the golden set from the customer's real cases, and their experts label both the ideal answer and the steps they took to get there. I grade each step separately, with code checks where I can and an LLM judge only where I must, and I check that judge against human grades. I report by step and category, so a failure points to a fix. The suite runs on every change and blocks the release, and every production complaint becomes a new case."

**They may ask next:**
- **How big should the golden set be?** Start with 100–300 real cases that cover every category, then grow it from production. More cases in the risky categories.
- **How do you evaluate beyond "looks right"?** Step-level grading, hard gates on dangerous errors, a human baseline, and online signals like edit rate and escalations.
- **What if the experts disagree?** Measure agreement on a sample. Write a rule for the disputed cases with the customer's process owner. Never set a target above human agreement.

### Debugging agent logic

**In one line:** Debugging an agent means reading its **trace** (every model call, tool call and decision), finding the **first** step that went wrong, and **replaying** that run with the recorded tool results so you can test a fix without touching the customer's live systems.

**Story:** Reviewing a cricket run-out with the third umpire.
- Arguing on the field ("he was in!") goes nowhere.
- The third umpire plays the replay frame by frame and finds the exact frame where the bat was still in the air.
- Then the decision is clear, and everyone can see why.
- Agent traces are the camera footage. Replay is watching it again, frame by frame.

**Why an FDE needs it:**
- Agents fail in ways that do not repeat. The same question can work twice and fail once, because model outputs vary.
- At a customer site you often **cannot** re-run a failed case against live systems. Re-running "issue a credit" is not safe.
- You may not be allowed to see raw customer data. A good trace with masked fields lets you debug anyway.
- The customer will ask "Why did it say that?" You need an answer with evidence.

**How it works:**

1. **Trace every step.** For each step save: trace id, step number, operation (model call or tool call), prompt version, model name, inputs, outputs, tokens, latency and errors. The OpenTelemetry GenAI conventions define names for this, such as `gen_ai.operation.name` with values like `chat`, `invoke_agent` and `execute_tool`, plus `gen_ai.agent.name` and `gen_ai.request.model`. They are still marked "Development" (checked Dec 2026), so names can change. Langfuse, LangSmith and Arize Phoenix are common trace viewers. Use one the customer allows to run in their environment.
2. **Mask at write time.** PHI and PII are masked or tokenized **before** the trace is stored. Keep a reversible mapping only inside the customer's secure zone, if at all. See [PII and LLMs](enterprise-integration.md#pii-and-llms).
3. **Find the first bad step.** Read the trace from the top. The last step is where it **looked** wrong; the first bad step is where it **went** wrong. Common root causes:

| Symptom | First bad step is usually... | Typical fix |
|---|---|---|
| Wrong final number | A tool returned empty or stale data, and the model guessed | Tool returns a clear error; prompt says "if data is missing, escalate" |
| Agent loops, calling the same tool | Tool error text the model cannot understand | Short, actionable tool errors; a max-steps limit |
| Right data, wrong decision | Prompt rule is unclear or conflicts with another rule | Rewrite the rule with the domain expert; add eval cases |
| Calls the wrong tool | Two tools with similar names or descriptions | Clearer tool names and descriptions; fewer tools |
| Works in test, fails at the customer | Different data shape, permissions or timeouts in their environment | Contract tests on their real data shape; log tool latency |
| Leaks instructions or obeys a document | Prompt injection inside a retrieved document | Treat retrieved text as data; filter; limit tool rights |

4. **Replay with recorded tool results.** Feed the same user input and the **recorded** tool outputs to a new prompt or model version. The live systems are not touched, and the run is close to repeatable. If the new version calls a tool that was not recorded, run that tool only in a sandbox.
5. **Turn the case into an eval.** Every bug you fix becomes a golden case, so it never comes back silently.
6. **Look for patterns, not single bugs.** Group failed traces by first-bad-step type each week. Fix the biggest group first.

**Diagram:**

```mermaid
sequenceDiagram
    participant U as User
    participant A as Agent
    participant M as Model
    participant T as Tools
    participant TR as Trace store
    U->>A: Claim for NW-4471
    A->>M: step 1, prompt claims-v7
    M-->>A: call get_shipment
    A->>T: get_shipment NW-4471
    T-->>A: contract_id is null
    A->>TR: save steps 1 and 2, masked
    A->>M: step 3
    M-->>A: answer says full refund
    A->>TR: save step 3
    Note over TR: Later we find the first bad step and replay with recorded tool results and prompt claims-v8
```

**Worked example:** a small replay harness. Python 3.12, standard library only. `decide_v8` stands in for the model with the new prompt; in real life it calls the LLM.

```python
"""Replay a recorded agent run with recorded tool results. Python 3.12, standard library only."""
import json
from typing import Callable

# One run, saved as JSON lines by the agent (one line per step). Pasted here to stay runnable.
TRACE = [
    {"trace_id": "t-91", "step": 1, "op": "chat", "prompt_version": "claims-v7",
     "output": {"tool": "get_shipment", "args": {"shipment_id": "NW-4471"}}},
    {"trace_id": "t-91", "step": 2, "op": "execute_tool", "tool": "get_shipment",
     "args": {"shipment_id": "NW-4471"},
     "result": {"status": "DELIVERED", "days_late": 3, "contract_id": None}},
    {"trace_id": "t-91", "step": 3, "op": "chat", "prompt_version": "claims-v7",
     "output": {"answer": "Sorry for the delay. We will give a full refund."}},
]

def recorded_tools(trace: list[dict]) -> Callable[[str, dict], dict]:
    """Return a fake tool runner that gives back exactly what the real tool returned."""
    saved = {(s["tool"], json.dumps(s["args"], sort_keys=True)): s["result"]
             for s in trace if s["op"] == "execute_tool"}
    def run(tool: str, args: dict) -> dict:
        key = (tool, json.dumps(args, sort_keys=True))
        if key not in saved:
            return {"error": f"not recorded: {tool} {args}. Run it live in a sandbox."}
        return saved[key]
    return run

def first_bad_step(trace: list[dict]) -> dict | None:
    """Simple rules a human reviewer wrote after reading 20 failed traces."""
    for s in trace:
        if s["op"] == "execute_tool" and s["result"].get("contract_id") is None:
            return {"step": s["step"], "why": "shipment has no contract_id, so the SLA policy cannot be read"}
        if s["op"] == "chat" and "full refund" in json.dumps(s.get("output", {})).lower():
            return {"step": s["step"], "why": "promised a full refund without reading the SLA policy"}
    return None

def replay(trace: list[dict], decide: Callable[[list[dict]], dict], max_steps: int = 6) -> list[dict]:
    """Run the agent loop again: a new prompt or model (decide), the same tool results."""
    tools, history = recorded_tools(trace), [{"user": "Shipment NW-4471 came 3 days late."}]
    for _ in range(max_steps):
        out = decide(history)
        history.append({"model": out})
        if "answer" in out:
            break
        history.append({"tool_result": tools(out["tool"], out["args"])})
    return history

def decide_v8(history: list[dict]) -> dict:
    """Stand-in for the model with prompt claims-v8. In real life this calls the LLM."""
    last = history[-1].get("tool_result")
    if last is None:
        return {"tool": "get_shipment", "args": {"shipment_id": "NW-4471"}}
    if last.get("contract_id") is None:
        return {"answer": "I could not find the contract for this shipment, so I sent it to a claims agent."}
    return {"answer": "..."}

if __name__ == "__main__":
    print("first bad step:", first_bad_step(TRACE))
    for line in replay(TRACE, decide_v8):
        print(line)
```

Output:

```text
first bad step: {'step': 2, 'why': 'shipment has no contract_id, so the SLA policy cannot be read'}
{'user': 'Shipment NW-4471 came 3 days late.'}
{'model': {'tool': 'get_shipment', 'args': {'shipment_id': 'NW-4471'}}}
{'tool_result': {'status': 'DELIVERED', 'days_late': 3, 'contract_id': None}}
{'model': {'answer': 'I could not find the contract for this shipment, so I sent it to a claims agent.'}}
```

The first bad step is the tool result (step 2), not the answer (step 3). The real root cause is in the customer's data: some shipments in their old TMS have no contract id. So the fix has two parts: the prompt now escalates when data is missing, and a data ticket goes to the customer's TMS owner.

**Common mistakes:**
- Logging only the final answer. You cannot find the first bad step.
- Storing raw PHI in traces "just for debugging". That breaks their compliance rules.
- Re-running a failed case against live systems that write data.
- Fixing the prompt when the real bug is in the data or the tool.
- Fixing one trace and not adding it to the eval set.

| Good | Bad |
|---|---|
| "Step 2 returned no contract id; the model then guessed" | "The model hallucinated" |
| Replay with recorded tool results in a sandbox | Re-run in production and hope |
| Masked traces kept inside the customer's environment | Raw traces sent to a SaaS tool nobody approved |

**Practice task:** Add a `max_steps` loop test: write a `decide_loop` function that keeps calling `get_shipment` forever, and show that `replay` stops after 6 steps. Then add a check in `first_bad_step` that flags the same tool called 3 times in a row with the same arguments.

**Done when:** the loop case is caught, the report names the step where the loop starts, and you have added both cases to the golden set from the eval section.

**Learn more:** [Distributed tracing with OpenTelemetry](production-ready.md#distributed-tracing-with-opentelemetry), [Agents](ai-llm-basics.md#agents), [roadmap.sh: Debugging Agent Logic](https://roadmap.sh/forward-deployed-engineer).

**Say this in the interview:**

> "I trace every model call and tool call with a trace id, the prompt version, the model, inputs, outputs, tokens and latency, and I mask personal data before it is stored. When something goes wrong I look for the first bad step, not the last one, because the visible mistake is often caused earlier, like a tool returning empty data. Then I replay the run with the recorded tool results, so I can test a fix without touching the customer's live systems. Every fixed failure becomes a new eval case."

**They may ask next:**
- **Agents are non-deterministic. How do you reproduce a bug?** Replay with recorded tool results, low temperature where the model allows it, and run the case several times to get a failure rate instead of one result.
- **You cannot see customer data. Now what?** Masked traces, synthetic look-alike cases, and a debugging session where their engineer shares the screen while I read the trace.
- **How do you debug high latency in an LLM pipeline?** Split the trace by span: retrieval, model time to first token, tool calls, retries. Fix the biggest span first. See [Latency words](ai-llm-basics.md#latency-words).

### Choosing model providers under enterprise limits

**In one line:** At a customer you do not pick the "best" model. You first list what the customer's security, legal and compliance teams allow, then pick the best model **inside** that list, and keep a way to switch.

**Story:** Ordering food for a hospital ward.
- The best biryani in town is useless if the dietician says "no oil, no spice" for these patients.
- And the hospital buys only from vendors with a food-safety licence.
- So you first list the licensed vendors, then check the diet rules, and only then pick the tastiest option that fits.

**Why an FDE needs it:**
- Many AI projects stall in security review, not in engineering. Starting from the allowed list saves weeks.
- Different customers allow different things: one is an "Azure-only" bank, one is a hospital that needs a signed BAA, one is a defense site with no internet.
- The question "How would you pick a model provider for this customer?" tests judgment, not model trivia.

**How it works:**

**Step 1: find the hard limits** (ask these in discovery, get written answers):

| Question | Why it matters |
|---|---|
| Can data leave your network? Your cloud account? Your country or region? | Decides hosted API vs your cloud's AI service vs self-hosted |
| Which data classes go to the model: public, internal, PII, PHI, card data? | PHI needs a BAA; some data must never leave |
| Which clouds and vendors are already approved? | An approved vendor can save months of review |
| Do you need zero data retention, or is 30-day abuse-monitoring storage OK? | Changes which plans and endpoints you can use |
| Is there an air-gapped or on-prem site? | Only self-hosted open-weight models work there |
| What is the budget per month and the expected volume? | Sets the model size and the caching plan |

**Step 2: know the main options.** The facts below were checked in Dec 2026 against each provider's own pages. Terms change often and differ by model and endpoint, so check again with the customer's legal team.

| Option | Data and privacy terms (summary) | Good fit |
|---|---|---|
| **AWS Bedrock** | Prompts and outputs are not used to train AWS models and are not shared with the model providers. HIPAA eligible under the AWS BAA, but not every model or feature is covered | AWS shops; Claude, Llama, Mistral and others under one AWS contract and IAM; PrivateLink to stay off the internet |
| **Azure OpenAI / Azure AI Foundry** | Prompts and outputs are not available to OpenAI and not used to train base models. Abuse monitoring may keep data for a short time unless an exception is approved. "Global" deployments may process data outside your region | Microsoft shops with Entra ID; OpenAI models under a Microsoft contract |
| **Google Vertex AI** | Google says it does not train on Vertex AI customer data without permission. Generative AI on Vertex is listed under Google Cloud's HIPAA BAA scope. Some caching is on by default and can be turned off | GCP and BigQuery shops; Gemini and some partner models |
| **OpenAI API direct** | API data is not used for training by default. A BAA is available for eligible endpoints, with zero data retention or modified abuse monitoring. Data residency (for example US or Europe) is offered for some customers | Fastest access to OpenAI's newest features |
| **Anthropic API direct** | Not used for training without permission. Zero data retention by arrangement. A BAA covers its HIPAA-ready API setup; under that BAA, covered models keep data for 30 days (no zero data retention unless Anthropic agrees), and some features, such as the Batch and Files APIs, are not covered | Fastest access to Claude's newest features |
| **Self-hosted open weights** (Llama, Mistral, Qwen and others, served with vLLM) | Data never leaves the customer. You own GPUs, patching, scaling and quality | Air-gapped, on-prem, strict residency; high steady volume |

**Step 3: score the allowed options** on the customer's own eval set, not on public benchmarks:

| Criterion | How to measure | Weight (example) |
|---|---|---|
| Quality on their golden set | Step and answer accuracy | 35% |
| Compliance fit | Pass/fail first, then how much extra paperwork | Gate |
| Latency | p95 time to first token and total, from their region | 15% |
| Cost | Cost per case at the expected volume, after caching | 20% |
| Operations | Rate limits, uptime history, regional failover | 15% |
| Lock-in | How hard it is to switch later | 15% |

**Step 4: keep it switchable.** Put an LLM gateway or a thin adapter in front of the models, and use aliases like `claims-default`. Run the golden set on any new model before switching. See [LLM gateway](ai-llm-basics.md#llm-gateway-system-design) and [Model routing](ai-llm-basics.md#model-routing).

**Diagram:**

```mermaid
flowchart TD
    A{"Can data leave the customer's network?"} -->|"no, or air-gapped"| SH["Self-hosted open-weight model, vLLM in their VPC"]
    A -->|"only into their cloud account"| CL{"Which cloud?"}
    CL -->|"AWS"| BR["Bedrock with PrivateLink"]
    CL -->|"Azure"| AZ["Azure OpenAI with private endpoint"]
    CL -->|"GCP"| VX["Vertex AI with Private Service Connect"]
    A -->|"yes, with contract terms"| API["Direct API with BAA or ZDR if needed"]
    SH --> EV["Run their golden set"]
    BR --> EV
    AZ --> EV
    VX --> EV
    API --> EV
    EV --> PICK["Pick best allowed model, keep a gateway alias"]
```

**Worked example:** the routing config for MedLine Hospitals (fictional), an AWS customer under HIPAA. It lives in the gateway, so code never names a provider directly.

```yaml
# llm-gateway/routes.yaml  (MedLine Hospitals, reviewed with their CISO on 2026-11-20)
data_classes:
  phi:       { allowed: [bedrock-private],   log_prompts: masked, retention_days: 0 }
  internal:  { allowed: [bedrock-private],   log_prompts: masked, retention_days: 30 }
  public:    { allowed: [bedrock-private, selfhost-vllm], log_prompts: full, retention_days: 30 }

backends:
  bedrock-private:
    type: aws-bedrock
    region: us-east-1               # their BAA covers this region and these models
    network: privatelink            # no public internet
  selfhost-vllm:
    type: openai-compatible
    url: http://vllm.ml.svc.cluster.local:8000/v1

aliases:
  clinical-summary:                 # used by the discharge-summary feature
    data_class: phi
    primary:  { backend: bedrock-private, model: "<approved-large-model-id>" }
    fallback: { backend: bedrock-private, model: "<approved-small-model-id>" }
    eval_gate: golden/clinical-summary-v12   # new model must pass this before switching
```

**Common mistakes:**
- Picking a model from a public leaderboard, then finding out in week 6 that the customer's legal team will not sign.
- Believing "enterprise plan" means "HIPAA covered". Check the exact model, endpoint and feature list.
- Hard-coding one provider's SDK across all services.
- Forgetting the fallback model also needs to be approved **and** evaluated.

| Good | Bad |
|---|---|
| "First the allowed list, then evals on their data, then cost" | "Model X tops the leaderboard, let's use it" |
| Gateway aliases and a fallback that is also approved | Provider SDK calls spread across 12 services |
| Written answers from security on data classes | "I think it should be fine" |

**Practice task:** Write a one-page provider memo for a fictional Azure-only bank that wants a document Q&A assistant over internal policies, no customer PII. List 3 options, the limits, a scoring table and a recommendation.

**Done when:** the memo starts from the bank's limits, every option has a data-terms line with a link to the official page, and the recommendation names a fallback and an eval gate.

**Learn more:** [Amazon Bedrock data protection](https://docs.aws.amazon.com/bedrock/latest/userguide/data-protection.html), [Azure OpenAI data privacy](https://learn.microsoft.com/en-us/azure/foundry/responsible-ai/openai/data-privacy), [Vertex AI data governance](https://cloud.google.com/vertex-ai/generative-ai/docs/data-governance).

**Say this in the interview:**

> "I start from the customer's limits, not from a leaderboard. I ask where data may go, which data classes are involved, which clouds and vendors are already approved, and whether they need a BAA or zero data retention. Inside that allowed list, I run their golden set and compare quality, latency and cost per case. I put a gateway alias in front, so we can switch models later with an eval gate, and I make sure the fallback model is approved too."

**They may ask next:**
- **The customer is Azure-only but the best model for the task is elsewhere. What do you do?** Show the eval gap in numbers. If the gap matters, present it as an option with the extra review cost. If not, use the allowed model.
- **When would you self-host?** Air-gapped sites, strict residency, or high steady volume where GPUs are cheaper than per-token pricing. See [GPU and memory math](ai-inference-training.md#gpu-and-memory-math).
- **How do you handle a model being retired?** Aliases in the gateway, a scheduled eval run on the replacement, and a written change note to the customer.

**Say this in the interview** (the whole AI section in one go):

> "For AI work at a customer I start with their limits and their data. I pick providers they are allowed to use, build retrieval that respects their permissions, and keep agents at the smallest unit of autonomy. I prove quality with a golden set from their real cases, graded step by step, and I trace every step so I can find and replay failures. That is how skeptics become supporters."

---

## Customer skills in short

**In one line:** Customer skills are the half of the FDE job that decides whether good code gets used: discovery, scoping, trade-offs, updates, bad news, UAT and ROI. They are fully taught in [Customer skills for FDEs](fde-customer-skills.md).

**Story:** A family doctor vs a lab machine. The lab machine gives correct numbers. The doctor asks the right questions, explains the numbers kindly, agrees on a plan and checks in next week. Patients trust the doctor, not the machine.

**How it works:** the 10 skills you will be tested on, and where each is taught.

| Skill | What "good" sounds like | Learn it |
|---|---|---|
| Discovery and scoping | "Before we build, what decision will this help you make, and how do you make it today?" | [Discovery and scoping](fde-customer-skills.md#discovery-and-scoping) |
| Requirements by watching | "Can I sit with two analysts for a morning?" | [Requirements gathering](fde-customer-skills.md#requirements-gathering) |
| Finding the Delta | "The product does X; you need Y; the gap is data and approvals" | [Finding the Delta](fde-customer-skills.md#finding-the-delta) |
| Sequencing by risk | "We do the risky data access first, the UI last" | [Scoping and sequencing](fde-customer-skills.md#scoping-and-sequencing) |
| Trade-offs | "We can have all 5 reports in 6 weeks, or 2 in 2 weeks with the same quality" | [Scope, speed and quality](fde-customer-skills.md#scope-speed-and-quality) |
| Time-to-value | "Something real in your hands in week one" | [Time-to-value and the walking skeleton](fde-customer-skills.md#time-to-value-and-the-walking-skeleton) |
| Options | "Three options, my recommendation, and what I need from you by Friday" | [Presenting options](fde-customer-skills.md#presenting-options) |
| Stakeholders | "Who will say no to this, and what evidence would change their mind?" | [Stakeholder management](fde-customer-skills.md#stakeholder-management) |
| Updates and bad news | Value first, risk with a decision needed; bad news early, with a plan | [Executive reporting](fde-customer-skills.md#executive-reporting), [Delivering bad news](fde-customer-skills.md#delivering-bad-news) |
| UAT, ROI, feedback, handover | "Your team signs off with these test scripts; here is the money saved; here is the runbook" | [UAT](fde-customer-skills.md#user-acceptance-testing-uat), [ROI and AI impact](fde-customer-skills.md#roi-and-ai-impact), [Technical writing](fde-customer-skills.md#technical-writing-for-customers), [Product feedback loop](fde-customer-skills.md#the-product-feedback-loop), [Productized consulting](fde-customer-skills.md#productized-consulting) |

**Say this in the interview:**

> "Good code that nobody adopts is a failed engagement. So I put the same care into the customer side: I find the real problem by watching, I sequence by risk, I give something useful in week one, I share bad news early with a plan, and I hand over with docs and UAT the customer signs. And I write down what repeats, so our product gets better."

---

## The FDE interview loop

**In one line:** Most FDE loops have a recruiter call, one or two coding rounds, a system or data design round, a **decomposition** or case round, a client simulation or behavioral round, and a hiring-manager talk. AI labs often add a take-home. All details below are **reported**.

**Story:** A selection trial for a state cricket team. Nets (coding), a practice match (design), a captaincy chat (decomposition) and an interview with the selectors (behavioral). You can be the best batsman and still not be picked if you cannot read the game.

**How it works:** loops as reported by the sources.

| Company | Reported loop | Notes | Source |
|---|---|---|---|
| **Palantir** | Recruiter 30m → Karat coding 60m → onsite coding 60m → system/data design 60m → decomposition 60m → behavioral 45m → hiring manager 60m | Python preferred, Java accepted. BFS is the most reported graph topic. Design is often Foundry-style pipelines. Decomposition is reported as the biggest filter in FDE loops. Palantir publishes "Navigating Open-Ended Questions" guidance | Aced guide, Teki guide |
| Palantir (more) | 5–6 rounds over 28–35 days; about 20 minutes of behavioral questions inside **every** technical round; strong coders get rejected on culture fit | | Teki guide |
| **OpenAI** | Recruiter → take-home of about 5 hours on OpenAI APIs → walkthrough deep dive → onsite of 3–4 hours | | Aced guide |
| **Anthropic** | Titles reported as Applied AI Engineer or Forward Deployed Engineer. Recruiter → take-home → hiring manager → a timed coding screen (Aced: often 90 minutes, CodeSignal style; Teki: a progressive coding assessment plus a prompt engineering part) → technical rounds → behavioral and mission round | | Aced guide, Teki guide |
| **Databricks** | Spark, SQL, RAG, MLflow, lakehouse topics | | Aced guide |
| **Scale AI** | Defense and government work, PySpark, data cleaning | | Aced guide |
| **Ramp** | SSO, accounting integrations, data migration | | Aced guide |

**What each round scores, and where to practise:**

| Round | What they score | Practise here |
|---|---|---|
| Coding | Clean working code, talking while coding, tests, graphs and BFS | [DSA coding round](dsa-coding-round.md#how-the-coding-round-works), [Python for the coding round](python-for-java-engineers.md#python-for-the-coding-round) |
| System / data design | Design under enterprise limits: SSO, VPC, audit, compliance, legacy data | [Customer-framed system design](#customer-framed-system-design) |
| Decomposition | Clarify before solving, stakeholders, metrics, risk order, walking skeleton | [The decomposition round](#the-decomposition-round) |
| Client simulation | Calm, honest, clear with a non-technical or upset customer | [Client simulation round](#client-simulation-round) |
| Take-home | Scope, quality, evals, a clear README and demo | [The take-home assignment](#the-take-home-assignment) |
| Behavioral | Ownership, customer impact, "I" not "we", learning from failure | [Behavioral questions for FDEs](#behavioral-questions-for-fdes) |

**Diagram:**

```mermaid
flowchart LR
    R["Recruiter"] --> C1["Coding screen"]
    subgraph ONSITE["Onsite loop"]
        C2["Coding"]
        D["System or data design"]
        DEC["Decomposition"]
        B["Behavioral or client role-play"]
    end
    C1 --> ONSITE
    ONSITE --> HM["Hiring manager"]
    HM --> O["Offer"]
```

**Say this in the interview** (when the recruiter asks if you have questions about the process):

> "Could you tell me which rounds are in the loop, and whether there is a decomposition or client role-play round? I would also like to know if I can code in Python or Java, and whether behavioral questions are part of the technical rounds too."

---
## The decomposition round

**In one line:** In the decomposition round you get a vague enterprise problem and 45–60 minutes. You are scored on how you **clarify, structure and order** the work out loud, not on finding one right answer.

**Story:** A new station master at a crowded junction.
- On day one he is told: "Trains are always late here. Fix it."
- A weak station master starts repainting the signals.
- A good one first asks: late compared to what? Which trains? Since when? Who decides the platform? Where do the timings come from?
- He then fixes the one thing that causes most delays, tries it on one platform for a week, and only then changes the whole station.

**Why an FDE needs it:** It is the real job in miniature. The Aced guide calls it "the single biggest filter in the FDE process", and reports that the most common rejection in this round is **jumping to a solution before scoping**. Teki quotes an interviewer: "Slow is smooth, smooth is fast. Understand the problem before jumping in."

**How it works:** what interviewers score (Aced guide):
- Clarifying before solving.
- Naming the data you do not have yet.
- Naming stakeholders and success metrics.
- Saying your assumptions out loud and labelling them as assumptions.
- Breaking the problem into workstreams and ordering them **by risk**.
- A **walking-skeleton MVP** first: the thinnest version that works end to end.
- Failure modes.
- Narrating your thinking the whole time.

**The 5-step framework** (from the Aced guide), with a time budget for 50 minutes:

| Step | What you do | Time | Phrases that help |
|---|---|---|---|
| 1. Clarify the goal | Restate the problem. Ask what decision or outcome matters, for whom, and by when. Ask what "better" means in numbers | 8 min | "Let me restate it to check I have it right..." / "What would make this a success in 6 months?" |
| 2. Stakeholders and success metrics | List who uses it, who pays, who can say no, who is affected. Pick one main metric and 1–2 guardrail metrics | 7 min | "Who would be upset if this went wrong?" / "The main metric is X; guardrails are Y and Z" |
| 3. Map inputs, owners and freshness | For each data source: what it holds, who owns it, how you get it, how fresh, how clean | 8 min | "I am assuming the GPS data comes every 10 seconds. I'd check that in week one" |
| 4. Workstreams and order | Split into 4–6 workstreams. Order by **risk and dependency**, not by fun | 12 min | "The riskiest unknown is data access, so that goes first" |
| 5. Walking skeleton, then iterate | The thinnest end-to-end version in 2–4 weeks; how you grow it; failure modes | 15 min | "The first version only reads and suggests. Nothing writes" |

**Diagram:**

```mermaid
flowchart LR
    A["1 Clarify the goal"] --> B["2 Stakeholders and metrics"]
    B --> C["3 Inputs, owners, freshness"]
    C --> D["4 Workstreams ordered by risk"]
    D --> E["5 Walking skeleton MVP"]
    E --> F["Iterate and add autonomy"]
    E --> G["Failure modes and fallbacks"]
```

**Common mistakes:**
- Naming a tech stack in the first five minutes ("I'd use Kafka and a vector DB").
- Asking 20 questions and never deciding. After a few questions, **state assumptions** and move on.
- No metric, or a metric nobody can measure.
- Ordering by what is fun to build instead of what is risky.
- Forgetting humans: who uses it, who trusts it, what happens when it is wrong.
- Going quiet. Silence reads as being stuck.

| Good | Bad |
|---|---|
| "Before I design, may I ask four questions?" | "So, we'll build a microservice..." |
| "Assumption, to check: the call data has timestamps for each stage" | Treats guesses as facts |
| "The first version only shows a dashboard to one district" | "We'll launch city-wide" |
| "If GPS drops, we fall back to the current manual process" | No failure modes |

**Practice task:** Do each of the 3 cases below alone, out loud, with a 50-minute timer, before you read the sample. Record yourself.

**Done when:** in your recording you ask clarifying questions in the first 5 minutes, say "assumption" at least 3 times, name one main metric, order workstreams by risk, and describe a walking skeleton before minute 35.

**Learn more:** [Scoping and sequencing](fde-customer-skills.md#scoping-and-sequencing), [Time-to-value and the walking skeleton](fde-customer-skills.md#time-to-value-and-the-walking-skeleton), [Tell me about a time you delivered under ambiguity](senior-engineering.md#tell-me-about-a-time-you-delivered-under-ambiguity).

**Say this in the interview** (your opening line in any decomposition round):

> "Before I jump to a solution, I would like to make sure I understand the goal. Let me ask a few questions, then I will state my assumptions, map the stakeholders and the data, and order the work by risk. I will aim for a thin first version that works end to end, and I will talk through what could go wrong."

**They may ask next:**
- **"You have no more information. Just decide."** Say "Then I will assume X, Y and Z, and I will check them in week one," and move on.
- **"What would you cut if you had half the time?"** Cut breadth, not the end-to-end path. Keep one district, one fraud type or one lane.

### Case 1: reduce 911 emergency response times

**The prompt** (reported by the Aced guide): "A major city wants to reduce 911 emergency response times. They have call data, traffic data and ambulance GPS data."

**Step 1: clarify the goal** (spoken):

> "Let me restate it. The city wants ambulances to reach people faster after a 911 call. Can I ask a few things? First, which part of the response is the problem: answering the call, deciding which ambulance to send, or driving there? Second, what number do they track today: the average, or the 90th percentile? Third, all emergency types, or medical calls only? And fourth, is there a target, like a national standard, or a political promise with a date?"

Interviewer answers (typical): "Medical calls. They track the 90th percentile. The mayor promised a 10% cut within a year. They don't know which part is slow."

**Assumptions** (say each one, write it down):
- A1: The dispatch system records a timestamp for each stage: call received, call answered, unit assigned, unit en route, unit on scene. *(Check in week 1.)*
- A2: Ambulance GPS pings arrive every 5–15 seconds.
- A3: Traffic data is a commercial feed with road speeds by time of day.
- A4: Humans keep the final say on which unit goes. We advise, we do not auto-dispatch.

**Step 2: stakeholders and metrics:**

| Stakeholder | What they care about |
|---|---|
| Mayor's office | The promised 10% cut, public trust |
| 911 center director | Dispatcher workload, no new risk |
| Dispatchers | A tool that is fast and does not slow them during a call |
| EMS operations chief | Ambulance coverage across the city, crew fatigue |
| Ambulance crews | Sensible routes; not being sent across the city all day |
| City IT and security | Access to the dispatch system, data protection |
| Privacy or legal officer | Caller location and health data |

- **Main metric:** 90th percentile time from call received to unit on scene, for medical calls.
- **Guardrails:** dispatcher time per call does not go up; no area left without coverage for more than N minutes; crew hours per shift within limits.
- **Diagnostic metrics:** time per stage (answer, decide, turnout, drive).

**Step 3: inputs, owners, freshness:**

| Data | Owner | How we get it | Freshness | Risk |
|---|---|---|---|---|
| Call records with stage timestamps | 911 center, in the dispatch vendor's database | Read replica or nightly export | Real time inside; we may get nightly | Clock differences between systems; missing stages |
| Ambulance GPS | EMS fleet system | Stream or API | Seconds | Gaps in tunnels; device ids not matching unit ids |
| Traffic speeds | Commercial vendor | API | Minutes | Licence terms; coverage of small roads |
| Unit status (available, at hospital) | Dispatch system | Same as calls | Real time | Crews forget to press status buttons |

**Step 4: workstreams, ordered by risk:**

| Order | Workstream | Why this order |
|---|---|---|
| 1 | **Data access and joining**: get 90 days of calls + GPS, match unit ids, fix clocks | Highest risk. Without it nothing else works. Needs city IT and the vendor |
| 2 | **Baseline: where does the time go?** Split p90 into stages per district and hour | Tells us which lever matters. The answer may be "call answering", not "driving" |
| 3 | **Quick lever, chosen by the baseline.** For example: recommend the unit with the shortest **drive time**, not the shortest straight-line distance | Often a real gain with low risk, because humans still decide |
| 4 | **Coverage planning**: where idle ambulances should wait, by hour, from demand forecasts | Bigger gain, more change for crews, so later |
| 5 | **Rollout and training**: one district, then the city | Trust and adoption |

**Step 5: walking skeleton** (weeks 1–4):
- Week 1–2: a read-only dashboard for **one district**, last 90 days: p90 per stage, per hour.
- Week 3–4: in that district, show dispatchers a **suggested unit** with estimated drive time in a side panel. They still choose. We log whether they took the suggestion.
- Then: compare p90 in that district with similar districts. Expand only if the number moves and dispatchers like it.

```mermaid
flowchart LR
    CAD["Dispatch call records"] --> J["Join and clean: unit ids, clocks"]
    GPS["Ambulance GPS"] --> J
    TR["Traffic speeds"] --> ETA["Drive time estimate"]
    J --> BASE["Baseline: time per stage"]
    J --> ETA
    ETA --> SUG["Suggested unit in side panel"]
    SUG --> DISP["Dispatcher decides"]
    DISP --> LOG["Log choice and outcome"]
    LOG --> BASE
```

**Failure modes:**
- **GPS gaps** → use the last known position with an age warning; never hide that data is old.
- **The suggestion is wrong** (unit is busy but status not updated) → show status age; dispatcher can override in one click.
- **Our system is down** → dispatch works exactly as before. We are never in the critical path for the first version.
- **Gaming the metric** (marking "on scene" early) → compare with GPS arrival time.
- **Privacy** → caller details stay in the city's environment; we work on call ids and coarse locations where possible.

**One-minute close** (spoken):

> "So my plan: first get the call and GPS data joined for one district, because that is the biggest risk. Then measure where the time goes before choosing a fix. The likely first lever is suggesting the unit with the shortest real drive time, shown to dispatchers who still decide. We measure the 90th percentile per stage, with guardrails on dispatcher time and coverage. If it moves the number in one district, we expand, and only then look at moving idle ambulances by forecast."

### Case 2: unify fraud detection across three legacy bank systems

**The prompt** (reported by the Aced guide): "A regional bank wants to unify fraud detection across three legacy systems acquired through M&A."

**Step 1: clarify the goal** (spoken):

> "The bank bought two other banks and now has three systems, each catching fraud in its own way. Before I go further: which fraud types matter most: cards, online banking takeovers, wires, cheques? What is the pain today: losses, too many false alerts, or a customer who has accounts in two systems getting checked twice and inconsistently? Are the three core banking systems going to be merged soon, or will they live for years? And what do the regulators and the bank's model risk team require before a new detection approach goes live?"

Interviewer: "Card and online banking fraud. The pain is losses through gaps: fraudsters move between the old banks' accounts. Cores will stay separate for at least 2 years. Model risk must approve any new model."

**Assumptions:**
- A1: One system is a mainframe sending nightly batch files; one is an Oracle database; one is a newer SaaS core with APIs.
- A2: Each bank has its own customer id. No shared customer key exists.
- A3: Each system has its own rules engine and its own analyst team and queue.
- A4: We cannot change the three cores. We read from them.

**Step 2: stakeholders and metrics:**

| Stakeholder | What they care about |
|---|---|
| Chief Risk Officer (sponsor) | Fraud losses, regulator view |
| Fraud operations head and analysts | One queue, fewer false alerts, clear reasons |
| BSA/AML and compliance officer | Nothing gets missed; audit trail |
| Model risk management | Documented, explainable, validated models |
| IT owners of each core | Load on their systems, change windows |
| Customers | Fewer wrongly blocked cards |

- **Main metric:** fraud losses in basis points of transaction value, especially **cross-system** cases.
- **Guardrails:** false-positive rate and customer friction (blocked good transactions) do not rise; analyst time per alert does not rise.
- **Diagnostics:** detection rate on known fraud cases; time from first bad transaction to alert.

**Step 3: inputs, owners, freshness:**

| Data | Owner | How | Freshness | Risk |
|---|---|---|---|---|
| Bank A: mainframe transactions | Bank A IT | Nightly fixed-width files over SFTP | 24 hours | Format docs missing; EBCDIC encoding |
| Bank B: Oracle core | Bank B IT | CDC from the database log | Seconds to minutes | DBA approval; load on production |
| Bank C: SaaS core | Vendor | REST API and webhooks | Minutes | API rate limits |
| Customer master in each bank | Each bank | Same as above | Daily | No shared key |
| Confirmed fraud cases | Fraud ops | Case tool export | Daily | Labels inconsistent across banks |

**Step 4: workstreams, ordered by risk:**

| Order | Workstream | Why |
|---|---|---|
| 1 | **Data access** to all three, starting with the hardest (mainframe files) | Longest lead time: approvals, formats |
| 2 | **Entity resolution**: match the same person across three banks (name, date of birth, address, phone, device) | The whole value depends on it; wrong merges are a privacy and fairness risk |
| 3 | **One event model**: normalize transactions into one schema | Lets one set of rules or models run on all data |
| 4 | **Rules parity in shadow mode**: run each bank's existing rules on the unified data and compare alerts | Proves we lose nothing before anything changes. Model risk will ask |
| 5 | **Cross-system detection**: new rules or models that see the whole customer | The new value |
| 6 | **One analyst queue** with reasons shown | Adoption |

**Step 5: walking skeleton:**
- Weeks 1–4: **one fraud type** (card-not-present), all three sources, **daily batch** (the slowest source sets the pace), simple entity matching on exact keys. Output: a list of customers with fraud signals in more than one bank, reviewed by two analysts in a spreadsheet-like view.
- Then: probabilistic matching with a human review of uncertain matches, near-real-time for Banks B and C, rules parity in shadow, and only after model-risk sign-off, live alerts.
- For the full data design of a pipeline like this, see [Design walkthrough: unify three legacy sources into one model](data-engineering.md#design-walkthrough-unify-three-legacy-sources-into-one-model).

```mermaid
flowchart LR
    A["Bank A mainframe files"] --> L["Landing, raw"]
    B["Bank B Oracle via CDC"] --> L
    C["Bank C SaaS API"] --> L
    L --> N["Normalize to one event model"]
    N --> ER["Entity resolution"]
    ER --> S["Shadow rules: parity check"]
    ER --> X["Cross-bank signals"]
    S --> Q["One analyst queue"]
    X --> Q
```

**Failure modes:**
- **Wrong merge** of two different people → one person sees, or is judged by, another person's data. Use high thresholds, human review of uncertain matches, and an "unmerge" path.
- **Late mainframe file** → alerts from Bank A data are a day late. Show data freshness on every alert.
- **Rules parity fails** → do not switch anything off. Keep old systems until parity is proven and signed off.
- **Explainability** → every alert shows the rule or the top features. Model risk needs it; analysts trust it.
- **Load on old cores** → read from replicas and logs, not production tables.

**One-minute close:**

> "I would start with data access, because the mainframe files and approvals take longest, and with entity resolution, because the value is seeing one customer across three banks. First version: one fraud type, daily, a list of cross-bank customers for two analysts to review. In parallel I prove rules parity in shadow mode, so we never lose detection the bank already has. Only after model-risk sign-off do new alerts go live, with reasons shown. The main metric is cross-system fraud loss, with guardrails on false positives and analyst time."

### Case 3: an AI agent that reroutes shipments automatically

**The prompt** (reported by the Aced guide): "A logistics firm wants an AI agent to handle automated shipment rerouting."

**Step 1: clarify the goal** (spoken):

> "So when something goes wrong with a shipment, like a port closure or a truck breakdown, they want an agent to pick a new route by itself. Can I ask: what triggers a reroute today, and who decides? How many reroutes a day, and how long does each take a planner? What does a bad reroute cost: a late delivery, a penalty, a cost overrun? And which systems would the agent need to read and write: the transport management system, carrier portals, customer notifications?"

Interviewer: "About 400 reroutes a day, 25 minutes each for a planner. Bad reroutes can cost a lot: penalties and expensive carriers. They use a TMS with an API, and carriers send tracking events."

**Assumptions:**
- A1: The TMS has read APIs for shipments, and write APIs to book a carrier or change a route.
- A2: Carrier tracking events arrive as EDI or API events, sometimes late.
- A3: Rate cards and customer contracts (delivery promises, penalties) exist, some only as PDFs.
- A4: "Automated" is the goal, but we start with humans approving.

**Step 2: stakeholders and metrics:**

| Stakeholder | What they care about |
|---|---|
| VP Operations (sponsor) | Planner time, on-time delivery |
| Planners | A tool they trust; not being blamed for its mistakes |
| Finance | Cost per reroute, no surprise carrier bills |
| Customer service | Customers told in time |
| Carriers | Clean bookings, no cancellations |
| IT and security | Agent write access to the TMS |

- **Main metric:** planner minutes per disrupted shipment, **with** on-time delivery for disrupted shipments not going down.
- **Guardrails:** cost per reroute vs planner baseline; wrong-reroute rate (needs reversal); zero duplicate bookings.
- **Adoption metric:** share of agent proposals accepted without edits.

**Step 3: inputs, owners, freshness:**

| Data | Owner | Freshness | Risk |
|---|---|---|---|
| Shipments and routes (TMS) | Ops IT | Real time via API | Write access needs approval |
| Carrier tracking events | Carriers via EDI or API | Minutes to hours | Late or missing events |
| Disruption feeds (weather, ports) | Vendors | Minutes | False alarms |
| Rate cards | Procurement | Monthly | Spreadsheets, versions |
| Customer contracts | Commercial team | Rarely changes | PDFs, need extraction |

**Step 4: workstreams, ordered by risk:**

| Order | Workstream | Why |
|---|---|---|
| 1 | **Disruption detection** from tracking and feeds: which shipments are at risk | If this is noisy, everything after is noise |
| 2 | **Option generation with a normal optimizer or rules**: feasible routes, carriers, cost, ETA | The math part should be code, not an LLM guess |
| 3 | **Agent proposal**: the LLM reads the case, calls tools, picks among the computed options, explains why in plain words | The language part fits an LLM: reading contracts, explaining |
| 4 | **Human approval UI and action tools** with idempotency keys | Safe writes; no double bookings |
| 5 | **Evals and traces**: golden set from 500 past reroutes, step grading | Proof for planners and the VP |
| 6 | **Autonomy expansion**: auto-approve low-value, low-risk lanes after evals pass | The "automated" goal, earned step by step |

**Step 5: walking skeleton:**
- Weeks 1–3: for **one lane** (say Mumbai to Bengaluru road freight), the agent reads disruptions and posts a **proposal** (2–3 options with cost and ETA, and a recommendation) into the planner's queue. **No write tools at all.**
- Weeks 4–6: planner clicks "approve" and the system books through the TMS API with an idempotency key. The agent never books by itself.
- Later: auto-approve where the option is cheaper than baseline, within contract rules, and under a value limit, with 10% sampled for human review.

```mermaid
sequenceDiagram
    participant EV as Tracking and disruption events
    participant AG as Agent
    participant RO as Route optimizer
    participant PL as Planner
    participant TMS as TMS API
    EV->>AG: Shipment at risk
    AG->>RO: Get feasible options
    RO-->>AG: 3 options with cost and ETA
    AG->>AG: Check contract rules, write explanation
    AG->>PL: Proposal and reasons
    PL->>TMS: Approve, book with idempotency key
    TMS-->>PL: Booked
```

**Failure modes:**
- **Duplicate bookings** from retries → idempotency key per shipment and decision; the TMS call is checked before retry.
- **Hallucinated carrier or price** → the agent may only choose among optimizer options; the price comes from the rate card tool, never from the model.
- **Agent loops** or slow answers → max steps, timeout, then "send to planner".
- **Bad data** (late tracking events) → show event age; lower confidence; route to a human.
- **Kill switch** → one flag turns the agent back to "suggest only" for a lane or for all.
- **Cost drift** → daily report: agent-chosen cost vs planner baseline for similar cases.

**One-minute close:**

> "I would not start with a fully automated agent. First I make disruption detection reliable, and I keep route options and prices in a normal optimizer, because that math should not be guessed by a model. The agent's job is to read the case and the contract, pick among computed options and explain why. Version one proposes for one lane and a planner approves. With step-level evals from past reroutes and traces of every decision, we move low-risk lanes to auto-approve, with a kill switch and idempotent bookings."

---

## Customer-framed system design

**In one line:** FDE system design is normal system design **plus** the customer's limits: their identity provider, their network, their compliance rules, their old systems, their audit needs and their rollout process.

**Story:** Designing a house for a joint family on an existing plot. You cannot move the plot, the well or grandmother's room on the ground floor. A good architect starts from these limits instead of drawing a dream house first.

**Why an FDE needs it:** Questions like "Design a private, VPC-deployed RAG system for a healthcare customer with HIPAA constraints and 50M documents" are reported in FDE loops (Aced guide). The interviewer listens for trust boundaries, SSO, audit, evals and rollout, not only boxes and arrows.

**How it works:** use the normal steps from [How to answer a system design question](system-design.md#how-to-answer-a-system-design-question), and add six customer questions at the start:

| Ask about | Example question |
|---|---|
| Where it runs | "Our cloud, their cloud account, their data center, or air-gapped?" |
| Identity | "Which identity provider? Okta, Entra ID? SAML or OIDC? Do they need SCIM?" |
| Data classes | "Is there PHI, PII, card data? Any data that cannot leave a region?" |
| Compliance | "HIPAA, SOC 2, GDPR, FedRAMP? Do we have a BAA?" |
| Existing systems | "Where does the data live today, and who owns it?" |
| Change process | "Do they have a change board? How do releases get approved?" |

**Common mistakes:**
- Designing a SaaS system, then saying "and we can deploy it in their VPC" at the end.
- No audit log. In regulated industries "who saw what, when" is a requirement.
- Forgetting how users log in.
- No rollout plan: everything goes live for everyone on day one.

**Learn more:** [Where the software runs](enterprise-integration.md#where-the-software-runs-saas-customer-vpc-on-prem-air-gapped), [Security and compliance](enterprise-integration.md#security-and-compliance-soc-2-hipaa-gdpr-data-residency), [System design: a chatbot over company documents](ai-rag.md#system-design-a-chatbot-over-company-documents).

### Design 1: private RAG for a HIPAA healthcare customer

**The prompt** (reported by the Aced guide): "Design a private, VPC-deployed RAG system for a healthcare customer with HIPAA constraints and 50M documents."

**Clarifying questions** (with assumed answers, say them out loud):

| Question | Assumed answer |
|---|---|
| Who asks questions, and about what? | 20,000 clinicians and staff at MedLine Hospitals (fictional). Two kinds: questions about **one patient's** records ("summarize this patient's last 3 discharge notes") and questions about **policies and guidelines** |
| What are the 50M documents? | Clinical notes, discharge summaries, lab reports (PHI), and about 200,000 policy and guideline documents (no PHI) |
| Where must it run? | In the hospital's own AWS account. No PHI on the public internet |
| Which model access is allowed? | A model provider under the hospital's BAA through their cloud (for example Bedrock in their account), or a self-hosted model |
| Identity? | Entra ID with SAML; users already have roles and care-team groups in the EHR |
| Answers in real time? | Yes, p95 under 8 seconds; new notes searchable within 15 minutes |

**Requirements:**
- **Functional:** ask a question, get an answer with citations to source documents; patient-scoped mode and policy mode; feedback button; admin view for audit.
- **Non-functional:** PHI never leaves the hospital's VPC except to approved services under the BAA; every access logged; a user only retrieves documents they may see in the EHR; p95 < 8 s; 99.9% availability in working hours; encryption at rest with the hospital's keys.

**Capacity estimates** (say "assumption" for each number):

| Item | Math | Result |
|---|---|---|
| Average document size | Assume about 3,000 tokens | |
| Chunks | 50M docs × about 7 chunks (500-token chunks, some overlap) | **about 350M chunks** |
| Vector size | 1,024 dims × 4 bytes (float32) = 4 KB; with int8 quantization about 1 KB | **about 1.4 TB float32, or about 350 GB int8**, plus index overhead |
| Chunk text | 350M × about 2 KB | **about 700 GB** |
| One-time embedding | 350M chunks × 500 tokens = 175B tokens (the overlap makes it more than 50M × 3,000 = 150B). Assumption, not a measured number: 20,000 tokens/s per GPU (real speed depends on the embedding model and the GPU). That gives 8.75M GPU-seconds, about 2,400 GPU-hours. On 16 GPUs: about 6.3 days | Measure the real speed on a 100,000-doc sample first |
| Queries | 5,000 daily users × 10 questions = 50,000/day; about 0.6 per second average; peak 10× | **about 6 queries/s at peak** |
| Tokens per answer | 6 chunks × 500 + 1,000 prompt + 400 output | **about 4,400 tokens**; about 220M tokens/day |
| New documents | Assume 100,000 per day | Small, steady embedding load |

**The key design insight:** most questions are **patient-scoped**. Filtering by `patient_id` first means each search covers a few hundred chunks, not 350M. So split the store: a **patient index** partitioned by patient, where a metadata filter does most of the work, and a much smaller **policy index** (about 200,000 documents) with full hybrid search. This cuts cost and makes permissions simpler.

**Trust boundaries:**

```mermaid
flowchart LR
    subgraph HOSP["Hospital network and Entra ID"]
        U["Clinician browser"]
        EHR["EHR system of record"]
    end
    subgraph VPC["Hospital AWS account, private subnets"]
        ALB["Internal load balancer"]
        API["RAG API: authz, retrieval, prompts"]
        ING["Ingestion workers"]
        VS["Vector and keyword index"]
        DB["Metadata and ACL store"]
        AUD["Audit log, write once"]
        S3["Document store, KMS encrypted"]
    end
    subgraph AWSSVC["AWS services under the BAA"]
        LLM["Model endpoint via PrivateLink"]
        EMB["Embedding model in VPC"]
    end
    U -->|"SAML SSO, TLS"| ALB --> API
    EHR -->|"HL7 or FHIR feed"| ING
    ING --> S3
    ING --> EMB --> VS
    ING --> DB
    API --> VS
    API --> DB
    API --> LLM
    API --> AUD
```

- **Boundary 1:** user to the API. SAML SSO through Entra ID; the API trusts only signed assertions; session tokens are short-lived.
- **Boundary 2:** the VPC to the model endpoint. Only through PrivateLink to a service under the BAA. Or a self-hosted model inside the VPC if the hospital prefers.
- **Boundary 3:** the EHR to ingestion. A read-only feed; we never write to the system of record.

**Data flow for one question:**
1. The user logs in with SSO. The API gets the user id, role and care-team groups.
2. **Authorization first:** for patient mode, check in the ACL store (synced from the EHR) that this user may see this patient. If not, stop and log the attempt.
3. Retrieve: filter by `patient_id` and document ACLs, then hybrid search (keyword + vector), then rerank the top 40 to 6.
4. Build the prompt: system rules, the 6 chunks with ids, the question. Mask fields the task does not need (minimum necessary).
5. Call the model over PrivateLink. The model must cite chunk ids or say "not found in the record".
6. Check the citations exist and belong to the allowed set. Return the answer with links to the source documents.
7. Write the audit record: who, when, which patient, which document ids were retrieved and shown, model and prompt version. Not the full PHI text, unless the hospital's policy requires it.

**SSO, roles and access:**
- SAML or OIDC with the hospital's Entra ID; SCIM to create and remove users automatically, so a staff member who leaves loses access the same day. See [SCIM](enterprise-integration.md#scim-creating-and-removing-users-automatically).
- Access rules mirror the EHR: role-based (doctor, nurse, admin) **plus** attribute-based (care team, department). See [RBAC and ABAC](enterprise-integration.md#roles-and-permissions-rbac-and-abac).
- "Break-glass" access for emergencies, with a reason field and extra audit.

**Audit:** HIPAA's Security Rule requires audit controls (45 CFR 164.312(b)). Store audit events in write-once storage (for example S3 with Object Lock) and send them to the hospital's SIEM. Many teams keep these logs for 6 years, matching HIPAA's 6-year retention rule for required documentation (45 CFR 164.316(b)(2)). That rule is about policies and records of required actions, not a rule written for logs, so confirm the period with the hospital's compliance team.

**Evals:**
- A golden set of about 300 questions written with clinical informatics staff, on **de-identified** or synthetic records; include "not in the record" cases.
- Retrieval metrics (recall at 10) and answer metrics (faithfulness, citation correctness), plus a hard gate: zero answers that cite a document the user may not see.
- A clinician panel reviews a weekly sample. See [Evaluating a RAG system](ai-rag.md#evaluating-a-rag-system) and [Building eval pipelines for a customer](#building-eval-pipelines-for-a-customer).

**Rollout:**
1. Policy mode only (no PHI) for one department. Low risk, builds trust.
2. Patient mode for 50 clinicians in one ward, read-only, with feedback.
3. Security review and UAT sign-off by the hospital. See [UAT](fde-customer-skills.md#user-acceptance-testing-uat).
4. Expand by department, watching evals, latency and the feedback rate.

**Failure modes:**

| Failure | Defense |
|---|---|
| A user sees another patient's data | Authorization before retrieval; ACL filter in the index; citation check after the model; hard eval gate |
| Prompt injection in a document ("ignore rules...") | Treat chunks as data; strict system prompt; no write tools; output checks. See [Prompt injection inside documents](ai-rag.md#prompt-injection-inside-documents) |
| ACL sync from the EHR is late | Deny by default when the ACL is older than N minutes; alert |
| Model endpoint down or throttled | Approved fallback model; else return search results without an answer |
| Wrong clinical answer | Always cite; a "check the source" UI; never position it as a diagnosis tool; clinician feedback loop |
| Index lag | Show "documents indexed up to 10:42"; alert if lag > 15 min |
| Cost spike | Per-user quotas; caching of policy answers; dashboard of tokens per day |

**Say this in the interview:**

> "I start from the limits: PHI stays in the hospital's AWS account, users log in through their Entra ID, and every access is audited. Most questions are about one patient, so I authorize the user for that patient first and filter retrieval by patient id. That turns 350 million chunks into a few hundred per query, and makes permissions simple. The model is reached only over PrivateLink under the BAA, answers must cite allowed chunks, and every question is logged to write-once storage. I roll out policy questions first, then patient questions in one ward, gated by evals built with their clinicians."

**They may ask next:**
- **Why not one big vector index?** Cost and permissions. Patient filtering makes the search tiny and the access rule clear. Policies get their own small index.
- **Self-hosted or Bedrock?** If the BAA covers the needed model and region, the managed endpoint is faster to ship. Self-host if they need full control or air-gap. See [Choosing model providers](#choosing-model-providers-under-enterprise-limits).
- **How do you re-embed 50M documents when the model changes?** Build a new index in parallel, backfill over days, compare on the golden set, then switch with a flag. See [Re-embedding when the model changes](ai-rag.md#re-embedding-when-the-model-changes).

### Design 2: unify three legacy data sources (Palantir style)

**The prompt** (a common Palantir-style data design question): "A manufacturer has orders in an old Oracle ERP, shipments in CSV files on SFTP from a 3PL, and customers in Salesforce. Build one trusted view of orders for operations, refreshed hourly."

This design is fully worked in [Design walkthrough: unify three legacy sources into one model](data-engineering.md#design-walkthrough-unify-three-legacy-sources-into-one-model). Here is the shape to say in an interview, and the FDE points to stress.

```mermaid
flowchart LR
    O["Oracle ERP: orders, via CDC"] --> RAW["Raw layer: as received"]
    F["3PL CSV on SFTP: shipments, hourly"] --> RAW
    SF["Salesforce: customers, via API"] --> RAW
    RAW --> CL["Clean layer: typed, deduped, keys matched"]
    CL --> GOLD["Business layer: Order, Shipment, Customer objects"]
    GOLD --> APP["Ops app and dashboards"]
    GOLD --> AI["Agents and RAG later"]
    CL --> DQ["Data quality checks and reconciliation"]
```

**What to stress:**
- **System of record per entity:** orders = ERP, customers = Salesforce, shipment status = 3PL. Conflicts are resolved by that rule, written down with the customer. See [System of record](enterprise-integration.md#system-of-record).
- **Keys:** the 3PL file uses the ERP order number with a prefix; Salesforce uses its own account id. Build a mapping table, and send unmatched rows to a review queue instead of dropping them.
- **Incremental and idempotent:** CDC from Oracle, "only new files" from SFTP with a processed-files table, `LastModifiedDate` for Salesforce. Re-running any hour gives the same result. See [Designing a good pipeline](data-engineering.md#designing-a-good-pipeline-idempotent-re-runnable-backfills).
- **Reconciliation:** daily counts and totals per source vs the business layer, shown on a dashboard the ops lead can read. This is how you earn trust. See [Idempotent sync and reconciliation](enterprise-integration.md#idempotent-sync-and-reconciliation).
- **History:** keep customer changes as slowly changing dimensions so old orders show the address at that time. See [Star schema and SCDs](data-engineering.md#data-modelling-star-schema-and-slowly-changing-dimensions).
- **In Foundry terms:** raw datasets → transforms → ontology objects (Order, Shipment, Customer) with links → apps and actions. See [Palantir Foundry in simple words](data-engineering.md#palantir-foundry-in-simple-words).

**Say this in the interview:**

> "I name a system of record for each entity first, so every conflict has a rule. Data lands raw, then a clean layer types it, dedupes it and matches keys through a mapping table, and a business layer exposes Order, Shipment and Customer as linked objects. Each source loads incrementally and idempotently, so I can re-run any hour safely. A daily reconciliation of counts and totals per source is what makes the ops team trust the numbers. Unmatched records go to a review queue, never silently dropped."

---
## Client simulation round

**In one line:** In a client simulation the interviewer plays a customer (a CTO, a VP, a security lead) in a hard moment, and you must be honest, calm and clear, and leave the call with a plan and a decision.

**Story:** A doctor telling a family that the operation must be postponed. The family is worried and angry. A good doctor does not hide behind medical words or blame the nurses. She says what happened, what it means for the patient, what happens next, and what she needs from the family.

**Why an FDE needs it:** These calls happen on real engagements every month. Reported prompts include "The deployment slipped three weeks. The customer's CTO is on the line. Tell them." and "Explain to a non-technical VP why your RAG system can't guarantee 100% accuracy." (Aced guide).

**How it works:** a shape that works for almost every hard call.

| Part | What you say | Time |
|---|---|---|
| 1. Headline | The news in one sentence, first. No warm-up | 10 s |
| 2. Impact | What it means for **them**, in their terms | 20 s |
| 3. Cause | Short and honest. Own your part. No blaming | 20 s |
| 4. Plan | What you are doing, with dates | 30 s |
| 5. Options and ask | 2–3 options, your recommendation, the decision you need | 30 s |
| 6. Listen | Stop talking. Let them react. Acknowledge feelings | as long as needed |
| 7. Close | Repeat what was agreed, who does what by when, and when you will update next | 20 s |

What interviewers score: honesty, ownership, no jargon, calm under pressure, a clear ask, and listening.

**Diagram:**

```mermaid
flowchart LR
    H["Headline first"] --> I["Impact for them"]
    I --> C["Honest cause"]
    C --> P["Plan with dates"]
    P --> O["Options and your ask"]
    O --> L["Listen"]
    L --> CL["Close: who, what, when"]
```

**Common mistakes:**
- Starting with a long story before the news.
- Blaming the customer's team, even when it is partly true. Say the fact, not the blame.
- Promising a new date you are not sure of, to make the pain stop.
- Jargon: "the embedding recall degraded".
- Talking over an upset person.

**Practice task:** Do all 4 role-plays below with a friend playing the customer. Ask them to interrupt and push back at least twice.

**Done when:** each call ends with a decision and a next update time, and your friend says they never felt you were hiding something.

**Learn more:** [Delivering bad news](fde-customer-skills.md#delivering-bad-news), [Executive reporting](fde-customer-skills.md#executive-reporting), [Presenting options](fde-customer-skills.md#presenting-options).

### Role-play 1: the deployment slipped three weeks; the CTO is on the line

**Setup:** You are the FDE at Northwind Logistics. Go-live was planned for 1 March. The Oracle TMS team gave read access two weeks late, and your own load test found the sync job could not keep up at month-end volume. New realistic date: 22 March.

**Sample dialogue:**

> **You:** "Thanks for making time, Priya. I'll start with the headline: the go-live will move from 1 March to 22 March, three weeks later."
>
> **CTO:** "Three weeks? The board was told March 1st."
>
> **You:** "I understand, and I'm sorry this puts you in a hard spot with the board. What it means in practice: the claims team keeps working the current way for three more weeks. Nothing breaks, but the savings start later. There are two causes. The read access to the TMS came two weeks later than planned, and I should have raised that risk with you louder and earlier. And our own load test showed the sync cannot keep up at month-end volume yet. I'd rather find that now than on 31 March."
>
> **CTO:** "Can't you just put more people on it?"
>
> **You:** "More people would not fix the access delay, which is behind us now, and the sync fix is one focused change. But there is an option. We can go live on 8 March for the late-delivery claims only. That is 60% of the volume and does not depend on the month-end sync. The other claim types follow on 22 March. My recommendation is that split, because your team starts saving time two weeks earlier, and the risk is low."
>
> **CTO:** "And what if 22 March slips too?"
>
> **You:** "Fair question. The sync fix will be load-tested by 12 March. If it fails, you will hear from me that same day, with options. I won't wait for the date to pass. What I need from you today is a yes or no on the split go-live, so I can tell the claims leads by Thursday."
>
> **CTO:** "OK. Do the split. Send me something I can forward to the board."
>
> **You:** "I'll send a short note by 5 PM today: the new dates, the reason in two lines, the 8 March partial go-live, and the 12 March checkpoint. I'll update you every Monday until go-live."

**Why it works:** the headline comes first; the impact is in their terms; the FDE owns a part ("I should have raised it louder"); there is a smaller, earlier option; the checkpoint makes the next slip visible early; the close is clear.

### Role-play 2: "Why can't your RAG system be 100% accurate?"

**Setup:** The VP of Customer Service at Sahyadri Bank (non-technical) read about AI mistakes in the news and says: "If it is not 100% accurate, we cannot use it."

**Sample dialogue:**

> **VP:** "My team cannot give customers wrong answers. I need 100%."
>
> **You:** "That is the right worry, and I'll be straight with you: no system, AI or human, is 100% accurate. What we can do is make it more accurate than today's process, catch its mistakes before customers see them, and know exactly how often it is wrong."
>
> **VP:** "How accurate is today's process?"
>
> **You:** "We measured that. We took 300 real customer questions from last month and had your senior agents grade the answers your team gave. 91% were fully correct. The assistant, on the same 300 questions, was at 94%. And when it is unsure, it says 'I don't know' and passes the question to an agent, instead of guessing."
>
> **VP:** "But when it is wrong, it is wrong in front of a customer."
>
> **You:** "Not in the first phase. For the first two months the assistant only drafts answers. Your agents read and send them. Every answer shows the policy page it came from, so an agent can check in seconds. We only let it answer customers directly on topics where it scores above a bar we agree on together, like branch timings, and never on money matters like charges or disputes."
>
> **VP:** "Who decides the bar?"
>
> **You:** "You do, with your quality team. I'll bring the scores every two weeks, by topic. Can we agree today on two things: drafts only for now, and a review on the 15th to choose which topics, if any, go direct?"

**Why it works:** honest about limits; compares with the human baseline; explains the safety net in plain words (drafts, citations, "I don't know"); gives the VP control of the bar; ends with a decision.

### Role-play 3: "Can you also add this by Friday?"

**Setup:** Mid-engagement, MedLine Hospitals' head of operations asks for a new dashboard "by Friday, it's small". It is not in scope, and your team is busy with the UAT fixes that go-live depends on.

**Sample dialogue:**

> **Ops head:** "Can you add a bed-occupancy dashboard by Friday? It's small."
>
> **You:** "I can see why you want it, and it fits the project well. Can I ask what decision it helps you make, and who would look at it?"
>
> **Ops head:** "My shift managers, every morning, to plan staff."
>
> **You:** "Thanks, that helps. Here is the honest picture. This week we are fixing the UAT issues your team found, and go-live on the 20th depends on them. The dashboard needs the bed data feed, which we don't have yet, so it is about a week of work, not a day. I see three options. One: we do it after go-live, ready around the 28th. Two: we do it now and go-live moves by a week. Three: by Friday I give you a simple daily CSV export of the same numbers, and the real dashboard comes after go-live. I recommend the third one: your managers get the numbers this week, and go-live stays safe."
>
> **Ops head:** "The CSV is fine for now."
>
> **You:** "Great. I'll add the dashboard to the change log as a new item after go-live, and send you the CSV by Friday noon. Is there anything else your managers need in it?"

**Why it works:** asks for the decision behind the request; does not say a flat no; shows the trade-off; offers a small, fast version; writes the change down so scope stays visible. See [Scope, speed and quality](fde-customer-skills.md#scope-speed-and-quality).

### Role-play 4: the CISO blocks the plan

**Setup:** Two weeks in, Sahyadri Bank's CISO says: "No customer data goes to any external AI service. Full stop." Your plan used a hosted model API.

**Sample dialogue:**

> **CISO:** "I've read the design. Customer data is going to an external AI provider. That is not happening."
>
> **You:** "Thank you for reading it closely. I want to understand your concern exactly, so we design around it, not argue with it. Is the concern data leaving your network, data being stored by the provider, data being used for training, or all three?"
>
> **CISO:** "Leaving our network at all. And I have no contract with that provider."
>
> **You:** "Understood. Then the hosted API is out for customer data, and I'll update the design. Two options fit your rule. One: you are an Azure customer already, so we use Azure OpenAI in your own subscription, with a private endpoint. Traffic never touches the public internet, and the model runs in Microsoft's cloud in the region you choose, under your existing Microsoft contract. It does not go to OpenAI. We would also ask Microsoft for the exception that turns off abuse-monitoring storage. Two: we run an open-weight model on GPUs inside your network. That is the strictest option, but it costs more and takes about four more weeks. I'd recommend option one, if your team agrees that your Microsoft contract and the private endpoint meet your rule."
>
> **CISO:** "I need to see the data flow and the logging."
>
> **You:** "I'll send a one-page data-flow diagram by Wednesday. It shows every hop, what is logged, where, and for how long, and that customer names and account numbers are masked before any model call. Can we book 30 minutes on Thursday to go through it with your architect? And I'd like one person from your team as our security contact, so we don't wait for meetings."

**Why it works:** treats the CISO as a partner; asks what exactly the rule protects; changes the design instead of pushing; offers options with honest costs; makes the next step concrete. See [Choosing model providers under enterprise limits](#choosing-model-providers-under-enterprise-limits) and [PII and LLMs](enterprise-integration.md#pii-and-llms).

**Say this in the interview** (when asked how you handle hard customer moments):

> "I lead with the headline, then what it means for them, then the honest cause, including my own part. I bring a plan with dates and two or three options with my recommendation, and I ask for a clear decision. Then I stop and listen. I close by repeating who does what by when, and I send it in writing the same day."

---

## The take-home assignment

**In one line:** Some FDE loops (OpenAI is reported at about 5 hours on its APIs, per the Aced guide) give a take-home: build a small working system, usually an LLM feature, and explain it in a follow-up deep dive.

**Story:** A cooking trial at a restaurant. They do not want ten dishes. They want one good dish, clean counter, and a cook who can say why he chose each spice.

**Why an FDE needs it:** The take-home shows how you work when nobody watches: scope choices, code quality, evals and how you explain trade-offs. The walkthrough after it is where most of the score comes from.

**How it works:** a 5-hour time plan.

| Time | What you do |
|---|---|
| 0:00–0:20 | Read the task twice. Write the goal, the user, 3 assumptions and what you will **not** do in the README first |
| 0:20–0:40 | Draw the design. Pick the simplest stack that works |
| 0:40–2:40 | Build the end-to-end path first (walking skeleton), then improve |
| 2:40–3:40 | Small eval: 15–30 test cases, a script that scores them, results in the README |
| 3:40–4:20 | Error handling, timeouts, retries, no secrets in the repo, a one-command run |
| 4:20–5:00 | README: how to run, design, trade-offs, eval results, known limits, what you would do next. A 3-minute demo video if allowed |

**README template:**

```markdown
# Claims assistant (take-home)
## Goal and user
Help a claims agent answer late-delivery claims in under 1 minute.
## Run it
cp .env.example .env   # add your API key
uv run app.py
## Design (diagram below)
Retrieval over 40 policy docs -> one model call with citations -> JSON answer.
## Assumptions
1. English only.  2. Policies change monthly.  3. An agent reviews every answer.
## Not done (on purpose)
No UI polish. No auth. No fine-tuning: RAG + prompt is enough for this size.
## Evals
25 cases (5 no-answer). Answer correct 22/25, citations correct 24/25.
Failures: two multi-policy cases. Fix idea: retrieve per policy, then merge.
## Cost and latency
About 2,500 tokens per answer; p95 3.1 s on my machine.
## Next steps with more time
Step-level evals, tracing, a reranker, a human review screen.
```

**Common mistakes:**
- Spending 4 hours on features and no time on evals or the README.
- A repo that does not run on the reviewer's machine.
- Hiding failures. Showing them, with a fix idea, scores higher.
- Going far past the time limit. Reviewers notice.

**Practice task:** Do a 5-hour self-made take-home: "A Q&A assistant over 20 PDF policies with citations and a 20-case eval."

**Done when:** a friend can clone and run it in under 5 minutes, and the README answers why you chose RAG over fine-tuning.

**Learn more:** [RAG in Python](ai-rag.md#rag-in-python), [Evaluating a RAG system](ai-rag.md#evaluating-a-rag-system), [Tests first with AI](ai-coding-assistants.md#tests-first-with-ai).

**Say this in the interview** (at the walkthrough):

> "I started by writing the goal, the assumptions and what I would not build, so I could protect time for evals. I built the end-to-end path first, then improved retrieval. I scored it on 25 cases, including no-answer cases, and the README shows the three failures and how I would fix them. With more time I would add step-level evals and tracing."

---

## Behavioral questions for FDEs

**In one line:** FDE behavioral rounds look for customer impact, ownership from start to finish, calm under pressure, and learning fast, told with "I", numbers and the customer's point of view.

**Story:** Two people describe the same wedding. The electrician says "I ran 40 metres of cable." The event manager says "The power cut at 9 PM, so I ran a backup line and the pheras went on without a break." Both are true. The second one is the FDE story.

**Why an FDE needs it:** Teki reports about 20 minutes of behavioral questions inside every technical round at Palantir, and that strong coders get rejected on culture fit. The Aced guide advises preparing 6–8 STAR stories of 60–90 seconds each; this page gives 8 prompts. The STAR method is in [Behavioral questions](../README.md#behavioral-questions); senior sample answers are in [Staff-level behavioral questions](senior-engineering.md#staff-level-behavioral-questions-with-sample-answers).

### Turning a backend story into a customer-impact story

**How it works:** four changes.

| Change | Backend version | FDE version |
|---|---|---|
| Start from the user's pain, not the tech | "We had a slow API" | "Warehouse staff waited 40 seconds per scan at peak, so trucks left late" |
| Say what you did to understand the problem | (skipped) | "I spent a shift on the warehouse floor with the supervisor" |
| Show the trade-off and how you explained it | "I added a cache" | "I gave the ops head two options and recommended the faster, smaller fix" |
| End with business impact and adoption | "p99 went from 2 s to 300 ms" | "Scans under 2 s; trucks on time again; the supervisor asked us to roll it out to two more sites" |

**Before (backend story):**

> "We had a Spring Boot order service with high latency. I profiled it, found an N+1 query in Hibernate, fixed it with a fetch join and added a Redis cache. p99 went from 2 seconds to 300 ms."

**After (FDE story)** (an example; tell your own true story with your own numbers):

> "**Situation:** Our order service fed the handheld scanners in three warehouses. At the evening peak, each scan took up to 40 seconds and trucks were leaving late. **Task:** I owned the service, and the ops head asked me to fix it before the festival season. **Action:** I first spent an evening shift on the warehouse floor. I saw that the slow step was only the 'load truck' scan, which pulls the full order history. I found an N+1 query in Hibernate. I gave the ops head two options: a quick fix in 3 days, or a full redesign in 6 weeks. I recommended the quick fix first, with a fetch join and a small cache, and a test at peak volume. **Result:** Scans dropped to under 2 seconds, late trucks went from about 12 a night to 1, and the supervisor asked us to roll the change out to two more sites. I also wrote a one-page runbook for their night-shift IT."

**Second before/after (integration story):**

| Before | After |
|---|---|
| "I built a Kafka consumer to sync data from the billing system." | "Finance closed the month two days late because invoices in billing and in our system did not match. I sat with two accountants, found that 3% of invoices failed silently during sync, and built an idempotent Kafka consumer with a daily reconciliation report that finance could read. Month-end close moved from day 5 to day 3, and the finance lead uses my report every morning." |

### Eight FDE story prompts

Prepare one story for each. Each answer: 60–90 seconds, "I" not "we", at least one number, and the customer's point of view.

| # | Prompt | What they listen for | Shape of a strong answer |
|---|---|---|---|
| 1 | **Why FDE, and not a regular SWE role?** | Real motivation, knows the hard parts | A moment when working with users changed your result. Name the hard parts and why you want them |
| 2 | **Tell me about a time a deployment went badly.** (Aced guide) | Ownership, calm, learning | What broke, how you told people, how you fixed it, what you changed so it cannot happen again |
| 3 | **Tell me about a time you solved an unclear problem.** | Decomposition in real life | How you clarified, what you assumed, what you built first, what you learned |
| 4 | **Tell me about a time you pushed back on a customer or stakeholder.** | Honesty, options, relationship kept | The request, why it was risky, the options you offered, the outcome |
| 5 | **Tell me about a time you learned a new technology or domain fast.** | Speed, method | What you had to learn, how (people, docs, small experiments), what you shipped and when |
| 6 | **Tell me about explaining something technical to a non-technical person.** | Plain words, a decision made | The audience, the picture or analogy you used, the decision they could make |
| 7 | **Tell me about a time you owned something end to end.** | Full-deployment ownership (roadmap.sh: From X to FDE) | From the first conversation to adoption and handover, including the unglamorous parts |
| 8 | **Tell me about feedback you brought back that changed a product or process.** | Product feedback loop | What you saw repeat, how you made the case, what changed |

**A sample answer to prompt 1** (an example of the shape; use a moment from your own work):

> "In my last role I built backend services for an operations team. My best project happened when I stopped working from tickets and spent two days with the people using our system. I found that the real problem was not the feature they asked for, but a data mismatch with an old system. Fixing that saved them about 10 hours a week. I want a role where that is the normal way of working, not the exception. I know FDE means travel, context switching and difficult conversations. I have done those in smaller doses and I want more of them."

**Common mistakes:**
- "We did..." for the whole story. Interviewers cannot tell what you did.
- Only technical results. Add who benefited and how they reacted.
- Stories with no conflict, risk or mistake. They sound rehearsed.
- Making up stories. Interviewers dig 3–4 levels deep.

**Practice task:** Write your 8 stories in the before/after style. Record each one.

**Done when:** each story is 60–90 seconds, uses "I", has a number, names the user or customer, and you can answer "What would you do differently?" for each.

**Say this in the interview** (when asked what kind of engineer you are):

> "I'm a backend engineer who works best close to the people using the system. My strongest results came when I went to the users, found the real problem, explained the trade-offs in plain words and owned the fix until it was adopted. That is why I'm moving into an FDE role."

**They may ask next:**
- **What would you do differently?** Have one honest answer ready per story, usually "raise the risk earlier".
- **How did the customer react?** Name a real reaction: an email, a rollout request, a renewed contract.

---

## Your resume for FDE roles

**In one line:** An FDE resume shows **customer outcomes you owned**, in "I" form, with numbers, and proves the FDE skills (Python, data, integration, AI, customer work) on top of your backend base.

**How it works:**
- **One page** if you can, two at most. Most recent role gets the most lines.
- **Each bullet:** action + what you built + **who it helped** + a number.
- **Top third of page one** must already say "customer", "integration", "data" and "AI" in real bullets, not in a skills list.
- **Skills line:** Python, Java, SQL, Airflow, Spark or dbt, Postgres, Kafka, AWS, Terraform, Docker/Kubernetes, OAuth/SAML, RAG/evals.
- **Projects section:** your two [portfolio projects](#two-portfolio-projects), with GitHub links and one line each on the outcome.
- **Use "I", not "we"**, and measurable outcomes tied to customer impact (Aced and Teki guides).

**Before and after bullets** (for a Java/Spring backend engineer). Every number in the "After" column is a **made-up example** to show the shape of a good bullet. Do not copy these numbers. Write only what you really did, with your own numbers, because interviewers check that you actually did what your resume claims (Aced guide).

| # | Before | After |
|---|---|---|
| 1 | Developed REST APIs using Spring Boot for order management. | Built and owned the order API used by 3 warehouses and 2 partner retailers; sat with warehouse staff to find a slow scan step and cut scan time from 40 s to under 2 s at peak. |
| 2 | Worked on Kafka-based integration with billing system. | Integrated our platform with a 15-year-old billing system through Kafka and an idempotent sync with daily reconciliation, ending silent invoice mismatches (3% of volume) and moving month-end close from day 5 to day 3. |
| 3 | Responsible for production support and on-call. | Led 20+ production incidents as incident commander, wrote customer-facing incident summaries for 4 enterprise clients, and cut repeat incidents by 40% with runbooks and alerts. |
| 4 | Migrated services to AWS. | Moved 12 services from a data center to AWS with Terraform and EKS, with zero customer downtime, and trained the client's ops team to run them through a 6-session handover. |
| 5 | Implemented OAuth2 security. | Added SSO for 5 enterprise customers (SAML with Okta and Entra ID, plus SCIM provisioning), cutting new-customer onboarding from 2 weeks to 2 days. |
| 6 | Built reports using SQL. | Built a Postgres-to-warehouse pipeline (CDC with Debezium, dbt models, Airflow) that gave the sales ops team a trusted daily revenue view, replacing 3 hand-made Excel reports. |
| 7 | Explored GenAI using Spring AI. | Built a RAG assistant over 4,000 internal runbooks with citations and a 200-case golden eval set; support engineers accept 82% of its drafts, saving about 6 hours a week per engineer. |
| 8 | Mentored junior developers. | Ran discovery with 3 business teams to pick the first AI use case, wrote the options memo for the VP, and owned it from prototype to production rollout. |

Use **your real numbers**. If you do not have a number, estimate honestly and say how you got it ("about 6 hours a week, measured over one month"). Never invent a number you cannot explain in the interview.

**Sample summary** (top of the resume, 3 lines):

> Backend engineer with 10 years of Java/Spring building systems that enterprise customers depend on. I integrate with legacy systems, build data pipelines in Python and SQL, and ship RAG and agent features with real evals. I do my best work embedded with users: finding the real problem, explaining trade-offs, and owning the result to adoption.

**LinkedIn headline:**

> Backend engineer → Forward Deployed Engineer | Java, Python, SQL | Data pipelines, enterprise integration, RAG and evals | I ship systems customers actually use

**Common mistakes:**
- A skills list with 40 logos and no proof in the bullets.
- Bullets about tasks ("responsible for...") instead of outcomes.
- Hiding customer work in one line at the bottom.
- "AI" only in the summary, with no project.

**Say this in the interview** (when asked to walk through your resume):

> "The thread through my resume is owning systems that other teams and customers depend on. You can see it in the warehouse scan fix, the billing integration and the SSO work for enterprise customers. More recently I added data engineering and AI, and my two portfolio projects show that end to end: a legacy-ERP integration with Terraform, and an agent on top of it with evals and traces."

---
## Two portfolio projects

**In one line:** Two linked projects that look like real FDE work: **(A)** integrate a messy "legacy ERP" into a warehouse with incremental sync, SSO and Terraform, and **(B)** put an agent with RAG on top of that data, with an eval pipeline and traces.

**Story:** A tailor's sample book. Customers do not believe "I can stitch well". They believe a sample jacket they can touch. These two projects are your sample jacket: an interviewer can open the repo and see an FDE engagement in miniature.

**Why an FDE needs it:** roadmap.sh says software engineers moving to FDE need "a portfolio that shows they can own a full deployment, not just write code". These two projects give you real stories for the design, decomposition and behavioral rounds.

### Project A: legacy ERP to warehouse integration

**Goal:** For a fictional distributor, "Northwind Traders", build one trusted daily view of orders, customers and stock by syncing an old ERP database and a 3PL's CSV files into a warehouse. Add SSO to a small admin app, and deploy it with Terraform.

**The made-up customer story** (put it at the top of the README): "Northwind's orders live in a 2009 ERP on Postgres with no API. Stock levels come from their 3PL as a CSV on SFTP every night, sometimes late, sometimes with a changed column. Finance and ops argue every Monday because their numbers do not match."

**Architecture:**

```mermaid
flowchart LR
    subgraph LEGACY["Legacy side, Docker Compose"]
        ERP["Postgres legacy ERP: messy data"]
        SFTP["SFTP server: nightly stock CSV"]
    end
    subgraph PIPE["Pipeline"]
        AF["Airflow DAGs"]
        EX["Incremental extract: updated_at watermark or Debezium CDC"]
        LD["SFTP loader: new files only"]
    end
    subgraph WH["Warehouse"]
        RAW["raw schema"]
        STG["staging: typed, deduped"]
        MART["marts: star schema, SCD2 customers"]
        REC["reconciliation tables"]
    end
    ADMIN["Admin app: sync status, reconciliation"]
    IDP["Keycloak or Okta dev: OIDC or SAML SSO"]
    ERP --> EX --> RAW
    SFTP --> LD --> RAW
    AF --> EX
    AF --> LD
    RAW --> STG --> MART
    STG --> REC
    REC --> ADMIN
    IDP --> ADMIN
```

**Stack:**

| Part | Choice | Why |
|---|---|---|
| Legacy source | Postgres 16 seeded with messy data (duplicates, nulls, mixed date formats, a renamed column) + an SFTP container | Looks like a real legacy system |
| Extract | Python 3.12; watermark on `updated_at` first, Debezium CDC as a stretch goal | Shows you know both and the trade-off. See [CDC](data-engineering.md#change-data-capture-cdc) |
| Orchestration | Airflow (3.x, or 2.x if you know it better) | The most common orchestrator in job posts. See [Airflow](data-engineering.md#airflow) |
| Warehouse | Postgres or DuckDB locally; Snowflake or BigQuery free tier as a stretch | Cheap to run; same SQL ideas |
| Transform and tests | dbt 1.8+ with tests (unique, not null, relationships, freshness) | See [dbt](data-engineering.md#dbt), [Data quality](data-engineering.md#data-quality-testing-and-lineage) |
| Admin app | FastAPI + a simple page; OIDC login through Keycloak (or an Okta developer account) | Shows SSO end to end. See [A small REST service with FastAPI](python-for-java-engineers.md#a-small-rest-service-with-fastapi), [Identity](enterprise-integration.md#identity-oauth-20-oidc-and-saml) |
| Cloud | Terraform 1.x with the AWS provider: VPC, RDS, S3 landing bucket, ECS Fargate or one EC2, Secrets Manager, IAM roles | See [Terraform basics](enterprise-integration.md#terraform-basics) |

**Repo layout:**

```text
northwind-integration/
  README.md                 # customer story, diagram, how to run, decisions, runbook link
  docker-compose.yml        # legacy ERP, SFTP, warehouse, Airflow, Keycloak
  seed/                     # scripts that create messy legacy data
  dags/                     # erp_incremental.py, sftp_stock_files.py, reconcile.py
  extract/                  # Python extract and load code, with pytest tests
  dbt/                      # staging, marts (fct_orders, dim_customer SCD2), tests
  admin/                    # FastAPI app with OIDC login
  infra/terraform/          # main.tf, variables.tf, outputs.tf, envs/dev.tfvars
  docs/adr/                 # 0001-watermark-vs-cdc.md, 0002-system-of-record.md
  docs/runbook.md           # what to do when a file is late, when a DAG fails
```

**Milestones:**

| # | Milestone | Done when |
|---|---|---|
| M1 | Legacy source with messy data, running in Docker Compose | `docker compose up` gives an ERP with 50,000 orders and known data problems, written in the README |
| M2 | Incremental, idempotent extract and SFTP load | Running the same day twice changes nothing; a late file is picked up the next run; a processed-files table exists |
| M3 | dbt models: star schema, SCD2 customer dimension, tests | `dbt build` passes; a changed customer address keeps history |
| M4 | Reconciliation | A daily table and page: row counts and order totals per source vs warehouse, with differences listed |
| M5 | SSO | Login to the admin app through OIDC; a user without the `ops` role gets 403 |
| M6 | Terraform deploy | `terraform plan` and `apply` create the stack in a fresh AWS account; `destroy` removes it; no secrets in Git |

**What to show in the README and a 5-minute demo:**
- The customer story and the Delta in 5 lines.
- The diagram above.
- **Demo 1:** delete a day of data and re-run it. Same result (idempotency).
- **Demo 2:** the 3PL renames a column. The pipeline fails loudly with a clear message, not silently.
- **Demo 3:** the reconciliation page shows a mismatch and where it comes from.
- **Demo 4:** SSO login, and a 403 for the wrong role.
- **Demo 5:** `terraform plan` output and the cost estimate per month.
- Two short ADRs and the runbook.

**Interview questions this helps you answer:**
- "Design a pipeline that unifies three legacy sources." ([Design 2](#design-2-unify-three-legacy-data-sources-palantir-style))
- "How do you make a pipeline safe to re-run?" and "CDC or polling?"
- "How would you add SSO for an enterprise customer?"
- "How do you deploy into a customer's AWS account?"
- "Tell me about a time you owned something end to end." (Behavioral prompt 7.)

### Project B: an ops agent with RAG, evals and traces

**Goal:** On top of Project A's warehouse, build an assistant for Northwind's ops team that answers questions like "Which orders for customer Acme are late, and what credit do they get under their contract?". It uses read-only SQL tools on the warehouse and RAG over contract PDFs, and comes with a step-level eval pipeline and traces.

**Architecture:**

```mermaid
flowchart LR
    U["Ops user, SSO from Project A"] --> API["Agent API"]
    API --> GW["Model gateway: aliases, fallback"]
    GW --> M1["Hosted model"]
    GW --> M2["Local model via Ollama: offline mode"]
    API --> T1["Tool: run approved SQL views, read-only"]
    API --> T2["Tool: search contracts, RAG"]
    API --> T3["Tool: compute credit, plain Python"]
    T1 --> WH["Warehouse from Project A"]
    T2 --> VS["pgvector index of contract PDFs"]
    API --> TR["Traces: OpenTelemetry to Langfuse or Phoenix"]
    EV["Eval runner: golden set, step graders"] --> API
    EV --> REP["Eval report in CI"]
```

**Stack:**

| Part | Choice | Why |
|---|---|---|
| Agent | Python 3.12, a plain tool-calling loop (no heavy framework at first) | You can explain every step. See [Tool calling](ai-llm-basics.md#tool-calling-function-calling) |
| Tools | 3 read-only tools: `query_view(name, filters)`, `search_contracts(query)`, `compute_credit(days_late, contract_id)` | Safe by design; numbers come from code, not the model |
| RAG | pgvector in the same Postgres; hybrid search; citations | See [RAG in Python](ai-rag.md#rag-in-python), [Hybrid search](ai-rag.md#hybrid-search-bm25--vector) |
| Models | One hosted model + one local model through Ollama behind a gateway alias | Shows the [provider choice](#choosing-model-providers-under-enterprise-limits) story and an "air-gapped" mode. See [Running a model locally](ai-inference-training.md#running-a-model-locally-step-by-step) |
| Evals | The step-level grader from [Building eval pipelines](#building-eval-pipelines-for-a-customer), 60+ golden cases, LLM judge for wording only | Your strongest interview talking point |
| Traces | OpenTelemetry spans with GenAI attributes, viewed in self-hosted Langfuse or Arize Phoenix | See [Debugging agent logic](#debugging-agent-logic) |
| Safety | PII masking before model calls; SQL only through approved views; max steps; prompt-injection test cases | See [Guardrails and safety](ai-llm-basics.md#guardrails-and-safety) |

**Milestones:**

| # | Milestone | Done when |
|---|---|---|
| M1 | Read-only tools and a basic loop | 10 hand-written questions answered with correct numbers from SQL |
| M2 | RAG over 20 fictional contract PDFs | Answers cite the contract clause; "not in the contract" handled |
| M3 | Golden set and step graders | 60 cases, 5 categories, including no-answer and injection cases; CI fails on a drop |
| M4 | Traces and replay | Every run has a trace; the replay script reruns a failed case with recorded tool results |
| M5 | Provider switch | The same eval runs on the hosted and the local model; README shows the quality, latency and cost table |
| M6 | Autonomy ladder | A "draft" mode and an "act with approval" mode for one write action (for example, create a credit note request), with an idempotency key |

**What to show in the README and a 5-minute demo:**
- The eval report: step accuracy per step, per category, before and after one fix.
- A failed trace, the first bad step, the fix, and the replay that proves it.
- The hosted vs local model table, and when you would choose each for a customer.
- A prompt-injection case from a contract PDF, and how it was blocked.
- A one-page "how we would roll this out at Northwind" plan using the [autonomy ladder](#what-an-fde-does-audit-evals-deploy).

**Interview questions this helps you answer:**
- "How do you evaluate an LLM system beyond 'looks right'?"
- "How do you debug an agent that gives a wrong answer?"
- "When do you fine-tune vs RAG vs prompt?"
- "How would you pick a model provider for a customer with strict data rules?"
- "How would you diagnose high latency in an LLM pipeline?" (Use your traces.)
- "Tell me about a time you learned a new technology fast." (Behavioral prompt 5.)

**Common mistakes (both projects):**
- A clean toy dataset. The messy data **is** the point.
- No README story. Reviewers spend 2 minutes; make them count.
- Using a big agent framework you cannot explain.
- Huge cloud bills. Use `terraform destroy`, and run locally by default.

**Practice task:** Build Project A in week 4 and Project B in week 5 of the [6-week plan](#6-week-fde-plan).

**Done when:** both repos run with one command, both READMEs have a diagram, a demo video link and a "what I would do next" list, and you can present each in 5 minutes without notes.

**Say this in the interview:**

> "I built two projects that look like a small FDE engagement. The first syncs a messy legacy ERP and a nightly CSV feed into a warehouse, incrementally and idempotently, with dbt tests, a reconciliation report, SSO and a Terraform deploy. The second puts an ops agent on top, with read-only SQL tools, RAG over contracts, a step-level eval suite in CI, and traces I can replay. The eval report shows a real failure, the first bad step, and the fix."

---

## Finding and applying for FDE jobs

**In one line:** Search for several job titles, apply where your background fits the tier, tailor the first third of your resume to each post, and get a referral when you can.

**How it works:**

**Titles to search** (the same job has many names):

| Title | Where it is common |
|---|---|
| Forward Deployed Engineer (FDE) | AI labs, AI startups, clouds |
| Forward Deployed Software Engineer (FDSE) | Palantir (reported) |
| Deployment Strategist | Palantir, the more customer-facing partner role (reported) |
| Applied AI Engineer | Anthropic and others (reported by the Aced guide as Anthropic's name for FDE-type roles) |
| Solutions Architect, Solutions Engineer, Customer Engineer, Field Engineer | Data platforms, AI labs and SaaS. Read the post: many are pre-sales |
| Implementation Engineer, Integration Engineer | Fintech and enterprise SaaS. Often close to FDE work |

**Where to look:**
- The careers pages of the companies in [Who hires FDEs](#who-hires-fdes-and-what-they-pay). Filter by location; reported hubs are New York, San Francisco and London, and in India Bangalore, Hyderabad, Gurgaon and Mumbai (Aced guide).
- LinkedIn job search with the titles above, plus "remote" or your city.
- If you are in India: search each company's careers page for India locations. These sources do not give India pay, so confirm the location and band with the recruiter early.

**How to read a post** (spot "title arbitrage"):
- Does it say you will **write and ship production code**? Good sign.
- Does it mention a **quota**, "pipeline" or "win rate"? That is a sales role.
- Is it pre-sale ("demos", "proofs of concept") or post-sale ("deployments", "go-live", "adoption")?
- What travel percentage is mentioned?

**Process:**
1. Make a list of 20 roles across your target tiers.
2. For each, write the top 3 skills from the post. Move matching bullets to the top of your resume.
3. Ask for referrals from people who work there. A short message: who you are, the role link, one line on a matching project.
4. Apply in batches of 5, so interviews cluster and offers overlap.
5. Track everything in a sheet: company, role, date, contact, stage, next step.

**Say this in the interview** (recruiter: "Why are you interested in this role at our company?"):

> "I read the post closely. You want someone who can ship production code inside customer environments, and work with data platforms and integrations. That is most of my last ten years in Java, and I added Python, data pipelines and AI evals in the last months. I built a small legacy-ERP integration and an agent with evals that look a lot like the work your team describes."

---

## Questions to ask an FDE interviewer

**In one line:** Your questions should test whether the job is a real FDE role, and show that you think like an owner. General questions are in [Questions to ask the interviewer](../README.md#questions-to-ask-the-interviewer).

**Ten good questions** (pick 2 or 3 per round):

| # | Question | What you learn |
|---|---|---|
| 1 | "What did an FDE on your team ship to production last quarter?" | Whether the role owns real code |
| 2 | "How is an FDE's success measured: customer outcomes, adoption, revenue, or something else?" | What you will be judged on |
| 3 | "How many customers does one FDE work with at a time, and for how long?" | Context switching and depth |
| 4 | "What share of time is travel or on site, and how is it planned?" | Real travel load |
| 5 | "When an FDE builds something for one customer that others need, how does it reach the product?" | The product feedback loop |
| 6 | "Do FDEs own production on-call for what they deploy at customers?" | Day-2 load |
| 7 | "What is the split between pre-sale work and post-sale delivery?" | Title arbitrage check |
| 8 | "What does the first 90 days look like for a new FDE?" | Onboarding and support |
| 9 | "What is the hardest customer environment you deploy into: VPC, on-prem, air-gapped?" | Technical depth needed |
| 10 | "What makes someone great in this role here, compared with someone who is just good?" | The real bar |

**Say this in the interview:**

> "I'd love to hear about the last thing an FDE on your team shipped to production, and how you measured whether it worked for the customer. And when an FDE builds something one customer needs that others need too, how does it make its way into the product?"

---
## 6-week FDE plan

**For:** a Java/Spring engineer moving to an enterprise-software FDE role. About **3–4 hours a day** for 42 days. Day 7 of each week is a mock and revision day.

**Be realistic about time:** the daily coding, speaking and revision take about 1 hour 45 minutes, so 1.5–2 hours are left for the topic and its practice. On project days in weeks 4 and 5, read the linked sections quickly and spend most of the time on the project; if a milestone is not done, finish it on day 7 of that week. Day 39 (the practice take-home) needs about 5 hours, and the full mock loops on days 40 and 42 need about 4. Plan those for a weekend or a day off.

**Every day:**
- **Coding:** solve the 2 problems in the Practice column, **in Python**. Time-box 40 minutes each. Graphs and BFS come early, because BFS is the most reported graph topic at Palantir (Teki guide). Patterns: [BFS](dsa-coding-round.md#pattern-11-bfs-grid-and-level-order), [DFS](dsa-coding-round.md#pattern-12-dfs-and-backtracking), [Topological sort](dsa-coding-round.md#pattern-13-topological-sort). Python idioms: [Python for the coding round](python-for-java-engineers.md#python-for-the-coding-round).
- **Speak:** explain today's topic out loud for 2 minutes, recording yourself. Use the "Say this in the interview" lines as a model, in your own words.
- **Revise:** read yesterday's "Say this in the interview" lines once more (10 minutes).
- **Commit:** tick the day (✅) and push your project or notes. Commit message: `fde-day-07: mock`.

**Coding focus by week:**

| Week | Focus |
|---|---|
| 1 | Python basics + graphs (BFS, DFS, topological sort) |
| 2 | Hashing, sliding window, intervals, heaps + SQL |
| 3 | Stack, binary search, backtracking, tries |
| 4 | Dynamic programming + graph problems again, timed |
| 5 | Mixed, timed, in Python |
| 6 | Full mock coding rounds |

**Week 1: the role + Python**

| Day | Topic (with links) | Practice | Done |
|---|---|---|---|
| 1 | [What an FDE is](#what-a-forward-deployed-engineer-is), [Where the role came from](#where-the-role-came-from), [The Delta](#the-delta) | Write and record your one-minute FDE definition. Code: [Two Sum](dsa-coding-round.md#1-two-sum), [Valid Anagram](dsa-coding-round.md#2-valid-anagram) | ⬜ |
| 2 | [Audit, evals, deploy](#what-an-fde-does-audit-evals-deploy), [FDE vs SWE vs SA vs SE](#fde-vs-software-engineer-vs-solutions-architect-vs-sales-engineer), [The three kinds of FDE jobs](#the-three-kinds-of-fde-jobs), [Who hires](#who-hires-fdes-and-what-they-pay) | List 10 target companies by tier. Code: [Graphs (representations)](dsa-coding-round.md#graphs-representations), [Number of Islands](dsa-coding-round.md#25-number-of-islands) | ⬜ |
| 3 | [Why Python](python-for-java-engineers.md#why-python-and-how-much-you-need), [Setting up: uv and venv](python-for-java-engineers.md#setting-up-python-uv-venv-and-project-layout), [Syntax side by side](python-for-java-engineers.md#syntax-side-by-side-with-java), [Data types and collections](python-for-java-engineers.md#data-types-and-collections) | Create a uv project with a test. Code: [Rotting Oranges](dsa-coding-round.md#26-rotting-oranges), [Level Order Traversal](dsa-coding-round.md#30-binary-tree-level-order-traversal) | ⬜ |
| 4 | [Comprehensions and generators](python-for-java-engineers.md#comprehensions-and-generators), [Functions and decorators](python-for-java-engineers.md#functions-closures-and-decorators), [Classes and dataclasses](python-for-java-engineers.md#classes-dataclasses-and-protocols) | Rewrite one Java DTO and one service as Python dataclasses. Code: [Clone Graph](dsa-coding-round.md#27-clone-graph), [Word Search](dsa-coding-round.md#38-word-search) | ⬜ |
| 5 | [Type hints and mypy](python-for-java-engineers.md#type-hints-and-mypy), [Exceptions and context managers](python-for-java-engineers.md#exceptions-and-context-managers), [Concurrency and the GIL](python-for-java-engineers.md#concurrency-threads-asyncio-multiprocessing-and-the-gil) | Fetch 20 URLs with asyncio and a timeout. Code: [Course Schedule](dsa-coding-round.md#28-course-schedule), [Word Ladder](dsa-coding-round.md#29-word-ladder) | ⬜ |
| 6 | [pandas basics](python-for-java-engineers.md#pandas-basics-for-data-work), [FastAPI service](python-for-java-engineers.md#a-small-rest-service-with-fastapi), [pytest](python-for-java-engineers.md#testing-with-pytest) | Build a FastAPI endpoint that reads a CSV with pandas, with 3 pytest tests. Code: [Group Anagrams](dsa-coding-round.md#3-group-anagrams), [Top K Frequent](dsa-coding-round.md#4-top-k-frequent-elements) | ⬜ |
| 7 | **Mock + revise:** [Python for the coding round](python-for-java-engineers.md#python-for-the-coding-round), [Six problems in Python and Java](python-for-java-engineers.md#six-problems-in-python-and-java), [Is the FDE role right for you](#is-the-fde-role-right-for-you) | 45-minute coding mock in Python (one BFS problem, talking out loud). Fill the self-check | ⬜ |

**Week 2: data engineering**

| Day | Topic (with links) | Practice | Done |
|---|---|---|---|
| 8 | [What a data engineer does](data-engineering.md#what-a-data-engineer-does-and-why-an-fde-needs-it), [Batch vs streaming](data-engineering.md#batch-vs-streaming), [ETL vs ELT](data-engineering.md#etl-vs-elt) | Draw batch and streaming versions of one pipeline from your job. Code: [Merge Intervals](dsa-coding-round.md#11-merge-intervals), [Insert Interval](dsa-coding-round.md#12-insert-interval) | ⬜ |
| 9 | [Designing a good pipeline](data-engineering.md#designing-a-good-pipeline-idempotent-re-runnable-backfills), [File formats](data-engineering.md#file-formats-csv-json-parquet-avro) | Convert a CSV to Parquet; compare size and read time. Code: [Longest Substring](dsa-coding-round.md#6-longest-substring-without-repeating-characters), [Minimum Window Substring](dsa-coding-round.md#7-minimum-window-substring) | ⬜ |
| 10 | [Airflow](data-engineering.md#airflow) | Write a DAG with retries and a backfill. Code: [LRU Cache](dsa-coding-round.md#19-lru-cache), [Kth Largest](dsa-coding-round.md#20-kth-largest-element-in-an-array) | ⬜ |
| 11 | [Apache Spark and PySpark](data-engineering.md#apache-spark-and-pyspark) | Run a local PySpark job: group, join, write Parquet. Code: [Merge K Sorted Lists](dsa-coding-round.md#21-merge-k-sorted-lists), [Meeting Rooms II](dsa-coding-round.md#46-meeting-rooms-ii) | ⬜ |
| 12 | [Warehouse, lake and lakehouse](data-engineering.md#data-warehouse-data-lake-and-lakehouse), [dbt](data-engineering.md#dbt), [Window functions](sql.md#window-functions), [CTEs](sql.md#ctes-and-recursive-ctes) | A dbt model with 2 tests. SQL: [Top 2 earners per department](sql.md#3-top-2-earners-in-each-department), [Running total](sql.md#12-running-total), [3 days in a row](sql.md#16-users-who-logged-in-3-or-more-days-in-a-row) | ⬜ |
| 13 | [Star schema and SCDs](data-engineering.md#data-modelling-star-schema-and-slowly-changing-dimensions), [CDC](data-engineering.md#change-data-capture-cdc), [Data quality and lineage](data-engineering.md#data-quality-testing-and-lineage) | Write an SCD2 merge in SQL. Code: [Course Schedule](dsa-coding-round.md#28-course-schedule) again (a DAG, like Airflow), [Product of Array Except Self](dsa-coding-round.md#5-product-of-array-except-self) | ⬜ |
| 14 | **Mock + revise:** [Palantir Foundry](data-engineering.md#palantir-foundry-in-simple-words), [Unify three legacy sources](data-engineering.md#design-walkthrough-unify-three-legacy-sources-into-one-model), [Design 2](#design-2-unify-three-legacy-data-sources-palantir-style) | 45-minute data design mock: "unify three legacy sources", out loud | ⬜ |

**Week 3: enterprise integration + security and compliance**

| Day | Topic (with links) | Practice | Done |
|---|---|---|---|
| 15 | [What enterprise integration means](enterprise-integration.md#what-enterprise-integration-means-for-an-fde), [System of record](enterprise-integration.md#system-of-record), [Working with legacy systems](enterprise-integration.md#working-with-legacy-systems) | Name the system of record for 5 data types at your company. Code: [Valid Parentheses](dsa-coding-round.md#13-valid-parentheses), [Daily Temperatures](dsa-coding-round.md#15-daily-temperatures) | ⬜ |
| 16 | [Idempotent sync and reconciliation](enterprise-integration.md#idempotent-sync-and-reconciliation), [Webhooks vs polling](enterprise-integration.md#webhooks-vs-polling), [Salesforce, SAP, Workday](enterprise-integration.md#integrating-with-salesforce-sap-and-workday), [Last-mile integration](enterprise-integration.md#last-mile-integration) | Sketch a sync with a reconciliation report. Code: [Min Stack](dsa-coding-round.md#14-min-stack), [3Sum](dsa-coding-round.md#10-3sum) | ⬜ |
| 17 | [Identity: OAuth 2.0, OIDC, SAML](enterprise-integration.md#identity-oauth-20-oidc-and-saml), [SCIM](enterprise-integration.md#scim-creating-and-removing-users-automatically), [RBAC and ABAC](enterprise-integration.md#roles-and-permissions-rbac-and-abac) | Draw the SAML login sequence from memory. Code: [Implement Trie](dsa-coding-round.md#47-implement-trie), [Subsets](dsa-coding-round.md#35-subsets) | ⬜ |
| 18 | [Where the software runs](enterprise-integration.md#where-the-software-runs-saas-customer-vpc-on-prem-air-gapped), [Private networking](enterprise-integration.md#private-networking-vpc-peering-vs-privatelink), [Secrets and keys](enterprise-integration.md#secrets-and-keys) | Explain PrivateLink vs peering in 2 minutes. Code: [Search in Rotated Array](dsa-coding-round.md#22-search-in-rotated-sorted-array), [Koko Eating Bananas](dsa-coding-round.md#24-koko-eating-bananas) | ⬜ |
| 19 | [Terraform basics](enterprise-integration.md#terraform-basics), [DevSecOps basics](enterprise-integration.md#devsecops-basics), [Supply chain security](senior-engineering.md#software-supply-chain-security) | Write Terraform for an S3 bucket with encryption and block public access; run `plan`. Code: [Container With Most Water](dsa-coding-round.md#9-container-with-most-water), [Search a 2D Matrix](dsa-coding-round.md#23-search-a-2d-matrix) | ⬜ |
| 20 | [SOC 2, HIPAA, GDPR, residency](enterprise-integration.md#security-and-compliance-soc-2-hipaa-gdpr-data-residency), [PII and LLMs](enterprise-integration.md#pii-and-llms), [AI governance and audit logs](enterprise-integration.md#ai-governance-and-audit-logs), [Day-2 operations](enterprise-integration.md#day-2-operations) | List what a HIPAA customer will ask in a security review. Code: [Maximum Subarray](dsa-coding-round.md#8-maximum-subarray-kadane), [Number of Islands](dsa-coding-round.md#25-number-of-islands) timed (20 min) | ⬜ |
| 21 | **Mock + revise:** [Customer-framed system design](#customer-framed-system-design), [Design 1: private RAG under HIPAA](#design-1-private-rag-for-a-hipaa-healthcare-customer) | 60-minute design mock: HIPAA RAG with 50M documents | ⬜ |

**Week 4: AI for FDEs + portfolio project A**

| Day | Topic (with links) | Practice | Done |
|---|---|---|---|
| 22 | [AI skills through an FDE lens](#ai-skills-through-an-fde-lens), [How an LLM works](ai-llm-basics.md#how-an-llm-works-in-simple-words), [Prompt engineering](ai-llm-basics.md#prompt-engineering-that-works) | [Project A](#project-a-legacy-erp-to-warehouse-integration) M1: messy legacy source. Code: [Climbing Stairs](dsa-coding-round.md#39-climbing-stairs), [House Robber](dsa-coding-round.md#40-house-robber) | ⬜ |
| 23 | [What RAG is](ai-rag.md#what-rag-is-and-why-we-need-it), [Vector databases](ai-rag.md#vector-databases), [Document-level permissions](ai-rag.md#document-level-permissions-at-retrieval-time) | Project A M2: incremental, idempotent extract. Code: [Coin Change](dsa-coding-round.md#41-coin-change), [Longest Increasing Subsequence](dsa-coding-round.md#42-longest-increasing-subsequence) | ⬜ |
| 24 | [Agents](ai-llm-basics.md#agents), [Tool calling in depth](ai-agents-workflows.md#tool-calling-in-depth), [Bounded agent](ai-agents-workflows.md#stage-4-a-bounded-agent), [MCP](ai-llm-basics.md#mcp-model-context-protocol), [Memory](ai-llm-basics.md#memory-and-conversation-state) | Project A M3: dbt models and tests. Code: [Word Ladder](dsa-coding-round.md#29-word-ladder) timed, [Jump Game](dsa-coding-round.md#45-jump-game) | ⬜ |
| 25 | [Building eval pipelines for a customer](#building-eval-pipelines-for-a-customer), [Evals in production](ai-production.md#evals), [Evaluating a RAG system](ai-rag.md#evaluating-a-rag-system) | Project A M4: reconciliation. Run the eval script from this page. Code: [Longest Common Subsequence](dsa-coding-round.md#43-longest-common-subsequence), [Clone Graph](dsa-coding-round.md#27-clone-graph) timed | ⬜ |
| 26 | [Debugging agent logic](#debugging-agent-logic), [Choosing model providers](#choosing-model-providers-under-enterprise-limits) | Project A M5: SSO. Write the provider memo practice task. Code: [Edit Distance](dsa-coding-round.md#44-edit-distance), [Rotting Oranges](dsa-coding-round.md#26-rotting-oranges) timed | ⬜ |
| 27 | [Cost control](ai-production.md#cost-control), [AI system design: the reference architecture](ai-system-design.md#the-reference-architecture), [Quantization](ai-inference-training.md#quantization), [Prompt, RAG, fine-tune or train?](ai-inference-training.md#prompt-rag-fine-tune-or-train-from-scratch), [AI coding tools at a customer site](#ai-coding-tools-at-a-customer-site) | Project A M6: Terraform deploy and destroy. Code: [Merge Intervals](dsa-coding-round.md#11-merge-intervals) timed, [Top K Frequent](dsa-coding-round.md#4-top-k-frequent-elements) timed | ⬜ |
| 28 | **Mock + revise:** "How do you evaluate an LLM system beyond 'looks right'?", "Diagnose high latency in an LLM pipeline", "Fine-tune vs RAG vs prompt" | Finish Project A README and demo video. 45-minute AI design mock | ⬜ |

**Week 5: customer skills + decomposition + portfolio project B**

| Day | Topic (with links) | Practice | Done |
|---|---|---|---|
| 29 | [Why customer skills decide FDE interviews](fde-customer-skills.md#why-customer-skills-decide-fde-interviews), [The running example](fde-customer-skills.md#the-running-example), [Discovery and scoping](fde-customer-skills.md#discovery-and-scoping), [Requirements gathering](fde-customer-skills.md#requirements-gathering) | [Project B](#project-b-an-ops-agent-with-rag-evals-and-traces) M1: read-only tools. Code: 2 mixed problems, timed | ⬜ |
| 30 | [Finding the Delta](fde-customer-skills.md#finding-the-delta), [Scoping and sequencing](fde-customer-skills.md#scoping-and-sequencing), [Scope, speed and quality](fde-customer-skills.md#scope-speed-and-quality), [Time-to-value](fde-customer-skills.md#time-to-value-and-the-walking-skeleton), [The decomposition round](#the-decomposition-round) | Project B M2: RAG over contracts. Do [Case 1: 911](#case-1-reduce-911-emergency-response-times) out loud, 50 min | ⬜ |
| 31 | [Presenting options](fde-customer-skills.md#presenting-options), [Stakeholder management](fde-customer-skills.md#stakeholder-management), [Executive reporting](fde-customer-skills.md#executive-reporting) | Project B M3: golden set and step graders. Do [Case 2: bank fraud](#case-2-unify-fraud-detection-across-three-legacy-bank-systems) out loud | ⬜ |
| 32 | [Delivering bad news](fde-customer-skills.md#delivering-bad-news), [UAT](fde-customer-skills.md#user-acceptance-testing-uat), [Client simulation round](#client-simulation-round) | Project B M4: traces and replay. Role-plays 1 and 2 with a friend | ⬜ |
| 33 | [Product feedback loop](fde-customer-skills.md#the-product-feedback-loop), [Productized consulting](fde-customer-skills.md#productized-consulting), [ROI and AI impact](fde-customer-skills.md#roi-and-ai-impact), [Technical writing](fde-customer-skills.md#technical-writing-for-customers), [Working embedded](fde-customer-skills.md#working-embedded-with-a-customer-team) | Project B M5: provider switch. Role-plays 3 and 4 | ⬜ |
| 34 | [Case 3: shipment rerouting agent](#case-3-an-ai-agent-that-reroutes-shipments-automatically) | Project B M6 + README and demo video. Code: 2 mixed problems, timed | ⬜ |
| 35 | **Mock + revise:** a friend gives you a new decomposition prompt you have not seen | 50-minute decomposition + 15-minute client role-play, both recorded | ⬜ |

**Week 6: mock loops, resume, applying**

| Day | Topic (with links) | Practice | Done |
|---|---|---|---|
| 36 | [Your resume for FDE roles](#your-resume-for-fde-roles) | Rewrite every bullet in the after style; new summary and LinkedIn headline. Code: 2 graph problems, 30 min each | ⬜ |
| 37 | [Behavioral questions for FDEs](#behavioral-questions-for-fdes), [Behavioral questions (STAR)](../README.md#behavioral-questions) | Write and record your 8 stories. Code: 2 mixed problems | ⬜ |
| 38 | [Finding and applying for FDE jobs](#finding-and-applying-for-fde-jobs) | List 20 roles, ask for 5 referrals, apply to the first 5. Code: 2 mixed problems | ⬜ |
| 39 | [The take-home assignment](#the-take-home-assignment) | 5-hour practice take-home, with README and evals | ⬜ |
| 40 | [The FDE interview loop](#the-fde-interview-loop) | **Full Palantir-style mock loop:** coding (BFS) + data design + decomposition + behavioral | ⬜ |
| 41 | [Questions to ask an FDE interviewer](#questions-to-ask-an-fde-interviewer), [Interview questions](#interview-questions) on this page | Fix the weakest area from the mock. Apply to 5 more roles | ⬜ |
| 42 | Revise all "Say this in the interview" lines on this page | **Full AI-lab-style mock:** take-home walkthrough + AI design + client role-play. Then rest | ⬜ |

**Say this in the interview** (when asked how you prepared):

> "I gave myself six weeks with a plan: Python and the role first, then data engineering, then enterprise integration and security, then AI evals and agents with a project, then customer skills and decomposition with a second project, and finally mock loops. I practised coding in Python every day, starting with graphs, and spoke every topic out loud for two minutes."

---

## Interview questions

Each question links to the section that answers it.

1. **What is a Forward Deployed Engineer?** See [What a Forward Deployed Engineer is](#what-a-forward-deployed-engineer-is).
2. **Where did the FDE role come from?** See [Where the role came from](#where-the-role-came-from).
3. **What is the Delta? Find the Delta in this scenario.** See [The Delta](#the-delta).
4. **Walk me through how you would run a customer engagement.** See [What an FDE does: audit, evals, deploy](#what-an-fde-does-audit-evals-deploy).
5. **How is an FDE different from a solutions architect or a sales engineer?** See [FDE vs software engineer vs solutions architect vs sales engineer](#fde-vs-software-engineer-vs-solutions-architect-vs-sales-engineer).
6. **What kinds of FDE roles exist, and which fits you?** See [The three kinds of FDE jobs](#the-three-kinds-of-fde-jobs).
7. **Why FDE and not a regular SWE role?** See [Is the FDE role right for you](#is-the-fde-role-right-for-you) and [Eight FDE story prompts](#eight-fde-story-prompts).
8. **What skills do you bring from Java, and what did you have to learn?** See [What a Java and Spring engineer already has](#what-a-java-and-spring-engineer-already-has-and-what-is-missing).
9. **When do you fine-tune vs RAG vs prompt-engineer?** See [The FDE angle on every AI topic](#the-fde-angle-on-every-ai-topic).
10. **How do you evaluate an LLM-powered system beyond "looks right"?** See [Building eval pipelines for a customer](#building-eval-pipelines-for-a-customer).
11. **An agent gave a wrong answer at a customer. How do you debug it?** See [Debugging agent logic](#debugging-agent-logic).
12. **How would you diagnose high latency in an LLM inference pipeline?** See [Debugging agent logic](#debugging-agent-logic) ("They may ask next") and [Making LLM features fast and cheap](ai-llm-basics.md#making-llm-features-fast-and-cheap).
13. **How do you choose a model provider for a customer with strict compliance rules?** See [Choosing model providers under enterprise limits](#choosing-model-providers-under-enterprise-limits).
14. **Which AI coding tools would you use in a customer's codebase?** See [AI coding tools at a customer site](#ai-coding-tools-at-a-customer-site).
15. **What does the FDE interview loop look like at Palantir or OpenAI?** See [The FDE interview loop](#the-fde-interview-loop).
16. **How do you approach an open-ended, ambiguous problem?** See [The decomposition round](#the-decomposition-round).
17. **A city wants to reduce 911 response times. How do you break it down?** See [Case 1](#case-1-reduce-911-emergency-response-times).
18. **A bank wants to unify fraud detection across three acquired systems. Where do you start?** See [Case 2](#case-2-unify-fraud-detection-across-three-legacy-bank-systems).
19. **A logistics firm wants an AI agent to reroute shipments automatically. What do you build first?** See [Case 3](#case-3-an-ai-agent-that-reroutes-shipments-automatically).
20. **Design a private, VPC-deployed RAG system for a HIPAA customer with 50M documents.** See [Design 1](#design-1-private-rag-for-a-hipaa-healthcare-customer).
21. **Design a pipeline that unifies three legacy data sources into one model.** See [Design 2](#design-2-unify-three-legacy-data-sources-palantir-style).
22. **The deployment slipped three weeks. Tell the CTO.** See [Role-play 1](#role-play-1-the-deployment-slipped-three-weeks-the-cto-is-on-the-line).
23. **Explain to a non-technical VP why the RAG system cannot be 100% accurate.** See [Role-play 2](#role-play-2-why-cant-your-rag-system-be-100-accurate).
24. **The customer asks for extra work by Friday. What do you say?** See [Role-play 3](#role-play-3-can-you-also-add-this-by-friday).
25. **The customer's CISO blocks your design. What now?** See [Role-play 4](#role-play-4-the-ciso-blocks-the-plan).
26. **How do you approach a take-home assignment?** See [The take-home assignment](#the-take-home-assignment).
27. **Tell me about a time a deployment went badly.** See [Eight FDE story prompts](#eight-fde-story-prompts) and [Turning a backend story into a customer-impact story](#turning-a-backend-story-into-a-customer-impact-story).
28. **Walk me through your resume.** See [Your resume for FDE roles](#your-resume-for-fde-roles).
29. **Tell me about a project you owned end to end.** See [Two portfolio projects](#two-portfolio-projects).
30. **What questions do you have for us?** See [Questions to ask an FDE interviewer](#questions-to-ask-an-fde-interviewer).

---

## Sources

Pay and interview-loop facts on this page are **reported** by these sources. Provider terms were checked on the providers' own pages in December 2026 and change often.

**Role, interviews and pay:**
- roadmap.sh, Forward Deployed Engineer roadmap (all 97 topic pages): https://roadmap.sh/forward-deployed-engineer
- Aced guide, "Forward Deployed Engineer Interview: The Definitive 2026 Guide", reposted on the Harvard FAS career services blog, 1 August 2026: https://careerservices.fas.harvard.edu/blog/2026/08/01/forward-deployed-engineer-interview-the-definitive-2026-guide-fde/
- Sundeep Teki, "The definitive guide to Forward Deployed Engineer interviews in 2026": https://www.sundeepteki.org/advice/the-definitive-guide-to-forward-deployed-engineer-interviews-in-2026
- Wikipedia, Forward Deployed Engineer: https://en.wikipedia.org/wiki/Forward_Deployed_Engineer
- Paraform, "Forward deployed engineer vs deployment strategist" (a third-party recruiting blog, used only for the Deployment Strategist description): https://www.paraform.com/blog/forward-deployed-engineer-vs-deployment-strategist

**Model providers and data terms:**
- Amazon Bedrock data protection: https://docs.aws.amazon.com/bedrock/latest/userguide/data-protection.html
- Amazon Bedrock security and compliance: https://aws.amazon.com/bedrock/security-compliance/
- Azure OpenAI data, privacy and security: https://learn.microsoft.com/en-us/azure/foundry/responsible-ai/openai/data-privacy
- Google Vertex AI data governance: https://cloud.google.com/vertex-ai/generative-ai/docs/data-governance
- Google Cloud HIPAA compliance: https://cloud.google.com/security/compliance/hipaa
- OpenAI business data privacy: https://openai.com/business-data/
- OpenAI, getting a BAA for the API: https://help.openai.com/en/articles/8660679
- Anthropic, API and data retention: https://platform.claude.com/docs/en/manage-claude/api-and-data-retention
- Anthropic, BAAs for commercial customers: https://support.claude.com/en/articles/8114513-business-associate-agreements-baa-for-commercial-customers

**HIPAA rules used in the design:**
- 45 CFR 164.312(b), audit controls: https://www.law.cornell.edu/cfr/text/45/164.312
- 45 CFR 164.316(b)(2), 6-year documentation retention: https://www.law.cornell.edu/cfr/text/45/164.316

**Tracing and AI tools:**
- OpenTelemetry GenAI semantic conventions (agent and tool spans): https://github.com/open-telemetry/semantic-conventions-genai
- OpenAI Codex: https://openai.com/codex/
- TechCrunch, "OpenAI debuts Codex CLI" (April 2025): https://techcrunch.com/2025/04/16/openai-debuts-codex-cli-an-open-source-coding-tool-for-terminals
- Fortune on OpenClaw and its creator (February 2026): https://fortune.com/2026/02/19/openclaw-who-is-peter-steinberger-openai-sam-altman-anthropic-moltbook/
- The Register on OpenClaw (February 2026): https://www.theregister.com/2026/02/16/open_ai_grabs_openclaw
