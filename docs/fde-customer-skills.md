# FDE customer skills: discovery, scoping and talking to customers

[← Back to README](../README.md)

This page teaches the customer side of the Forward Deployed Engineer (FDE) job: finding the real problem, scoping it, planning it, and talking to the people who pay for it.
It is written for a backend engineer who has always worked inside a product team and has never faced a customer. One fictional engagement, Northwind Logistics, runs through every section, and every section ends with a real filled-in document you can copy.
These skills are what the decomposition round and the client simulation round test most.

Related pages: [Forward Deployed Engineer hub](forward-deployed-engineer.md), [Enterprise integration](enterprise-integration.md), [Data engineering](data-engineering.md), [Senior engineering](senior-engineering.md), [Behavioral questions](../README.md#behavioral-questions).

**What this page does not repeat.** The general skills of working with people inside your own company are already in [Senior engineering](senior-engineering.md): [working with product and stakeholders](senior-engineering.md#working-with-product-and-stakeholders), [writing design docs and RFCs](senior-engineering.md#writing-design-docs-and-rfcs), [cross-team influence and handling disagreement](senior-engineering.md#cross-team-influence-and-handling-disagreement) and [estimation and planning](senior-engineering.md#estimation-and-planning). Read those first. This page covers what changes when the stakeholders work at **another company** and you sit inside their team.

**Contents**

- [Why customer skills decide FDE interviews](#why-customer-skills-decide-fde-interviews)
- [The running example](#the-running-example)
- [Discovery and scoping](#discovery-and-scoping)
- [Requirements gathering](#requirements-gathering)
- [Finding the Delta](#finding-the-delta)
- [Scoping and sequencing](#scoping-and-sequencing)
- [Scope, speed and quality](#scope-speed-and-quality)
- [Time-to-value and the walking skeleton](#time-to-value-and-the-walking-skeleton)
- [Presenting options](#presenting-options)
- [Stakeholder management](#stakeholder-management)
- [Executive reporting](#executive-reporting)
- [Delivering bad news](#delivering-bad-news)
- [User acceptance testing (UAT)](#user-acceptance-testing-uat)
- [The product feedback loop](#the-product-feedback-loop)
- [Productized consulting](#productized-consulting)
- [ROI and AI impact](#roi-and-ai-impact)
- [Technical writing for customers](#technical-writing-for-customers)
- [Working embedded with a customer team](#working-embedded-with-a-customer-team)
- [Interview questions](#interview-questions)

---

## Why customer skills decide FDE interviews

**In one line:** An FDE is judged on whether the customer gets real value, and most of that depends on listening, deciding what to build, and explaining it well, not only on writing code.

**Story:** A wedding caterer gets a call: "500 guests, North Indian food."
- A weak caterer cooks 500 plates of paneer and dal.
- A good caterer asks first. How many are vegetarian? Any Jain guests? Is there a kitchen at the venue? Who decides the menu?
- He learns the menu is decided by the bride's mother, not by the cousin who called.
- He shows her two menus with prices and suggests one.
- The food is the same skill in both cases. The questions and the talking are what made the second wedding a success.

**Why an FDE needs it:**
- **In interviews.** The decomposition round gives you a vague business problem. The top reason for rejection is jumping to a solution before scoping it (reported by the Aced guide, 2026). The client simulation round puts you on a call with an unhappy CTO or a non-technical VP. Both rounds are about this page. See [the decomposition round](forward-deployed-engineer.md#the-decomposition-round) and [client simulation round](forward-deployed-engineer.md#client-simulation-round).
- **On the job.** roadmap.sh splits the FDE job into three phases: **audit** (map their workflows and find where AI helps and where it does not), **evals** (prove the system works the way a skilled human would), and **deploy** (ship, starting with the smallest unit of autonomy). See [what an FDE does](forward-deployed-engineer.md#what-an-fde-does-audit-evals-deploy). Every phase needs customer skills.

**How it works:** what changes when the stakeholder works at another company.

| | Inside your product team | Embedded at a customer |
|---|---|---|
| Who sets priorities | Your product manager | Their sponsor, shaped by your account team and your product team |
| What a promise means | A roadmap item | It can become a line in a contract |
| Access to data | You usually have it | You must ask, and a security review may take weeks |
| Saying "no" | To a colleague | To the person who pays your company |
| Who judges your work | Your manager, in a review | The customer, every day, and they decide the renewal |
| Cost of failure | A missed sprint | A lost renewal and a lost reference customer |
| Your loyalty | One company | Two companies, and you must stay honest with both |

**Communication: top-down, in their words.** roadmap.sh puts it simply: if you cannot explain what AI can and cannot do to a non-technical VP, you cannot be an FDE.
- **Answer first.** Say the conclusion in the first sentence, then the reasons, then the details. Consultants call this the pyramid principle (from Barbara Minto). The military calls it BLUF: bottom line up front.
- **Translate every technical fact into a business effect.** Then say what decision you need.
- **Know when AI is not the answer.** If a SQL report, a rule or a better spreadsheet solves the problem, say so. Customers trust the engineer who turns down work.

| Technical fact | What the VP hears |
|---|---|
| "p95 latency is 8 seconds" | "Dispatchers wait 8 seconds for an answer. They will stop using it unless we fix it." |
| "Recall is 78% on the golden set" | "On last month's data, it warned about 78 of every 100 late deliveries, about 2 hours early." |
| "LLM cost is about $7.50 a day" | "Running the assistant costs about $230 a month, less than one dispatcher's overtime." |
| "We need PrivateLink approval" | "Your security team must approve one network connection. Until then, we work with yesterday's data." |

**Diagram:** where the customer skills on this page fit in an engagement.

```mermaid
flowchart LR
    A["Vague ask"] --> B["Audit: discovery, requirements, the Delta"]
    B --> C["Plan: scope, sequence, options"]
    C --> D["Build: walking skeleton, weekly updates"]
    D --> E["Evals and UAT"]
    E --> F["Deploy: smallest unit of autonomy"]
    F --> G["ROI, handover docs, feedback to product"]
    G -.-> B
```

**Worked example:** the same message, bottom-up and top-down.

Bottom-up (how engineers often talk):
> "So we finished the Oracle extract, then we found the stop codes are different per depot, so Lena and I built a mapping table, and then the GPS feed had gaps, so we added interpolation, and now the risk scores look okay for North depot, and South should be next week if the VPN works."

Top-down (what the VP needs):
> "North depot dispatchers can now see at-risk deliveries 2 hours early, and they acted on 31 warnings this week. South depot starts next Tuesday if your IT team opens the VPN by Friday. That is the one thing I need from you."

**Common mistakes:**
- Telling the story in the order it happened, so the point comes last.
- Using your words ("pipeline", "embedding", "p95") instead of theirs ("deliveries", "dispatchers", "waiting time").
- Treating talking as a soft extra. In FDE loops it is scored as hard as code.

| Good | Bad |
|---|---|
| Answer in the first sentence | Answer after two minutes of history |
| One number the listener cares about | Ten numbers nobody asked for |
| Ends with a clear ask or decision | Ends with "so yeah, that's where we are" |
| "A daily report solves this, no AI needed" | Forcing an agent into every problem |

**Practice task:** Take one technical thing you did last month. Explain it to a VP in three sentences: the result, the reason it matters to the business, and the one thing you need. Record yourself.
**Done when:**
- The first sentence has the result, not the history.
- There is at least one number in business terms (time, money, customers).
- No word from this list appears: API, pipeline, latency, schema, deploy.
- The recording is under 45 seconds.

**Learn more:** [roadmap.sh: Forward Deployed Engineer](https://roadmap.sh/forward-deployed-engineer) (see the Communication and Roles nodes).

**Say this in the interview:**

> "In a product team, my product manager stood between me and the customer. As an FDE, I am that person. So I spend the first days listening, not building. I talk top-down: the result first, then why it matters in their money or time, then what I need from them. And I am willing to say when a simple report is better than AI, because that honesty is what makes them trust the rest of my advice."

**They may ask next:**
- **Why do strong coders fail FDE loops?** They solve the first problem they hear. The interviewer wanted them to ask who the users are, what success means and what data exists first.
- **How do you explain a technical risk to an executive?** One sentence on the effect on their business, one on what you are doing about it, and one on the decision you need from them.

---

## The running example

**In one line:** One fictional customer engagement that every later section uses for its worked example.

**The story:** Northwind Logistics is a mid-size freight and delivery company. It wants to cut late deliveries. Your company, **Helio**, sells a data platform plus an AI assistant toolkit. Northwind signed a 12-week paid pilot. If the pilot works, they renew for three years. You are the FDE.

**Northwind in numbers** (all fictional):

| Fact | Value |
|---|---|
| Revenue | $620M a year |
| Operating margin | about 4%, so about $24.8M operating profit |
| Trucks and depots | 1,200 trucks, 3 depots: North, South, East |
| Deliveries | about 40,000 a week, about 2,080,000 a year |
| Late deliveries today | 11% (outside the promised time window) |
| Cost of one late delivery | about $35 (SLA penalty to retail clients, re-delivery, support calls), Finance's estimate |
| Dispatchers | 14: 5 at North, 5 at South, 4 at East |

**The cast:**

| Person | Role | In this story |
|---|---|---|
| **Maria Lopez** | VP Operations | The **sponsor**. Owns the budget and the late-delivery number. Reports to the COO. |
| **David Chen** | CTO | Decides on architecture and anything that touches core systems. Careful, a bit skeptical of AI. |
| **Sam Okafor** | IT and security lead | Approves network access, SSO, data handling. Can block go-live. |
| **Ravi Kumar** | Dispatcher team lead, North depot | The **end user** and, if we do well, our champion. Has done this job for 12 years. |
| **Lena Fischer** | Data engineer | Owns the legacy TMS (transport management system) and its Oracle database. Busy and protective. |
| **Tom Becker** | Procurement | Owns the contract, the renewal price and vendor paperwork. |
| Nina (Helio) | Account executive | Owns the commercial relationship. You loop her in on anything about money or contract. |
| Omar (Helio) | Product manager at home | Receives your product feedback. |

**Their systems:**

```mermaid
flowchart LR
    TMS["Legacy TMS on Oracle, 15 years old"] -->|"nightly export"| X["Excel hot list"]
    GPS["Truck GPS vendor API, every 30 s"] --> D["Dispatcher screens"]
    WMS["Warehouse system: loading times"] -.->|"not connected today"| D
    TMS --> D
    D --> W["WhatsApp groups with drivers"]
    D --> C["Phone calls to customers"]
```

**The ask, in their words:** "We want AI to fix late deliveries." That sentence is not a requirement yet. The rest of this page turns it into one.

### Business acumen: follow the money first

**In one line:** Business acumen means knowing how the customer makes money, what costs them most, and how much the problem is worth, before you write any code.

**Story:** A kirana shop owner.
- He does not think in "inventory systems". He thinks: which items make money, which go bad, who pays late.
- If you tell him "my app will save you money", he ignores you.
- If you say "you throw away about ₹3,000 of milk and bread every month, and this tells you what to order", he listens.

**Why an FDE needs it:** The sponsor must defend the pilot's cost to her boss. If you can tie your work to a number on their profit and loss statement, your project survives budget cuts. Interviewers also listen for it: "Who pays, and why do they care?"

**How it works:** five questions, and where to find the answers.

| Question | Where to look |
|---|---|
| How do they make money? | The annual report, the "Business" section. For a US public company this is the 10-K, Item 1. |
| What worries their leaders? | "Risk Factors" (10-K Item 1A), the CEO letter, earnings call transcripts |
| How are they doing? | "Management's Discussion and Analysis" (MD&A, 10-K Item 7): revenue trend, margins, cost lines |
| How does our problem show up in money? | Ask Finance or the sponsor: cost per incident, penalties, overtime, lost customers |
| Who owns the budget, and when is it set? | Ask the sponsor and your account executive |

- For a private company: their website, press releases, job posts (they show the tech stack and pain), and simply asking the sponsor.
- Margin matters. Northwind keeps about 4 cents of every dollar. A small cost cut is a big profit gain.

**Worked example:** your notes after reading Northwind's annual report for 45 minutes.

```text
Northwind Logistics - business notes (from FY2026 annual report, fictional)
- Makes money: contract freight for 6 large retailers (about 70% of revenue)
  plus spot deliveries. Paid per delivery.
- Margin: about 4%. Fuel and driver pay are the biggest costs.
- Risk factors section: "loss of a major retail customer" is risk number 1.
  Two retail contracts renew in 2027 and include on-time delivery targets.
- CEO letter: "on-time delivery is our top operational priority for 2027".

Cost of the problem (check these numbers with Finance):
  2,080,000 deliveries a year x 11% late = 228,800 late deliveries
  228,800 x $35 each = about $8.0M a year
  $8.0M is about a third of the $24.8M operating profit.

So what: this is not an "AI project". It protects two big contracts
and about a third of their profit. Maria's real goal is to keep those retailers.
```

**Common mistakes:**
- Starting with the technology and finding the money later.
- Trusting your own cost guess. Always check the cost per incident with Finance, and say who gave you the number.
- Ignoring margin. A $1M saving means much more to a 4% margin business than to a 40% one.

**Practice task:** Pick a real listed logistics or retail company. Spend 45 minutes on its latest annual report.
**Done when:** you have written five lines: how it makes money, its margin, its top two risks, one problem software could reduce, and a rough yearly cost of that problem with your assumptions shown.

**Learn more:** [How to read a 10-K (investor.gov)](https://www.investor.gov/introduction-investing/getting-started/researching-investments/how-read-10-k), [Business acumen for FDEs](https://fdetimes.net/en/guides/fde-business-acumen-follow-the-money/).

**Say this in the interview:**

> "Before I meet the customer, I read their annual report: how they make money, their margin and their top risks. Then I work out what the problem costs them per year and check the number with their finance team. For a logistics company with a four percent margin, eight million dollars of late-delivery cost is about a third of profit. That tells me the sponsor will fight for this project, and it tells me which metric to move."

**They may ask next:**
- **The company is private. How do you learn its business?** Website, press, job posts, and asking the sponsor directly: "How does this problem show up in your numbers?"
- **What if they cannot say what the problem costs?** Build a rough estimate together with ranges, write down every assumption, and agree on it before the build starts.

---

## Discovery and scoping

**In one line:** Discovery finds the real problem, the current state, the limits and the measure of success; scoping turns that into a short written agreement before anyone builds.

**Story:** You take your car to a mechanic and say "it makes a noise".
- A bad mechanic replaces the brakes because noise is often brakes.
- A good mechanic asks: when does it happen, at what speed, only when cold? Then he takes a short test drive with you.
- He writes the job card: "check front-left wheel bearing, ₹2,000 to ₹3,500, ready by 5 pm".
- You sign it. Now you both agree on the job, the price and the time.

**Why an FDE needs it:** It is the first two weeks of every engagement and the whole decomposition round. Northwind said "AI to fix late deliveries". Without discovery you might build a chatbot. After discovery you learn that most late deliveries start with late depot departures and that dispatchers find out too late to act. That changes everything you build.

**How it works:**
1. **Prepare.** Read their business (see [business acumen](#business-acumen-follow-the-money-first)). Read anything they sent. Have a 30-minute pre-call with the sponsor: "What does success look like for you in 12 weeks?"
2. **Interview by role.** The sponsor tells you the goal and the money. Users tell you the real workflow. IT tells you systems and rules. The data owner tells you which data is true.
3. **Ask in layers.** Open question first ("walk me through yesterday"). Then numbers ("how many?", "how often?"). Then "show me".
4. **Use the decomposition steps** (reported by the Aced guide, 2026): (1) clarify the goal, (2) name stakeholders and success metrics, (3) map inputs, owners and data freshness, (4) split into workstreams and order them, (5) plan a walking-skeleton MVP first, then iterate.
5. **Label assumptions.** Write "A1: GPS pings arrive every 30 seconds" and get someone to confirm or correct it.
6. **Play it back within 24 hours.** Send short notes: "Here is what we heard. Did we get it right?" People correct notes much more readily than they answer questions.
7. **Write the one-page scope** and get the sponsor to sign it. Name what is out of scope. That line saves you later.

Useful habits: ask "why?" up to five times; ask "tell me about the last time this happened" (real stories beat opinions); ask "what happens if we do nothing?"; stay silent after a question.

**Diagram:**

```mermaid
flowchart TD
    A["Vague ask: AI to fix late deliveries"] --> B["Read business and docs"]
    B --> C["Interviews by role"]
    C --> D["Shadow real work"]
    D --> E["Notes with labelled assumptions"]
    E --> F{"Sponsor confirms?"}
    F -->|"no, corrections"| C
    F -->|"yes"| G["One-page scoping doc signed"]
```

**Worked example 1:** a discovery question bank, grouped.

| Group | Questions |
|---|---|
| **Goal** | What decision or action should be better in 12 weeks? Which number should move, and from what to what? Why now, what changed? What happens if we do nothing for a year? |
| **Users** | Who will use this every day? Walk me through your last bad day. What do you do when a truck is running late? What tools are open on your screen? Who do you call? |
| **Data** | Where does the delivery plan live? Which source do you trust when two disagree? How fresh is it: real time, hourly, nightly? Who owns it? Is there history for the last 12 months? |
| **Systems** | Which systems must this read from or write to? Is there an API, a database, or only files? Where can new software run: our cloud, your VPC, on-prem? How do people log in today? |
| **Constraints** | What security reviews apply? Any data that must not leave the country or the network? Busy seasons when nothing may change? Budget and contract limits? |
| **Success metrics** | How do you measure "late" today, exactly? What is the baseline? What result in 12 weeks would make you renew? What would make you stop the pilot? |
| **Risks** | Who might not want this? What was tried before, and why did it fail? Which person, if they left, would stop the project? |

**Worked example 2:** discovery meeting notes, sent the same evening.

```text
Northwind discovery - session 2 (North depot)          Mon 14 Dec 2026
Attendees: Maria Lopez (VP Ops), Ravi Kumar (Dispatch lead), Lena Fischer
(Data eng), you (Helio FDE)

What we heard
1. 11% of deliveries are late. Maria's 2027 target is 8%.
2. Ravi: most late days start at the depot. "If the truck leaves 40 minutes
   late, the last 5 stops are late. I find out when the customer calls."
3. Dispatchers build a "hot list" in Excel every morning from the TMS export.
   Takes about 1.5 hours a day per dispatcher.
4. Lena: TMS has the plan (stops, time windows). Actual delivery times are
   entered by drivers in an app and reach TMS every 15 min.
5. Loading start and end times are in the warehouse system (WMS). Nobody
   uses them for dispatch today.

Numbers to confirm
- N1: $35 cost per late delivery (Maria to confirm with Finance)
- N2: 14 dispatchers, about 1.5 h/day on the hot list (Ravi to confirm)

Assumptions (please correct)
- A1: GPS pings every 30 s for all trucks (Lena thinks 10% of trucks have old units)
- A2: A 2-hour warning is enough time to act (Ravi: "yes, for most stops")
- A3: Dispatchers can act: call the customer, swap a stop, send a spare van

Surprise
- Drivers report problems in WhatsApp groups, not in TMS. This is the
  real early-warning signal today, and it is not in any system.

Open questions
- Q1: Can we get read access to the Oracle TMS? (Sam, security)
- Q2: Is WMS loading data trustworthy? (Lena to pull 1 week sample)

Next steps
- Tue: shadow Ravi's morning shift 05:30 to 10:00 (you)
- Wed: draft one-page scope to Maria (you)
```

**Worked example 3:** the one-page scoping doc.

```text
NORTHWIND x HELIO - PILOT SCOPE v1.0               Owner: you   Sponsor: Maria Lopez

Problem      11% of deliveries are late (baseline: Sep-Nov 2026, TMS data).
             Dispatchers learn about most delays only when customers call.
Goal         Warn dispatchers about at-risk deliveries at least 2 hours early,
             with a reason and a suggested action, so they can act in time.
Success      Primary: late rate at North depot falls from 11% toward 9-10%
             by week 12, compared with depots not in the pilot.
             Leading: 10 of 14 dispatchers use it weekly; 70%+ of late
             deliveries are flagged 2 h early on a held-out test month.
Users        Dispatchers and dispatch leads (North first, then South).
In scope     Read TMS plan + GPS + WMS loading times; risk score per stop;
             assistant answers "what is at risk and why"; drafts customer
             messages that a dispatcher approves and sends.
Out of scope Automatic re-routing; messages sent without human approval;
             changes to the TMS; driver app changes; East depot.
Data         TMS (Oracle, Lena), GPS vendor API (IT), WMS (Lena).
Constraints  Runs in Northwind's AWS account; SSO with Entra ID; no customer
             personal data sent to an external LLM without Sam's approval.
Assumptions  A1-A3 from discovery notes (attached).
Risks        TMS access approval time; GPS gaps; dispatcher adoption.
Milestones   Wk 1 walking skeleton (1 depot, 1 view) | Wk 5 North pilot live
             | Wk 6 South live | Wk 10 UAT sign-off | Wk 12 ROI review.
Sign-off     Maria Lopez (sponsor), David Chen (CTO), date: ________
```

**Common mistakes:**
- Talking only to the sponsor. The sponsor knows the goal; only users know the workflow.
- Asking "what do you want?" People answer with solutions ("a chatbot"). Ask about problems and the last time they happened.
- Not writing down "out of scope". Then every wish becomes your job.

| Good | Bad |
|---|---|
| "Tell me about the last late delivery" | "Would an AI assistant help you?" |
| Notes sent within 24 hours with assumptions | Notes kept in your head |
| A success number with a baseline | "Make deliveries better" |
| Out-of-scope list signed by the sponsor | Scope agreed only in a meeting |

**Practice task:** Ask a friend to play Maria for 20 minutes. Give them the Northwind facts and tell them to answer only what is asked. Use the question bank.
**Done when:**
- You asked at least one question from every group before suggesting any solution.
- You found the depot-departure cause without being told it directly.
- You wrote one page of notes with at least three labelled assumptions within 30 minutes after the call.

**Learn more:** [roadmap.sh: Forward Deployed Engineer](https://roadmap.sh/forward-deployed-engineer) (Discovery and Scoping node), [the decomposition round](forward-deployed-engineer.md#the-decomposition-round).

**Say this in the interview:**

> "I would not start with a solution. First I want to know the goal in numbers, who the users are, and what data exists and how fresh it is. I talk to each role separately, because the sponsor knows the goal but only the users know the real workflow. I write my assumptions down with labels and send notes back within a day, so they can correct me early. Then I put the scope on one page, with a clear out-of-scope list, and get the sponsor to sign it."

**They may ask next:**
- **The customer has no time for discovery. What do you do?** Ask for three short sessions instead of one long one, and offer to shadow work instead of meetings. Shadowing costs them almost no time.
- **The sponsor and the users disagree on the problem?** Write both views in the notes with evidence, show the data, and let the sponsor decide with the facts in front of her.

---

## Requirements gathering

**In one line:** Turn what people say, and what you see them actually do, into requirements that can be tested.

**Story:** A kirana shop owner says, "I write every credit sale in my register."
- You sit at the counter for one evening.
- You see that regular customers' credit is in his head, not the register.
- Some orders come on WhatsApp and are written on paper slips.
- If you build an app from what he said, it misses half the credit sales. The real requirements were at the counter, not in the interview.

**Why an FDE needs it:** roadmap.sh says it clearly: requirements come from observation as much as conversation. The goal is to find the undocumented workflow, the data source people really trust, and the edge cases that would break an agent in its first week. At Northwind, the real early warning lives in WhatsApp groups, and no system has it.

**How it works:**
- **Four sources.** Interviews (what people say), shadowing (what people do), artifacts (their spreadsheets, emails, SOPs), and data (logs and history show what really happens).
- **Map the enterprise workflow.** Big companies run on approvals, handoffs and compliance steps. Write down who does what, in which system, and who must approve. Find the **system of record** for each piece of data, the one system that wins when two disagree (see [system of record](enterprise-integration.md#system-of-record)). Ask about change windows and change approval boards: your go-live must fit their calendar.
- **Four kinds of requirements:**

| Kind | Northwind example |
|---|---|
| Functional | Show at-risk stops for my depot, sorted by risk |
| Non-functional | Answer in under 5 seconds; available 05:00 to 22:00; SSO login |
| Data | Plan from TMS; position from GPS; loading times from WMS; refresh every 15 minutes |
| AI behaviour | When unsure, say so; never send a customer message without approval; show the reason for every flag |

- **Prioritise with MoSCoW** (Must, Should, Could, Won't this time). It is explained in [working with product and stakeholders](senior-engineering.md#working-with-product-and-stakeholders). The FDE difference: every "Must" should trace to the signed scope, and every "Won't" is written down so it cannot come back as a surprise in UAT.
- **Write acceptance criteria** as Given / When / Then, with numbers. Each requirement names its source person, so you know who to ask and who tests it in UAT.

**Diagram:** the real dispatcher workflow, as observed during shadowing.

```mermaid
sequenceDiagram
    participant TMS as TMS export
    participant R as Ravi dispatcher
    participant WA as WhatsApp group
    participant DR as Driver
    participant CU as Retail customer
    TMS->>R: 5.30 am nightly plan as Excel
    R->>R: Builds hot list by hand, 1.5 h
    DR->>WA: Truck still loading, 40 min late
    WA->>R: Sees message if not busy
    CU->>R: 11.20 am Where is my delivery
    R->>DR: Phone call for ETA
    R->>CU: Calls back with new time
```

**Worked example:** shadowing notes, then the requirements table.

```text
Shadowing Ravi, North depot, Tue 15 Dec 2026, 05:30-10:00
- 05:30 Opens TMS export in Excel. Filters by "priority customer". Colours rows.
- 06:10 Checks WhatsApp. 3 trucks report loading delays. Not in any system.
- 07:45 Trusts his own notes over TMS ETA: "TMS ETA is a joke after 9 am."
- 09:00 Customer call. He did not know the truck was late. Lost 10 min finding it.
- Edge cases seen: split loads (one order on two trucks), a stop moved by phone
  but not updated in TMS, a driver with a dead GPS unit.
```

| ID | Requirement | Priority | Source | Acceptance criteria |
|---|---|---|---|---|
| R1 | Show at-risk stops for my depot, sorted by risk, with the reason | Must | Ravi | Given today's plan and GPS, when Ravi opens the view at 06:00, then he sees every stop with risk above 0.6, sorted, each with a reason in plain words |
| R2 | Flag at-risk stops at least 2 h before the window closes | Must | Maria | On the held-out month of Oct 2026, at least 70% of late deliveries were flagged 2 h or more before the window end |
| R3 | Include depot loading delays from WMS | Must | Shadowing | Given a truck that left the depot 30+ min late, then all its later stops show "late departure" as a reason |
| R4 | Log in with company SSO; dispatchers see only their depot | Must | Sam | A North user cannot see South stops; access is removed within 1 h of leaving the Entra ID group |
| R5 | Draft a customer delay message; dispatcher approves before send | Should | Ravi | No message is sent without a click by a named user; every send is in the audit log |
| R6 | Ask questions in plain words: "which FreshMart stops are at risk?" | Should | Maria | 90% of 50 sample questions from dispatchers get a correct answer, judged by Ravi |
| R7 | Show a truck as "no GPS" instead of guessing its position | Must | Shadowing | Given no ping for 10 min, the stop shows "position unknown", not a risk score |
| R8 | Read driver WhatsApp messages | Won't (this pilot) | Shadowing | Out of scope: privacy review needed. Logged as a future item. |
| R9 | Re-route trucks automatically | Won't (this pilot) | Maria | Out of scope in signed doc; revisit after 8 weeks of suggest-only use |

**Common mistakes:**
- Only interviewing. People describe the official process, not the real one.
- Missing the edge cases that break an agent in week one: split loads, dead GPS units, manual phone changes.
- Writing "the system should be fast". Write "under 5 seconds at 06:00 with 14 users".

| Good | Bad |
|---|---|
| "Given / When / Then" with a number | "Should be accurate" |
| Shadowed a full shift | Read the SOP document only |
| "Won't" items written down | Unspoken wishes that come back in UAT |
| System of record named for each field | Two sources, nobody knows which wins |

**Practice task:** Shadow someone doing a real task for 30 minutes: a family member paying bills, or a teammate handling on-call. Do not help. Only watch and write.
**Done when:**
- You found at least one step they did not mention when you asked them to describe it.
- You wrote five requirements with MoSCoW priority, source, and Given/When/Then criteria with a number.
- At least one requirement is about an edge case.

**Learn more:** [roadmap.sh: Forward Deployed Engineer](https://roadmap.sh/forward-deployed-engineer) (Requirements Gathering and Enterprise Workflow nodes), [working with legacy systems](enterprise-integration.md#working-with-legacy-systems).

**Say this in the interview:**

> "I gather requirements by watching people work, not only by asking them. In one shadowing session I usually find a step nobody mentioned, like drivers reporting delays in a WhatsApp group. I write each requirement with a source person and a testable acceptance criterion with a number. I also write the 'won't do' items, so they do not come back as surprises in acceptance testing."

**They may ask next:**
- **Users ask for something that conflicts with security rules?** Write it as a requirement with the conflict noted, take it to the sponsor and security together, and offer a safer version, like approval before sending.
- **How do you find the system of record?** Ask "when two systems disagree, which one do you fix?" The one they fix is not the system of record; the one they copy the right value from is.

---

## Finding the Delta

**In one line:** The Delta is the gap between what the product does out of the box and what this customer needs; an FDE names it precisely and closes it.

**Story:** You buy a ready-made kurta in size L.
- The length is right, but the shoulders are one inch too wide.
- The tailor fixes the shoulders. That alteration is the Delta.
- If the tailor must cut and rebuild the whole kurta, you bought the wrong kurta. A huge Delta means a bad product fit, and you should say so early.

**Why an FDE needs it:** "Delta" was Palantir's early name for the FDE role and also the name of the gap itself (see [the Delta](forward-deployed-engineer.md#the-delta)). Interviewers may ask: "What is the Delta in this scenario?" Your answer shows that you know the product, the customer and the difference.

**How it works:** sort the gap into categories and size each part.

| Category | Question | Northwind |
|---|---|---|
| Data | Can the product read their data as it is? | No Oracle connector; stop codes differ per depot |
| Workflow | Does it fit where users already work? | Dispatchers live in Excel and TMS, not a new web app |
| Identity and security | SSO, network, data rules? | Entra ID SSO; must run in their AWS account |
| Domain logic | Their rules, not generic ones? | Time windows, priority customers, split loads |
| AI behaviour | Prompts, evals, guardrails for their case? | Eval set from their history; approval before any customer message |
| People | Training and change? | Dispatchers trust their own notes more than any system |

For each item, decide one of three things: **close it in this engagement** (custom work), **close it with configuration** (product already allows it), or **feed it back to the product** (it should be a feature for everyone).

**Diagram:**

```mermaid
flowchart TD
    P["Product out of the box"] --> G{"Gap item"}
    N["What Northwind needs"] --> G
    G -->|"product allows it"| C["Configure it"]
    G -->|"customer-specific"| E["Build in this engagement"]
    G -->|"others will need it"| F["Build it reusable and feed back to product"]
    G -->|"too big"| X["Say so: wrong fit or phase 2"]
```

**Worked example:** the Delta statement for Northwind.

```text
THE DELTA - Northwind Logistics pilot

Out of the box, Helio reads data from Postgres, Snowflake, S3 and REST APIs,
computes ETAs from GPS, and answers questions over tables in a chat window.

Northwind needs dispatchers to get a ranked list of at-risk stops, with
reasons, 2 hours early, inside the tools they already use, built from a
15-year-old Oracle TMS, a GPS feed with gaps, and warehouse loading times.

The gap:
  D1 Data      Oracle TMS has no connector. Stop codes differ by depot.   [L]
  D2 Logic     Risk must use their time windows, priority customers and
               late depot departures, not GPS alone.                     [M]
  D3 Workflow  Results must appear in a Teams message and an Excel-like
               view, not only in our web app.                            [M]
  D4 Security  Run in Northwind's AWS account with Entra ID SSO.         [M]
  D5 AI        Eval set from their history; human approval before any
               customer message.                                         [S]
  D6 People    Dispatchers trust their notes over any system.            [M]

How we close it:
  Build in this engagement:  D2, D5, D6 (training and a champion)
  Configure:                 D4 (product supports SSO and BYO-cloud)
  Build reusable + feed back: D1 (Oracle connector), D3 (Teams output)
```

**Common mistakes:**
- Describing the whole solution instead of the gap. The Delta is only what is missing.
- Hiding a huge Delta to keep the deal. It comes out later, at a worse time.
- Treating people and workflow gaps as "not engineering". They kill more pilots than code does.

| Good | Bad |
|---|---|
| Each gap sized and given a "how we close it" | One long list of tasks |
| Workflow and people gaps included | Only data and code gaps |
| "This part should become a product feature" | Every gap built as a one-off |

**Practice task:** Pick a product you know well (Jira, Slack, a payroll tool). Imagine a hospital buying it. Write a Delta statement in the format above.
**Done when:** it has an "out of the box" line, a "needs" line, at least four gaps in different categories with sizes, and each gap has a closing route (build, configure, or feed back).

**Learn more:** [roadmap.sh: Forward Deployed Engineer](https://roadmap.sh/forward-deployed-engineer) (The Delta node), [the Delta in the hub](forward-deployed-engineer.md#the-delta).

**Say this in the interview:**

> "The Delta is the gap between what our product does today and what this customer needs. I name it in categories: data, workflow, security, domain logic, AI behaviour and people. For each part I decide whether we configure it, build it for this customer, or build it in a reusable way and feed it back to the product team. If the Delta is bigger than the product itself, I say that early, because it means the fit is wrong."

**They may ask next:**
- **What is usually the biggest part of the Delta?** Data and workflow. Getting clean, trusted data from old systems and fitting into how people already work take longer than the AI part.
- **How should the Delta change over time?** It should shrink. Each engagement should turn some custom work into product features.

---

## Scoping and sequencing

**In one line:** Break the work into pieces, find the dependencies, and do the riskiest and slowest-to-unblock work first.

**Story:** Planning a wedding.
- You book the venue and the date first. Everything else depends on them, and good venues fill up months ahead.
- You book the caterer next, because they need the guest count.
- You choose the flower decoration last. It is easy to change and nothing depends on it.
- A family that orders flowers first and then finds no venue has sequenced badly.

**Why an FDE needs it:** At a customer, many blockers are owned by other people: security approvals, data access, procurement. They take weeks and you cannot speed them up with code. If you start them in week 6, you lose weeks 6 to 10. A visible, risk-ordered plan also lets the customer see what is built and in what order. For estimation ranges and spikes, see [estimation and planning](senior-engineering.md#estimation-and-planning).

**How it works:**
1. **Split into workstreams.** Northwind: data access, data pipeline, risk scoring, assistant, workflow output (Teams and views), security and SSO, evals, training and adoption.
2. **List the risks by type.** Access risk (we may never get the data), data quality risk, technical risk, adoption risk (users ignore it), value risk (it works but the number does not move).
3. **Order by risk and lead time:**
   - Start long-lead customer tasks on day 1, in parallel: security review, access requests, SSO app registration.
   - Test the biggest unknowns early with a time-boxed spike.
   - Build a thin end-to-end slice next (see [walking skeleton](#time-to-value-and-the-walking-skeleton)).
   - Add depth and polish last.
4. **Name an owner and a date for every customer dependency.** "Sam: approve read access to TMS replica by 29 Jan." Unowned dependencies do not move.

**Diagram:** the Northwind plan, ordered by risk.

```mermaid
gantt
    title Northwind pilot ordered by risk
    dateFormat YYYY-MM-DD
    axisFormat %d %b
    section Long lead
    Security review and TMS access :crit, s1, 2027-01-04, 21d
    SSO app registration           :s2, 2027-01-04, 7d
    section Unknowns first
    Spike GPS gaps and WMS quality :u1, 2027-01-04, 5d
    Walking skeleton one depot     :u2, 2027-01-06, 5d
    section Build
    Risk scoring v1 North          :b1, after u2, 14d
    Eval set from Oct history      :b2, after u2, 10d
    North pilot live               :milestone, m1, 2027-02-01, 0d
    South depot rollout            :b3, 2027-02-08, 14d
    section Prove
    UAT                            :t1, 2027-03-01, 10d
    ROI review                     :milestone, m2, 2027-03-26, 0d
```

**Worked example:** the risk register that drives the order.

| # | Risk | Why it could kill the pilot | How we test it early | When | Owner |
|---|---|---|---|---|---|
| 1 | No TMS access in time | No plan data, nothing works | Request on day 1; skeleton uses a manual CSV export meanwhile | Wk 1 | Sam, Lena |
| 2 | GPS gaps | Wrong risk for 10% of trucks | 5-day spike: measure ping gaps per truck | Wk 1 | You |
| 3 | WMS loading data is wrong | Main cause of delays invisible | Compare 1 week of WMS times with Ravi's notes | Wk 1 | Lena |
| 4 | Dispatchers ignore it | No action, no value | Ravi uses the skeleton on day 5; watch him | Wk 1–2 | Ravi, you |
| 5 | Flags are not accurate enough | Lost trust | Build eval set from Oct history before tuning | Wk 2–3 | You |
| 6 | Late rate does not move | No renewal | Compare North with depots not yet using the tool from week 5 | Wk 5+ | Maria, you |

**Common mistakes:**
- Building the easy, visible parts first (a nice UI) and finding the data problem in week 7.
- Waiting for access before doing anything. Use a manual export or sample data and keep moving.
- Plans with no customer owners. "Security review" with no name and no date is a wish.

| Good | Bad |
|---|---|
| Long-lead approvals started day 1 | Access requested when the code is ready |
| Riskiest unknown tested in week 1 | Hardest part found last |
| Every dependency has a customer name and date | "IT will sort it out" |

**Practice task:** Take the Aced example "A regional bank wants to unify fraud detection across three legacy systems acquired through M&A." In 20 minutes, write the workstreams and a six-row risk register like the one above.
**Done when:**
- At least two risks are access or approval risks owned by the customer.
- Each risk has a test you can run in the first two weeks.
- Your week 1 includes something that runs end to end.

**Learn more:** [roadmap.sh: Forward Deployed Engineer](https://roadmap.sh/forward-deployed-engineer) (Technical Scoping and Sequencing node).

**Say this in the interview:**

> "I split the work into workstreams and list the risks: access, data quality, technical, adoption and value. Then I order by risk and lead time. Customer-owned approvals like security review start on day one, because I cannot code my way around them. In week one I spike the biggest unknown and build a thin slice that runs end to end. Every customer dependency gets a named owner and a date."

**They may ask next:**
- **Access will take four weeks. What do you do meanwhile?** Work on a one-time manual export or a sample under the same data rules, build the pipeline against it, and keep the access request visible in every weekly update.
- **How do you estimate when everything is unknown?** Spike the top unknowns first, give a range, and narrow it after week 2. See [estimation and planning](senior-engineering.md#estimation-and-planning).

---

## Scope, speed and quality

**In one line:** You cannot max out scope, speed and quality at once; the FDE shows the customer the trade-off and lets the owner choose, but never silently cuts the quality floor.

**Story:** A tiffin service must deliver 100 lunch boxes by 1 pm, and one cook is sick.
- Option 1: send dal and roti on time and the sabzi at 2 pm (less scope).
- Option 2: send everything at 2 pm (less speed).
- Option 3: rush it and send undercooked dal (less quality).
- A good owner calls the office and offers options 1 or 2. He never does option 3 quietly.

**Why an FDE needs it:** The fixed-deadline trade-off is covered in [estimation and planning](senior-engineering.md#estimation-and-planning). The customer version is harder for three reasons:
- **A "yes" can become a contract.** Scope is often written in a statement of work (SOW). Adding scope may need a formal change request, and sometimes more money. Talk to your account executive before agreeing.
- **The person asking is the person paying.** It is tempting to say yes. Saying yes and delivering less is worse.
- **For AI, quality has a special meaning.** It means eval thresholds, guardrails and safe failure. Cutting it does not show at the demo. It shows when a dispatcher sends a wrong message to a big retail customer.

**How it works:**

| Lever | Northwind examples | Notes |
|---|---|---|
| Scope | Number of depots, features, level of autonomy | Usually the best lever: smaller scope, same quality |
| Speed | Go-live date | Often fixed by a real event (a contract renewal, peak season) |
| Quality | Accuracy target, test coverage, hardening | Has a floor you never cut |
| People | Add another engineer | Slow to help: new people need time to learn, and more people means more talking. Brooks's law says adding people to a late software project makes it later |

**The quality floor** (never traded): security and access rules, data correctness, a way to roll back, evals for AI behaviour, and human approval where it was promised.

**The change request habit:** write down the ask, the impact on date and effort, the options, and who approves. Agree in writing. Even a short email counts.

**Diagram:**

```mermaid
flowchart TD
    A["New ask or a slip"] --> B{"Is the date truly fixed?"}
    B -->|"yes"| C["Cut or phase scope"]
    B -->|"no"| D["Move the date"]
    C --> E{"Below the quality floor?"}
    D --> E
    E -->|"yes"| F["Not an option, say so"]
    E -->|"no"| G["Write options with impact"]
    G --> H["Owner decides in writing"]
```

**Worked example:** Maria asks in week 5 to add all three depots and automatic customer SMS by 1 March, the date of the FreshMart contract review. You send this:

```text
Subject: Decision needed by Thu: go-live scope for 1 March

Hi Maria,

Short version: we can hit 1 March with North and South fully live. Adding
East and automatic SMS by the same date is not possible without cutting
testing, and I do not recommend that.

What changed: you asked to add East depot and send customer SMS without a
dispatcher clicking "send".

Options:
A. Keep 1 March, North + South, dispatcher approves every SMS (current plan).
   East follows on 22 March. Risk: low.
B. Keep 1 March, all three depots, approval kept. We drop the Teams alerts
   for East until 22 March. Risk: medium, East has the most GPS gaps.
C. Move go-live to 22 March, all three depots. Same quality. Risk: low,
   but it is 3 weeks after the FreshMart contract review.

Not an option: automatic SMS without approval by 1 March. We have no
evidence yet on how often a wrong delay message would go out. I suggest we
measure it during March and decide in April.

My recommendation: A. It gives you two depots live before the contract
review, with proof from real numbers.

Nina from our side will confirm whether B or C changes the SOW. Could you
reply with A, B or C by Thursday?

Thanks,
[you]
```

**Common mistakes:**
- Saying "yes, we'll try" in the meeting. "Try" is heard as "yes".
- Cutting tests or evals quietly to keep the date.
- Agreeing to scope changes without your account executive, then finding they change the contract.

| Good | Bad |
|---|---|
| Three options with risk, then a recommendation | "That's impossible" |
| "Not an option" for anything below the quality floor | Silent shortcuts |
| Decision in writing with a deadline | Agreement in a hallway |

**Practice task:** Write the email above for a different ask: David wants an on-prem install instead of their AWS account, with the same date.
**Done when:**
- The first two lines give the answer.
- There are three options, each with a date and a risk.
- At least one thing is marked "not an option" with a reason.
- It is under 250 words and asks for a decision by a named day.

**Learn more:** [Project management triangle (Asana)](https://asana.com/resources/project-management-triangle).

**Say this in the interview:**

> "Scope, speed and quality pull against each other, and the customer should choose, not me. I write down two or three options with the date and risk of each, and I recommend one. Scope is usually the best lever. Quality has a floor I never trade: security, correct data, rollback and evals. And because a 'yes' at a customer can become a contract change, I bring in our account executive before I agree to new scope."

**They may ask next:**
- **The customer insists on everything by the date?** Show the cost in their terms: "We can, if we skip testing on East, and the risk is wrong messages to your biggest customer." Most people choose differently when the risk is concrete.
- **Will adding engineers help?** Rarely in the short term. New people need weeks to learn the customer's systems.

---

## Time-to-value and the walking skeleton

**In one line:** Time-to-value is the time until the customer uses something real; you shorten it by shipping a thin end-to-end slice, a walking skeleton, in the first week.

**Story:** A new metro line in a city.
- The city does not wait 6 years to open all 30 stations at once.
- It opens the first 6 stations. People start using it. Problems with tickets and gates show up early and get fixed.
- Each new section opens faster, and people trust the line because it already works.

**Why an FDE needs it:** roadmap.sh notes that an engagement that gives something useful in week one and keeps improving is almost always received better than one that gives something polished in week six. The sponsor needs early proof to keep her budget safe. And the skeleton finds integration problems (access, data formats, SSO) while there is still time to fix them.

**How it works:**
- **Walking skeleton** (a term from Alistair Cockburn): a tiny version that does one small thing end to end and connects all the main parts. It is not a mock-up. Real data goes in, a real user sees a real result.
- **Fake what you can, connect what you must.** A manual CSV instead of a pipeline, a simple rule instead of a model, a hard-coded threshold. But it must touch the real data and a real user.
- **Measure three moments:** time to first real data, time to first user action, time to first measured value.
- **Smallest unit of autonomy.** Deploy AI in steps: suggest only → suggest and a human approves → act inside limits → act alone. Move up a step only after the previous one is proven with numbers. Northwind's pilot stays at "suggest and approve". See [limits and human in the loop](ai-llm-basics.md#limits-and-human-in-the-loop).

**Diagram:**

```mermaid
flowchart LR
    A["TMS CSV, one depot"] --> B["Simple risk rule"]
    G["GPS API"] --> B
    B --> C["List in a Teams message"]
    C --> D["Ravi acts on it"]
    D --> E["We log what he did"]
    E -.->|"next weeks"| F["Pipeline, model, assistant, more depots"]
```

**Worked example:** the week-1 plan.

| Day | Goal | What we build | Faked for now | Customer help needed |
|---|---|---|---|---|
| Mon | Access to something real | Request TMS, GPS, SSO access; get a manual TMS CSV for North | Manual export | Lena: one CSV; Sam: start security review |
| Tue | Data in | Load CSV and 1 day of GPS into Helio in a sandbox | No scheduler | IT: GPS API key |
| Wed | First signal | Rule: stop is at risk if truck ETA from GPS is past the window end minus 30 min | Rule, no model | Ravi: 20 min to check the rule makes sense |
| Thu | Into his workflow | Post the top 10 at-risk stops to a Teams channel every 30 min | Script on a timer | IT: allow a Teams webhook |
| Fri | Real use | Ravi uses it for his shift; we sit next to him; 15-min demo to Maria | Nothing else | Ravi: 1 shift; Maria: 15 min |

Friday result: Ravi acted on 6 alerts, 2 were wrong because of a dead GPS unit (requirement R7). Maria saw real North depot data on day 5.

**Common mistakes:**
- A beautiful demo on fake data. It proves nothing and hides the access problem.
- Building one layer fully before the next. Value only arrives at the end.
- Jumping to full autonomy because the demo looked good.

| Good | Bad |
|---|---|
| Ugly but real data, real user, day 5 | Polished slides in week 4 |
| Rule first, model later | Model training before any user feedback |
| "Suggest and approve" first | Auto-actions on day one |

**Practice task:** Write a five-day walking-skeleton plan for "a city wants to reduce ambulance response times using call data, traffic data and ambulance GPS".
**Done when:**
- By day 5 a real user sees a real result from real data.
- Each day says what is faked and what customer help is needed.
- The first version only suggests; it does not act.

**Learn more:** [Time to value (Amplitude)](https://amplitude.com/explore/analytics/time-to-value), [roadmap.sh: Forward Deployed Engineer](https://roadmap.sh/forward-deployed-engineer) (Time-to-Value node).

**Say this in the interview:**

> "In week one I build a walking skeleton: one small thing that works end to end with real data and a real user. For the logistics case that is one depot, a simple rule on GPS and the plan, and a Teams message the dispatcher acts on by Friday. I fake the parts I can, like using a manual export, but never the data or the user. Then I raise autonomy one step at a time, from suggest, to approve, to act within limits, only when the numbers prove the last step."

**They may ask next:**
- **Isn't a rule-based version a waste?** No. It becomes the baseline the model must beat, and it often stays as a fallback.
- **The customer wants the full system before anyone uses it?** Show what the skeleton found in a week, like dead GPS units. That usually changes their mind.

---

## Presenting options

**In one line:** When a big decision needs the customer's buy-in, show two or three real options with trade-offs in the terms they care about, recommend one, and ask for a decision by a date.

**Story:** At a railway booking counter you ask for a ticket to Mumbai.
- The clerk says: Rajdhani tonight, fast but costly; the Express tomorrow, cheap but 8 hours slower; or Tatkal, possible but not certain.
- Then he asks when your meeting is, and says: "Your meeting is day after, so take the Express tomorrow. It saves you money and you still reach in time."
- Options, trade-offs, a recommendation tied to your goal. That is the whole skill.

**Why an FDE needs it:** At a customer, the big decisions belong to their people: data access belongs to David and Sam, budget to Maria. You cannot just decide. And the options must be framed around what each person cares about, not around technical completeness. For decision tools like one-way and two-way doors, see [making technical decisions and trade-offs](senior-engineering.md#making-technical-decisions-and-trade-offs).

**How it works:** the options memo shape.
1. **Decision needed and by when**, in one line at the top.
2. **Context** in two or three lines.
3. **Options**, two or three, including "keep things as they are" when it is real. For each: what it is, time, cost, risk, and what it means for users.
4. **Recommendation and why**, tied to their goal.
5. **What we need from you.**

Pre-wire it: show it to David and Sam one-on-one before the meeting, so the meeting confirms instead of surprises.

**Diagram:**

```mermaid
flowchart LR
    A["Decision needed by date"] --> B["Option A"]
    A --> C["Option B"]
    A --> D["Option C"]
    B --> E["Compare on what they care about"]
    C --> E
    D --> E
    E --> F["Recommend one"]
    F --> G["Pre-wire, then decide in writing"]
```

**Worked example:** an options memo for how to get TMS data.

```text
OPTIONS MEMO: How Helio gets data from the TMS
To: David Chen (CTO), Sam Okafor (Security)   Cc: Maria Lopez, Lena Fischer
Decision needed by: Fri 22 Jan 2027

Context
The pilot needs today's delivery plan and stop status from the Oracle TMS.
Today we use a manual CSV that Lena exports by hand. That will not last.

                 A. Nightly file      B. 15-min query on    C. Change data
                    drop to S3           read replica          capture (CDC)
How it works     TMS job writes CSV   Helio reads a read     Stream every change
                 each night           replica every 15 min   from Oracle redo logs
Data freshness   up to 24 h old       up to 15 min old       seconds
Time to set up   3 days               2 weeks                5-7 weeks
Load on TMS      none                 small, on replica      small, needs DBA setup
Security review  file share only      DB login, read-only    DB login + new tool
Lena's time      1 day                3 days                 2+ weeks
Fits the goal?   Plan yes, status no  Yes                    Yes, more than needed

Recommendation: A now, then B by week 6.
The plan is made once each morning, so a nightly file is enough for it.
Stop status changes during the day, and 15 minutes is fast enough for a
2-hour warning. Seconds-level CDC costs 5+ weeks for no extra value in
this pilot. We can revisit CDC if we later automate re-routing.

What we need
- David: agree to A + B.
- Sam: approve a read-only DB user on the replica by 29 Jan.
- Lena: one day to set up the nightly job this week.
```

**Common mistakes:**
- One real option and two silly ones. People notice and stop trusting you.
- No recommendation. "Here are three options, you choose" pushes your job onto them.
- Comparing on technical points only (throughput, elegance) instead of their points (time, risk, their people's time).

| Good | Bad |
|---|---|
| "Decision needed by Friday" at the top | Decision buried at the end |
| Freshness tied to the goal: "2-hour warning needs 15 min" | "Real time is better" |
| Counts their people's time | Ignores Lena's workload |
| Pre-wired with each decider | First seen in the meeting |

**Practice task:** Write a one-page options memo for Sam: "Where does the LLM run? Helio's hosted model, a model in Northwind's own cloud account, or no LLM (rules and a report only)."
**Done when:**
- The decision and date are in the first line.
- The table compares on at least four things Sam cares about (data leaving the network, audit, cost, time to approve).
- There is one clear recommendation tied to the pilot goal.
- You can explain it out loud in 90 seconds.

**Learn more:** [roadmap.sh: Forward Deployed Engineer](https://roadmap.sh/forward-deployed-engineer) (Presenting Options node), [change data capture](data-engineering.md#change-data-capture-cdc).

**Say this in the interview:**

> "For a big decision I write a one-page options memo: the decision and deadline at the top, two or three real options, and a comparison on what the decider cares about, like risk, cost and their team's time. I always recommend one and explain why it fits their goal. For example, I would not push change data capture if a fifteen-minute query gives the same business result in a third of the time. I show it to each decider privately before the meeting, so the meeting is only for deciding."

**They may ask next:**
- **The customer picks the option you advised against?** If it is above the quality floor, commit to it and write down the risk. If it is below, say so clearly and escalate with your manager.
- **How many options?** Two or three. One is not a choice; five is a burden.

---

## Stakeholder management

**In one line:** Know who can approve, block, use or fund your work, what each person cares about, and make sure each hears about problems before they become surprises.

**Story:** A wedding between two families.
- The parents decide and pay. The bride and groom are the "users".
- The grandmother says little, but if she says no, the date changes.
- The family priest controls the date, like a security team controls go-live.
- A smart cousin visits the grandmother early, listens to her worries and brings her into the plan. Nothing surprises her, so she says yes.

**Why an FDE needs it:** roadmap.sh says the technical work can be excellent and the engagement can still fail if the people who approve, adopt or fund the system never get bought in. Inside your company you know the org chart. At a customer you must draw it yourself, in your first two weeks. General influence skills are in [cross-team influence](senior-engineering.md#cross-team-influence-and-handling-disagreement); here the people do not share your goals, your manager or your company.

**How it works:**
- **Map power and interest** (a stakeholder grid, often called Mendelow's matrix):
  - High power, high interest: manage closely.
  - High power, low interest: keep satisfied, short updates.
  - Low power, high interest: keep informed, often your best champions.
  - Low power, low interest: monitor.
- **Name roles:** sponsor (funds it), decider, gatekeeper (security, procurement, legal: can block), user, champion (wants you to win), skeptic.
- **Win skeptics with evidence, not charm.** For AI, the evidence is usually evals: "here are 500 past deliveries, here is how often it was right". Invite the skeptic to help build the test set. People trust what they helped build.
- **Set expectations before a demo**, not after it goes wrong: "You will see real data, and it will be wrong on trucks with dead GPS units. That is expected this week."
- **Escalate fast.** A simple rule: if a blocker has not moved in two working days, remind its owner once; if it still does not move, raise it with the sponsor, politely and in writing.
- **Your own company is a stakeholder too:** your account executive, your manager and your product team. Keep them informed so they never learn about a problem from the customer.

**Diagram:**

```mermaid
quadrantChart
    title Northwind stakeholders
    x-axis Low interest --> High interest
    y-axis Low power --> High power
    quadrant-1 Manage closely
    quadrant-2 Keep satisfied
    quadrant-3 Monitor
    quadrant-4 Keep informed
    Maria VP Ops: [0.9, 0.9]
    David CTO: [0.45, 0.85]
    Sam Security: [0.35, 0.75]
    Tom Procurement: [0.2, 0.6]
    Ravi Dispatch lead: [0.95, 0.35]
    Lena Data eng: [0.55, 0.45]
```

**Worked example:** the Northwind stakeholder map.

| Person | Power / interest | Role | Cares about | Worries | How we engage | Cadence |
|---|---|---|---|---|---|---|
| Maria Lopez, VP Ops | High / High | Sponsor, decider | Late rate to 8%; keeping two retail contracts | Wasting budget on a toy | Weekly update; monthly steering meeting; numbers first | Weekly |
| David Chen, CTO | High / Medium | Decider on architecture | Stable core systems; no vendor lock-in | AI breaking the TMS; shadow IT | Options memos; architecture review; nothing touches TMS writes | Every 2 weeks |
| Sam Okafor, Security | High / Low-Med | Gatekeeper | Data stays in their account; audit; SSO | Customer data sent to an outside LLM | Early security pack; answer questionnaires fast; no surprises | As needed, start day 1 |
| Ravi Kumar, Dispatch lead | Low / High | User, champion | Fewer angry calls; less Excel work | Being blamed by a machine; job cuts | Shadowing; builds the eval set with us; his feedback shipped weekly | Daily |
| Lena Fischer, Data eng | Medium / Medium | Data owner, possible skeptic | Her TMS stays stable; her time | Extra work; being blamed for bad data | Ask small, specific requests; credit her work in updates | 2x a week |
| Tom Becker, Procurement | Medium / Low | Gatekeeper at renewal | Price, contract terms, vendor risk | Hidden costs | Through Nina (our account exec) only | At renewal |

**Common mistakes:**
- Talking only to the sponsor and the friendly users. The gatekeepers decide your go-live date.
- Meeting security for the first time two weeks before go-live.
- Ignoring the users' fear ("will this replace me?"). Say clearly what it does and does not do.

| Good | Bad |
|---|---|
| Skeptic helps build the eval set | Skeptic sees the system first at the demo |
| "Here is what will look wrong in today's demo" | Hoping nobody notices |
| Blocker raised after 2 days, in writing | Blocker mentioned in week 6 |
| Credit Lena by name in the update | "The data team was slow" |

**Practice task:** Draw the stakeholder map for a project you worked on in the last two years, as if you were an outside vendor.
**Done when:** every person who could block the project is on it; each has "cares about" and "worries" filled in; you can name the one skeptic and what evidence would convince them.

**Learn more:** [Stakeholder analysis (Wikipedia)](https://en.wikipedia.org/wiki/Stakeholder_analysis), [roadmap.sh: Forward Deployed Engineer](https://roadmap.sh/forward-deployed-engineer) (Stakeholder Management node).

**Say this in the interview:**

> "In the first two weeks I draw a stakeholder map: power, interest, and what each person cares about and fears. I meet the gatekeepers, like security, on day one, not at the end. I win skeptics with evidence, usually evals, and I invite them to help build the test set. I set expectations before every demo, and if a blocker has not moved in two days I raise it with the sponsor in writing."

**They may ask next:**
- **How do you find the real decider?** Ask the sponsor "who else needs to say yes before this goes live?" and "who said no to the last project like this?"
- **A user is afraid the AI will replace them?** Be honest about what it does. Show it removing their worst task, like the morning Excel list, and make them part of building it.

---

## Executive reporting

**In one line:** A short, regular update for busy leaders that leads with value delivered, shows honest status, and pairs every risk with a decision or action.

**Story:** A cricket radio commentator at the end of an over.
- He does not repeat every ball.
- He says: "India need 40 runs off 30 balls with 6 wickets in hand. The required rate is up. Watch for the spinner from the next over."
- Score, situation, risk, what to watch. A listener who just turned on the radio understands in 10 seconds.

**Why an FDE needs it:** Maria and David read your update in two minutes between meetings. They forward it to the COO. At renewal time, these emails are the record of what you delivered. roadmap.sh says a good update leads with value delivered, not tasks completed, and pairs each risk with a required action or decision.

**How it works:**
- **Subject line with status:** "Northwind pilot, week 5: AMBER, 1 decision needed".
- **Status colours with honest rules.** Green: on track for the next milestone. Amber: at risk, we have a plan, may need help. Red: will miss without a decision from you. Avoid "watermelon status": green outside, red inside.
- **Shape:** bottom line → value delivered (numbers) → progress against milestones → risks with asks → next week.
- **Cadence:** a weekly email; a monthly steering committee meeting with the sponsor and CTO; a quarterly business review near renewal (usually led by your account executive).
- **Same metrics every week**, so the reader sees the trend.

**Diagram:**

```mermaid
flowchart TD
    A["Week of work: tickets, commits, calls"] --> B["What changed for the business?"]
    B --> C["Bottom line and status colour"]
    C --> D["Value: numbers vs last week"]
    D --> E["Risks, each with an ask"]
    E --> F["Next week, 3 lines"]
```

**Worked example:** the same week, written badly and well.

Bad version:

```text
Subject: Weekly status

Hi all, this week we:
- finished the Oracle replica connector and fixed a timezone bug in the parser
- added interpolation for GPS gaps under 5 minutes
- tuned the risk threshold from 0.55 to 0.6
- had 3 meetings with Lena about stop codes
- started work on the Teams adaptive card
- PrivateLink still pending
Next week we will continue with the South depot work.
Let me know if any questions!
```

Good version:

```text
Subject: Northwind pilot, week 5: AMBER - 1 decision needed by Wed

Bottom line: North depot dispatchers are using the alerts daily and late
deliveries there are down. South depot go-live (8 Feb) is at risk because
the network connection is not yet approved.

Value so far (North depot, week 5)
- Late deliveries: 9.8% this week vs 11.4% baseline (South, no tool: 10.9%)
- All 5 North dispatchers used the alerts this week (last week 3)
- 41 deliveries saved by early action, confirmed by Ravi's team
- Morning hot list: about 20 min instead of 1.5 h (Ravi's estimate)

Milestones
- North live ............ DONE (1 Feb)
- South live ............ AT RISK (planned 8 Feb)
- UAT sign-off .......... on track (12 Mar)

Risks and asks
1. South needs one private network connection approved by Sam's team.
   Ask: Maria, please help us get it on the security board this Wed.
   If not approved by Fri, South moves to 22 Feb.
2. 9% of trucks have old GPS units, so their alerts are less reliable.
   Action (ours): we show "position unknown" instead of guessing. No ask.

Next week
- South: ready to switch on the day approval lands
- Share the first month of North results with David's team on Thu
```

**Common mistakes:**
- Listing tasks instead of results.
- Hiding risks until they are red.
- A risk with no ask: the reader cannot help.

| Good | Bad |
|---|---|
| Status colour and decision in the subject | "Weekly status" |
| Numbers against a baseline and a control | "Things are going well" |
| Every risk has an owner and an ask | "PrivateLink still pending" |
| Credit the customer's people by name | Only "we did" |

**Practice task:** Record yourself giving the good update above out loud, from notes, in 2 minutes, as if Maria just walked into the room.
**Done when:**
- The status and the one decision are said in the first 20 seconds.
- You say at least two numbers with their baseline.
- You do not use any of these words: connector, interpolation, threshold, PrivateLink.
- The recording is 2 minutes or less.

**Learn more:** [Executive reporting (Indeed)](https://www.indeed.com/career-advice/career-development/executive-reporting), [roadmap.sh: Forward Deployed Engineer](https://roadmap.sh/forward-deployed-engineer) (Executive Reporting node).

**Say this in the interview:**

> "My weekly update starts with a status colour and the one decision I need, right in the subject line. Then value in numbers against the baseline, then milestones, then risks, and every risk has an ask. I use the same metrics every week so leaders see the trend. And I never let a status stay green when I know it is amber; bad news grows when it waits."

**They may ask next:**
- **How do you decide between amber and red?** Red means we will miss the milestone unless the reader decides or acts. Amber means at risk, but we have a plan.
- **The sponsor wants more detail?** Add a link to a detailed page. Keep the email short.

---

## Delivering bad news

**In one line:** Tell bad news early and directly: the fact, the impact, the cause, the plan with a new date range, and what you need, followed by a written summary.

**Story:** An airline pilot announces a delay.
- "Ladies and gentlemen, we will be about 40 minutes late. A sensor needs checking before we can take off safely."
- "We will update you in 15 minutes. If you have a connection, the crew will help you."
- Fact, reason, safety, next update, help. Nobody likes it, but nobody panics, and people trust the next update.

**Why an FDE needs it:** The client simulation round often uses exactly this: "The deployment slipped three weeks. The customer's CTO is on the line. Tell them." (reported by the Aced guide, 2026). On the job, how you deliver bad news decides whether the customer trusts your next date.

**How it works:**
1. **No surprises, in order.** Tell your own manager and account executive first. Then the sponsor, ideally before any group meeting. Then the wider group.
2. **Say it in the first 30 seconds.** Do not warm up with good news.
3. **Own your part.** State causes as facts, without blaming the customer's people, even if their team caused part of it.
4. **Give the impact in their terms.** What does it mean for their goal and dates?
5. **Give a new date as a range with confidence**, and what it depends on.
6. **Offer options** to reduce the impact.
7. **Say what you need** from them.
8. **Send a written summary within the hour.**
9. **Then stop talking and listen.** Let them react.

**Diagram:**

```mermaid
sequenceDiagram
    participant Y as You FDE
    participant N as Nina account exec
    participant M as Maria sponsor
    participant D as David CTO
    Y->>N: Heads-up and plan, before anyone else
    Y->>M: Short call: fact, impact, plan
    M-->>Y: Agrees on what to tell David
    Y->>D: Call: fact, cause, new date, options, ask
    D-->>Y: Questions and concerns
    Y->>D: Written summary within 1 hour
```

**Worked example:** the "deployment slipped 3 weeks" call with David, the CTO. South depot was planned for 8 February. The causes: the private network connection to the TMS replica took longer in security review than planned, and the GPS vendor's API limits were lower than their docs said.

```text
[0:00] YOU: David, thanks for taking the call. I'll start with the main
       point: the South depot go-live will be about three weeks late. We
       planned 8 February; I now expect 1 to 3 March, and I'm 80% confident.

[0:20] YOU: Two causes. First, the network connection to the TMS replica
       took four weeks in security review instead of one. Part of that is on
       us: our security pack was missing the data-flow diagram, so it went
       back and forth twice. Second, the GPS vendor allows half the request
       rate their documentation says, so we had to change how we pull positions.

[0:50] YOU: What it means for you: North depot is live and is not affected.
       For the FreshMart contract review on 1 March, you will have four weeks of
       North results, but South will only be starting.

[1:10] YOU: Two options to reduce the impact. Option one: switch South on
       next week with the nightly file only. Alerts would use the morning
       plan and live GPS, but not intraday status, so about 60% of the value.
       Option two: wait and launch South fully on 1 March. I recommend option
       one, so South dispatchers start building the habit now.

[1:40] YOU: What I need from you: a 30-minute slot with the GPS vendor
       contact this week, to ask for a higher limit.

[1:50] YOU: I'll send this in writing within the hour. What questions do
       you have?

[If David is angry: "Why am I hearing this now?"]
YOU:   That's fair. I knew it was at risk on Monday and confirmed it
       yesterday. I should have flagged the risk to you on Monday as well.
       From now on you'll get the risk list every week, not only Maria.
```

**Common mistakes:**
- Opening with good news to soften it. The listener feels managed.
- Blaming their team ("your security team was slow"). Even if true, say it as a fact about the process.
- Giving a new single date with no confidence. If it slips again, you lose all trust.

| Good | Bad |
|---|---|
| "The go-live will be three weeks late" in the first sentence | Five minutes of context first |
| "Part of that is on us: our security pack was missing a diagram" | "Security took forever" |
| "1 to 3 March, 80% confident, depends on X" | "Early March, hopefully" |
| Options plus a recommendation | Only an apology |

**Practice task:** Ask a friend to play David and to be annoyed. Give the slipped-deployment call without reading the script.
**Done when:**
- The slip and new date range were said in the first 30 seconds.
- You owned one cause without blaming anyone at Northwind.
- You gave two options, a recommendation and one clear ask.
- You stayed calm when "Why am I hearing this now?" was asked.
- You wrote the follow-up email within 15 minutes after the call.

**Learn more:** [Client simulation round](forward-deployed-engineer.md#client-simulation-round), [roadmap.sh: Forward Deployed Engineer](https://roadmap.sh/forward-deployed-engineer) (Communication node).

**Say this in the interview:**

> "I'd tell the sponsor and my own team first, so nobody is surprised in front of others. On the call I'd say the slip and the new date range in the first sentence, then the cause, owning our part without blaming their people. I'd explain what it means for their goal, offer two options to reduce the impact with a recommendation, and say exactly what I need from them. Then I'd send it in writing within the hour and listen."

**They may ask next:**
- **What if the slip is fully the customer's fault?** State the facts neutrally ("the approval took four weeks against a plan of one") and focus on what both sides do next. Blame does not move the date.
- **How do you avoid this next time?** Start customer-owned approvals on day one and put them on the weekly risk list from the start.

### Why the AI cannot be 100% accurate

**In one line:** Explain to a non-technical leader that the AI makes predictions, not guarantees, and show how often it is right, what happens when it is wrong, and how the risk is controlled.

**Story:** The weather forecast.
- When the forecast says "80% chance of rain", nobody calls it broken when it stays dry.
- You still carry an umbrella, because it is right most of the time and the umbrella is cheap.
- For an important event, you check again closer to the time.

**Why an FDE needs it:** This is a client simulation question reported by the Aced guide (2026): "Explain to a non-technical VP why your RAG system can't guarantee 100% accuracy." In real life, leaders who expect perfection lose trust after the first mistake. Leaders who know the error rate and the safety net keep using the system.

**How it works:**
- **Why it is not perfect:** the system predicts from patterns in past data, and the future is not exactly like the past. The data has gaps (dead GPS units). Language models can sound sure and still be wrong (see [why models hallucinate](ai-llm-basics.md#why-models-hallucinate)).
- **Show the numbers from their own history**, measured with evals (see [evaluating LLM features](ai-llm-basics.md#evaluating-llm-features-evals) and [golden question set](ai-rag.md#golden-question-set)).
- **Explain the two kinds of error** in plain words: missed late deliveries and false alarms. Say which one costs more for them.
- **Show the safety net:** a human approves every customer message; "I don't know" is an allowed answer; every action is logged.
- **Compare with today, not with perfect.** Today dispatchers catch very few delays early.

**Worked example:** what you say to Maria.

```text
"Maria, the short answer: no system that predicts the future can be right
every time, including this one. What matters is how often it's right,
what happens when it's wrong, and whether it's better than today.

On October's North depot deliveries, about 58,000, it warned about 78 out of
every 100 late deliveries, about two hours early. Today, your team learns
about most late deliveries when the customer calls.

It makes two kinds of mistakes. Sometimes it misses a late delivery,
mostly trucks with old GPS units, about 1 in 5. And sometimes it warns
about a delivery that turns out fine, about 1 in 4 warnings. For your
team, a false alarm costs a minute to check. A missed one costs what it
costs today. So we tuned it to warn a bit more often.

The safety net: it never contacts a customer by itself. A dispatcher
approves every message, and every warning and action is logged. If a
truck has no GPS signal, it says 'position unknown' instead of guessing.

We re-check these numbers every week. If they drop, you'll see it in my
update before your team feels it."
```

**Common mistakes:**
- Promising "it will get to 100% with more data". It will not.
- Explaining with technical terms: "precision", "recall", "hallucination", "embeddings".
- Hiding the error rate until a mistake happens.

| Good | Bad |
|---|---|
| "78 of 100 late deliveries flagged, on your October data" | "Recall is 0.78" |
| "A human approves every message" | "The model is very good" |
| Compared with today's process | Compared with perfection |

**Practice task:** Explain to a friend who is not an engineer why a spam filter sometimes lets spam through and sometimes hides a real email. Then give the Maria explanation.
**Done when:** you used no technical terms, gave one number from "their" data, named both kinds of mistake and the safety net, and finished in under 2 minutes.

**Say this in the interview:**

> "I'd say no prediction system can be right every time, and then move to what matters: how often it is right on their own data, what the two kinds of mistakes cost them, and what the safety net is. I'd give a concrete number, like 78 out of 100 late deliveries caught two hours early on last month's data. I'd compare it with today's process, not with perfection, and I'd promise to report the number every week."

**They may ask next:**
- **The VP says "then I can't use it"?** Ask what accuracy today's process has. Then offer to keep a human approval step and start where a mistake is cheap.
- **How do you pick between false alarms and misses?** Ask what each costs the business, and tune toward the cheaper mistake.

---

## User acceptance testing (UAT)

**In one line:** UAT is when the customer's own users test the system against criteria agreed in advance and then formally sign off; it is the gate before "delivered".

**Story:** Taking possession of a new flat.
- Before you sign the handover, you walk through every room with the builder.
- You check the taps, switches, windows and cracks against the agreement, and write a snag list.
- Small snags get fixed after handover. A leaking roof means no signature.
- You test, not the builder, because you will live there.

**Why an FDE needs it:** Passing UAT is usually the formal point where the system counts as delivered, and it may be tied to payment or renewal. roadmap.sh notes it is often where last-minute scope issues show up. If the sign-off criteria were not agreed early, UAT never ends.

**How it works:**
- **UAT is not your QA.** Your team tests that it works as built. UAT tests that it works for their real job, done by their people.
- **Entry criteria:** your tests pass, the environment and data are ready, testers are named and trained, scripts are written.
- **Test scripts come from requirements.** Each script traces to a requirement ID from the requirements table.
- **Defect triage** by severity: Sev 1 blocks use or is unsafe; Sev 2 a main feature is wrong with no workaround; Sev 3 has a workaround; Sev 4 is cosmetic.
- **Exit and sign-off criteria** are agreed before UAT starts, and include who signs.
- **For AI, you cannot script the exact answer.** Use two layers: scenario scripts that check behaviour ("says position unknown", "never sends without approval"), and an eval run on a golden set with an agreed threshold.
- **Shadow mode** helps: run the system next to the normal process for a week and compare, before anyone depends on it.
- **New requests during UAT** go to a change log, not into the build. "Could it also..." is phase 2 unless the sponsor decides otherwise.

**Diagram:**

```mermaid
flowchart LR
    A["Entry criteria met"] --> B["Users run scripts"]
    B --> C["Log defects"]
    C --> D{"Severity"}
    D -->|"Sev 1 or 2"| E["Fix and retest"]
    E --> B
    D -->|"Sev 3 or 4"| F["Backlog with dates"]
    D -->|"new request"| G["Change log, not UAT"]
    B --> H{"Exit criteria met?"}
    H -->|"yes"| I["Sign-off by named owners"]
```

**Worked example:** a UAT test script table and sign-off criteria.

| ID | Req | Scenario | Steps | Expected result | Tester | Result |
|---|---|---|---|---|---|---|
| UAT-01 | R1 | Morning at-risk list | Log in at 06:00 as North dispatcher; open alerts | Stops with risk above 0.6 listed, sorted, each with a plain reason | Ravi | Pass |
| UAT-02 | R3 | Late depot departure | Use test truck NW-114 marked 45 min late leaving | All later stops of NW-114 show "late departure" as a reason | Ravi | Pass |
| UAT-03 | R4 | Depot access | Log in as a South user | No North stops visible; search for a North stop returns nothing | Sam | Pass |
| UAT-04 | R4 | Leaver access | Remove test user from the Entra ID group | Access gone within 1 h; attempt is logged | Sam | Pass |
| UAT-05 | R5 | Approval before send | Draft a delay message; close the window without approving | No message sent; draft saved; audit log shows "not sent" | Ravi | Fail, Sev 1: draft auto-sent on timeout. Fixed, retest Pass |
| UAT-06 | R7 | Dead GPS | Use truck with no ping for 15 min | Stops show "position unknown", no risk score | Lena | Pass |
| UAT-07 | R6 | Plain question | Ask "which FreshMart stops are at risk after 2 pm?" | Correct list matching the alerts view | Ravi | Pass |
| UAT-08 | R2 | Accuracy on history | Run eval on held-out Oct 2026 data | At least 70% of late deliveries flagged 2 h early | Helio + Lena | Pass: 78% |
| UAT-09 | NFR | Morning load | 14 users open the view at 06:00 | 95% of pages load in under 5 s | Helio | Pass: 2.1 s |

```text
SIGN-OFF CRITERIA (agreed 8 Feb 2027, before UAT started)
1. All "Must" scripts pass (UAT-01 to 04, 06, 08, 09).
2. No open Sev 1 or Sev 2 defects.
3. Sev 3 defects have an agreed fix date.
4. Eval on held-out month: 70%+ of late deliveries flagged 2 h early;
   false alarms under 35% of warnings.
5. Runbook handed over and walked through with Lena's team.
6. One week of shadow mode at North with no Sev 1 issue.

Signed: Ravi Kumar (users) ____  Sam Okafor (security) ____
        Maria Lopez (sponsor) ____    Date ______
```

**Common mistakes:**
- Agreeing the sign-off criteria during UAT. Then they keep moving.
- Your engineers doing the testing. That is QA, not acceptance.
- Accepting new features into UAT, so it never ends.

| Good | Bad |
|---|---|
| Exit criteria signed before UAT starts | "We'll know it when we see it" |
| Each script traces to a requirement | Random clicking |
| "Could it also..." goes to the change log | Added to the build mid-UAT |
| AI tested with scenarios plus an eval threshold | "The answer must be exactly X" |

**Practice task:** Write six UAT scripts and sign-off criteria for a feature you built recently, as if a customer's users had to accept it.
**Done when:** each script has a requirement ID, steps, an expected result a non-engineer can judge, and a tester role; sign-off criteria have numbers, a defect rule and named signers.

**Learn more:** [What is User Acceptance Testing (Guru99)](https://www.guru99.com/user-acceptance-testing.html), [roadmap.sh: Forward Deployed Engineer](https://roadmap.sh/forward-deployed-engineer) (UAT node).

**Say this in the interview:**

> "I agree the sign-off criteria and the signers before UAT starts, and every test script traces back to a requirement. The customer's real users run the tests, not my team. For the AI parts I test behaviour with scenarios, like never sending a message without approval, and accuracy with an eval on held-out data against an agreed threshold. New requests during UAT go to a change log, so the gate actually closes."

**They may ask next:**
- **Users keep finding "bugs" that are really new features?** Classify them with the sponsor in a short daily triage. New features go to phase 2 unless she trades something out.
- **What if the eval passes but users say it feels wrong?** Collect the cases, add them to the golden set, and check whether the threshold was the right measure.

---

## The product feedback loop

**In one line:** Turn what you see at the customer into clear, evidence-backed input for your own product team, and close the loop with the customer when something changes.

**Story:** A waiter at one branch of a restaurant chain.
- Many guests ask for food less spicy.
- He does not just tell the cook at his branch. He counts: 23 requests in one week.
- He tells the head chef with the count and a few comments.
- The head chef adds a "mild" option to the menu for every branch. The waiter tells the regulars it is there now.

**Why an FDE needs it:** You see the product used in real life, every day. Your product team does not. If you only build one-off fixes, every customer needs the same fix again. You are the voice of the customer back home. roadmap.sh also describes an inner loop: watch how the delivered system is used and feed that into the build while you are still on the engagement.

**How it works:**
- **Two loops:**
  - **Inner loop** (inside the engagement): ship weekly, watch real use, talk to users, change. At Northwind, usage logs showed dispatchers never opened alerts after 14:00, because afternoon stops were mostly fine.
  - **Outer loop** (to your product team): patterns that matter for many customers.
- **Classify each item:** bug, product gap, configuration gap, docs gap, or customer-specific (no product change).
- **A good feedback item** has the observation, the evidence (counts, quotes, data), the impact (customers affected, money at stake), the workaround today, and the **problem, not your solution**.
- **The rule of three:** one customer asking is an anecdote; three customers asking is a pattern worth a product change.
- **Close the loop:** tell the customer what happened to their request. Say "it is on the roadmap" only if your product manager said so.

**Diagram:**

```mermaid
flowchart LR
    subgraph Inner["Inner loop, weekly"]
        A["Ship"] --> B["Watch real use"]
        B --> C["Talk to users"]
        C --> A
    end
    C --> D["Feedback log"]
    D --> E{"Pattern across customers?"}
    E -->|"yes"| F["Product team"]
    E -->|"no"| G["Keep as customer config"]
    F --> H["Release"]
    H --> I["Tell the customer"]
```

**Worked example:** the feedback-loop log, and one item written up for Omar, the product manager.

| Date | Type | Observation | Evidence | Impact | Workaround | Ask (problem) | Status |
|---|---|---|---|---|---|---|---|
| 18 Jan | Product gap | No Oracle connector | 3 of last 5 Helio customers run Oracle | Blocked data for 2 weeks | File drop to S3 | Customers on Oracle cannot get data in without custom work | Sent to Omar, ticket PROD-412 |
| 25 Jan | Product gap | Users do not trust a flag without a reason | Ravi's team ignored 40% of flags with no reason shown | Low adoption | We added a reason field by hand | Users need to see why something was flagged | Accepted for Q2 |
| 2 Feb | Config gap | GPS vendor rate limit lower than docs | 429 errors every morning at 06:00 | Late alerts | Custom backoff | Connector rate limits cannot be set per source | Fixed in config 3.4 |
| 9 Feb | Docs gap | SSO group mapping steps unclear | Sam's team took 3 days | Slower setup | Our own guide | Setup docs for Entra ID groups | Docs PR merged |
| 15 Feb | Customer-specific | Split loads across two trucks | Only Northwind's model | Wrong ETA for 2% of stops | Custom rule | None, stays in Northwind config | Closed |
| 1 Mar | Inner loop | No one opens alerts after 14:00 | Usage logs, 3 weeks | Wasted noise | Mute after 14:00 | None | Shipped wk 9 |

```text
To: Omar (Product)     Subject: Feedback: flags without reasons get ignored

Observation: At Northwind, dispatchers ignored about 40% of risk flags
that had no reason shown. With a plain reason ("truck left depot 45 min
late"), they acted on most of them.
Evidence: 3 weeks of usage logs (attached); quotes from 4 dispatchers.
I heard the same at MedLine Hospitals last quarter (bed alerts).
Impact: adoption is the main renewal risk at Northwind ($250K a year license, three-year renewal).
Workaround: we built a reason field in customer config. It works but is
custom code each time.
Problem (not a solution): users need to see why the system flagged
something before they trust it.
Urgency: Northwind renewal review in April.
```

**Common mistakes:**
- Sending feature requests as solutions ("add a reason column") instead of problems.
- Sending everything. Your product team stops reading.
- Promising the customer a feature because you sent feedback.

| Good | Bad |
|---|---|
| Problem, evidence, impact, workaround | "Customer wants feature X ASAP" |
| Classified: bug, gap, config, docs, specific | Every wish sent as a product request |
| "I've shared it with our product team" | "It'll be in the next release" |

**Practice task:** Write three feedback items from your own work about a tool you use every day (an internal library, your CI, your IDE).
**Done when:** each item has a type, a count or other evidence, an impact, a workaround, and a problem statement that does not name a solution.

**Learn more:** [Product feedback loop (LaunchDarkly)](https://launchdarkly.com/blog/product-feedback-loop/), [roadmap.sh: Forward Deployed Engineer](https://roadmap.sh/forward-deployed-engineer) (Product Feedback Loop node).

**Say this in the interview:**

> "I run two loops. Inside the engagement I ship weekly and watch real use, because usage logs show things users never say. Back home, I keep a feedback log and send my product team problems, not solutions, each with evidence, impact and the workaround we used. I classify items so only real patterns reach the product team. And I close the loop with the customer without promising features that are not on the roadmap."

**They may ask next:**
- **The product team ignores your feedback?** Bring evidence from more than one customer and the revenue at stake, and ask your product manager what evidence would change their mind.
- **How do you decide what is customer-specific?** If no other customer would need it in the same form, keep it in that customer's configuration.

---

## Productized consulting

**In one line:** Build the custom work so the next customer can reuse most of it: configuration over code, reusable connectors and templates, and a thin layer that is truly customer-specific.

**Story:** A wedding caterer who has done 500 weddings.
- He does not invent a new menu for each wedding.
- He has packages: "North Indian Package A", "South Indian Package B", and add-ons like "Jain counter" or "live dosa".
- Each wedding still feels personal. But 80% comes from packages he has tested many times.
- New weddings are faster, cheaper and safer, and the packages get better each season.

**Why an FDE needs it:** If every engagement is fully custom, the FDE team grows only by hiring, and the product never improves. Productized consulting means each engagement leaves behind reusable parts, so the Delta for the next customer is smaller. It is also how FDEs show impact beyond one customer.

**How it works:** four layers, from most shared to least.

| Layer | What lives there | Rule |
|---|---|---|
| Core product | Platform, standard features | Never fork it for one customer |
| Reusable assets | Connectors, eval set templates, Terraform modules, prompt templates, scoping and runbook templates | Built generic, owned by the FDE team or product |
| Customer configuration | Mappings, thresholds, schedules, names, rules | YAML or settings, not code |
| Customer-specific code | Truly unique logic, behind a clear extension point | Small, isolated, documented |

Practices:
- **Configuration over code.** If two customers differ only in a value, make it a setting.
- **Interfaces at the seams.** A connector interface lets the Oracle connector work for the next Oracle customer.
- **No customer names in shared code.** "Northwind" lives only in config.
- **Do not generalise on the first customer.** Build it cleanly for Northwind; generalise when the second or third customer needs it (rule of three).
- **Harvest at the end.** Spend the last days of an engagement moving reusable parts into the shared repo and sending the best ones to the product team (see [the product feedback loop](#the-product-feedback-loop)).
- **Check the license and contract.** Code written for a customer may belong to them. Ask your account executive what the contract says before you reuse anything.

**Diagram:**

```mermaid
flowchart TD
    A["Core product"] --> B["Reusable assets: connectors, templates, eval kits"]
    B --> C["Northwind config YAML"]
    B --> D["Next customer config YAML"]
    C --> E["Thin Northwind-only code"]
    E -.->|"if 3 customers need it"| B
    B -.->|"if everyone needs it"| A
```

**Worked example:** Northwind's configuration, a reusable connector interface, and the harvest list.

```yaml
# northwind.yaml - customer configuration, no code
customer: northwind
sources:
  - name: tms_plan
    type: file-drop-csv          # reusable connector
    path: s3://nw-landing/tms/plan/
    schedule: "0 4 * * *"        # 04:00 daily
    mapping:
      stop_id: STOP_NO
      window_start: WIN_START
      window_end: WIN_END
      depot: DEPOT_CD
  - name: tms_status
    type: jdbc-incremental       # reusable connector, Oracle read replica
    secret_ref: nw/tms-replica   # secret name only, never the password
    poll_minutes: 15
    cursor_column: LAST_UPD_TS
  - name: wms_loading
    type: jdbc-incremental       # same reusable connector, warehouse database
    secret_ref: nw/wms
    poll_minutes: 15
    cursor_column: LOAD_END_TS
  - name: gps
    type: rest-poll
    rate_limit_per_minute: 120   # vendor limit, found in week 5
risk:
  warn_hours_before_window_end: 2
  threshold: 0.6
  reasons: [late_departure, gps_eta, traffic]
  mute_after: "14:00"
outputs:
  - type: teams-webhook
    enabled: true                # set to false to turn alerts off
    channel_secret_ref: nw/teams-north
assistant:
  approval_required_for: [customer_message]
```

```java
import java.time.Instant;
import java.util.Map;
import java.util.stream.Stream;

// Reusable seam: each source type implements this once, every customer configures it.
public interface SourceConnector {

    String type();                                   // e.g. "jdbc-incremental"

    HealthResult check(ConnectorConfig config);      // used by setup and the runbook

    Stream<SourceRow> read(ConnectorConfig config, Instant since);

    record ConnectorConfig(String name, Map<String, String> settings) {}

    record SourceRow(String entity, Map<String, Object> fields, Instant changedAt) {}

    record HealthResult(boolean ok, String message) {}
}
```

| Built for Northwind | Where it lives after the harvest |
|---|---|
| Oracle incremental reader | Reusable `jdbc-incremental` connector; sent to product (PROD-412) |
| Per-source rate limit | Core product config, version 3.4 |
| Risk reasons in plain words | Reusable template; product feature planned |
| Split-load rule | Northwind-only code, behind the rule extension point |
| Eval set builder from delivery history | Reusable eval kit for logistics customers |
| Scoping doc, UAT scripts, runbook | FDE templates folder, with Northwind names removed |

**Common mistakes:**
- Copy-pasting the last customer's repo and editing it. Now you maintain two forks.
- Building a general framework for the first customer. You will guess the wrong abstractions.
- Hard-coding customer names, IDs and thresholds in code.

| Good | Bad |
|---|---|
| Differences in YAML | `if (customer.equals("northwind"))` |
| Connector interface, many implementations | One-off scripts per customer |
| Generalise at the second or third customer | Big framework built for one |
| Harvest week at the end | Knowledge leaves with the FDE |

**Practice task:** Look at a feature you built that has special cases for different clients or tenants. Write the YAML that would replace the special cases.
**Done when:** every customer difference is a config value or a named extension point, no customer name appears in the shared code, and you can list which parts would move to a shared library.

**Learn more:** [Consultant's guide to productization](https://www.consultingsuccess.com/consultants-guide-to-productization), [roadmap.sh: Forward Deployed Engineer](https://roadmap.sh/forward-deployed-engineer) (Productized Consulting node).

**Say this in the interview:**

> "I build each engagement in layers: the core product, reusable assets like connectors and eval kits, customer configuration in YAML, and a thin layer of truly customer-specific code. Differences between customers should be settings, not if-statements. I don't generalise on the first customer; when the second or third needs the same thing, I move it into a shared asset and send it to the product team. At the end of each engagement I spend time harvesting, so the next customer's Delta is smaller."

**They may ask next:**
- **How do you balance speed for this customer with reuse?** Build it cleanly behind an interface now, which costs little extra, and generalise later when a second customer proves the need.
- **Who owns the reusable assets?** Ideally the FDE team owns them until they are stable, then the product team takes them into the core.

---

## ROI and AI impact

**In one line:** Show in money how the system creates value, using a measured baseline, a fair comparison, honest ranges, and all the costs.

**Story:** Putting solar panels on your house.
- A pushy seller says, "Your electricity bill will be zero!"
- An honest installer first asks for your last 12 months of bills.
- He says: "You will save ₹1,800 to ₹2,600 a month, depending on sun and use. The panels cost ₹1.5 lakh, so payback is about 5 to 7 years."
- After a year you compare the bills with the same months last year. The honest installer gets your neighbours' business.

**Why an FDE needs it:** Maria must justify the pilot cost, and the renewal is a three-year decision. roadmap.sh says FDEs who frame AI in business terms help customers trust the investment and avoid overselling. Inflated ROI gets found out at renewal.

**How it works:**
- **Kinds of value:** cost saved (hours, penalties), revenue protected or gained, risk reduced (errors, compliance), speed.
- **ROI = (benefit − cost) ÷ cost.** Payback period = cost ÷ monthly benefit.
- **Measure the baseline before you start,** with the exact same definition you will use later. "Late" here means delivered after the end of the promised window.
- **Compare fairly.** Late rates change with season and weather. Compare the pilot depot with depots not using the tool, before and after. The difference between the two changes is your best estimate of the effect.
- **Count all costs:** license, cloud and LLM usage (see [cost math with tokens](ai-llm-basics.md#cost-math-with-tokens)), the customer's staff time, training.
- **Be honest about hours saved.** If no one's hours are cut, saved time is capacity, not cash. Say what that time is used for.
- **Use ranges,** and show leading signs (weekly users, alerts acted on) before the lagging number (late rate) moves.

**Diagram:**

```mermaid
flowchart LR
    A["Baseline: 3 months of TMS data"] --> B["Pilot at North depot"]
    C["East depot without the tool"] --> D["Compare the changes"]
    B --> D
    D --> E["Effect in late-rate points"]
    E --> F["Money: low and high range"]
    G["All costs"] --> H["ROI and payback"]
    F --> H
```

**Worked example:** Northwind ROI math.

Step 1. Measure the baseline (run on the platform against the TMS history):

```sql
-- Weekly late rate per depot, Sep-Nov 2026. "Late" = delivered after the window end.
-- Postgres or Snowflake syntax. The first and last weeks are partial; check their counts.
SELECT depot_id,
       date_trunc('week', delivered_at)                               AS week,
       COUNT(*)                                                       AS deliveries,
       ROUND(AVG(CASE WHEN delivered_at > window_end THEN 1.0 ELSE 0 END), 4) AS late_rate
FROM   stops
WHERE  status = 'DELIVERED'
  AND  delivered_at >= DATE '2026-09-01'
  AND  delivered_at <  DATE '2026-12-01'
GROUP  BY depot_id, date_trunc('week', delivered_at)
ORDER  BY depot_id, week;
```

Step 2. Measure the effect fairly (weeks 5 to 10 of the pilot). East is the comparison group because it does not get the tool in the pilot; South gets it from week 6, so it cannot be the comparison.

| Depot | Before | During pilot | Change |
|---|---|---|---|
| North (with tool) | 11.4% | 9.6% | −1.8 points |
| East (no tool) | 10.8% | 10.3% | −0.5 points (weather was better) |
| **Effect of the tool** | | | **about −1.3 points** |

So our best estimate is 1.3 points, not the raw 1.8. Part of the drop happened everywhere.

Step 3. Turn it into money, as a range, for all three depots after rollout:

| Value line | Low | High | Assumptions |
|---|---|---|---|
| Fewer late deliveries | 0.8 points × 2,080,000 = 16,640 fewer × $35 = **$582,400** | 1.8 points × 2,080,000 = 37,440 fewer × $35 = **$1,310,400** | Measured effect about 1.3 points, ±0.5 for noise. Low: other depots adopt less. High: the effect grows as use grows. $35 from Finance. |
| Dispatcher time | 14 × 0.5 h × 250 days = 1,750 h × $40 = **$70,000** | 14 × 1.0 h × 250 days = 3,500 h × $40 = **$140,000** | Capacity, not cash: no jobs cut. Used for calling customers early. |
| **Total benefit** | **$652,400** | **$1,450,400** | |

| Cost line (year 1) | Amount |
|---|---|
| Helio license | $250,000 |
| Cloud and LLM usage (about 840 questions a day × 3,000 tokens at an assumed $3 per million tokens is about $2,800 a year, plus compute) | $30,000 |
| Northwind staff time (Lena, Ravi's team, training) | $60,000 |
| **Total cost** | **$340,000** |

| Result | Low | High |
|---|---|---|
| ROI = (benefit − cost) ÷ cost | (652,400 − 340,000) ÷ 340,000 = **about 92%** | (1,450,400 − 340,000) ÷ 340,000 = **about 327%** |
| Payback = cost ÷ monthly benefit | 340,000 ÷ 54,367 = **about 6.3 months** | 340,000 ÷ 120,867 = **about 2.8 months** |

Not counted (said out loud in the review): the value of keeping the two big retail contracts. It could be far larger, but we cannot prove the tool caused it.

**Common mistakes:**
- No baseline, so any number is a guess.
- Claiming the whole drop when part of it happened everywhere.
- Counting hours saved as cash when nobody's hours change.

| Good | Bad |
|---|---|
| "0.8 to 1.8 points, compared with depots without the tool" | "AI cut late deliveries by 40%!" |
| Assumptions and their owners listed | Numbers with no source |
| "Capacity, not cash" for hours saved | Hours × salary called savings |
| Big benefits you cannot prove left out | Every possible benefit added up |

**Practice task:** Do the ROI math for a tool that saves a 20-person support team 30 to 60 minutes a day each, costs $120,000 a year, and reduces wrong refunds from 2% to 1.5% of 50,000 refunds a year at $40 each.
**Done when:** you have a low and high benefit, ROI and payback for both, a written baseline method, and at least one benefit you chose not to count with the reason.

**Learn more:** [How to maximize AI ROI (IBM)](https://www.ibm.com/think/insights/ai-roi), [Return on investment (Wikipedia)](https://en.wikipedia.org/wiki/Return_on_investment).

**Say this in the interview:**

> "I measure the baseline before the pilot starts, with the same definition I'll use later. Then I compare the pilot group with a group that did not get the tool, so I only claim the difference between the two. I turn that into money as a range, count every cost including the customer's own staff time, and treat saved hours as capacity unless someone's hours really change. I would rather show 90 to 330 percent with clear assumptions than one big number that falls apart at renewal."

**They may ask next:**
- **There is no group without the tool?** Use the same period last year, adjusted for volume, or roll out depot by depot so later depots act as the comparison for a few weeks.
- **The ROI is negative?** Say so early. Find out if the problem is adoption, accuracy or the wrong use case, and propose a cheaper or different scope.

---

## Technical writing for customers

**In one line:** Write the docs that let the customer run and change the system without you: a README, a runbook, decision records and a handover note.

**Story:** The note a parent leaves for a babysitter.
- It does not explain child psychology.
- It says: dinner at 7, bed at 8:30. If fever above 100°F, give this medicine and call this number. The spare key is under the pot.
- Short, ordered by what happens, and the emergency part is easy to find in a hurry.

**Why an FDE needs it:** You will leave. Good docs are what let Lena's team operate and extend the system after the engagement, without calling you for every question. Docs are also part of the UAT sign-off and the renewal story. For design docs and RFCs, see [writing design docs and RFCs](senior-engineering.md#writing-design-docs-and-rfcs); this section is about docs for the customer's operators and users.

**How it works:**

| Doc | Reader | Answers |
|---|---|---|
| README | Their engineers, first day | What is this, how does data flow, how do I run it |
| Runbook | Their on-call person, at 6 am under stress | Alert X fired: what do I check and do, step by step |
| Decision records | Their architect, next year | Why we chose a nightly file plus a 15-minute query |
| User guide | Dispatchers | How to read an alert, what "position unknown" means |
| Handover note | Their team lead | Who owns what now, open items, known limits |

Rules that work:
- **Write for one reader and one moment.** A runbook reader is in a hurry. Put the steps first.
- **Headings are tasks:** "Change the risk threshold", not "Configuration".
- **Commands are copy-paste ready.** Real names, real paths.
- **Say what "good" looks like,** so the reader knows when they are done.
- **Owner and last-checked date** at the top.
- **Test the doc:** ask Lena to follow it without you in the room. Fix every place she gets stuck.
- Their wiki, their format. Put docs where their team already looks.

**Diagram:**

```mermaid
flowchart LR
    A["Who reads it and when?"] --> B{"Reader"}
    B -->|"new engineer"| C["README"]
    B -->|"on-call at 6 am"| D["Runbook"]
    B -->|"future architect"| E["Decision records"]
    B -->|"dispatcher"| F["User guide"]
    C --> G["Lena follows it without you"]
    D --> G
    G --> H["Fix where she got stuck"]
```

**Worked example:** a short customer-facing runbook.

```markdown
# At-Risk Delivery Alerts: Runbook
Owner: Northwind Data Engineering (Lena Fischer) | Helio contact: support portal
Last checked: 12 Mar 2027

## What it does
Each night it loads the TMS plan. Every 15 minutes it reads TMS status, truck
GPS and WMS loading times, scores each stop, and posts at-risk stops to each depot's Teams channel
from 05:00 to 14:00. It never contacts customers by itself.

## Is it healthy? (check every morning at 05:15)
1. Open Helio > Pipelines > `northwind-alerts`. Every source shows a green
   tick with a last-run time under 20 minutes ago.
2. The Teams channel "North alerts" has a post from today after 05:00.
Good looks like: both true. If not, find the alert below.

## Alert: TMS_PLAN_MISSING
Meaning: the nightly plan file did not arrive by 04:30.
1. Check the S3 folder `s3://nw-landing/tms/plan/` for today's file.
2. If missing: the TMS export job failed. Rerun it in the TMS scheduler
   (job `EXP_PLAN_DAILY`). Takes about 10 minutes.
3. In Helio, click "Run now" on `tms_plan`.
4. Post in the dispatch channel: "Alerts delayed until about HH:MM."

## Alert: GPS_STALE
Meaning: no positions for more than 10 minutes for over 20% of trucks.
1. Check the GPS vendor status page.
2. If the vendor is down, do nothing in Helio: stops show "position unknown".
3. If the vendor is up, check the API key has not expired (expires yearly, March).

## Change the risk threshold
Edit `risk.threshold` in `northwind.yaml` (0.6 today). Higher means fewer,
surer alerts. Change it in steps of 0.05 and tell the dispatch leads first.

## Turn alerts off (fallback to the manual hot list)
Set `enabled: false` on the Teams output in `northwind.yaml`. Dispatchers fall back to the
morning Excel export, which still runs.

## Escalation
1. Northwind data on-call (Lena's team)
2. Helio support portal, priority P2, or P1 if all depots are without alerts
```

**Common mistakes:**
- Writing a story of how you built it instead of what the reader must do.
- Commands with placeholders the reader cannot fill.
- No "how to turn it off" section. Operators need a safe fallback.

| Good | Bad |
|---|---|
| "Alert X: step 1, 2, 3" | "The system uses an event-driven architecture" |
| Owner and last-checked date | Undated, no owner |
| A fallback to the old process | No off switch |
| Tested by the customer's engineer | Reviewed only by the author |

**Practice task:** Write a one-page runbook for one alert in a service you own today. Give it to a teammate who has never touched that service.
**Done when:** they fix a simulated version of the alert using only your page, without asking you anything, and you have fixed every place they hesitated.

**Learn more:** [Google technical writing courses](https://developers.google.com/tech-writing/overview), [Diátaxis documentation framework](https://diataxis.fr/), [day-2 operations](enterprise-integration.md#day-2-operations).

**Say this in the interview:**

> "I write customer docs for one reader at one moment. The README is for their new engineer, the runbook is for their on-call person at six in the morning, and decision records are for whoever asks 'why' next year. Runbooks are steps, with what good looks like and a safe off switch back to the old process. And I test every doc by asking the customer's engineer to follow it without me in the room."

**They may ask next:**
- **When do you write the docs?** From week one, a little each week. The runbook grows with every incident. Writing it all in the last week produces bad docs.
- **How do you keep docs current after you leave?** Give each doc an owner on their team and a last-checked date, and put a doc check in their on-call handover.

---

## Working embedded with a customer team

**In one line:** You work inside the customer's team, by their rules and in their tools, while staying honest and useful to both their company and yours.

**Story:** An overseas cricketer playing a season for a county club.
- He plays fully for the club. He follows their captain, their training times and their rules.
- He is still a player of his national side, and he brings back what he learns.
- He does not share the club's team plans with anyone else.
- The club trusts him because he plays as one of them, and his country gains because he grows there.

**Why an FDE needs it:** roadmap.sh describes embedded engineering as joining the customer's Slack, attending their standups, working in their codebase, and being present where the problems live. Travel is part of it: 25 to 50% is reported for FDE roles (Teki, 2026). This is the biggest daily change from a product team.

**How it works:**
- **Their tools and rhythm.** Join their chat (often a shared Slack Connect channel or their Teams), their standup, their ticket board and their code review rules. Show up in their channels, not only in emails.
- **Their security rules, strictly.** Use their laptop or virtual desktop if they ask. Customer data stays in their environment. Never paste customer data into your company's chat or into AI tools that are not approved for it (see [PII and LLMs](enterprise-integration.md#pii-and-llms)). Ask before copying anything out, including screenshots. Use the least access you need, and give it back when done.
- **Do not promise features.** Only your product team can commit the roadmap, and only your account executive can commit money or contract terms.
- **Be the voice of the customer back home.** Send a short weekly internal note: wins, risks, product feedback, anything commercial for your account executive.
- **Travel well.** Use onsite days for what needs a room: shadowing, workshops, hard conversations, building trust. Use remote days for focused build work. Plan travel around their key meetings.
- **Two loyalties, one rule: be honest with both.** Do not talk badly about your company to the customer, or about the customer back home. Route commercial questions to your account executive.
- **Plan your exit from day one.** Every week, hand something to their team: a doc, an on-call shift, a code review. Leaving should feel like a non-event.

**Diagram:**

```mermaid
flowchart LR
    subgraph NW["Northwind"]
        A["Standups and Slack"]
        B["Their code and data"]
        C["Users and leaders"]
    end
    subgraph HE["Helio"]
        D["Account exec"]
        E["Product team"]
        F["Your manager"]
    end
    Y["You, embedded"] --> A
    Y --> B
    Y --> C
    Y -->|"commercial asks"| D
    Y -->|"feedback log"| E
    Y -->|"weekly note"| F
    B -.->|"data never leaves"| B
```

**Worked example:** a first-two-weeks checklist and a phrasebook.

```text
FIRST TWO WEEKS AT NORTHWIND - checklist
[ ] Signed NDA and their acceptable-use policy; read their data rules
[ ] Northwind laptop or VDI set up; SSO account; MFA working
[ ] Added to: #nw-helio-pilot (Slack Connect), North dispatch Teams, their Jira
[ ] Invited to: daily data-team standup 09:30, weekly ops review Thu
[ ] Met 1:1: Maria, David, Sam, Ravi, Lena (Tom via Nina)
[ ] Security pack sent to Sam on day 1 (architecture, data flow, access needed)
[ ] Shadowed one full dispatcher shift
[ ] Agreed with Lena: where code lives, code review rules, change windows
[ ] Weekly update cadence agreed with Maria
[ ] First internal note sent to Nina, Omar and my manager
[ ] Handover doc started (yes, in week 1)
```

| They say | Do not say | Say instead |
|---|---|---|
| "Can the assistant also do driver scheduling?" | "Sure, easy, next month." | "Good idea. I'll take it to our product team with your use case and come back with what's possible." |
| "When will Helio support SAP?" | "It's coming in Q3." | "I don't want to guess a date. I'll ask our product manager and reply by Friday." |
| "Can we get a discount if we add East?" | "I think so." | "That's Nina's area. I'll set up a call with her this week." |
| "Just copy the data to your laptop to debug." | "Okay, quickly." | "I'd rather debug inside your environment. Can you get me a read-only session on the replica?" |
| "Your product is worse than the other vendor's." | "Yeah, ours has issues." | "Tell me what you saw there. If it's a gap, I'll make sure our product team hears it." |

**Common mistakes:**
- Staying a visitor: only emails, no standups, no presence in their channels.
- Bending security rules to move fast. One incident ends the engagement.
- Saying "yes, we'll build that" to be liked.

| Good | Bad |
|---|---|
| In their standup, in their channels | "Email me if you need anything" |
| Data stays in their environment | Customer data in your company's Slack |
| "I'll take it to our product team" | "Yes, next quarter" |
| Handover started in week 1 | Handover written on the last day |

**Practice task:** Write your own first-two-weeks checklist for an imagined bank customer with strict data rules, plus five "they say / say instead" lines for situations you find hard.
**Done when:** the checklist has security, people, rhythm and exit items; every "say instead" line avoids promising a feature, a date or a price; and you can say each line out loud naturally.

**Learn more:** [roadmap.sh: Forward Deployed Engineer](https://roadmap.sh/forward-deployed-engineer) (Embedded Engineering and Roles and Responsibilities nodes), [security and compliance](enterprise-integration.md#security-and-compliance-soc-2-hipaa-gdpr-data-residency).

**Say this in the interview:**

> "When I'm embedded, I work like a member of their team: their standups, their Slack, their code review rules and, above all, their security rules. Customer data stays in their environment. I don't promise features or prices; I take requests back to our product team or account executive and come back with a real answer. Every week I send a short note home with wins, risks and product feedback. And I plan my exit from the first week, so their team can run the system without me."

**They may ask next:**
- **The customer asks you to do work outside the scope?** Say you'll check, then raise it with your account executive and the sponsor as a change request. Small favours are fine if they don't risk the committed work.
- **How do you handle 25 to 50% travel?** Plan onsite time around work that needs a room, keep focus work for remote days, and protect rest. A tired FDE makes bad calls in front of customers.

---

## Interview questions

1. **Why do customer skills matter so much in FDE interviews?** The decomposition and client simulation rounds test them, and jumping to a solution before scoping is the top reported reason for rejection. See [more](#why-customer-skills-decide-fde-interviews).
2. **How is working with stakeholders at a customer different from inside your own company?** Promises can become contract terms, data access needs approval, and the people judging you decide the renewal. See [more](#why-customer-skills-decide-fde-interviews).
3. **How do you explain a technical result to a VP?** Top-down: result first, its effect in their money or time, then the decision you need. See [more](#why-customer-skills-decide-fde-interviews).
4. **How do you learn a customer's business before the first meeting?** Read the annual report's business, risk and MD&A sections, then work out what the problem costs per year with Finance. See [more](#business-acumen-follow-the-money-first).
5. **Walk me through how you would run discovery.** Prepare, interview by role, ask in layers, label assumptions, play notes back within a day, and get a one-page scope signed. See [more](#discovery-and-scoping).
6. **What questions do you ask in a discovery session?** Grouped by goal, users, data, systems, constraints, success metrics and risks. See [more](#discovery-and-scoping).
7. **What goes into a one-page scoping doc?** Problem, goal, success metric with baseline, users, in and out of scope, data, constraints, assumptions, risks, milestones and sign-off. See [more](#discovery-and-scoping).
8. **Why shadow users instead of only interviewing them?** People describe the official process; watching shows the real workflow and edge cases. See [more](#requirements-gathering).
9. **How do you write a good requirement?** With a priority, a source person and a Given/When/Then acceptance criterion with numbers. See [more](#requirements-gathering).
10. **What is the Delta in this scenario?** The gap between the product out of the box and this customer's need, split by category, sized, with a route to close each part. See [more](#finding-the-delta).
11. **How do you sequence a customer project?** Start customer-owned approvals on day one, test the biggest unknown in week one, build a thin end-to-end slice, then add depth. See [more](#scoping-and-sequencing).
12. **The customer wants more scope by the same date. What do you do?** Write two or three options with date and risk, recommend one, never cut the quality floor, and involve the account executive if the contract changes. See [more](#scope-speed-and-quality).
13. **What is a walking skeleton?** A tiny version that works end to end with real data and a real user, usually in week one. See [more](#time-to-value-and-the-walking-skeleton).
14. **What does "smallest unit of autonomy" mean?** Deploy AI as suggest-only first, then approve, then act within limits, moving up only with proof. See [more](#time-to-value-and-the-walking-skeleton).
15. **How do you present a big technical decision to a customer?** A one-page options memo with the decision and deadline on top, two or three real options, and a recommendation tied to their goal. See [more](#presenting-options).
16. **How do you map stakeholders?** Power and interest grid, roles like sponsor, gatekeeper and champion, and what each cares about and fears. See [more](#stakeholder-management).
17. **How do you win over a skeptic?** With evidence, usually evals on their own data, and by inviting them to help build the test set. See [more](#stakeholder-management).
18. **What makes a good executive update?** Status and decision in the subject, value in numbers against a baseline, and every risk paired with an ask. See [more](#executive-reporting).
19. **The deployment slipped three weeks. The CTO is on the line. Tell them.** Slip and new range first, cause owning our part, impact, two options, one ask, written follow-up. See [more](#delivering-bad-news).
20. **Explain to a non-technical VP why the AI cannot be 100% accurate.** Predictions, not guarantees: show how often it is right on their data, the two kinds of mistakes, and the safety net. See [more](#why-the-ai-cannot-be-100-accurate).
21. **How do you run UAT for an AI system?** Sign-off criteria agreed first, scripts traced to requirements, behaviour tested with scenarios and accuracy with an eval threshold. See [more](#user-acceptance-testing-uat).
22. **How do you stop UAT from turning into new feature requests?** New requests go to a change log and the sponsor decides; they are not added to the build mid-UAT. See [more](#user-acceptance-testing-uat).
23. **How do you give feedback to your product team?** Problem, evidence, impact and workaround, classified, with patterns across customers. See [more](#the-product-feedback-loop).
24. **What is productized consulting?** Building engagements in layers so most work is reusable: configuration over code, shared connectors and templates. See [more](#productized-consulting).
25. **How do you calculate ROI for an AI project?** Measured baseline, comparison group, money as a range, all costs included, saved hours treated honestly. See [more](#roi-and-ai-impact).
26. **What documents do you leave behind?** README, runbook, decision records, user guide and handover note, each tested by the customer's own people. See [more](#technical-writing-for-customers).
27. **What changes when you are embedded with a customer?** Their tools and rhythm, strict data rules, no feature promises, a weekly note home, and an exit plan from day one. See [more](#working-embedded-with-a-customer-team).
28. **A customer asks when a feature will ship. What do you say?** You do not guess; you take it to your product manager and come back with a real answer by a set day. See [more](#working-embedded-with-a-customer-team).
