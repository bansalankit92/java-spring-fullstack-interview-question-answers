# Enterprise integration for Forward Deployed Engineers

[← Back to README](../README.md)

This page is about the hard part of an enterprise deployment: making your product work inside a big customer's world.
It covers old systems, data sync, Salesforce, SAP and Workday, single sign-on (SSO), SCIM, permissions, where the software runs, private networking, secrets, Terraform, compliance, PII with LLMs, AI governance and day-2 operations.
The reader is a senior Java/Spring engineer. Topics you already know (REST, Docker, Kubernetes, cloud, observability) get a short "FDE angle" and a link, not a second lesson.

Related pages: [Forward Deployed Engineer hub](forward-deployed-engineer.md), [Data engineering](data-engineering.md), [FDE customer skills](fde-customer-skills.md), [Python for Java engineers](python-for-java-engineers.md), [Cloud](cloud.md), [Web services](web-services.md), [Spring ecosystem: Spring Security](spring-ecosystem.md#spring-security), [Production-ready](production-ready.md).

**A note on law:** the compliance parts of this page are engineering guidance, not legal advice. On a real engagement, the customer's legal and security teams decide what a rule means for them.

**Contents**

- [What enterprise integration means for an FDE](#what-enterprise-integration-means-for-an-fde)
- [System of record](#system-of-record)
- [Working with legacy systems](#working-with-legacy-systems)
- [Idempotent sync and reconciliation](#idempotent-sync-and-reconciliation)
- [Webhooks vs polling](#webhooks-vs-polling)
- [Integrating with Salesforce, SAP and Workday](#integrating-with-salesforce-sap-and-workday)
- [Last-mile integration](#last-mile-integration)
- [Identity: OAuth 2.0, OIDC and SAML](#identity-oauth-20-oidc-and-saml)
- [SCIM: creating and removing users automatically](#scim-creating-and-removing-users-automatically)
- [Roles and permissions: RBAC and ABAC](#roles-and-permissions-rbac-and-abac)
- [Where the software runs: SaaS, customer VPC, on-prem, air-gapped](#where-the-software-runs-saas-customer-vpc-on-prem-air-gapped)
- [Private networking: VPC peering vs PrivateLink](#private-networking-vpc-peering-vs-privatelink)
- [Secrets and keys](#secrets-and-keys)
- [Terraform basics](#terraform-basics)
- [Security and compliance: SOC 2, HIPAA, GDPR, data residency](#security-and-compliance-soc-2-hipaa-gdpr-data-residency)
- [PII and LLMs](#pii-and-llms)
- [AI governance and audit logs](#ai-governance-and-audit-logs)
- [DevSecOps basics](#devsecops-basics)
- [Day-2 operations](#day-2-operations)
- [Interview questions](#interview-questions)

---

## What enterprise integration means for an FDE

**In one line:** Enterprise integration is the work of connecting your product to systems that were never built to talk to it: the customer's data, logins, network, rules and people.

**Story:** A wedding caterer is hired for a big family wedding.
- The food is good. That is the product.
- But the family already has a cook for the sweets, a cousin who controls the store room, and a hall with fixed timings.
- The caterer must use their gas lines, follow the hall's rules, and get keys from the cousin every morning.
- Nobody tastes the food if the caterer cannot get into the kitchen.
- An FDE is that caterer. The product is ready; getting into the kitchen is the job.

**Why an FDE needs it:**
- The roadmap.sh FDE roadmap says most of the technical difficulty in real AI deployments lives in integration, not in the model.
- On a typical engagement, week 1 is not "build the AI feature". It is: get read access to the CRM, get SSO working, get a VPC endpoint approved, and find out why the ERP export has duplicates.
- Interviewers at enterprise-software companies (Palantir, Databricks, Snowflake, Ramp) ask about SSO, SAML, VPC deployment, SOC 2 and data migration because these block real deals (reported by the Aced guide, 2026).

**How it works:** every enterprise deployment touches the same eight layers. Ask about each one in the first week.

| Layer | The question to ask | Where it is covered |
|---|---|---|
| Data in and out | Which systems hold the data, and how can we read and write them? | [System of record](#system-of-record), [Legacy systems](#working-with-legacy-systems), [Sync](#idempotent-sync-and-reconciliation) |
| Business systems | Do you use Salesforce, SAP, Workday, ServiceNow? Which version? | [Salesforce, SAP and Workday](#integrating-with-salesforce-sap-and-workday) |
| Identity | Which IdP do you use? SAML or OIDC? Do you need SCIM? | [Identity](#identity-oauth-20-oidc-and-saml), [SCIM](#scim-creating-and-removing-users-automatically) |
| Permissions | Who may see which rows? Is there a "need to know" rule? | [RBAC and ABAC](#roles-and-permissions-rbac-and-abac) |
| Hosting | Our cloud, your cloud account, your data centre, or no internet at all? | [Where the software runs](#where-the-software-runs-saas-customer-vpc-on-prem-air-gapped) |
| Network | Can traffic go over the internet, or must it be private? | [Private networking](#private-networking-vpc-peering-vs-privatelink) |
| Secrets and keys | Who holds the encryption keys? How do we rotate credentials? | [Secrets and keys](#secrets-and-keys) |
| Rules and operations | Which laws and audits apply? Who is on call? | [Compliance](#security-and-compliance-soc-2-hipaa-gdpr-data-residency), [Day-2 operations](#day-2-operations) |

**Diagram:**

```mermaid
flowchart LR
    P["Your product"] --> D["Data: ERP, CRM, HR, files"]
    P --> I["Identity: SSO, SCIM, roles"]
    P --> N["Network: VPC, PrivateLink, VPN"]
    P --> S["Secrets and keys"]
    P --> C["Compliance: SOC 2, HIPAA, GDPR"]
    P --> O["Operations: monitoring, on-call, upgrades"]
    D --> V["Customer value"]
    I --> V
    N --> V
    S --> V
    C --> V
    O --> V
```

**Worked example:** an integration inventory for a fictional hospital group, filled in during week 1.

```text
Customer: MedLine Hospitals          Use case: AI summary of discharge notes for doctors
---------------------------------------------------------------------------------------
System          Owner team       Access today         Our need          Risk
Epic EHR        Clinical IT      HL7 feed to a DB     read notes        PHI, HIPAA
Workday         HR IT            RaaS report          doctor list       low
Entra ID        Identity team    SAML + SCIM          SSO, users        SCIM app approval (2-3 weeks)
AWS account     Cloud platform   our app in their VPC deploy            change board meets Thursdays
LLM             Security         no external LLM yet  model endpoint    needs BAA or a model in their VPC
Decision owner: VP Clinical Informatics      Security reviewer: CISO office
Open questions: 1) can notes leave the VPC?  2) who approves the BAA?  3) audit log retention?
```

**Common mistakes:**
- Starting to build before you know which systems are the source of truth and who owns them.
- Treating identity and network approvals as "later" work. They often take longer than the code.
- Assuming the customer's IT team works on your timeline. Change boards, security reviews and procurement have their own calendars.

**Practice task:** Pick a company you know (your current employer is fine). Write the eight-layer table for one feature you could sell to them.
**Done when:** every row has an owner team, the current access method, and one risk. You can say which row will take the longest and why.

**Learn more:** [roadmap.sh FDE roadmap](https://roadmap.sh/forward-deployed-engineer), [the Delta](forward-deployed-engineer.md#the-delta).

**Say this in the interview:**

> "In my experience the model or the core feature is rarely the slow part. The slow part is the last mile: getting data out of the systems of record, SSO and SCIM, network approval to run inside the customer's VPC, and the compliance review. So in week one I map those layers, find the owner of each, and start the slow approvals first. I build a thin end-to-end path while the approvals move."

**They may ask next:**
- **What do you ask first on a new account?** Which system owns each piece of data, which IdP they use, where the software must run, and who signs off on security.
- **What usually takes the longest?** Security review and network or identity approvals, often weeks. I start them on day one.

### The FDE angle on skills you already have

A senior Java/Spring engineer already knows most of the building blocks. The FDE difference is that you work in someone else's environment, with their rules. Read the linked pages for the details; here is only what changes.

| Skill (roadmap.sh node) | What changes for an FDE | Read the full lesson |
|---|---|---|
| Backend | You build small, focused services fast: a wrapper over an old system, a sync job, an internal tool. You own them in production at the customer. | [Spring Boot REST example](web-services.md#a-spring-boot-rest-example), [FastAPI service](python-for-java-engineers.md#a-small-rest-service-with-fastapi) |
| APIs and API design | You design APIs that the customer's own team will call and maintain after you leave. Versioning, error formats and idempotency keys matter more than style. | [API design](web-services.md#api-design-naming-nesting-filtering-sorting), [Idempotency keys](web-services.md#idempotency-keys-for-post), [Choosing an API style](api-protocols.md#choosing-an-api-style) |
| GraphQL | Some SaaS tools you integrate with expose GraphQL only. You must handle query cost limits, pagination by cursor, and partial errors. | [GraphQL](api-protocols.md#graphql-what-it-is-and-why), [Securing GraphQL](api-protocols.md#securing-a-graphql-api) |
| API security | The customer's security team will test your API. Expect the OWASP API Top 10: broken object-level authorization, broken auth, too much data in responses, missing rate limits. | [API security](web-services.md#api-security), [Securing microservices](microservices.md#securing-microservices) |
| Containers, Docker | You ship images into a registry you do not control, often scanned and mirrored. Small, signed images with no secrets inside. | [Dockerfile for Spring Boot](docker-kubernetes.md#a-dockerfile-for-spring-boot), [Image security](docker-kubernetes.md#image-security) |
| Kubernetes | The customer's cluster has its own policies: no root, network policies, admission controllers. You ship a Helm chart that works under those rules. | [Helm and Kustomize](docker-kubernetes.md#helm-and-kustomize), [Network policies](docker-kubernetes.md#network-policies) |
| Cloud platforms: AWS, GCP, Azure | You will meet all three. Map the concept, not the product name. Healthcare and banks are often on Azure; data-heavy teams often on GCP. | [Service name cheat sheet](cloud.md#service-name-cheat-sheet-aws-gcp-azure), [You used AWS, they use GCP](cloud.md#how-to-answer-you-used-aws-they-use-gcp) |
| Observability | You may not be allowed to see the customer's logs. Your app must export metrics and logs into their tools, and produce a support bundle. | [Day-2 operations](#day-2-operations), [Three pillars](production-ready.md#the-three-pillars-logs-metrics-traces-plus-profiles) |
| Linux | You debug on a box you SSH into through a jump host, with no root and no internet. Know `journalctl`, `ss`, `df`, `top`, `curl -v`, `openssl s_client`. | [Linux and debugging on a server](senior-engineering.md#linux-and-debugging-on-a-server) |
| DevOps | You own the full path: build, scan, push to their registry, deploy with Terraform and Helm, roll back. No platform team will do it for you. | [CI/CD pipelines](senior-engineering.md#cicd-pipelines-and-github-actions), [Terraform basics](#terraform-basics) |

---

## System of record

**In one line:** A system of record is the one system that holds the official, final version of a type of data; every other copy must follow it.

**Story:** A railway reservation system.
- Many agents, apps and printed charts show who sits in seat 42.
- But only the central reservation system decides it. The printed chart on the coach is a copy.
- If the TTE writes a new name on the chart, the central system does not know. Next station, someone else gets the same seat.
- In a company, the "central reservation system" for customers might be Salesforce. For money it is SAP. For employees it is Workday.

**Why an FDE needs it:**
- Your product will read and maybe write customer, money or employee data. If you read from a stale copy, your AI answers are wrong. If you write to a copy, your change is lost or creates a conflict.
- In a decomposition interview, "which system is the source of truth for X, and how fresh is it?" is one of the first questions they want you to ask.

**How it works:**
- **One owner per field, not per record.** Salesforce may own the customer's name and owner rep, SAP owns the credit limit and payment terms, and your product owns the AI risk score. Write this down as a field ownership matrix.
- **Systems of engagement vs record.** A system of engagement (a chat tool, your app) is where people work. A system of record is where the final truth is stored. Your app is usually a system of engagement.
- **Golden record and MDM.** When two systems both claim the truth (after a merger, two CRMs), companies use master data management (MDM) to build one "golden record" with match and merge rules. Do not invent your own MDM in a 6-week project; ask if one exists.
- **Write-back rules.** If your product changes data the system of record owns, write it back through the official API, not to your copy. Then read it back to confirm.
- **Freshness.** Know how old each copy is: real time (events), minutes (CDC), or daily (nightly batch). Show it in the UI: "credit limit as of 06:00 today".
- **Identifiers.** Keep the system-of-record ID (Salesforce Account Id, SAP customer number) on every row you store. Without it you cannot sync, reconcile or explain anything.

| Data | Common system of record | Typical integration surface |
|---|---|---|
| Customers, deals, cases | Salesforce, Microsoft Dynamics, HubSpot | REST API, Bulk API, change events |
| Finance, orders, inventory | SAP S/4HANA or ECC, Oracle ERP, NetSuite | OData, BAPI, IDoc, files |
| Employees, org chart | Workday, SAP SuccessFactors | SOAP, REST, custom reports |
| Users and groups (logins) | Okta, Microsoft Entra ID | SAML, OIDC, SCIM |
| Tickets, IT changes | ServiceNow, Jira | REST API, webhooks |

**Diagram:**

```mermaid
flowchart LR
    SF["Salesforce: owns name, owner rep"] --> APP["Your product: owns AI risk score"]
    SAP["SAP: owns credit limit, terms"] --> APP
    WD["Workday: owns employee and manager"] --> APP
    APP -->|"write back risk score via API"| SF
    APP -.->|"never writes credit limit"| SAP
```

**Worked example:** a field ownership matrix for Northwind Logistics, kept in the repo next to the sync code.

```yaml
# ownership.yaml: which system wins for each field. The sync job reads this file.
entity: customer
key: salesforce_account_id          # the ID every system can map to
fields:
  name:            { owner: salesforce, freshness: "events, under 1 min" }
  account_owner:   { owner: salesforce, freshness: "events, under 1 min" }
  credit_limit:    { owner: sap,        freshness: "nightly batch, 02:00 IST" }
  payment_terms:   { owner: sap,        freshness: "nightly batch, 02:00 IST" }
  ai_risk_score:   { owner: our_app,    write_back: salesforce.Risk_Score__c }
conflict_rule: "owner wins; non-owner changes are logged and ignored"
```

**Common mistakes:**
- Reading from the data warehouse because it is easy, when the warehouse is a day old and the use case needs live data.
- Letting users edit a field in your app that another system owns. Their edit is overwritten at the next sync, and they lose trust.
- Not storing the source ID, so you cannot match records later.

**Good and bad:**

| Good | Bad |
|---|---|
| Field ownership matrix, agreed with the customer | "We will just sync everything both ways" |
| Source ID and "as of" time stored on every row | Matching customers by name |
| Write back through the official API | Direct `UPDATE` on the ERP database |

**Practice task:** For an app you know, list 10 fields shown on its main screen. For each, write the system of record, how fresh your copy is, and who may change it.
**Done when:** each field has exactly one owner, and you found at least one field where two systems both think they own it.

**Learn more:** [roadmap.sh FDE roadmap](https://roadmap.sh/forward-deployed-engineer), [Change data capture](data-engineering.md#change-data-capture-cdc).

**Say this in the interview:**

> "Before I design anything I ask which system is the system of record for each piece of data and how fresh our copy will be. I agree a field ownership matrix with the customer: for example Salesforce owns the account name, SAP owns the credit limit, and our product owns the risk score. Our app never edits a field it does not own, and writes back only through the official API. Every row keeps the source ID and an 'as of' time, so we can reconcile and explain."

**They may ask next:**
- **Two systems disagree. What do you do?** Follow the ownership matrix. If there is no owner, raise it with the business. It is a business decision, not a code decision.
- **What if the customer has no clear system of record?** Ask if they have MDM. If not, pick one per field with the data owner, write it down, and get sign-off.

---

## Working with legacy systems

**In one line:** Legacy systems are old systems the business still runs on; you build around them carefully instead of replacing them.

**Story:** An old kirana shop owner keeps accounts in a thick red ledger.
- He has done it for 30 years. It works. He will not switch to an app.
- You cannot take the ledger home. You can photocopy pages at closing time, or ask his son, who knows the shorthand.
- If you rush in at peak hours, he shouts at you.
- Working with legacy systems is the same: learn their language, come at quiet hours, and make friends with whoever understands them.

**Why an FDE needs it:**
- Large companies run their core work on mainframes, AS/400 (IBM i) systems, 15-year-old Oracle databases, and ERPs that cost millions to install. Nobody will replace them for your project.
- Your AI feature needs their data. The roadmap.sh node says it plainly: wrap them with APIs, query them safely, and connect them without breaking the parts the business depends on.

**How it works:** choose the least risky way in. Go down this ladder only when the step above is not possible.

| Option | How it works | Good for | Watch out for |
|---|---|---|---|
| 1. Official API | Use the vendor or internal API | Anything it covers | Rate limits, missing fields |
| 2. Read replica or reporting DB | Query a copy, not the live DB | Reads, reports, AI context | Replica lag; get a read-only user |
| 3. CDC from the database log | Tools like Debezium read the transaction log | Near-real-time changes | Needs DBA approval and log access |
| 4. DB triggers into a change table | A trigger writes changed keys to an outbox table you poll | Old DBs with no log access | Adds write load; DBA must own it |
| 5. Polling with a watermark | `WHERE updated_at > :last_seen`, slowly | Simple and safe | Needs a reliable `updated_at`; misses hard deletes |
| 6. File drops (SFTP) | The old system exports a CSV or fixed-width file every night | Mainframes, batch ERPs | Partial files, duplicates, encoding |
| 7. Message queue | IBM MQ or similar, if the old system already publishes | Event-driven shops | Message formats like COBOL copybooks |
| 8. Screen scraping or RPA | A bot drives the old UI | Last resort only | Breaks on any UI change; audit and security concerns |

- **Anti-corruption layer (wrapper).** Put a small service between the old system and your product. It speaks the old language on one side (cryptic column names, codes like `STCD='H'`, padded `CHAR(10)` IDs) and a clean domain model on the other. Your product never sees the old model. This is a domain-driven design idea; see [DDD for service boundaries](microservices.md#domain-driven-design-for-service-boundaries).
- **Strangler fig.** If the goal is to replace the old system over time, route one function at a time to the new service, behind the same wrapper. See [Strangler fig migration](microservices.md#strangler-fig-migration-from-a-monolith).
- **Read replicas.** Never run heavy reads on the primary of a system that books orders. Ask for a replica or a nightly reporting copy. See [Replication and read replicas](sql.md#replication-and-read-replicas).
- **Mainframe batch windows.** Many mainframes run nightly batch jobs (for example 23:00 to 05:00) that lock tables or take online systems down. Do not schedule your sync inside that window, and plan for files that arrive late.
- **Rate-limited polling.** Limit your own load: a small connection pool (2 to 4), a cap on queries in flight, and backoff when the system is slow. You are a guest.
- **DB triggers vs polling.**

| | Triggers into a change table | Polling with `updated_at` |
|---|---|---|
| Catches deletes | Yes | No (needs soft deletes or a full compare) |
| Load on the old DB | Extra write on every change | One query every N minutes |
| Who must approve | The DBA, since you change their schema | Usually just a read-only user |
| Breaks when | Someone disables triggers during a bulk load | Someone updates rows without touching `updated_at` |

- **Talk to the team that owns it.** This is half the work. Ask:
  1. Who else reads from this system, and how? (Copy what already works.)
  2. When are the batch windows and freeze periods (month end, year end)?
  3. What is a safe query load? Is there a replica?
  4. What do these codes mean? Is there a data dictionary?
  5. Who do we call at 2 a.m. if our reads slow you down?

**Diagram:**

```mermaid
flowchart LR
    U["Your product"] --> W["Wrapper service: anti-corruption layer"]
    W -->|"read-only user, max 4 queries"| R["Read replica of legacy DB"]
    W -->|"nightly"| F["SFTP drop folder"]
    W -->|"one route at a time"| N["New service: strangler fig"]
    R -.->|"replication"| L["Legacy primary: AS/400 or mainframe"]
    F -.->|"batch export 02:00"| L
```

**Worked example 1:** a Spring Boot wrapper over an IBM i (AS/400) customer table at Northwind Logistics. It reads only from the replica, translates old codes, and protects the old box.

```java
// Spring Boot 3.2+ (JdbcClient). Legacy table CUSMST: CUSNO CHAR(10), CUSNM CHAR(40),
// CRLMT DECIMAL(11,0) in paise, STCD CHAR(1): A = active, H = on hold, C = closed.
public record Customer(String id, String name, BigDecimal creditLimitRupees, Status status) {
    public enum Status { ACTIVE, ON_HOLD, CLOSED }
}

@ConfigurationProperties("legacy.db")
record LegacyDbProps(String url, String username, String password) {}

@Configuration
@EnableConfigurationProperties(LegacyDbProps.class)
class LegacyDbConfig {
    @Bean(destroyMethod = "close")
    HikariDataSource legacyDataSource(LegacyDbProps p) {
        var ds = new HikariDataSource();
        ds.setJdbcUrl(p.url());          // the READ REPLICA, never the primary
        ds.setUsername(p.username());    // a read-only user the DBA created for us
        ds.setPassword(p.password());    // injected from the secrets manager
        ds.setMaximumPoolSize(4);        // be gentle with the old box
        ds.setReadOnly(true);
        ds.setPoolName("legacy-replica");
        return ds;
    }

    @Bean
    JdbcClient legacyJdbc(HikariDataSource legacyDataSource) {
        return JdbcClient.create(legacyDataSource);
    }
}

@Repository
class LegacyCustomerReader {
    private final JdbcClient jdbc;
    private final Semaphore inFlight = new Semaphore(4);   // never more than 4 queries at once

    LegacyCustomerReader(JdbcClient legacyJdbc) { this.jdbc = legacyJdbc; }

    Optional<Customer> findById(String id) {
        acquire();
        try {
            return jdbc.sql("SELECT CUSNO, CUSNM, CRLMT, STCD FROM CUSMST WHERE CUSNO = :id")
                       .param("id", padLeft(id))
                       .query(this::toDomain)
                       .optional();
        } finally {
            inFlight.release();
        }
    }

    // The anti-corruption layer: old codes and formats stop here.
    private Customer toDomain(ResultSet rs, int rowNum) throws SQLException {
        var status = switch (rs.getString("STCD").trim()) {
            case "A" -> Customer.Status.ACTIVE;
            case "H" -> Customer.Status.ON_HOLD;
            case "C" -> Customer.Status.CLOSED;
            default -> throw new IllegalStateException("Unknown STCD: " + rs.getString("STCD"));
        };
        return new Customer(
            rs.getString("CUSNO").trim().replaceFirst("^0+", ""),
            rs.getString("CUSNM").trim(),
            rs.getBigDecimal("CRLMT").movePointLeft(2),          // paise to rupees
            status);
    }

    private static String padLeft(String id) { return "%10s".formatted(id).replace(' ', '0'); }

    private void acquire() {
        try {
            if (!inFlight.tryAcquire(2, TimeUnit.SECONDS)) throw new LegacyBusyException();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new LegacyBusyException();
        }
    }
}

@ResponseStatus(HttpStatus.SERVICE_UNAVAILABLE)   // 503: the caller should back off and retry
class LegacyBusyException extends RuntimeException {}

@RestController
@RequestMapping("/api/v1/customers")
class CustomerController {
    private final LegacyCustomerReader reader;
    CustomerController(LegacyCustomerReader reader) { this.reader = reader; }

    @GetMapping("/{id}")
    ResponseEntity<Customer> get(@PathVariable String id) {
        return ResponseEntity.of(reader.findById(id));
    }
}
```

```yaml
# application.yml
legacy:
  db:
    url: jdbc:as400://erp-replica.northwind.internal/NWDATA   # IBM Toolbox for Java (jt400) driver
    username: ${LEGACY_DB_USER}
    password: ${LEGACY_DB_PASSWORD}
```

**Worked example 2:** picking up nightly files safely (Python, standard library only, tested with Python 3.14).

```python
# filedrop.py - pick up nightly files safely from a drop folder
import csv, hashlib, pathlib, shutil, tempfile

def process_drop(inbox: pathlib.Path, archive: pathlib.Path, done_hashes: set[str]):
    for marker in sorted(inbox.glob("*.done")):            # the sender writes .done LAST
        data = marker.with_suffix(".csv")
        expected = marker.read_text().strip()               # sender puts the sha256 in the marker
        actual = hashlib.sha256(data.read_bytes()).hexdigest()
        if actual != expected:
            print(f"{data.name}: checksum mismatch, leave it and alert")
            continue
        if actual in done_hashes:                           # same file sent twice
            print(f"{data.name}: already loaded, skipping")
        else:
            with data.open(newline="") as f:
                rows = list(csv.DictReader(f))
            print(f"{data.name}: loaded {len(rows)} rows")  # upsert rows here
            done_hashes.add(actual)
        shutil.move(data, archive / data.name)              # archive, never delete
        marker.unlink()

root = pathlib.Path(tempfile.mkdtemp())
inbox, archive = root / "inbox", root / "archive"
inbox.mkdir(); archive.mkdir()
content = b"ext_id,amount\nINV-1,1200\nINV-2,560\n"
for name in ["gl_20261206", "gl_20261206_resent"]:
    (inbox / f"{name}.csv").write_bytes(content)
    (inbox / f"{name}.done").write_text(hashlib.sha256(content).hexdigest())
(inbox / "gl_20261207.csv").write_bytes(b"ext_id,amount\nINV-3,9")   # still being written, no marker
process_drop(inbox, archive, set())
print("left in inbox:", sorted(p.name for p in inbox.iterdir()))
```

Output:

```text
gl_20261206.csv: loaded 2 rows
gl_20261206_resent.csv: already loaded, skipping
left in inbox: ['gl_20261207.csv']
```

The half-written file is left alone because it has no `.done` marker yet. The re-sent file is skipped because its checksum was already loaded.

**Common mistakes:**
- Running heavy queries on the legacy primary in business hours, and getting your access removed.
- Letting old column names and codes leak into your product. Every new feature then has to learn what `STCD='H'` means.
- Reading a file while the sender is still writing it. Always wait for a marker file, or for a rename from `.tmp` to `.csv`.
- Jumping to screen scraping before asking if a report export, replica or MQ feed already exists.
- Treating the owner team as a blocker instead of a partner.

**Good and bad:**

| Good | Bad |
|---|---|
| Read replica, read-only user, pool of 4 | Admin user on the primary, pool of 50 |
| Wrapper translates old codes once | Old codes copied into five services |
| Ask the owner team about batch windows | Find the batch window when your job times out at 02:00 |

**Practice task:** Create a small SQLite table with cryptic column names and status codes. Write a wrapper (Spring Boot or FastAPI) that exposes a clean `/customers/{id}` endpoint, caps concurrent queries at 2, and returns 503 when busy.
**Done when:** the clean JSON has no old column names, an unknown status code gives a clear error, and a load test with 20 parallel calls never runs more than 2 queries at once.

**Learn more:** [roadmap.sh FDE roadmap](https://roadmap.sh/forward-deployed-engineer), [Martin Fowler: Strangler Fig Application](https://martinfowler.com/bliki/StranglerFigApplication.html).

**Say this in the interview:**

> "With a legacy system I start with the least risky way in: an official API, then a read replica, then CDC or a change table, then polling or file drops. Screen scraping is the last resort. I put a thin anti-corruption layer in front, so old codes and column names stop there. I protect the old system with a small pool and a cap on queries in flight, and I agree batch windows and a safe load with the team that owns it. If the goal is replacement, I use the strangler fig pattern behind the same wrapper."

**They may ask next:**
- **The legacy DB has no `updated_at` column. Now what?** Ask for CDC or a trigger-based change table. If neither is allowed, take a nightly full extract and compare hashes per row to find changes.
- **When is screen scraping acceptable?** Only when there is no other access, the volume is small, the owner agrees, and there is a plan to replace it. Treat it as temporary.

---

## Idempotent sync and reconciliation

**In one line:** A sync job copies changes from one system to another so that running it twice gives the same result, and a reconciliation job proves the two sides still match.

**Story:** A cricket scorer and the big scoreboard.
- The scorer writes every ball. The scoreboard operator copies the total.
- If the operator copies the same over twice, the score must not double. That is idempotency.
- At the end of each innings both sides compare totals: runs, wickets, extras. That is reconciliation.
- If they differ, they check ball by ball for that over only.

**Why an FDE needs it:**
- Almost every FDE project moves data: from the ERP into your product, from your product back to Salesforce, from a legacy DB into a warehouse.
- Networks fail and jobs restart. Without idempotency you get duplicate invoices. Without reconciliation, nobody notices for months, and then the CFO notices.

**How it works:**
- **At-least-once is the real world.** Queues, webhooks and retries deliver some messages twice. Exactly-once delivery across systems is very hard, so make the *processing* idempotent. See [Handling duplicate events](kafka.md#handling-duplicate-events).
- **Idempotency key.** Every change carries a stable key: the source record ID plus its version, or an event ID. Store processed keys with a unique constraint. A second insert fails, and you skip it. For APIs, see [Idempotency keys for POST](web-services.md#idempotency-keys-for-post) and [Idempotency](microservices.md#idempotency).
- **Upsert, not insert.** `INSERT ... ON CONFLICT (source_id) DO UPDATE` makes "create or update" one safe step.
- **Only newer wins.** Add `WHERE excluded.source_updated_at > target.source_updated_at` so an old, late message cannot overwrite newer data.
- **Watermark.** Store "last change time I processed" per job. Next run reads `updated_at > watermark - lookback`. The **lookback** (for example 5 minutes) catches rows committed late with an older timestamp. The upsert makes the re-read harmless.
- **Commit together.** Save the data, dead letters and new watermark in one transaction. If the job dies halfway, the next run starts from the old watermark and redoes the work safely.
- **Dead-letter queue (DLQ).** A bad record (missing name, broken date) must not stop the whole sync. Park it with the error and the attempt count, keep going, and alert. Someone fixes it and replays it. See [Retries and dead letter topics](kafka.md#retries-and-dead-letter-topics-in-spring-kafka).
- **Deletes.** Polling does not see hard deletes. Use soft deletes, CDC, or a periodic full key compare.
- **Reconciliation.** A separate job compares both sides per bucket (per day, per tenant, per account):
  1. **Counts** per bucket.
  2. **Checksums** of business columns per bucket (hash each row, combine in an order-independent way).
  3. **Drill down** only into buckets that differ, row by row.
  4. **Explain** every difference: a known DLQ row, a timing gap, or a real bug.

**Diagram:**

```mermaid
flowchart TD
    S["Source system"] -->|"rows changed since watermark minus lookback"| J["Sync job"]
    J -->|"valid rows: upsert, newer wins"| T["Target table"]
    J -->|"bad rows"| DLQ["Dead-letter table"]
    J -->|"same transaction"| WM["Watermark table"]
    R["Reconciliation job: counts and checksums per day"] --> S
    R --> T
    R -->|"mismatch"| A["Alert and drill down"]
```

**Worked example:** a full sync with upsert, watermark with lookback, DLQ with dedupe, and reconciliation. Python 3.12+ and SQLite only, so you can run it anywhere (tested with Python 3.14 and its built-in SQLite 3.50).

```python
# sync.py - idempotent sync from a "source" table into a "target" table
import hashlib, json, sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
CREATE TABLE source_customers (          -- stands in for the customer's system of record
  ext_id TEXT PRIMARY KEY, name TEXT, credit_limit INTEGER, updated_at TEXT);
CREATE TABLE customers (                 -- our copy
  ext_id TEXT PRIMARY KEY, name TEXT NOT NULL, credit_limit INTEGER NOT NULL,
  source_updated_at TEXT NOT NULL);
CREATE TABLE sync_watermark (job TEXT PRIMARY KEY, last_seen TEXT NOT NULL);
CREATE TABLE dead_letter (
  id INTEGER PRIMARY KEY, job TEXT, payload TEXT, error TEXT, attempts INTEGER,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (job, payload));                -- the same bad row is parked only once
INSERT INTO sync_watermark VALUES ('customers', '1970-01-01T00:00:00');
""")

def seed(rows):
    db.executemany("INSERT OR REPLACE INTO source_customers VALUES (?,?,?,?)", rows)

LOOKBACK = "-5 minutes"   # re-read a small overlap to catch late commits

def run_sync(job="customers"):
    (wm,) = db.execute("SELECT last_seen FROM sync_watermark WHERE job=?", (job,)).fetchone()
    rows = db.execute(
        """SELECT ext_id, name, credit_limit, updated_at FROM source_customers
           WHERE updated_at > strftime('%Y-%m-%dT%H:%M:%S', ?, ?)
           ORDER BY updated_at, ext_id""", (wm, LOOKBACK)).fetchall()
    new_wm, applied = wm, 0
    for ext_id, name, limit, updated_at in rows:
        try:
            if not name or limit is None or limit < 0:
                raise ValueError("bad record: name empty or credit_limit invalid")
            cur = db.execute(
                """INSERT INTO customers (ext_id, name, credit_limit, source_updated_at)
                   VALUES (?,?,?,?)
                   ON CONFLICT(ext_id) DO UPDATE SET
                     name = excluded.name,
                     credit_limit = excluded.credit_limit,
                     source_updated_at = excluded.source_updated_at
                   WHERE excluded.source_updated_at > customers.source_updated_at""",
                (ext_id, name, limit, updated_at))
            applied += cur.rowcount
        except ValueError as e:
            db.execute("""INSERT INTO dead_letter (job, payload, error, attempts) VALUES (?,?,?,1)
                          ON CONFLICT(job, payload) DO UPDATE SET attempts = attempts + 1""",
                       (job, json.dumps([ext_id, name, limit, updated_at]), str(e)))
        new_wm = max(new_wm, updated_at)
    db.execute("UPDATE sync_watermark SET last_seen=? WHERE job=?", (new_wm, job))
    db.commit()   # rows, dead letters and watermark move together
    print(f"read={len(rows)} applied={applied} watermark={new_wm}")

def fingerprint(table, ts_col):
    # Count plus an order-independent checksum of the business columns, per day
    out = {}
    for ext_id, name, limit, ts in db.execute(
            f"SELECT ext_id, name, credit_limit, {ts_col} FROM {table} ORDER BY ext_id"):
        day = ts[:10]
        h = hashlib.sha256(f"{ext_id}|{name}|{limit}".encode()).hexdigest()
        cnt, acc = out.get(day, (0, 0))
        out[day] = (cnt + 1, acc ^ int(h[:16], 16))   # XOR: order does not matter
    return out

def reconcile():
    src = fingerprint("source_customers", "updated_at")
    dst = fingerprint("customers", "source_updated_at")
    for day in sorted(set(src) | set(dst)):
        s, d = src.get(day, (0, 0)), dst.get(day, (0, 0))
        status = "OK" if s == d else "MISMATCH"
        print(f"{day} source_count={s[0]} target_count={d[0]} {status}")

seed([("C-1", "Sahyadri Traders", 50000, "2026-12-01T10:00:00"),
      ("C-2", "Northwind Logistics", 75000, "2026-12-01T10:02:00"),
      ("C-3", "", 1000, "2026-12-01T10:03:00")])          # bad row -> DLQ
run_sync()
run_sync()                                                # same data again: nothing changes
seed([("C-1", "Sahyadri Traders Pvt Ltd", 60000, "2026-12-02T09:00:00")])
run_sync()
print("customers:", db.execute("SELECT ext_id, name, credit_limit FROM customers ORDER BY ext_id").fetchall())
print("dead letters:", db.execute("SELECT payload, error, attempts FROM dead_letter").fetchall())
reconcile()
```

Output:

```text
read=3 applied=2 watermark=2026-12-01T10:03:00
read=3 applied=0 watermark=2026-12-01T10:03:00
read=3 applied=1 watermark=2026-12-02T09:00:00
customers: [('C-1', 'Sahyadri Traders Pvt Ltd', 60000), ('C-2', 'Northwind Logistics', 75000)]
dead letters: [('["C-3", "", 1000, "2026-12-01T10:03:00"]', 'bad record: name empty or credit_limit invalid', 3)]
2026-12-01 source_count=2 target_count=1 MISMATCH
2026-12-02 source_count=1 target_count=1 OK
```

How to read it:
- Run 2 reads the same rows again (because of the lookback) but applies 0. That is idempotency.
- Run 3 applies only C-1's newer version.
- The bad row C-3 sits in the DLQ once, with `attempts = 3`, not three times.
- Reconciliation flags 2026-12-01. The difference is exactly the one DLQ row. That is an *explained* mismatch. An unexplained one is a bug.

The same upsert in PostgreSQL looks almost the same:

```sql
INSERT INTO customers AS c (ext_id, name, credit_limit, source_updated_at)
VALUES ($1, $2, $3, $4)
ON CONFLICT (ext_id) DO UPDATE
SET name = EXCLUDED.name,
    credit_limit = EXCLUDED.credit_limit,
    source_updated_at = EXCLUDED.source_updated_at
WHERE EXCLUDED.source_updated_at > c.source_updated_at;
```

**Common mistakes:**
- Setting the watermark to `now()` instead of the largest `updated_at` you actually read. Rows committed during the run are lost forever.
- No lookback. Long transactions commit with an older timestamp after your run, and you skip them.
- One bad row stops the whole job every night.
- Reconciling only total counts. 1,000 rows on both sides can still hide 3 wrong amounts.
- Moving the watermark in a separate transaction from the data.

**Good and bad:**

| Good | Bad |
|---|---|
| Upsert keyed on the source ID, newer wins | Plain `INSERT`, duplicates on retry |
| Watermark = max seen `updated_at`, with lookback | Watermark = job start time |
| DLQ with attempts and alerts | `try/except: pass` |
| Daily counts and checksums per bucket | "The numbers look about right" |

**Practice task:** Run `sync.py`. Then (1) make C-2 arrive late with an older timestamp than the watermark but inside the lookback, and (2) add a "fix and replay" function for the DLQ.
**Done when:** the late row is applied, a fixed DLQ row is applied and removed from the DLQ, and reconciliation shows OK for every day.

**Learn more:** [Designing a good pipeline](data-engineering.md#designing-a-good-pipeline-idempotent-re-runnable-backfills), [Transactional outbox pattern](microservices.md#transactional-outbox-pattern), [PostgreSQL INSERT ON CONFLICT](https://www.postgresql.org/docs/current/sql-insert.html).

**Say this in the interview:**

> "I assume at-least-once delivery, so I make processing idempotent. Every change is keyed on the source ID, and I upsert with a 'newer wins' guard so old messages cannot overwrite new data. The job keeps a watermark of the last change it saw, re-reads a small lookback window, and commits data and watermark in one transaction. Bad records go to a dead-letter table with an alert instead of stopping the job. A separate reconciliation job compares counts and checksums per day, and every difference must be explained."

**They may ask next:**
- **How do you handle deletes?** CDC or soft deletes if possible. Otherwise a weekly full key compare that marks missing keys as deleted.
- **How do you reconcile 500 million rows?** Bucket by day or by key range, compare counts and checksums per bucket in the database, and drill into only the buckets that differ.
- **Why not exactly-once?** End to end across different systems it needs both sides to share a transaction or a dedupe store. Idempotent processing gives the same effect and is simpler.

---

## Webhooks vs polling

**In one line:** With polling you keep asking "anything new?"; with webhooks the other system calls you when something changes.

**Story:** Waiting for a parcel.
- **Polling:** you walk to the gate every 10 minutes to check. Tiring, and the parcel can wait up to 10 minutes.
- **Webhook:** the delivery person rings the bell. Fast, but if you are in the shower, you miss it, and he may not come back.
- The smart way: the bell tells you a parcel came, and you still check the gate once in the evening in case you missed a ring.

**Why an FDE needs it:**
- SaaS tools (Stripe, Salesforce, ServiceNow, GitHub) offer webhooks or event streams. Legacy systems offer nothing, so you poll.
- In a customer's private network, the SaaS may not be able to reach you at all. Then you must poll, or use the vendor's event API from inside.

**How it works:**

| | Polling | Webhooks |
|---|---|---|
| Who starts the call | You | The other system |
| Delay | Up to one poll interval | Seconds |
| Load | Constant, even when nothing changes | Only when something changes |
| Needs inbound network access | No | Yes, a public or reachable HTTPS endpoint |
| Missed changes | Rare, if you use a watermark | Possible: your endpoint was down, retries ran out |
| Ordering | You control it | Not guaranteed |
| Security | Your outbound credentials | You must verify the sender (signature, mTLS) |

- **Webhook rules:**
  1. **Verify the signature.** Most senders sign the body with HMAC-SHA256 and a shared secret. Compare in constant time.
  2. **Check the timestamp** to block replays (for example, reject anything older than 5 minutes).
  3. **Answer fast** (2xx within a few seconds). Put the event on a queue and do the work later. Slow answers cause sender retries and duplicates.
  4. **Dedupe on the event ID.** Retries send the same event again.
  5. **Do not trust the order.** Use the version or timestamp in the payload, or treat the webhook as a "doorbell" and fetch the current state from the API.
- **Polling rules:** use a watermark, `If-None-Match` (ETag) or `If-Modified-Since` where supported, respect `Retry-After` and rate-limit headers, and add jitter so 50 jobs do not hit the API at the same second.
- **Hybrid (best in practice):** webhooks for speed, plus a slow reconciliation poll (hourly or nightly) to catch what webhooks missed.
- Designing your own webhooks for others: see [Webhooks design](web-services.md#webhooks-design).

**Diagram:**

```mermaid
sequenceDiagram
    participant SaaS
    participant Hook as Your webhook endpoint
    participant Q as Queue
    participant W as Worker
    SaaS->>Hook: POST event with signature and timestamp
    Hook->>Hook: verify HMAC, check age, dedupe on event id
    Hook->>Q: enqueue event
    Hook-->>SaaS: 200 OK within 1 second
    Q->>W: deliver event
    W->>SaaS: GET current state of the record
    W->>W: upsert, newer wins
    Note over W: a nightly poll catches missed events
```

**Worked example:** verifying a signed webhook and dropping duplicates (Python standard library, tested).

```python
# webhook.py - verify a signed webhook and drop duplicates
import hashlib, hmac, json, time

SECRET = b"whsec_demo_only"           # in real life: from the secrets manager
TOLERANCE_SECONDS = 300               # reject old messages (replay attacks)
seen_event_ids = set()                # in real life: a table with a unique key

def sign(body: bytes, ts: int) -> str:
    msg = str(ts).encode() + b"." + body
    return hmac.new(SECRET, msg, hashlib.sha256).hexdigest()

def handle(body: bytes, ts_header: str, sig_header: str, now: int) -> tuple[int, str]:
    ts = int(ts_header)
    if abs(now - ts) > TOLERANCE_SECONDS:
        return 400, "too old"
    if not hmac.compare_digest(sign(body, ts), sig_header):   # constant-time compare
        return 401, "bad signature"
    event = json.loads(body)
    if event["id"] in seen_event_ids:
        return 200, "duplicate, ignored"                    # still 200, so the sender stops retrying
    seen_event_ids.add(event["id"])
    # enqueue(event) - do the slow work later, answer fast
    return 200, f"accepted {event['type']}"

now = int(time.time())
body = json.dumps({"id": "evt_101", "type": "invoice.paid", "invoice": "INV-77"}).encode()
good = sign(body, now)
print(handle(body, str(now), good, now))            # accepted
print(handle(body, str(now), good, now + 10))       # retry of the same event
print(handle(body, str(now), "0" * 64, now))        # forged
print(handle(body, str(now - 900), sign(body, now - 900), now))   # replayed later
```

Output:

```text
(200, 'accepted invoice.paid')
(200, 'duplicate, ignored')
(401, 'bad signature')
(400, 'too old')
```

Each vendor has its own header names and signing format. Read their docs and sign exactly the bytes they say (usually the raw body, before JSON parsing).

**Common mistakes:**
- Verifying the signature on re-serialized JSON instead of the raw body bytes. Whitespace changes break the HMAC.
- Doing the slow work inside the webhook handler, timing out, and getting the same event five times.
- Returning 500 for a duplicate, so the sender keeps retrying it.
- Trusting webhooks alone with no reconciliation poll.

**Good and bad:**

| Good | Bad |
|---|---|
| Verify HMAC on raw bytes, check timestamp | Accept any POST to `/webhook` |
| 200 fast, work on a queue | 30-second handler that calls three APIs |
| Webhook as doorbell, then fetch current state | Apply events in arrival order and hope |

**Practice task:** Wrap `handle()` in a FastAPI or Spring Boot endpoint. Store event IDs in a table with a unique key, and add a nightly poll that compares your records with the source.
**Done when:** sending the same event 3 times creates one row, a forged signature gets 401, and stopping the endpoint for 10 minutes loses no data after the nightly poll.

**Learn more:** [Webhooks design](web-services.md#webhooks-design), [OWASP API Security Top 10 (2023)](https://owasp.org/API-Security/editions/2023/en/0x00-toc/).

**Say this in the interview:**

> "I prefer webhooks for speed, but I never trust them alone. The endpoint verifies the HMAC signature on the raw body and the timestamp, answers 200 fast, and puts the event on a queue. Workers dedupe on the event ID and usually fetch the current state from the API, so order does not matter. A slower reconciliation poll catches anything we missed. If the SaaS cannot reach the customer's network, I poll with a watermark and respect the rate limits."

**They may ask next:**
- **The sender cannot reach a private network. What then?** Poll from inside, use the vendor's streaming API over an outbound connection, or receive webhooks at a small public relay that only forwards verified events into a queue.
- **How do you handle out-of-order events?** Compare a version or timestamp before writing, or fetch the latest state on every event.

---

## Integrating with Salesforce, SAP and Workday

**In one line:** Salesforce, SAP and Workday are the three business systems you meet most often; each is the system of record for a different part of the company and each has its own APIs, limits and habits.

**Story:** Three government offices in one town.
- The municipal office (Salesforce) knows every resident and every complaint. It has a friendly front counter and a token system that limits how many people you can send per day.
- The treasury (SAP) knows every rupee. It is old, strict and powerful. You fill official forms in triplicate, and some forms only go in by the evening courier.
- The school office (Workday) knows every teacher and who reports to whom. It prefers you ask for a prepared report instead of walking into the record room.
- You do not change how the offices work. You learn each counter.

**Why an FDE needs it:**
- "Connect to the customer's Salesforce and SAP" is in a large share of enterprise AI projects: a sales assistant needs Salesforce, an invoice agent needs SAP, an HR helpdesk bot needs Workday.
- Ramp's FDE interviews are reported to focus on accounting integrations, SSO and data migration (reported by the Aced guide, 2026). Knowing the real integration surfaces makes your design answers concrete.
- Details are vendor-specific and change every release. Know the shape, then read the customer's version of the docs.

**How it works:** the overview. Details per vendor follow in the sub-sections.

| | Salesforce | SAP (S/4HANA, ECC) | Workday |
|---|---|---|---|
| System of record for | Accounts, contacts, leads, opportunities, cases | Finance (ledger, payables, receivables), orders, materials, inventory | Workers, positions, org chart, compensation; some customers also use Workday Financials |
| Main read and write API | REST API (JSON) and SOQL queries | OData services (V2 and V4) | SOAP Workday Web Services; REST API for some areas |
| Bulk | Bulk API 2.0 (CSV jobs) | IDoc batches, files, middleware | RaaS reports, EIB file loads |
| Change events | Change Data Capture, Platform Events | Business events (via SAP event services), IDocs | Mostly scheduled reports or outbound integrations |
| Older interfaces | SOAP API | BAPI and RFC (via SAP Java Connector), IDoc | SOAP is still the widest coverage |
| Main limit | API requests per rolling 24 hours | Load on the ERP, the customer's middleware rules | Report run time, integration user permissions |
| Who you talk to | Salesforce admin | SAP Basis team and functional consultants | Workday integration team, HRIS |

**Diagram:**

```mermaid
flowchart LR
    APP["Your product"] -->|"REST, Bulk API 2.0"| SF["Salesforce"]
    SF -->|"Change Data Capture via Pub/Sub API"| APP
    APP -->|"OData, or BAPI via middleware"| SAP["SAP S/4HANA"]
    SAP -->|"IDoc or business events via middleware"| APP
    APP -->|"RaaS report as JSON"| WD["Workday"]
    APP -->|"SOAP web services for writes"| WD
```

### Salesforce: REST, Bulk API 2.0, CDC and Platform Events

- **Auth:** an external client app (Salesforce's newer form of a connected app; since Spring '26, creating new connected apps is off by default and needs a Support request, while existing ones keep working) with an OAuth flow for servers: JWT bearer or client credentials. Use a dedicated integration user with a narrow permission set.
- **REST API:** `/services/data/vXX.X/sobjects/Account/{id}` for records, `/query?q=SELECT ...` for SOQL. **Upsert by external ID:** `PATCH /sobjects/Account/Northwind_Id__c/C-1001` creates or updates in one idempotent call. Composite resources batch several calls into one request.
- **Bulk API 2.0:** for large volumes (thousands to millions of records). You create an ingest job, upload CSV, mark it complete, and Salesforce processes it asynchronously. Upsert jobs need `externalIdFieldName`. Read results from `successfulResults` and `failedResults`. Use query jobs for big extracts.
- **Change Data Capture (CDC):** Salesforce publishes a change event when a record is created, updated, deleted or undeleted, on channels like `/data/AccountChangeEvent`. Each event has a `ChangeEventHeader` with `changeType`, `recordIds`, `changedFields` and `commitTimestamp`. Events are kept for **72 hours**. Store the **replay ID** of the last event you processed so you can resume after downtime. Subscribe with the **Pub/Sub API** (gRPC, the current recommended way) or the older CometD-based Streaming API.
- **Platform Events:** custom event types you define (API names end in `__e`, like `Invoice_Paid__e`). Your system publishes one, and Salesforce flows or Apex triggers react. Good for "tell Salesforce something happened" without writing to records directly.
- **API limits:** Enterprise Edition gets 100,000 API requests per rolling 24 hours, plus 1,000 per Salesforce license, plus purchased add-ons (check the current limits page). Every REST response has a `Sforce-Limit-Info: api-usage=used/limit` header, and `/limits` shows all limits. A polling job every 10 seconds for 20 objects uses 172,800 calls a day, more than a small org's whole limit. That is why you use CDC and Bulk.

**Worked example:** a Bulk API 2.0 upsert, then a simplified CDC event.

```bash
# Bulk API 2.0 upsert: 3 calls for any number of rows
curl -X POST "$SF/services/data/v64.0/jobs/ingest" -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"object":"Account","externalIdFieldName":"Northwind_Id__c","contentType":"CSV","operation":"upsert","lineEnding":"LF"}'
# -> {"id":"750XXXXXXXXXXXX", "state":"Open", ...}
curl -X PUT "$SF/services/data/v64.0/jobs/ingest/$JOB/batches" -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: text/csv" --data-binary @accounts.csv
curl -X PATCH "$SF/services/data/v64.0/jobs/ingest/$JOB" -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" -d '{"state":"UploadComplete"}'
# later: GET .../jobs/ingest/$JOB  (state JobComplete), then .../failedResults
```

```json
{
  "ChangeEventHeader": {
    "entityName": "Account",
    "changeType": "UPDATE",
    "recordIds": ["001XXXXXXXXXXXXXXX"],
    "changedFields": ["Name", "LastModifiedDate"],
    "commitTimestamp": 1796616000000,
    "transactionKey": "0002f3d1-...",
    "commitUser": "005XXXXXXXXXXXXXXX"
  },
  "Name": "Sahyadri Traders Pvt Ltd"
}
```

The CDC event is shown simplified. Note it carries only the changed fields, so your consumer must merge, not replace.

### SAP: OData, BAPI, IDoc and S/4HANA

- **ECC vs S/4HANA:** S/4HANA is SAP's current ERP, built on the HANA database. Many customers still run the older ECC, and SAP's mainstream maintenance for it (enhancement packages 6 to 8) ends at the end of 2027, with optional paid extended maintenance to the end of 2030. So you often meet a customer mid-migration, with data in both.
- **OData (preferred for new work):** REST-style services with `$filter`, `$select`, `$top`, `$expand`. Find standard APIs on the **SAP Business Accelerator Hub** (api.sap.com), for example `API_BUSINESS_PARTNER`. Writes need a CSRF token: first a `GET` with header `x-csrf-token: fetch`, then send that token and the session cookie on the `POST`.
- **BAPI and RFC:** BAPIs are SAP function modules (for example `BAPI_SALESORDER_CREATEFROMDAT2`) called over RFC. From Java you use the SAP Java Connector (JCo). Many BAPIs need a separate `BAPI_TRANSACTION_COMMIT` call, or nothing is saved.
- **IDoc:** "intermediate document", SAP's asynchronous message format, sent through ALE. Common types: `DEBMAS` (customer master), `MATMAS` (material master), `ORDERS` (purchase orders), `INVOIC` (invoices). IDocs usually flow through middleware like SAP Integration Suite, MuleSoft or Boomi.
- **Clean core:** SAP's current guidance prefers released APIs (OData, SOAP, events) over custom code and old interfaces. Reading SAP database tables directly is usually blocked by the customer's SAP team or licence terms. Ask; do not assume.
- **Who to talk to:** the **Basis** team (technical admins: users, RFC destinations, transports) and the **functional** consultants (what the fields mean, like company code and plant).

```bash
# Read 5 business partners from S/4HANA via OData V2
curl -u "$SAP_USER:$SAP_PASS" -H "Accept: application/json" \
  "https://s4.northwind.internal/sap/opu/odata/sap/API_BUSINESS_PARTNER/A_BusinessPartner?\$top=5&\$select=BusinessPartner,BusinessPartnerFullName"
```

### Workday: SOAP web services, REST and RaaS

- **Integration System User (ISU):** a non-human Workday account for integrations, put in a security group with only the domains you need.
- **SOAP (Workday Web Services):** the widest coverage. One WSDL per service area (for example Human Resources, Staffing), operations like `Get_Workers`. Versioned (v45, v46 and so on); pin a version. Uses XML with WS-Security. For SOAP basics see [SOAP in 2026](web-services.md#soap-in-2026).
- **REST API:** JSON with OAuth 2.0 through an API client registered in the tenant. Easier to use, but covers fewer business objects than SOAP. Check coverage before you choose.
- **RaaS (Reports-as-a-Service):** the HR team builds a custom report in the Workday UI and enables it as a web service. You call its URL and get JSON, CSV or XML. This is the fastest way to *read* Workday data, and the HR team can change columns without your code changing. Reports have run-time limits, so filter by date or org.
- **EIB and Workday Studio:** Workday's own tools for file-based and complex integrations. The customer's Workday team may prefer that you consume a file they produce.

```bash
# RaaS: the report "Active_Doctors" owned by the ISU, as JSON
curl -u "ISU_MedLine_AI:$WD_PASS" \
  "https://wd5-services1.myworkday.com/ccx/service/customreport2/medline/ISU_MedLine_AI/Active_Doctors?format=json"
```

The host and tenant name differ per customer. Get the exact URL from the report's "web service" link in Workday.

### Salesforce, SAP and Workday: mistakes, practice and interview answer

**Common mistakes:**
- Polling Salesforce REST in a tight loop and using up the whole org's daily API limit, which breaks the customer's other integrations too.
- Calling a BAPI without the commit call and wondering why nothing saved.
- Building on a standard Workday report that the HR team later edits. Use a custom report owned by the integration.
- Treating the CDC event as the full record. It holds only changed fields.
- Not asking which middleware the customer already uses. Many SAP shops require all traffic to go through it.

**Good and bad:**

| Good | Bad |
|---|---|
| Bulk API 2.0 upsert on an external ID | 100,000 single-record REST calls |
| CDC with stored replay ID | Poll every 10 seconds "to be safe" |
| OData API found on the Business Accelerator Hub | Read SAP tables directly over JDBC |
| RaaS custom report with filters | Pull every worker every hour |

**Practice task:** Get a free Salesforce Developer Edition org. Create an external ID field on Account, upsert 1,000 rows with Bulk API 2.0, then subscribe to `AccountChangeEvent` and print changes.
**Done when:** a second run of the same CSV creates no new accounts, you can read failed rows from `failedResults`, and your subscriber resumes from its stored replay ID after a restart.

**Learn more:** [Salesforce Bulk API 2.0](https://developer.salesforce.com/docs/atlas.en-us.api_asynch.meta/api_asynch/), [Salesforce API limits](https://developer.salesforce.com/docs/platform/salesforce-app-limits-cheatsheet/guide/salesforce-app-limits-platform-api.html), [SAP Business Accelerator Hub](https://api.sap.com/).

**Say this in the interview:**

> "Salesforce is usually the system of record for customers, SAP for money and materials, and Workday for people. For Salesforce I use Bulk API 2.0 upserts on an external ID for volume and Change Data Capture with a stored replay ID for changes, because the daily API limit is shared with every other integration. For SAP I look for a released OData API on the Business Accelerator Hub first and go through the customer's middleware for IDocs. For Workday I read through a custom RaaS report and use SOAP web services for writes. In every case I use a dedicated integration user with narrow permissions."

**They may ask next:**
- **Your Salesforce consumer was down for 4 days. What happens?** CDC keeps events for 72 hours, so some are gone. I resubscribe from the earliest available event and run a reconciliation using a Bulk API query of records changed in that period.
- **The customer has SAP ECC, not S/4HANA. Does your plan change?** The concepts hold, but OData coverage is smaller, so I expect more BAPIs, IDocs and middleware.

---

## Last-mile integration

**In one line:** Last-mile integration is the final, customer-specific work that connects a general product to one customer's systems, data and way of working.

**Story:** Courier delivery in an old city.
- The parcel travels 1,500 km by plane and truck without trouble. That is the product.
- The last 500 metres are narrow lanes, a gate with a guard, and a house number painted over.
- A local delivery person on a bike who knows the lanes finishes the job.
- That last 500 metres decides if the customer is happy. The FDE is that local person.

**Why an FDE needs it:**
- The roadmap.sh node calls it the shortest but hardest part of a deployment: the product works in general, but this customer's setup needs custom engineering.
- It is where the "Delta" lives: the gap between what the product does out of the box and what this customer needs. See [The Delta](forward-deployed-engineer.md#the-delta).
- Done badly, every customer becomes a fork of the product. Done well, customer-specific parts are thin, configurable and teach the product team what to build next.

**How it works:**
- **Typical last-mile work:**
  - Field mapping: their "Cust_Tier_Cd" is your `tier`.
  - Data cleaning: dates in three formats, names in all caps, duplicates.
  - Auth quirks: an old IdP, IP allow-lists, certificate-based auth.
  - Network: a proxy that blocks your domain, TLS inspection that breaks certificate pinning.
  - Workflow: outputs must land in their ServiceNow queue, Teams channel or SAP inbox.
- **Keep the core clean.** Put customer-specific logic in a **connector layer** with a stable interface, and mappings in **configuration**. The product core never has `if customer == "medline"`.
- **Configuration over code**, but not to the extreme. A 2,000-line YAML file is code without tests. Use config for mappings and thresholds; use code with tests for logic.
- **Walking skeleton first:** one record, end to end, from their system to their user's screen, in week 1 or 2. Then widen. See [Time-to-value and the walking skeleton](fde-customer-skills.md#time-to-value-and-the-walking-skeleton).
- **Feed it back.** When three customers need the same connector, it belongs in the product. Write it up for the product team. See [The product feedback loop](fde-customer-skills.md#the-product-feedback-loop).

**Diagram:**

```mermaid
flowchart LR
    CORE["Product core: same for all customers"] --> API["Stable connector interface"]
    API --> C1["MedLine connector: Epic plus Workday"]
    API --> C2["Northwind connector: SAP plus SFTP"]
    API --> C3["Sahyadri connector: Salesforce"]
    C1 --> M1["mapping.yaml per customer"]
    C2 --> M2["mapping.yaml per customer"]
    C3 --> M3["mapping.yaml per customer"]
```

**Worked example:** a connector interface plus a per-customer mapping file.

```java
// The product core only knows this interface.
public interface SourceConnector {
    String name();
    HealthStatus healthCheck();                                // used by the status page and alerts
    ChangeBatch fetchChanges(Watermark since, int maxRecords); // idempotent, re-runnable
    WriteResult writeBack(List<DomainRecord> records);         // through the official API only
}

public record ChangeBatch(List<DomainRecord> records, Watermark next, List<RejectedRecord> rejected) {}
```

```yaml
# connectors/northwind/mapping.yaml - reviewed with Northwind's data owner on 2026-11-20
source: sap_s4_odata
entity: customer
fields:
  id:            { from: BusinessPartner }
  name:          { from: BusinessPartnerFullName, transform: trim }
  tier:          { from: Cust_Tier_Cd, map: { "01": GOLD, "02": SILVER, "*": STANDARD } }
  credit_limit:  { from: CreditLimitAmount, transform: decimal, unit: INR }
reject_if:
  - "name is empty"
  - "credit_limit < 0"
```

### Fitting into the enterprise workflow

**In one line:** Your product must fit the customer's existing approvals, handoffs and tools, not ask people to adopt a new way of working.

- **Approvals and change control:** production changes often need a change ticket (often in ServiceNow) and a slot from a change advisory board (CAB). Plan releases around their CAB day.
- **Maker-checker:** in banks and finance, one person creates and a second person approves. An AI agent can be the "maker" that drafts; a human stays the "checker".
- **Segregation of duties:** the person who deploys code should not also approve payments. Your service accounts must respect this too.
- **Freeze periods:** month-end close, year-end, peak sale days. No deploys.
- **Land the output where people already work:** a draft in their SAP inbox, a ticket in their queue, a message in Teams. A new dashboard nobody opens is a failed integration.

**Common mistakes:**
- Forking the product per customer. Upgrades become impossible after the third fork.
- Hiding customer logic in the core behind `if` statements.
- Building the perfect connector before any real record has flowed end to end.
- Ignoring the change process and being blocked a day before go-live.

**Good and bad:**

| Good | Bad |
|---|---|
| Thin connector, mapping in reviewed config | Copy of the product repo per customer |
| One real record end to end in week 1 | Six weeks of mapping before the first demo |
| Output lands in the tool they already use | A new UI that nobody asked for |

**Practice task:** Define a `SourceConnector` interface. Implement it twice: once for a CSV folder and once for a public REST API. Drive both from the same core loop.
**Done when:** the core has no source-specific code, adding a third connector touches no core file, and both connectors pass the same contract test.

**Learn more:** [roadmap.sh FDE roadmap](https://roadmap.sh/forward-deployed-engineer).

**Say this in the interview:**

> "The last mile is where the product meets this customer's systems and habits. I keep the product core the same for everyone and put customer-specific work in a thin connector with a stable interface and reviewed mapping config. I get one real record flowing end to end early, then widen. Outputs land in tools people already use, inside their approval flow. When I see the same connector needed three times, I take it back to the product team."

**They may ask next:**
- **When is a fork acceptable?** Almost never. If a customer needs something deep, make it a feature flag or an extension point in the product.
- **How do you decide what goes into config vs code?** Mappings and thresholds in config. Anything with branching logic in code with tests.

---

## Identity: OAuth 2.0, OIDC and SAML

**In one line:** Enterprise customers want their employees to log in to your product with the company login (SSO); OIDC and SAML do the login, and OAuth 2.0 gives apps tokens to call APIs.

**Story:** A big office building.
- At the reception (the identity provider, or IdP), you show your ID once. Reception gives you a visitor badge.
- Each floor's door (each app) trusts the badge. It does not check your ID again.
- When you leave the company, reception stops your badge. Every door stops opening.
- **OIDC** and **SAML** are two kinds of badge. **OAuth 2.0** is a separate key card that lets a robot fetch files for you without your ID.

**Why an FDE needs it:**
- SSO is a standard enterprise requirement. Without it, security will not approve the product.
- You will configure SSO with the customer's Okta or Entra ID admin on a call, debug a failed SAML login from a browser trace, and explain to a CISO how tokens are checked.
- Basics of OAuth and OIDC in Spring are already in [OAuth2 login, OIDC and Spring Authorization Server](spring-ecosystem.md#oauth2-login-oidc-and-spring-authorization-server) and [JWT and OAuth2 resource server](spring-ecosystem.md#jwt-and-oauth2-resource-server). This section adds the enterprise parts: SAML, IdPs, multi-tenant SSO and JIT provisioning.

**How it works:**

| | OAuth 2.0 | OIDC | SAML 2.0 |
|---|---|---|---|
| Job | Access: can this app call this API? | Login: who is this user? | Login: who is this user? |
| Token format | Access token (often a JWT) | ID token (always a JWT) plus OAuth tokens | XML assertion, signed |
| Typical use | APIs, service to service | Modern web and mobile login | Enterprise SSO, older apps |
| Transport | HTTPS redirects and back-channel calls | Same as OAuth | Browser POST of a base64 form |

### OAuth 2.0 grant types

- **Authorization code + PKCE:** for any app where a user logs in (web, mobile, single-page). The app gets a short code in the browser and swaps it plus the PKCE verifier for tokens on the back channel. Current security advice (RFC 9700, 2025) says public clients (mobile, single-page) must use PKCE, and all other clients should use it too.
- **Client credentials:** machine to machine, no user. Your sync job gets a token with its own client ID and a secret or, better, a signed JWT or mTLS certificate.
- **Device authorization:** for CLIs and devices with no browser. The user types a code on another device.
- **Refresh token:** gets new access tokens without a new login. Rotate refresh tokens and keep them server-side.
- **Why implicit is gone:** the implicit grant put the access token in the URL fragment of the browser. It could leak through browser history, logs and referrer headers, and there was no way to bind the token to the client. Authorization code + PKCE gives the same "no client secret" benefit safely. RFC 9700 says not to use implicit, and the OAuth 2.1 draft removes it. The **password grant** (the app collects the user's password) is also out.

### OIDC: ID token vs access token

| | ID token | Access token |
|---|---|---|
| For whom | The client app | The API (resource server) |
| Says | Who logged in, when, how | What the caller may do (scopes) |
| Format | Always a JWT | Often a JWT, can be opaque |
| `aud` claim | The client ID | The API's identifier |
| Send it to APIs? | No | Yes, as `Authorization: Bearer` |

- **Check an ID token:** signature against the IdP's JWKS keys, `iss` is the expected IdP, `aud` contains your client ID, `exp` not passed, and `nonce` matches the one you sent.
- **Check an access token at the API:** signature, `iss`, `aud` is *this* API, `exp`, and the scopes or roles for the action.

**Diagram:** OIDC login with authorization code and PKCE.

```mermaid
sequenceDiagram
    participant U as User browser
    participant App as Your app
    participant IdP as IdP Okta or Entra ID
    participant API as Your API
    U->>App: open app
    App-->>U: redirect to IdP with state, nonce, code_challenge
    U->>IdP: log in with company account and MFA
    IdP-->>U: redirect back with code and state
    U->>App: code and state
    App->>IdP: code plus code_verifier, back channel
    IdP-->>App: ID token, access token, refresh token
    App->>App: check ID token: signature, iss, aud, exp, nonce
    App->>API: call with access token
    API->>API: check signature, aud, scopes
```

**Worked example:** OIDC login against a customer's Entra ID tenant.

```yaml
# Spring Boot OIDC login with a customer's Microsoft Entra ID tenant
spring:
  security:
    oauth2:
      client:
        registration:
          medline:
            client-id: ${MEDLINE_CLIENT_ID}
            client-secret: ${MEDLINE_CLIENT_SECRET}
            scope: openid, profile, email
        provider:
          medline:
            issuer-uri: https://login.microsoftonline.com/${MEDLINE_TENANT_ID}/v2.0
```

### SAML 2.0: the SP-initiated flow

- **Words:** the **IdP** (identity provider: Okta, Entra ID, ADFS) logs the user in. The **SP** (service provider) is your app. They trust each other by exchanging **metadata**: entity IDs, URLs and signing certificates.
- **SP-initiated flow** (the user starts at your app):
  1. The user opens your app. You find their company (by email domain or subdomain).
  2. Your app redirects the browser to the IdP with a `SAMLRequest` (an `AuthnRequest` with an ID).
  3. The user logs in at the IdP (password, MFA).
  4. The IdP returns an HTML form that auto-POSTs a signed `SAMLResponse` to your **ACS URL** (assertion consumer service).
  5. Your app validates the response and creates a session.
- **IdP-initiated** (the user clicks your tile in the Okta dashboard) has no `AuthnRequest`, so there is no `InResponseTo` to match. It is more open to replay and login CSRF. Support it only if the customer needs it, and keep strict replay checks.
- **Validate every time:**
  - The signature, with the IdP certificate from metadata.
  - `Issuer` is the expected IdP.
  - `Audience` is your entity ID.
  - `Recipient` and `Destination` are your ACS URL.
  - `NotBefore` and `NotOnOrAfter`, allowing only a small clock skew (for example 2 minutes).
  - `InResponseTo` matches a request you sent.
  - The assertion ID was not seen before (replay cache).
- **Use a mature library** (Spring Security SAML2, which builds on OpenSAML). XML signature checking is full of traps, like XML signature wrapping attacks.

**Diagram:** SP-initiated SAML login.

```mermaid
sequenceDiagram
    participant U as User browser
    participant SP as Your app SP
    participant IdP as Customer IdP
    U->>SP: GET /app
    SP-->>U: redirect to IdP with SAMLRequest, ID abc123
    U->>IdP: SAMLRequest
    IdP->>U: login page, MFA
    U->>IdP: credentials
    IdP-->>U: HTML form with signed SAMLResponse
    U->>SP: POST /login/saml2/sso/medline with SAMLResponse
    SP->>SP: check signature, issuer, audience, time, InResponseTo abc123
    SP-->>U: session cookie, redirect to /app
```

**Worked example:** a trimmed SAML assertion (the `ds:Signature` block is left out), then the Spring Boot config.

```xml
<saml:Assertion xmlns:saml="urn:oasis:names:tc:SAML:2.0:assertion"
                ID="_a7f3c9" IssueInstant="2026-12-07T05:30:12Z" Version="2.0">
  <saml:Issuer>http://www.okta.com/exk1medline</saml:Issuer>
  <!-- ds:Signature over this assertion goes here -->
  <saml:Subject>
    <saml:NameID Format="urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress">meera.k@medline.example</saml:NameID>
    <saml:SubjectConfirmation Method="urn:oasis:names:tc:SAML:2.0:cm:bearer">
      <saml:SubjectConfirmationData InResponseTo="abc123"
          Recipient="https://app.example.com/login/saml2/sso/medline"
          NotOnOrAfter="2026-12-07T05:35:12Z"/>
    </saml:SubjectConfirmation>
  </saml:Subject>
  <saml:Conditions NotBefore="2026-12-07T05:29:12Z" NotOnOrAfter="2026-12-07T05:35:12Z">
    <saml:AudienceRestriction>
      <saml:Audience>https://app.example.com/saml2/service-provider-metadata/medline</saml:Audience>
    </saml:AudienceRestriction>
  </saml:Conditions>
  <saml:AuthnStatement AuthnInstant="2026-12-07T05:30:10Z" SessionIndex="_s91">
    <saml:AuthnContext>
      <saml:AuthnContextClassRef>urn:oasis:names:tc:SAML:2.0:ac:classes:PasswordProtectedTransport</saml:AuthnContextClassRef>
    </saml:AuthnContext>
  </saml:AuthnStatement>
  <saml:AttributeStatement>
    <saml:Attribute Name="groups"><saml:AttributeValue>ai-summary-doctors</saml:AttributeValue></saml:Attribute>
    <saml:Attribute Name="department"><saml:AttributeValue>Cardiology</saml:AttributeValue></saml:Attribute>
  </saml:AttributeStatement>
</saml:Assertion>
```

Spring Boot SAML service provider config (dependency `org.springframework.security:spring-security-saml2-service-provider`; it needs the Shibboleth Maven repository for OpenSAML):

```yaml
spring:
  security:
    saml2:
      relyingparty:
        registration:
          medline:                                  # appears in /login/saml2/sso/medline
            assertingparty:
              entity-id: http://www.okta.com/exk1medline
              verification.credentials:
                - certificate-location: "classpath:saml/medline-idp.crt"
              singlesignon.url: https://medline.okta.com/app/exk1medline/sso/saml
              singlesignon.sign-request: false
```

### IdPs, multi-tenant SSO and JIT provisioning

- **Common IdPs:** Okta, Microsoft Entra ID (formerly Azure AD), Google Workspace, Ping Identity, and older on-prem ADFS. Most support both SAML and OIDC; many enterprises still pick SAML.
- **Multi-tenant SSO:** each customer gets its own SSO connection (its own IdP metadata or OIDC issuer). Find the right one by email domain ("home realm discovery") or by a tenant subdomain.
  - **Verify domain ownership** (a DNS TXT record) before you route `@medline.example` users to a connection. Otherwise one customer could claim another's domain.
  - **Enforce SSO** for the tenant once it works, but keep one **break-glass** admin login, stored safely, for when the IdP is down.
- **JIT (just-in-time) provisioning:** create the user in your app on their first successful SSO login, using attributes from the assertion or ID token (email, name, groups). Update the attributes on every login.
  - Good: no manual user setup.
  - Limit: your app only learns about a user when they log in. When someone leaves, the IdP stops their logins, but their account, API keys and scheduled jobs in your app stay. That is why customers also ask for SCIM (next section).
- **Certificates expire.** IdP signing certificates expire or get rolled over (Entra ID's default SAML signing certificate lasts 3 years). Support two certificates at once, and set a reminder.

### Identity: mistakes, practice and interview answer

**Common mistakes:**
- Sending the ID token to APIs as if it were an access token.
- Not checking `aud`, so a token meant for another app works on yours.
- Writing your own SAML XML parsing.
- A large clock skew allowance (like 1 hour) "because login failed once".
- Routing users by email domain without verifying the domain.
- Relying on JIT alone and never removing users who left.

**Good and bad:**

| Good | Bad |
|---|---|
| Auth code + PKCE for every user login | Implicit grant in a single-page app |
| Library-based SAML with full checks | Parse the XML and read `NameID` |
| Per-tenant SSO with verified domains | One shared IdP config for all customers |
| JIT plus SCIM | JIT only |

**Practice task:** Create free developer accounts at Okta (or a Microsoft Entra test tenant). Add SAML login to a Spring Boot app, then OIDC login for a second tenant.
**Done when:** both tenants log in, the app reads a `groups` attribute and maps it to a role, a tampered SAML response is rejected, and an expired assertion is rejected.

**Learn more:** [RFC 9700: OAuth 2.0 Security Best Current Practice](https://datatracker.ietf.org/doc/html/rfc9700), [OpenID Connect Core 1.0](https://openid.net/specs/openid-connect-core-1_0.html), [Spring Security SAML 2.0 login](https://docs.spring.io/spring-security/reference/servlet/saml2/login/overview.html).

**Say this in the interview:**

> "For enterprise login I support both SAML and OIDC per tenant, because big customers still often choose SAML. For SAML I use the SP-initiated flow with a library, and check the signature, issuer, audience, recipient, time window, InResponseTo and a replay cache. For OIDC I use authorization code with PKCE; the ID token is for my app, the access token is for the API, and I check audience on both. Users are created just in time on first login, but I also support SCIM, because JIT never removes people who left. I verify domains before routing users to an IdP, and keep a break-glass admin."

**They may ask next:**
- **SAML or OIDC for a new integration?** OIDC if the customer's IdP supports it, since it is simpler JSON and works for APIs and mobile. SAML if their policy requires it; I support both.
- **A user says SSO fails only for them. How do you debug?** Capture the SAML response with a browser extension or HAR file, decode it, and check the attributes, audience, time and the certificate. Often it is a missing group or a clock problem.
- **What is the client credentials flow used for?** Service-to-service calls with no user, like a nightly sync job calling an API with its own identity and narrow scopes.

---

## SCIM: creating and removing users automatically

**In one line:** SCIM 2.0 is a standard REST API that lets the customer's IdP create, update and deactivate users and groups in your app automatically.

**Story:** A housing society gate.
- When a family moves in, the secretary adds their names to the gate register. The guard lets them in.
- When they move out, the secretary strikes their names the same day. The guard stops them.
- Without the secretary, the guard's list is always out of date. Old tenants still walk in.
- SCIM is the secretary for your app. The company's IdP sends "add", "change" and "remove" automatically.

**Why an FDE needs it, and why customers demand it:**
- **Offboarding risk:** when someone leaves, the customer must remove access everywhere on the same day. With JIT only, the ex-employee's account, API tokens and scheduled exports stay alive in your app.
- **Audits:** SOC 2 and similar audits check that access is removed on time and reviewed regularly. SCIM gives a clean record.
- **Less IT work:** IT manages access in one place (Okta, Entra ID) for hundreds of apps.
- Many enterprise security questionnaires ask "do you support SCIM?". "No" can block a deal.

**How it works:**
- **Two RFCs:** RFC 7643 defines the **schema** (the `User` and `Group` resources, and the Enterprise User extension with fields like `employeeNumber`, `department` and `manager`). RFC 7644 defines the **protocol**: endpoints, methods, filtering, PATCH and errors.
- **Endpoints you build:**

| Endpoint | Used for |
|---|---|
| `GET /scim/v2/Users?filter=userName eq "x"` | The IdP checks if the user exists before creating |
| `POST /scim/v2/Users` | Create a user, return `201` with your `id` |
| `GET /scim/v2/Users/{id}` | Read one user |
| `PUT` or `PATCH /scim/v2/Users/{id}` | Replace or change fields, including `active` |
| `DELETE /scim/v2/Users/{id}` | Remove (some IdPs send this later, or never) |
| `/scim/v2/Groups` | Same for groups and their `members` |
| `/ServiceProviderConfig`, `/Schemas`, `/ResourceTypes` | Discovery: what you support |

- **Auth:** the IdP calls you with a bearer token (one per tenant) or OAuth. The tenant comes from the token, never from the request body.
- **IDs:** you return your own `id`. The IdP sends its own `externalId`. Store both. `userName` must be unique per tenant; return `409 Conflict` with `scimType: uniqueness` if it is taken.
- **Deprovisioning** is the most important part:
  - Okta and Entra ID usually send `PATCH active=false` when a user is unassigned or disabled.
  - Entra ID sends a `DELETE` later, after the user is hard-deleted in Entra (after its 30-day soft-delete period, if that option is on).
  - When `active` becomes false, you must at once: end all sessions, revoke refresh tokens and API keys, stop scheduled jobs owned by the user, and hand their shared assets to an owner.
  - Keep their data as the retention policy says. "Deactivate" is not "delete the data".
- **Groups to roles:** map IdP groups (like `ai-summary-doctors`) to your app's roles. Then access changes when IT changes group membership.
- **Be lenient in what you accept:** IdPs differ. Some send `"active": "False"` as a string, or use different PATCH path styles. Test with the real IdPs your customers use.

**Diagram:**

```mermaid
sequenceDiagram
    participant IdP as Customer IdP
    participant App as Your SCIM endpoint
    IdP->>App: GET /Users with filter userName eq meera.k
    App-->>IdP: totalResults 0
    IdP->>App: POST /Users
    App-->>IdP: 201 Created, id 7d1e
    IdP->>App: PATCH /Groups/ai-doctors add member 7d1e
    App-->>IdP: 204 or 200
    Note over IdP: months later, Meera leaves
    IdP->>App: PATCH /Users/7d1e active false
    App->>App: end sessions, revoke tokens and API keys, stop jobs
    App-->>IdP: 200 OK
```

**Worked example:** the payloads, following RFC 7643 and 7644.

```http
POST /scim/v2/Users HTTP/1.1
Host: app.example.com
Authorization: Bearer <per-tenant SCIM token>
Content-Type: application/scim+json

{
  "schemas": ["urn:ietf:params:scim:schemas:core:2.0:User",
              "urn:ietf:params:scim:schemas:extension:enterprise:2.0:User"],
  "externalId": "00u8k2medline",
  "userName": "meera.k@medline.example",
  "name": { "givenName": "Meera", "familyName": "Kulkarni" },
  "emails": [{ "value": "meera.k@medline.example", "type": "work", "primary": true }],
  "active": true,
  "urn:ietf:params:scim:schemas:extension:enterprise:2.0:User": { "department": "Cardiology" }
}
```

```http
HTTP/1.1 201 Created
Content-Type: application/scim+json
Location: https://app.example.com/scim/v2/Users/7d1e

{
  "schemas": ["urn:ietf:params:scim:schemas:core:2.0:User"],
  "id": "7d1e",
  "externalId": "00u8k2medline",
  "userName": "meera.k@medline.example",
  "active": true,
  "meta": { "resourceType": "User", "created": "2026-12-07T05:40:00Z",
            "lastModified": "2026-12-07T05:40:00Z",
            "location": "https://app.example.com/scim/v2/Users/7d1e" }
}
```

```http
PATCH /scim/v2/Users/7d1e HTTP/1.1
Content-Type: application/scim+json

{
  "schemas": ["urn:ietf:params:scim:api:messages:2.0:PatchOp"],
  "Operations": [ { "op": "replace", "path": "active", "value": false } ]
}
```

```http
PATCH /scim/v2/Groups/ai-doctors HTTP/1.1
Content-Type: application/scim+json

{
  "schemas": ["urn:ietf:params:scim:api:messages:2.0:PatchOp"],
  "Operations": [ { "op": "add", "path": "members", "value": [ { "value": "7d1e" } ] } ]
}
```

The deactivation handler, in Spring style:

```java
@Transactional
public void setActive(TenantId tenant, String userId, Object rawActive) {
    boolean active = parseScimBoolean(rawActive);      // accepts true, "true", "False"
    User user = users.findByTenantAndId(tenant, userId).orElseThrow(ScimNotFound::new);
    user.setActive(active);
    if (!active) {
        sessions.revokeAll(user.id());                  // log out everywhere, now
        tokens.revokeRefreshTokensAndApiKeys(user.id());
        jobs.pauseOwnedBy(user.id());
        audit.record(tenant, "user.deactivated", user.id(), "scim");
    }
}

static boolean parseScimBoolean(Object v) {
    if (v instanceof Boolean b) return b;
    if (v instanceof String s) {
        String t = s.trim();
        if (t.equalsIgnoreCase("true")) return true;
        if (t.equalsIgnoreCase("false")) return false;   // a typo must not deactivate anyone
    }
    throw new ScimBadRequest("active must be a boolean");
}
```

**Common mistakes:**
- Treating `active=false` as a profile change only, while sessions and API keys keep working.
- Deleting all the user's data on deactivation, then the user returns from leave next week.
- Taking the tenant from the request body instead of from the SCIM token.
- Not implementing the `filter` on `userName`, so the IdP creates duplicates.
- Testing only with Okta, then failing with Entra ID on the first customer call.

**Good and bad:**

| Good | Bad |
|---|---|
| `active=false` ends sessions and revokes keys in seconds | User is "inactive" but their API key still works |
| Groups map to roles | Roles set by hand in your app |
| Per-tenant token, tenant from token | One SCIM token for all customers |

**Practice task:** Build `/scim/v2/Users` (GET with filter, POST, PATCH) in Spring Boot or FastAPI. Connect it to a free Okta developer account's SCIM app.
**Done when:** assigning a user in Okta creates them, unassigning sets `active=false` and their session stops working on the next request, and re-assigning brings them back without a duplicate.

**Learn more:** [RFC 7643: SCIM core schema](https://datatracker.ietf.org/doc/html/rfc7643), [RFC 7644: SCIM protocol](https://datatracker.ietf.org/doc/html/rfc7644), [Microsoft Entra: build a SCIM endpoint](https://learn.microsoft.com/en-us/entra/identity/app-provisioning/use-scim-to-provision-users-and-groups).

**Say this in the interview:**

> "SCIM 2.0 lets the customer's IdP manage users in our app through a standard REST API: RFC 7643 defines the User and Group schema and RFC 7644 the protocol. I build GET with a userName filter, POST, PATCH and Groups. The most important path is deprovisioning: when the IdP sends active false, we end sessions, revoke tokens and API keys, and pause jobs at once, but keep the data per policy. Customers demand it because offboarding is a top audit and security risk, and JIT alone never removes anyone."

**They may ask next:**
- **SCIM vs JIT?** JIT creates users at first login. SCIM creates them before login, updates them, and, most importantly, removes them when they leave. Use both.
- **How do you map groups to permissions?** A per-tenant mapping table from IdP group to app role, managed by the customer's admin, applied on every SCIM group change.

---

## Roles and permissions: RBAC and ABAC

**In one line:** RBAC gives permissions to roles and roles to people; ABAC decides each request from attributes of the user, the data and the situation; both must sit on top of strong tenant isolation.

**Story:** A hospital.
- A **nurse** can read patient charts. A **pharmacist** can dispense medicine. That is RBAC: what you can do depends on your role.
- But a nurse should only read charts of patients in *her* ward, during *her* shift. That needs attributes: her ward, the patient's ward, the time. That is ABAC.
- And two hospitals in the same software must never see each other's patients. That is tenant isolation.

**Why an FDE needs it:**
- Enterprise customers have "need to know" rules: a regional manager sees only their region, an auditor sees everything but can change nothing.
- With AI features this gets sharper: a RAG system must not quote a document the user may not open. See [Security and access control in RAG](ai-rag.md#security-and-access-control-in-rag).
- A cross-tenant data leak is the fastest way to lose every enterprise customer at once.

**How it works:**

| Model | Decides by | Good for | Weak at |
|---|---|---|---|
| RBAC | Role → permissions | Simple apps, IdP groups map to roles | "Only their own region" rules; role explosion |
| ABAC | Attributes of user, resource, action, environment | Region, department, data sensitivity, time | Harder to audit "who can see X?" |
| ReBAC | Relationships (owner of, member of, shared with) | Documents and folders, like Google Drive | Needs a dedicated service (Zanzibar-style, OpenFGA) |

- **In practice, combine them:** RBAC for coarse actions ("can export"), ABAC for row filters ("only rows where region = my region").
- **Where to enforce:** at the API ([method security](spring-ecosystem.md#method-security-preauthorize)), in the query, and as a safety net in the database with row-level security (RLS). Policy engines like OPA (Rego) or Cedar keep policies out of code when rules get complex.
- **Multi-tenant isolation models:**

| Model | How | Isolation | Cost and effort |
|---|---|---|---|
| Silo | A database (or account) per tenant | Strongest | Highest; many DBs to upgrade |
| Bridge | A schema per tenant in one DB | Medium | Medium; migrations per schema |
| Pool | Shared tables with a `tenant_id` column and RLS | Depends on your discipline | Cheapest, easiest to run |

- **Tenant rules:** take the tenant from the verified token, never from a URL parameter. Put `tenant_id` in every table, index and cache key. Test that tenant A cannot read tenant B's data, in CI. See also [Tenant isolation in RAG](ai-rag.md#tenant-isolation-saas-with-many-customers).

**Diagram:**

```mermaid
flowchart TD
    R["Request with access token"] --> A["API: check role, RBAC"]
    A -->|"allowed action"| P["Policy: check attributes, ABAC"]
    P -->|"set tenant and region for this transaction"| DB["PostgreSQL with row-level security"]
    DB -->|"only rows for this tenant and region"| OUT["Response"]
    A -->|"no role"| D1["403"]
    P -->|"policy says no"| D2["403"]
```

**Worked example:** pooled multi-tenant tables with PostgreSQL row-level security (RLS has existed since PostgreSQL 9.5; written for current versions, not run here).

```sql
CREATE TABLE claims (
  id         bigserial PRIMARY KEY,
  tenant_id  text   NOT NULL,
  region     text   NOT NULL,
  amount     numeric(12,2) NOT NULL,
  status     text   NOT NULL
);
CREATE INDEX ON claims (tenant_id, region);

ALTER TABLE claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE claims FORCE ROW LEVEL SECURITY;    -- the table owner must obey it too

-- Tenant isolation: applies to every command
CREATE POLICY tenant_isolation ON claims
  USING      (tenant_id = current_setting('app.tenant_id', true))
  WITH CHECK (tenant_id = current_setting('app.tenant_id', true));

-- ABAC on top: users see only their region, unless they have the auditor attribute.
-- Policies of the same kind are combined with OR, so make this one RESTRICTIVE (AND).
CREATE POLICY region_rule ON claims AS RESTRICTIVE FOR SELECT
  USING (region = current_setting('app.region', true)
         OR current_setting('app.is_auditor', true) = 'true');

-- The app connects as a normal role: not a superuser, not BYPASSRLS, not the owner
CREATE ROLE app_user LOGIN PASSWORD 'from-secrets-manager';
GRANT SELECT, INSERT, UPDATE ON claims TO app_user;
GRANT USAGE ON SEQUENCE claims_id_seq TO app_user;
```

```sql
-- For every request, inside its transaction (safe with connection pools):
BEGIN;
SELECT set_config('app.tenant_id', 'medline', true);   -- true = local to this transaction
SELECT set_config('app.region', 'west', true);
SELECT set_config('app.is_auditor', 'false', true);
SELECT id, amount FROM claims;     -- returns only MedLine's west-region claims
COMMIT;
```

- If `app.tenant_id` is not set, `current_setting(..., true)` returns NULL (or an empty string, if an earlier transaction on the same connection set it locally), and the policy returns **no rows**. It fails closed.
- In Spring, set these at the start of each `@Transactional` method (for example in an aspect or a `TransactionSynchronization`), from the verified JWT, never from request input.

**Common mistakes:**
- Connecting as a superuser or a `BYPASSRLS` role (these always skip RLS, even with `FORCE`), or as the table owner without `FORCE`, so RLS is silently skipped.
- `SET` (session) instead of `SET LOCAL` or `set_config(..., true)`, so the next request on the same pooled connection gets the last tenant.
- Tenant ID taken from a path parameter that a user can change.
- Cache keys without the tenant: tenant B gets tenant A's cached answer.
- A RAG index shared across tenants with no tenant filter.

**Good and bad:**

| Good | Bad |
|---|---|
| Tenant from token, set per transaction, RLS as a safety net | `WHERE tenant_id = ?` remembered in most queries |
| IdP groups mapped to roles, attributes for rows | 40 hand-made roles like `west_manager_read_only_2` |
| Cross-tenant tests in CI | "We have never had a leak" |

**Practice task:** Run PostgreSQL in Docker, create the `claims` table and policies above, and write a small test that sets tenant A and tries to read, update and insert tenant B's rows.
**Done when:** all three attempts fail or return nothing, a user without `app.region` sees zero rows, and an auditor sees all regions of their tenant only.

**Learn more:** [PostgreSQL row security policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html), [NIST guide to ABAC (SP 800-162)](https://csrc.nist.gov/pubs/sp/800/162/upd2/final).

**Say this in the interview:**

> "I use RBAC for coarse actions, with roles mapped from the customer's IdP groups, and ABAC for rules like 'only my region' or 'only my ward'. Tenant isolation comes first: the tenant comes from the verified token, every table and cache key has a tenant ID, and PostgreSQL row-level security is the safety net, set per transaction so pooled connections cannot leak. The app connects as a role that cannot bypass RLS. For high-risk customers I offer a silo model with a separate database or account."

**They may ask next:**
- **Pool, bridge or silo?** Pool with RLS by default for cost and simple upgrades. Silo for customers with strict rules or very large data, often in their own VPC.
- **How do you answer "who can see this record?"** With RBAC plus a small number of attribute rules, I can compute it. That is why I keep ABAC rules few and written as policy, not scattered in code.

---

## Where the software runs: SaaS, customer VPC, on-prem, air-gapped

**In one line:** The same product can run in your cloud for many customers, in your cloud for one customer, inside the customer's own cloud account, in their data centre, or on a network with no internet at all; each step gives the customer more control and gives you more work.

**Story:** Food for a wedding.
- **Multi-tenant SaaS:** guests eat at your restaurant with other families. Cheapest, you control everything.
- **Single-tenant:** you book the whole restaurant for one family.
- **Customer VPC (BYOC):** you cook in the family's own kitchen, with your recipes and staff.
- **On-prem:** you cook in their village house, with their old stove.
- **Air-gapped:** you cook inside an army camp. No phone, no deliveries; you bring every ingredient in at the gate, checked.

**Why an FDE needs it:**
- Banks, hospitals, governments and defence customers often refuse multi-tenant SaaS. Palantir's FDEs have worked on military bases (roadmap.sh), and Scale AI's FDE work is reported to include defence and government (Aced guide, 2026).
- The deployment model changes everything: how you ship upgrades, how you see logs, whether you can call an LLM API, and who is on call.

**How it works:**

| Model | Where it runs | Who operates it | Upgrades | Typical customer |
|---|---|---|---|---|
| Multi-tenant SaaS | Your cloud, shared | You | Continuous | Most mid-size companies |
| Single-tenant SaaS | Your cloud, dedicated stack | You | Per tenant, scheduled | Large enterprise, stricter security |
| Customer VPC / BYOC | Customer's cloud account | Shared: you deploy, they own the account | Agreed windows | Banks, healthcare, data platforms |
| On-prem | Customer's data centre (often Kubernetes or VMs) | Mostly the customer, with your support | Customer installs releases | Regulated, legacy-heavy firms |
| Air-gapped | Isolated network, no internet | The customer, often with cleared staff | Offline bundles, carried in | Defence, government, critical infrastructure |

- **BYOC (bring your own cloud):** data platforms often offer a "data plane in your account, control plane in ours" model: customer data stays in the customer's VPC, while your control plane (UI, orchestration) runs in your cloud and talks to it over a narrow, outbound-only connection.
- **Air-gapped specifics:**
  - **Offline installs:** a release bundle with all container images, Helm charts, migrations, docs and checksums, signed. It is moved on approved media and scanned at the gate.
  - **Image mirrors:** images go into the customer's private registry (Harbor, Artifactory, Nexus). Your Helm chart must let them override every image registry.
  - **Licence checks:** no "phone home". Use a signed licence file with an expiry date that the app checks offline.
  - **No outbound calls to an LLM API.** You need a model running inside the network, served with something like vLLM or Ollama. See [Serving models](ai-inference-training.md#serving-models-ollama-llamacpp-vllm-and-others) and [Running a model locally](ai-inference-training.md#running-a-model-locally-step-by-step). Plan for smaller models, GPU procurement, and evals on their hardware.
  - **No telemetry out.** Support works through a support bundle that the customer reviews and sends you.
  - **Time and certificates:** internal certificate authorities and internal NTP; your app must trust their CA bundle.

### FDE angle: containers, Kubernetes and cloud platforms

- Ship one **container image** per component, small and non-root, plus a **Helm chart** with every registry, resource and secret name configurable. See [Image security](docker-kubernetes.md#image-security) and [Helm and Kustomize](docker-kubernetes.md#helm-and-kustomize).
- Expect their **Kubernetes** to enforce Pod Security Standards, network policies and admission rules. Test your chart on a locked-down cluster before you arrive. See [Network policies](docker-kubernetes.md#network-policies) and [RBAC, ServiceAccounts and workload identity](docker-kubernetes.md#rbac-serviceaccounts-and-workload-identity).
- **AWS, GCP, Azure:** your Terraform and docs must cover the customer's cloud, not yours. Map concepts across clouds with the [service name cheat sheet](cloud.md#service-name-cheat-sheet-aws-gcp-azure). Remember the [shared responsibility model](cloud.md#shared-responsibility-model): in BYOC the customer owns the account and some of the controls.

**Diagram:**

```mermaid
flowchart LR
    subgraph Vendor["Your cloud"]
      CP["Control plane: UI, orchestration, licences"]
    end
    subgraph Cust["Customer AWS account"]
      DP["Data plane: services, jobs, model"]
      DATA["Customer data: S3, RDS"]
      DP --> DATA
    end
    DP -->|"outbound only, TLS, narrow API"| CP
    subgraph Gap["Air-gapped site"]
      REG["Private registry"] --> K8S["Kubernetes cluster"]
      K8S --> LLM["Local model on GPUs"]
    end
    BUNDLE["Signed offline bundle"] -->|"scanned at the gate"| REG
```

**Worked example:** the checklist for an air-gapped release bundle.

```text
release-2026.12.1-airgap/
  images/            all images as OCI archives (app, workers, migration job, model server)
  charts/            helm chart with values-airgap.yaml (registry: harbor.site.local)
  models/            model weights plus SHA256SUMS and the model card
  migrations/        DB migrations, re-runnable
  sbom/              one CycloneDX SBOM per image
  licence/           licence.jwt (signed, expires 2027-12-31, checked offline)
  SHA256SUMS         checksum of every file
  SHA256SUMS.sig     signature over the checksums
  INSTALL.md         step by step, with the rollback steps
```

**Common mistakes:**
- Hard-coding `docker.io` or a public model URL anywhere in the chart.
- A licence check that calls home, so the app fails to start offline.
- Assuming the same GPU and the same big model exist on-prem as in your cloud.
- Promising "same features as SaaS" for air-gapped before checking which features need the internet.

**Practice task:** Take a Spring Boot app with a Helm chart. Make every image registry configurable, add an offline licence check (a signed JWT with an expiry), and install it on a local kind cluster with no internet access from the pods.
**Done when:** `helm template` shows no public registry, the app starts with outbound traffic blocked, and an expired licence gives a clear error message.

**Learn more:** [roadmap.sh FDE roadmap](https://roadmap.sh/forward-deployed-engineer), [Kubernetes Pod Security Standards](https://kubernetes.io/docs/concepts/security/pod-security-standards/).

**Say this in the interview:**

> "I ask early where the software must run, because it changes upgrades, observability, LLM choice and on-call. Multi-tenant SaaS is easiest. For banks and hospitals I often deploy the data plane into their VPC, with only a narrow outbound link to our control plane. For air-gapped sites I ship a signed offline bundle with every image, chart, model and SBOM, mirror images into their registry, check the licence offline, and run a local model with something like vLLM, because there is no LLM API to call."

**They may ask next:**
- **How do you support a system you cannot see?** Good health checks, a support bundle the customer reviews and sends, clear runbooks, and metrics exported into their monitoring.
- **How do you upgrade 30 on-prem customers?** Backward-compatible migrations, a support window of N-2 versions, and a tested upgrade path from each supported version.

---

## Private networking: VPC peering vs PrivateLink

**In one line:** Private networking connects your systems and the customer's without the public internet; VPC peering joins whole networks, Transit Gateway joins many, PrivateLink exposes one service, and a VPN reaches the data centre.

**Story:** Two housing societies next to each other.
- **Peering:** break the wall between them. Everyone can walk anywhere. Simple, but now you share everything, and two houses with the same number cause confusion.
- **Transit Gateway:** build a central road that many societies connect to.
- **PrivateLink:** a single service window in the wall. Society B can buy milk from A's dairy through the window, but cannot walk into A.
- **VPN:** a private tunnel from the society to the office in another city.

**Why an FDE needs it:**
- A customer's security team often says "no data over the public internet". You must offer a private path between your product and their VPC or data centre, and explain the choice in their security review.
- The basics of VPCs, subnets and security groups are in [Networking: VPC, subnets, NAT and firewalls](cloud.md#networking-vpc-subnets-nat-and-firewalls). This section is about connecting two parties.

**How it works:**

| | VPC peering | Transit Gateway | AWS PrivateLink | Site-to-site VPN |
|---|---|---|---|---|
| Connects | Two VPCs | Many VPCs and VPNs (hub) | One service to consumers | A VPC and an on-prem network |
| What is reachable | The whole other VPC (limited by security groups and routes) | Whatever routes allow | Only that one service | Whatever routes allow |
| Direction | Both ways | Both ways | One way: consumer to provider | Both ways |
| Overlapping IP ranges | Not allowed | Not allowed between attached networks | Fine | Not allowed |
| Transitive | No | Yes | Not applicable | Through TGW, yes |
| Good for | Two VPCs you both trust | 10+ VPCs, central routing | SaaS to many customers | Data centre links (Direct Connect for high bandwidth) |

- **PrivateLink, in words:**
  - The **provider** (you) puts the service behind a Network Load Balancer and creates a **VPC endpoint service**. You can require **acceptance** of each connection and allow only listed AWS accounts.
  - The **consumer** (the customer) creates an **interface VPC endpoint** in their subnets. It appears as private IPs (network interfaces) in their VPC, with a private DNS name.
  - Traffic stays on the AWS network. The customer does not route to your VPC, and IP overlap does not matter. That is why most SaaS vendors offer it.
- **Same idea on other clouds:**
  - **Azure Private Link:** the provider creates a Private Link service behind a Standard Load Balancer; the consumer creates a **private endpoint**.
  - **GCP Private Service Connect:** the producer publishes a **service attachment**; the consumer creates a PSC **endpoint** in its VPC, in the same region.
- Interface endpoints are also how you reach cloud services (S3, Secrets Manager, Bedrock) privately from a VPC with no internet route. S3 and DynamoDB also have a free **gateway endpoint** that works through the route table.

**Diagram:**

```mermaid
flowchart LR
    subgraph Customer["Customer VPC 10.0.0.0/16"]
      APP["Customer app"] --> EP["Interface VPC endpoint: private IPs"]
    end
    subgraph Vendor["Your VPC 10.0.0.0/16, same range is fine"]
      NLB["Network Load Balancer"] --> SVC["Your service"]
      ES["VPC endpoint service, acceptance required"] --- NLB
    end
    EP -->|"AWS PrivateLink, one way"| ES
    subgraph DC["Customer data centre"]
      ERP["Legacy ERP"]
    end
    ERP <-->|"site-to-site VPN or Direct Connect"| TGW["Transit Gateway"]
    TGW <--> Customer
```

**Worked example:** the provider and consumer sides in Terraform (AWS provider 5.x).

```hcl
# Provider side (your account): expose the service behind an NLB
resource "aws_vpc_endpoint_service" "api" {
  acceptance_required        = true
  network_load_balancer_arns = [aws_lb.api.arn]
  allowed_principals         = ["arn:aws:iam::111122223333:root"]   # MedLine's account only
}

# Consumer side (customer's account): an interface endpoint in private subnets
resource "aws_vpc_endpoint" "vendor_api" {
  vpc_id              = var.vpc_id
  service_name        = var.vendor_endpoint_service_name   # com.amazonaws.vpce.<region>.vpce-svc-...
  vpc_endpoint_type   = "Interface"
  subnet_ids          = var.private_subnet_ids
  security_group_ids  = [aws_security_group.vendor_endpoint.id]
  private_dns_enabled = false   # true only after the provider verifies a private DNS name
}
```

**Common mistakes:**
- Proposing VPC peering to a customer whose IP range overlaps yours (very common: everyone uses `10.0.0.0/16`).
- Peering when you only need one service. Peering opens routes to the whole VPC, and their security team will say no.
- Forgetting that PrivateLink is one way. If your service must call back into the customer, you need a second endpoint in the other direction.
- Endpoints in one availability zone only.

**Practice task:** In two AWS accounts (or two VPCs with the same CIDR in one account), expose a "hello" service through an endpoint service and reach it from the other VPC through an interface endpoint.
**Done when:** the call works with overlapping CIDRs, the consumer cannot reach any other IP in the provider VPC, and an account not in `allowed_principals` cannot connect.

**Learn more:** [AWS PrivateLink concepts](https://docs.aws.amazon.com/vpc/latest/privatelink/concepts.html), [GCP Private Service Connect](https://cloud.google.com/vpc/docs/private-service-connect), [Azure Private Link](https://learn.microsoft.com/en-us/azure/private-link/private-link-overview).

**Say this in the interview:**

> "If the customer needs to reach one service of ours privately, I offer PrivateLink: we put the service behind an NLB as an endpoint service with acceptance required and an allow-list of their account, and they create an interface endpoint in their subnets. It is one way, exposes only that service, and works even if our IP ranges overlap. Peering opens the whole network and fails on overlap, so I use it only between VPCs we both own. Transit Gateway is for many VPCs, and a VPN or Direct Connect is for their data centre. On Azure the same idea is Private Link with a private endpoint, and on GCP it is Private Service Connect."

**They may ask next:**
- **The customer's IP range overlaps yours. Options?** PrivateLink, or NAT in between. Peering and Transit Gateway will not work.
- **How does your SaaS call back into the customer?** A second PrivateLink in the other direction, which the customer exposes, or an agent in their VPC that makes outbound calls to us.

---

## Secrets and keys

**In one line:** Keep passwords, tokens and keys in a vault, encrypt data with keys held in a KMS using envelope encryption, rotate everything, and let customers bring their own key when they ask.

**Story:** A bank locker.
- Your jewellery is in the locker (data). The locker has its own small key (a data key).
- The bank keeps the master key in its strong room (KMS). The small key is useless without the master.
- **BYOK:** the customer brings their own master key and can take it back. Then even the bank cannot open the locker.
- You change the small keys every year (rotation), and you never write the code on a sticky note (a secret in Git).

**Why an FDE needs it:**
- Every integration has credentials: a Salesforce private key, a SAP password, a SCIM token per tenant, an LLM API key. Security reviews ask where each one lives and how it rotates.
- Banks and hospitals often ask for **customer-managed keys**: they control the key that protects their data in your product, and can revoke it.
- The basics are in [Secrets and encryption keys](cloud.md#secrets-and-encryption-keys) and [Passwords and secrets](spring-ecosystem.md#passwords-and-secrets).

**How it works:**
- **Vault:** AWS Secrets Manager, GCP Secret Manager, Azure Key Vault, or HashiCorp Vault (common on-prem). The app reads secrets with its workload identity at startup or on demand. Vault can also issue **dynamic secrets**: a DB user created for one hour, then removed.
- **KMS:** holds master keys in hardware security modules. You never see the master key; you ask KMS to encrypt or decrypt small things.
- **Envelope encryption:**
  1. Ask KMS for a data key. You get it in plain form and wrapped (encrypted by the master key).
  2. Encrypt the data with the plain data key (AES-256-GCM), then forget the plain key.
  3. Store the wrapped key next to the data.
  4. To read, send the wrapped key to KMS, get the plain key back, decrypt.
  - Why: big data never goes to KMS, KMS calls stay few, and rotating or revoking the master key controls all data keys.
- **Encryption context:** extra key-value pairs (like `tenant=medline`) bound to the encryption. Decrypt fails if the context does not match, and the context is written to the audit log.
- **Rotation:** automatic for KMS master keys once you turn it on (yearly by default for keys you create; old versions are kept to decrypt old data). For passwords and API keys, rotate with **two valid credentials** at once: add new, deploy, remove old.
- **BYOK / customer-managed keys (CMK):** the customer creates the key in *their* KMS and grants your service role permission to use it. If they remove the grant, their data in your product cannot be decrypted (a "kill switch"). Design for it: clear errors, and a runbook for "key revoked".

**Diagram:**

```mermaid
sequenceDiagram
    participant App
    participant KMS as Customer KMS key, BYOK
    participant Store as Object store
    App->>KMS: GenerateDataKey with context tenant=medline
    KMS-->>App: plain data key and wrapped data key
    App->>App: AES-GCM encrypt document, drop plain key
    App->>Store: save ciphertext, nonce, wrapped key
    Note over App,Store: later, to read
    App->>KMS: Decrypt wrapped key with same context
    KMS-->>App: plain data key, if the customer still allows it
    App->>App: decrypt document
```

**Worked example:** envelope encryption with AWS KMS in Python (needs `boto3` and `cryptography`; not run here because it needs a real AWS account).

```python
import os
import boto3
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

kms = boto3.client("kms", region_name="ap-south-1")
KEY_ID = "arn:aws:kms:ap-south-1:111122223333:alias/medline-app-data"   # the customer's key

def encrypt(plaintext: bytes, tenant: str) -> dict:
    ctx = {"tenant": tenant}
    dk = kms.generate_data_key(KeyId=KEY_ID, KeySpec="AES_256", EncryptionContext=ctx)
    nonce = os.urandom(12)
    ciphertext = AESGCM(dk["Plaintext"]).encrypt(nonce, plaintext, tenant.encode())
    return {"wrapped_key": dk["CiphertextBlob"], "nonce": nonce, "ciphertext": ciphertext}

def decrypt(blob: dict, tenant: str) -> bytes:
    plain_key = kms.decrypt(CiphertextBlob=blob["wrapped_key"],
                            EncryptionContext={"tenant": tenant})["Plaintext"]
    return AESGCM(plain_key).decrypt(blob["nonce"], blob["ciphertext"], tenant.encode())
```

In production, use the AWS Encryption SDK, which does the same with safer defaults and caches data keys.

**Common mistakes:**
- One shared secret for all tenants (one SCIM token, one webhook secret).
- Secrets in environment variables printed by a debug endpoint or a crash dump.
- Rotation that needs downtime because the app reads the secret only once at startup.
- BYOK promised without testing what happens when the customer revokes the key.

**Good and bad:**

| Good | Bad |
|---|---|
| Per-tenant secrets in a vault, read with workload identity | `application.yml` with passwords in Git |
| Envelope encryption with an encryption context per tenant | Sending whole files to KMS |
| Two-key rotation, no downtime | "We will rotate when someone leaves" |

**Practice task:** Store a DB password in a secrets manager (or a local HashiCorp Vault dev server). Make a Spring Boot app read it, rotate it, and keep serving requests during the rotation.
**Done when:** the password is not in Git, env dumps or logs, the rotation causes zero failed requests, and the old password stops working afterwards.

**Learn more:** [AWS KMS concepts](https://docs.aws.amazon.com/kms/latest/developerguide/concepts.html), [HashiCorp Vault documentation](https://developer.hashicorp.com/vault/docs).

**Say this in the interview:**

> "Credentials live in a vault, per tenant, read with the workload's identity, and rotated with two valid versions so there is no downtime. Data is encrypted with envelope encryption: KMS holds the master key, each object gets a data key, and we store only the wrapped key, with the tenant as encryption context. For customers who ask, I support customer-managed keys in their own KMS, and we test the revoke path so a revoked key gives a clean, explained failure."

**They may ask next:**
- **Why envelope encryption, not KMS for everything?** KMS has size limits and per-call latency and cost. Envelope encryption sends only small keys to KMS, and revoking the master key still locks all data.
- **What does BYOK not protect against?** A compromised app that already holds a plain data key in memory. It controls access at rest, not a live breach.

---

## Terraform basics

**In one line:** Terraform describes infrastructure as code, compares it with what exists, and creates or changes only the difference; for FDEs it is how you deploy the same stack into many customer accounts the same way.

**Story:** A standard shop fit-out.
- A chain of tea shops has one drawing for every new shop: counter here, stove there, sign outside.
- For a new location, they change only the address and the size, and the same crew builds it.
- The office keeps a register of what was built at each shop (the state), and only one crew can work on a shop at a time (the lock).

**Why an FDE needs it:**
- You deploy into 5 or 50 customer VPCs. By hand, each one drifts. With a Terraform module, each one is the same, reviewed, and repeatable.
- Customers' platform teams often require Terraform (or OpenTofu) for anything in their account, and review your plan before apply.
- The general lesson is in [Infrastructure as code with Terraform](cloud.md#infrastructure-as-code-with-terraform). Here: state, modules, and a module for a customer VPC.

**How it works:**
- **Plan and apply:** `terraform plan` shows exactly what will be created, changed or destroyed. `terraform apply` does it. The customer reviews the plan.
- **State:** a file that maps your code to real resource IDs. It can contain secrets. Never commit it.
- **Remote state and locking:** store state in S3, GCS or Azure Blob, with locking so two applies cannot run at once. The S3 backend can lock with a lock file in S3 (`use_lockfile = true`), without a DynamoDB table. Terraform 1.10 added this, and 1.11 made it generally available and deprecated DynamoDB locking.
- **Modules:** a folder of `.tf` files with inputs (`variables`) and outputs. One module "our service in a customer VPC", used once per customer.
- **Workspaces vs separate state:**

| | Workspaces | Separate state per customer or environment |
|---|---|---|
| How | One backend, `terraform workspace select medline` | A separate folder or backend key per customer |
| Good for | Short-lived copies of the same thing | Production, different accounts, different approvers |
| Risk | Easy to apply to the wrong workspace | More folders, but clear blast radius |

  For customer deployments, use **separate state per customer**, usually in the customer's account, with their credentials.
- **Drift:** someone clicks in the console. `terraform plan` shows the drift. Agree with the customer: no console changes to our resources.
- **Import:** for things that already exist (their VPC), do not import them; read them with `data` sources or variables.

**Diagram:**

```mermaid
flowchart LR
    M["Module: customer-vpc-service"] --> R1["medline/main.tf"]
    M --> R2["northwind/main.tf"]
    R1 --> P1["plan reviewed by MedLine platform team"]
    P1 --> A1["apply in MedLine AWS account"]
    A1 <--> S1["State in MedLine S3 bucket, lock file"]
    R2 --> P2["plan reviewed by Northwind"]
    P2 --> A2["apply in Northwind AWS account"]
    A2 <--> S2["State in Northwind S3 bucket"]
```

**Worked example:** a module that deploys a containerized service into an existing customer VPC on AWS: an internal Network Load Balancer, ECS Fargate in private subnets, a customer-scoped KMS key and secret. Written for Terraform 1.11+ and AWS provider `~> 5.0`. (Terraform is not installed on the machine used to write this page, so `terraform validate` was not run; check it before use.)

```hcl
# modules/customer-vpc-service/variables.tf
variable "name"               { type = string }
variable "vpc_id"             { type = string }
variable "private_subnet_ids" { type = list(string) }
variable "allowed_cidrs"      { type = list(string) }   # customer networks that may call us
variable "image"              { type = string }         # from the customer's mirror registry
variable "container_port" {
  type    = number
  default = 8080
}
variable "desired_count" {
  type    = number
  default = 2
}
variable "tags" {
  type    = map(string)
  default = {}
}
```

```hcl
# modules/customer-vpc-service/main.tf
data "aws_region" "current" {}

resource "aws_kms_key" "this" {
  description             = "${var.name} data key"
  enable_key_rotation     = true
  deletion_window_in_days = 30
  tags                    = var.tags
}

resource "aws_secretsmanager_secret" "app" {
  name       = "${var.name}/app"
  kms_key_id = aws_kms_key.this.arn
  tags       = var.tags
}

resource "aws_cloudwatch_log_group" "app" {
  name              = "/ecs/${var.name}"
  retention_in_days = 30
  tags              = var.tags
}

# Security groups: callers -> NLB -> tasks
resource "aws_security_group" "nlb" {
  name   = "${var.name}-nlb"
  vpc_id = var.vpc_id
  tags   = var.tags
}

resource "aws_vpc_security_group_ingress_rule" "nlb_in" {
  for_each          = toset(var.allowed_cidrs)
  security_group_id = aws_security_group.nlb.id
  cidr_ipv4         = each.value
  ip_protocol       = "tcp"
  from_port         = 443
  to_port           = 443
}

resource "aws_vpc_security_group_egress_rule" "nlb_to_tasks" {
  security_group_id            = aws_security_group.nlb.id
  referenced_security_group_id = aws_security_group.task.id
  ip_protocol                  = "tcp"
  from_port                    = var.container_port
  to_port                      = var.container_port
}

resource "aws_security_group" "task" {
  name   = "${var.name}-task"
  vpc_id = var.vpc_id
  tags   = var.tags
}

resource "aws_vpc_security_group_ingress_rule" "task_from_nlb" {
  security_group_id            = aws_security_group.task.id
  referenced_security_group_id = aws_security_group.nlb.id
  ip_protocol                  = "tcp"
  from_port                    = var.container_port
  to_port                      = var.container_port
}

resource "aws_vpc_security_group_egress_rule" "task_out" {
  security_group_id = aws_security_group.task.id
  cidr_ipv4         = "0.0.0.0/0"   # tighten to VPC endpoints if the customer requires
  ip_protocol       = "-1"
}

# Internal NLB
resource "aws_lb" "this" {
  name               = substr("${var.name}-nlb", 0, 32)
  internal           = true
  load_balancer_type = "network"
  subnets            = var.private_subnet_ids
  security_groups    = [aws_security_group.nlb.id]
  tags               = var.tags
}

resource "aws_lb_target_group" "this" {
  name        = substr("${var.name}-tg", 0, 32)
  port        = var.container_port
  protocol    = "TCP"
  target_type = "ip"
  vpc_id      = var.vpc_id

  health_check {
    protocol = "HTTPS"   # the app serves TLS itself on container_port
    path     = "/actuator/health/readiness"
  }
}

resource "aws_lb_listener" "this" {
  load_balancer_arn = aws_lb.this.arn
  port              = 443
  protocol          = "TCP"   # TLS ends in the app; use protocol "TLS" with a certificate to end it here

  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.this.arn
  }
}

# IAM: the execution role pulls the image, writes logs, reads the secret
data "aws_iam_policy_document" "ecs_assume" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["ecs-tasks.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "execution" {
  name               = "${var.name}-execution"
  assume_role_policy = data.aws_iam_policy_document.ecs_assume.json
  tags               = var.tags
}

resource "aws_iam_role_policy_attachment" "execution" {
  role       = aws_iam_role.execution.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
}

data "aws_iam_policy_document" "read_secret" {
  statement {
    actions   = ["secretsmanager:GetSecretValue"]
    resources = [aws_secretsmanager_secret.app.arn]
  }
  statement {
    actions   = ["kms:Decrypt"]
    resources = [aws_kms_key.this.arn]
  }
}

resource "aws_iam_role_policy" "read_secret" {
  name   = "read-app-secret"
  role   = aws_iam_role.execution.id
  policy = data.aws_iam_policy_document.read_secret.json
}

# ECS Fargate service in private subnets
resource "aws_ecs_cluster" "this" {
  name = var.name
  setting {
    name  = "containerInsights"
    value = "enabled"
  }
  tags = var.tags
}

resource "aws_ecs_task_definition" "this" {
  family                   = var.name
  requires_compatibilities = ["FARGATE"]
  network_mode             = "awsvpc"
  cpu                      = "1024"
  memory                   = "2048"
  execution_role_arn       = aws_iam_role.execution.arn

  container_definitions = jsonencode([{
    name         = "app"
    image        = var.image
    essential    = true
    portMappings = [{ containerPort = var.container_port, protocol = "tcp" }]
    secrets      = [{ name = "APP_SECRET_JSON", valueFrom = aws_secretsmanager_secret.app.arn }]
    logConfiguration = {
      logDriver = "awslogs"
      options = {
        "awslogs-group"         = aws_cloudwatch_log_group.app.name
        "awslogs-region"        = data.aws_region.current.name
        "awslogs-stream-prefix" = "app"
      }
    }
  }])
  tags = var.tags
}

resource "aws_ecs_service" "this" {
  name            = var.name
  cluster         = aws_ecs_cluster.this.id
  task_definition = aws_ecs_task_definition.this.arn
  desired_count   = var.desired_count
  launch_type     = "FARGATE"

  network_configuration {
    subnets          = var.private_subnet_ids
    security_groups  = [aws_security_group.task.id]
    assign_public_ip = false
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.this.arn
    container_name   = "app"
    container_port   = var.container_port
  }

  depends_on = [aws_lb_listener.this]
  tags       = var.tags
}
```

```hcl
# modules/customer-vpc-service/outputs.tf
output "internal_dns_name" { value = aws_lb.this.dns_name }
output "kms_key_arn"       { value = aws_kms_key.this.arn }
output "secret_arn"        { value = aws_secretsmanager_secret.app.arn }
```

```hcl
# customers/medline/main.tf - one folder and one state per customer
terraform {
  required_version = ">= 1.11"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
  backend "s3" {
    bucket       = "medline-vendor-tfstate"   # in the customer's account
    key          = "discharge-ai/prod.tfstate"
    region       = "ap-south-1"
    encrypt      = true
    use_lockfile = true
  }
}

provider "aws" {
  region = "ap-south-1"
  assume_role {
    role_arn = "arn:aws:iam::111122223333:role/VendorDeployRole"   # the customer grants this
  }
  default_tags {
    tags = { vendor = "example-ai", customer = "medline", managed_by = "terraform" }
  }
}

module "discharge_ai" {
  source             = "../../modules/customer-vpc-service"
  name               = "discharge-ai"
  vpc_id             = "vpc-0abc1234def567890"
  private_subnet_ids = ["subnet-0aaa1111bbbb2222c", "subnet-0ddd3333eeee4444f"]
  allowed_cidrs      = ["10.20.0.0/16"]
  image              = "111122223333.dkr.ecr.ap-south-1.amazonaws.com/mirror/discharge-ai:2026.12.1"
}
```

**Common mistakes:**
- One state file for all customers. One bad apply can touch everyone.
- State in your account for resources in theirs, so they cannot audit or take over.
- Using workspaces for different customers, then applying to the wrong one.
- Long-lived admin keys on a laptop instead of an assumed role granted by the customer.
- Not pinning provider versions, so a new major version changes behaviour (AWS provider 6.x is out; move to it on purpose, not by accident).

**Practice task:** Copy the module above. Run `terraform init`, `terraform validate` and `terraform plan` against a sandbox account with a test VPC. Add a second customer folder with different inputs.
**Done when:** `validate` passes, both customer folders have separate state, a second `plan` right after `apply` shows "No changes", and a console change to the security group shows up as drift.

**Learn more:** [Terraform state](https://developer.hashicorp.com/terraform/language/state), [S3 backend](https://developer.hashicorp.com/terraform/language/backend/s3), [Terraform AWS provider docs](https://registry.terraform.io/providers/hashicorp/aws/latest/docs).

**Say this in the interview:**

> "I package the deployment as a Terraform module with clear inputs: VPC, private subnets, allowed CIDRs and an image from their mirror. Each customer has its own folder and its own remote state, usually in their account, with locking. The customer's platform team reviews the plan, and we apply through a role they grant us, not with long-lived keys. I pin provider versions, avoid workspaces for separate customers, and treat a non-empty plan after apply as drift to fix."

**They may ask next:**
- **What is in the state file and why protect it?** Resource IDs, attributes and sometimes secrets. Encrypt it, restrict access, never commit it.
- **How do you handle a resource that already exists?** Read it with a data source or pass its ID as a variable; use `import` blocks only if we will own it from now on.

---

## Security and compliance: SOC 2, HIPAA, GDPR, data residency

**In one line:** Compliance frameworks are rules and audits that prove you protect data; an FDE must know what each one asks of the system so the design passes the customer's security review.

**Story:** A restaurant kitchen.
- **SOC 2** is the food safety inspector who checks your kitchen rules and then comes back for months to see if you really follow them.
- **HIPAA** is the extra rule set when you cook for a hospital: special handling, signed agreements, only the food each patient needs.
- **GDPR** is the rule that every guest owns their recipe card: you need a reason to keep it, and you must show it or throw it away when they ask.
- **Data residency** is "the food must be cooked in this city".

**Why an FDE needs it:**
- Enterprise deals go through a security review: a questionnaire, your SOC 2 report, sometimes a pen test. Your architecture choices decide the answers.
- Healthcare and EU customers bring HIPAA and GDPR. Government brings FedRAMP.
- **Engineering guidance, not legal advice.** You design controls; the customer's and your company's legal and compliance teams decide what the law requires.

**How it works:**

| Framework | What it is | What it asks of engineering |
|---|---|---|
| SOC 2 | An audit report (AICPA) on your controls, against the Trust Services Criteria: security (always), and optionally availability, processing integrity, confidentiality, privacy | Access control and reviews, change management, logging, encryption, incident response, vendor management, backups |
| SOC 2 Type I vs Type II | Type I: controls are designed well at one point in time. Type II: controls worked over a period, often 6 to 12 months | Type II needs evidence over time: tickets, logs, access reviews. Enterprises usually want Type II |
| HIPAA (US) | Rules for protected health information (PHI) at "covered entities" (hospitals, insurers) and their "business associates" (vendors like you) | A signed **BAA** before you touch PHI; the **minimum necessary** standard; access controls, audit logs, encryption, breach notification |
| GDPR (EU) | Law for personal data of people in the EU | A **lawful basis** for each use (consent, contract, legal obligation, vital interests, public task, legitimate interests); a **DPA** (Article 28 contract) with processors; data subject rights; rules for transfers out of the EU |
| Data residency | Contract or law says where data is stored and processed | Region-pinned storage, compute, backups, logs and LLM calls |
| FedRAMP (US) | US government authorization for cloud services used by federal agencies | A separate, heavily controlled environment, usually US-only staff; plan for months, not weeks |

- **GDPR data subject rights:** access, correction, deletion ("right to be forgotten"), restriction, portability and objection, plus the right not to be subject to a decision made only by automated means when it has legal or similarly big effects (Article 22, important for AI features). Most requests must be answered within one month. Engineering needs: find all of a person's data by ID, export it, delete it (including from search indexes, caches and vector stores), and log that you did.
- **GDPR transfers:** sending EU personal data to another country needs a legal mechanism, such as an adequacy decision (the EU-US Data Privacy Framework for certified US companies) or Standard Contractual Clauses.
- **Data residency covers more than the database:** backups, logs, support tooling, analytics, LLM calls, and engineers' access from other countries.
- **Controls that satisfy most frameworks at once:** SSO with MFA, least privilege and quarterly access reviews, encryption in transit and at rest, audit logs, change management through PRs, vulnerability scanning, incident response plan, backups with restore tests. See [Security checklist for production](production-ready.md#security-checklist-for-production).

**Diagram:**

```mermaid
flowchart TD
    Q["Customer security review"] --> S2["SOC 2 Type II report"]
    Q --> H["HIPAA: BAA signed?"]
    Q --> G["GDPR: DPA, region, transfers"]
    Q --> R["Residency: where is every copy?"]
    S2 --> C["Shared controls: SSO and MFA, least privilege, encryption, audit logs, change management, backups"]
    H --> C
    G --> C
    R --> C
    C --> E["Evidence: tickets, logs, access reviews, restore tests"]
```

**Worked example:** a data-flow and residency table you attach to a design doc for a customer in Germany.

```text
Data: patient discharge notes (PHI under HIPAA for the US branch; health data under GDPR Art. 9 for the EU branch)

Copy / flow                     Region         Encrypted          Retention   Who can access
Source notes (customer DB)      eu-central-1   yes, customer CMK  customer    customer staff
Our processing queue            eu-central-1   yes, KMS           24 h        service role only
Vector index                    eu-central-1   yes, KMS           until note deleted  service role
LLM calls                       eu region model endpoint, zero retention agreed   none   n/a
Application logs                eu-central-1   yes                30 days     on-call (EU-based)
Backups                         eu-central-1 + eu-west-1 (EU only)  yes      35 days    backup role
Support bundles                 stay with customer unless they send them   n/a  named engineers
Deletion request path: DELETE /patients/{id} -> notes, embeddings, cache, logs scrubbed by id within 30 days
```

**Common mistakes:**
- Saying "we are HIPAA certified". There is no official HIPAA certification; you have controls, a BAA and maybe a third-party assessment.
- Pinning the database to the EU but sending logs or LLM calls to the US.
- Deleting a user from the main DB but not from backups policy, vector stores or analytics.
- Collecting all fields "just in case", which breaks minimum necessary and data minimisation.

**Practice task:** For an app you know, draw every place personal data goes (DB, logs, cache, search, backups, third parties, LLMs). Mark the region and retention of each.
**Done when:** you can answer "where is this person's data and how do we delete it?" for every box, and you found at least one copy nobody had listed.

**Learn more:** [AICPA SOC 2](https://www.aicpa-cima.com/topic/audit-assurance/audit-and-assurance-greater-than-soc-2), [HHS: HIPAA minimum necessary requirement](https://www.hhs.gov/hipaa/for-professionals/privacy/guidance/minimum-necessary-requirement/index.html), [GDPR full text (EUR-Lex)](https://eur-lex.europa.eu/eli/reg/2016/679/oj).

**Say this in the interview:**

> "I treat compliance as design input, not paperwork at the end. SOC 2 Type II means our controls must work over time, so access reviews, change management and logs must produce evidence. For PHI we need a BAA first and we follow minimum necessary. For GDPR we need a lawful basis, a DPA, a way to find and delete a person's data everywhere, and a legal mechanism for any transfer out of the EU. For residency I list every copy of the data, including logs, backups and LLM calls. And I am clear that legal decides what the law requires; I make the system able to do it."

**They may ask next:**
- **SOC 2 Type I or Type II?** Type I checks the design at one date. Type II checks that controls worked over months. Enterprises usually ask for Type II.
- **How do you delete someone from backups?** Usually you do not edit backups. You let them expire on a short retention, and re-apply deletions if a backup is ever restored. Some teams use crypto-shredding: delete that person's key.

---

## PII and LLMs

**In one line:** Before personal data reaches an LLM, remove or replace what the model does not need, use a provider and region the customer approved, make sure prompts are not kept, and keep PII out of your logs.

**Story:** Sending a letter through a translator.
- You need a letter translated, but it has your bank account and Aadhaar number in it.
- You black out the numbers before handing it over, and write "[ACCOUNT 1]" instead.
- You choose a translator in your own city who signs a paper promising to keep no copies.
- When the translation comes back, you write the real numbers in again yourself.

**Why an FDE needs it:**
- Most enterprise AI features read tickets, emails, contracts or medical notes. They are full of names, phone numbers and IDs.
- The roadmap.sh data privacy node says it directly: for AI systems, compliance includes what is sent to third-party model APIs, what is stored and for how long.
- Security also covers new attacks: prompt injection and data leaking through model outputs. See [Guardrails and safety](ai-llm-basics.md#guardrails-and-safety).

**How it works:**
- **Minimise first.** Send only the fields the task needs. A summary of a support ticket rarely needs the customer's phone number.
- **Redact or pseudonymise before the prompt:**
  - Detect PII with patterns (emails, phone numbers, PAN, Aadhaar, card numbers) plus an NER model for names and addresses. Microsoft Presidio is a common open-source tool for this.
  - Replace each value with a placeholder like `<EMAIL_1>`. Keep the mapping on your side, and put real values back into the answer only if the user may see them.
  - Regex finds formats, not meaning. Names need NER, and NER misses some too. Treat redaction as risk reduction, not a guarantee.
- **Zero data retention (ZDR):** major LLM providers offer arrangements where prompts and outputs are not stored after the response, for eligible customers and endpoints, usually by agreement. Get it in writing, and check which features are excluded (some tools and features need storage).
- **Region-pinned models:** use a model endpoint in the required region (for example through your cloud's AI service in an EU region), or a model running in the customer's VPC. Check where the provider processes data, not only where the endpoint lives.
- **For PHI:** a BAA with the model provider, or a self-hosted model. No BAA, no PHI.
- **Logging without PII:**
  - Log IDs, sizes, token counts, latency and model version, not prompt text.
  - If prompts must be kept for evals or debugging, store them redacted, encrypted, with short retention and access logs.
  - Scrub PII in the log pipeline as a second net.
- **Output side:** the model can repeat PII from its context or from retrieved documents. Filter outputs, and enforce document permissions at retrieval time. See [PII in RAG](ai-rag.md#pii-personal-data).

**Diagram:**

```mermaid
flowchart LR
    IN["Ticket with PII"] --> MIN["Keep only needed fields"]
    MIN --> RED["Redact: regex plus NER, placeholders"]
    RED --> VAULT["Mapping kept on our side"]
    RED --> GW["LLM gateway: approved model, region, ZDR"]
    GW --> OUT["Answer with placeholders"]
    OUT --> FIL["Output filter"]
    FIL --> RES["Restore values the user may see"]
    VAULT --> RES
    GW --> LOG["Logs: ids, tokens, latency, no text"]
```

**Worked example:** pattern-based redaction with a placeholder map (Python standard library, tested).

```python
# redact.py - replace PII with placeholders before text goes to an LLM
import re

PATTERNS = [   # order matters: longer, more specific patterns first
    ("EMAIL",   re.compile(r"[\w.+-]+@[\w-]+\.[\w.-]+")),
    ("PAN",     re.compile(r"\b[A-Z]{5}[0-9]{4}[A-Z]\b")),          # Indian PAN card
    ("AADHAAR", re.compile(r"\b[2-9][0-9]{3}\s?[0-9]{4}\s?[0-9]{4}\b")),
    ("PHONE",   re.compile(r"(?<!\d)(?:\+91[\s-]?)?[6-9][0-9]{4}\s?[0-9]{5}(?!\d)")),
]

def redact(text: str) -> tuple[str, dict[str, str]]:
    vault: dict[str, str] = {}          # placeholder -> real value; stays on our side
    for label, pattern in PATTERNS:
        def swap(m, label=label):
            key = f"<{label}_{len(vault) + 1}>"
            vault[key] = m.group(0)
            return key
        text = pattern.sub(swap, text)
    return text, vault

def restore(text: str, vault: dict[str, str]) -> str:
    for key, value in vault.items():
        text = text.replace(key, value)
    return text

ticket = ("Customer Priya Nair (priya.nair@example.com, +91 98765 43210) says "
          "PAN ABCDE1234F was rejected. Aadhaar 2345 6789 0123.")
safe, vault = redact(ticket)
print("TO LLM :", safe)
llm_answer = "Reply sent to <EMAIL_1> about PAN <PAN_2>."
print("TO USER:", restore(llm_answer, vault))
```

Output:

```text
TO LLM : Customer Priya Nair (<EMAIL_1>, <PHONE_4>) says PAN <PAN_2> was rejected. Aadhaar <AADHAAR_3>.
TO USER: Reply sent to priya.nair@example.com about PAN ABCDE1234F.
```

Look at what it missed: the name "Priya Nair". Patterns cannot find names. That is why real systems add an NER step (Presidio or a small local model) and still treat redaction as one layer, not the only one.

**Common mistakes:**
- Logging full prompts and responses "for debugging" in a tool with 1-year retention.
- Thinking the vendor's region choice covers everything, while embeddings or evals go to another region.
- Redacting the prompt but sending the raw document to a vector database hosted elsewhere.
- No BAA with the model provider, but PHI in the prompts.

**Good and bad:**

| Good | Bad |
|---|---|
| Minimise, redact, then call an approved model in-region with ZDR | Paste the whole ticket into a public chat API |
| Logs with IDs and token counts | Logs with prompt text and customer emails |
| PHI only with a BAA or a self-hosted model | "The API is encrypted, so it is fine" |

**Practice task:** Extend `redact.py` with a name detector (Presidio, or a simple list of names for the test). Add a test set of 30 fake tickets and measure how many PII values leak.
**Done when:** you report a leak rate, every leaked case is understood, and the logger in your app writes no ticket text at all.

**Learn more:** [Microsoft Presidio](https://microsoft.github.io/presidio/), [Guardrails and safety](ai-llm-basics.md#guardrails-and-safety), [LLM gateway design](ai-llm-basics.md#llm-gateway-system-design).

**Say this in the interview:**

> "I send the model only what the task needs. Before the call I redact with patterns plus an NER model and replace values with placeholders I keep on our side. Calls go through a gateway that only allows approved models, in the customer's region, under a zero-data-retention agreement, and for PHI only with a BAA or a model in their VPC. Logs carry IDs, token counts and latency, never the text. I also filter outputs, because the model can repeat PII from retrieved documents."

**They may ask next:**
- **Redaction breaks the answer quality. What now?** Keep consistent placeholders so the model can still reason ("<PERSON_1> called <PERSON_2>"), or move to a self-hosted model in the customer's VPC where the raw text is allowed.
- **How do you keep prompts for evals without PII?** Store redacted versions, encrypted, with short retention, and build eval sets from synthetic or approved data.

---

## AI governance and audit logs

**In one line:** AI governance is the set of rules and records that show which AI systems a company runs, who approved them, what they did, and where a human stayed in control.

**Story:** A hospital pharmacy.
- Every medicine on the shelf is in a register: what it is, who approved it, its batch.
- A doctor prescribes; the pharmacist checks before giving it. Some medicines need two signatures.
- Every dose given is written down, and the register cannot be quietly changed.
- If a patient reacts badly, the hospital can trace exactly what was given, by whom, and why.

**Why an FDE needs it:**
- Enterprise customers have AI risk committees. Before your agent goes live, they ask: which model, what data, who approves changes, what is logged, how a human can override it.
- Regulation is growing. The **EU AI Act** entered into force on 1 August 2024. Bans on some practices apply from February 2025 and rules for general-purpose AI models from August 2025. A 2026 amendment, the Digital Omnibus on AI (Regulation (EU) 2026/1744, published 24 July 2026, in force since 27 July 2026), moved most high-risk system obligations (Annex III) to 2 December 2027 and, for AI inside regulated products (Annex I), to 2 August 2028. Most transparency duties did not move. Check the current dates before you advise a customer.

**How it works:**
- **Model inventory:** a list of every AI system: model and version, provider, use case, data it touches, risk level, owner, and evals. The same idea as an SBOM, for models.
- **Approvals:** a change to the model, the prompt, the tools or the data source is a change like code. It goes through review and has a named approver. High-risk changes need the customer's sign-off.
- **Audit logs:** for each AI action, record who or what acted, the model and prompt version, references to inputs and outputs (not raw PII), the decision, and any human review. Make the log append-only and tamper-evident (hash chain, or WORM storage like S3 Object Lock).
- **Human in the loop:** start with the smallest unit of autonomy. The AI suggests, a human decides. Widen autonomy only when evals and real-world review show it is safe. See [Limits and human in the loop](ai-llm-basics.md#limits-and-human-in-the-loop).
- **Monitoring:** quality evals on live samples, drift, bias checks where it matters, cost, and incident reporting. See [Evaluating LLM features](ai-llm-basics.md#evaluating-llm-features-evals).
- **Frameworks customers use:** the NIST AI Risk Management Framework and ISO/IEC 42001 (AI management systems) are common reference points.

**Diagram:**

```mermaid
flowchart LR
    REQ["New AI use case"] --> INV["Add to model inventory: risk level, owner"]
    INV --> EV["Evals and red-team tests"]
    EV --> AP{"Approved by risk owner?"}
    AP -->|"no"| FIX["Fix and re-test"]
    FIX --> EV
    AP -->|"yes"| RUN["Run: AI suggests, human decides"]
    RUN --> LOG["Append-only audit log"]
    LOG --> MON["Monitor quality, drift, incidents"]
    MON --> AP
```

**Worked example:** a tamper-evident audit log, where each row holds the hash of the row before it (Python and SQLite, tested).

```python
# audit.py - an append-only AI audit log where each row carries the hash of the row before
import hashlib, json, sqlite3

db = sqlite3.connect(":memory:")
db.execute("""CREATE TABLE ai_audit_log (
  seq INTEGER PRIMARY KEY, ts TEXT, actor TEXT, model_id TEXT, prompt_version TEXT,
  input_ref TEXT, output_ref TEXT, decision TEXT, reviewer TEXT,
  prev_hash TEXT, row_hash TEXT)""")

FIELDS = ["ts", "actor", "model_id", "prompt_version", "input_ref", "output_ref", "decision", "reviewer"]

def append(entry: dict):
    row = db.execute("SELECT row_hash FROM ai_audit_log ORDER BY seq DESC LIMIT 1").fetchone()
    prev = row[0] if row else "GENESIS"
    body = json.dumps({k: entry.get(k) for k in FIELDS}, sort_keys=True)
    row_hash = hashlib.sha256((prev + body).encode()).hexdigest()
    db.execute(f"INSERT INTO ai_audit_log ({','.join(FIELDS)}, prev_hash, row_hash) "
               f"VALUES ({','.join('?' * len(FIELDS))}, ?, ?)",
               [entry.get(k) for k in FIELDS] + [prev, row_hash])

def verify() -> str:
    prev = "GENESIS"
    for r in db.execute(f"SELECT seq, {','.join(FIELDS)}, prev_hash, row_hash FROM ai_audit_log ORDER BY seq"):
        seq, values, stored_prev, stored_hash = r[0], r[1:9], r[9], r[10]
        body = json.dumps(dict(zip(FIELDS, values)), sort_keys=True)
        if stored_prev != prev or hashlib.sha256((prev + body).encode()).hexdigest() != stored_hash:
            return f"TAMPERED at seq {seq}"
        prev = stored_hash
    return "chain OK"

append({"ts": "2026-12-07T10:00:00Z", "actor": "claims-agent", "model_id": "model-a@2026-10",
        "prompt_version": "claims-triage-v7", "input_ref": "s3://audit/in/881", "output_ref": "s3://audit/out/881",
        "decision": "suggest_reject", "reviewer": None})
append({"ts": "2026-12-07T10:04:00Z", "actor": "user:meera.k", "model_id": None,
        "prompt_version": None, "input_ref": "claim/881", "output_ref": None,
        "decision": "human_override_approve", "reviewer": "meera.k"})
print(verify())
db.execute("UPDATE ai_audit_log SET decision='suggest_approve' WHERE seq=1")   # someone edits history
print(verify())
```

Output:

```text
chain OK
TAMPERED at seq 1
```

A hash chain shows that history was changed; it does not stop someone from rewriting the whole chain. In production, also write to WORM storage or anchor the latest hash somewhere the app cannot change.

**Common mistakes:**
- Changing a prompt in production without a version or review, so nobody can explain last week's answers.
- Audit logs that hold raw PII, creating a new privacy problem.
- "Human in the loop" where the human clicks approve on 500 items an hour without reading.
- No inventory, so the company cannot answer "where do we use AI?".

**Practice task:** Add a `model_inventory` table (model, version, use case, risk level, owner, last eval date) and make `append()` refuse entries whose model is not in the inventory or is not approved.
**Done when:** an unapproved model cannot write an action, every log row can be traced to an inventory entry, and tampering is detected.

**Learn more:** [NIST AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework), [EU AI Act overview (European Commission)](https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai).

**Say this in the interview:**

> "Governance for me is an inventory, approvals and evidence. Every AI system is in an inventory with its model version, data, risk level and owner. Prompt, model and tool changes go through review like code. Every AI action writes an append-only, tamper-evident audit record with model and prompt versions and references to inputs and outputs, not raw PII. We start with the AI suggesting and a human deciding, and widen autonomy only when evals and real reviews support it. I keep an eye on the EU AI Act timelines for EU customers."

**They may ask next:**
- **How do you prove what the model saw for a decision?** The audit row points to the stored, redacted input and output by reference, with model and prompt versions, so we can replay it.
- **How do you make human review real?** Sample-based reviews, limits on queue size per reviewer, and tracking the override rate. A 0% override rate usually means nobody is reading.

---

## DevSecOps basics

**In one line:** DevSecOps puts security checks into the normal build pipeline, so every change is scanned for code bugs, vulnerable libraries, leaked secrets and risky images before it ships.

**Story:** An airport.
- Security is not one guard at the plane door. Bags are scanned at check-in, people at the gate, and fuel and food are checked by suppliers.
- Each check is quick and automatic, so flights still leave on time.
- In software, each pipeline step is one of those checks.

**Why an FDE needs it:**
- The customer's security team will ask for your scan results, your SBOM and how fast you fix critical CVEs. On-prem and air-gapped customers often scan your images again themselves.
- You often build code fast at the customer site. A pipeline that catches a hard-coded token before it ships protects you and them.
- The deeper lesson on SBOMs, signing and SLSA is in [Software supply chain security](senior-engineering.md#software-supply-chain-security), and pipelines in [CI/CD pipelines](senior-engineering.md#cicd-pipelines-and-github-actions).

**How it works:**

| Check | What it finds | Example tools | When |
|---|---|---|---|
| SAST (static analysis) | Bugs in your code: SQL injection, unsafe deserialization | Semgrep, CodeQL, SonarQube | Every PR |
| SCA (dependency scanning) | Known CVEs in libraries | Dependabot, Renovate, OWASP Dependency-Check, Trivy, Grype | Every PR and daily |
| Secrets scanning | Keys and passwords in code or history | Gitleaks, GitHub secret scanning with push protection | Pre-commit and every PR |
| Container and IaC scanning | Vulnerable OS packages, risky Dockerfiles, open security groups | Trivy, Checkov | Every build |
| SBOM | A list of every component in the release | Syft, CycloneDX plugins | Every release |
| Signing | Proof the image came from your pipeline | Sigstore cosign | Every release |
| DAST (dynamic testing) | Problems in the running app: headers, auth gaps, injection | ZAP (formerly OWASP ZAP), Burp Suite | Against staging, nightly or per release |

- **Gates:** fail the build on new critical or high findings; track older findings with a fix deadline (for example, critical in 7 days). Blocking everything on day one makes teams turn scanners off.
- **API security tests:** add tests for broken object-level authorization (user A reads user B's record by changing an ID). Scanners rarely find this.

**Diagram:**

```mermaid
flowchart LR
    C["Commit"] --> PC["Pre-commit: secrets scan"]
    PC --> PR["PR: SAST, dependency scan, tests"]
    PR --> B["Build image"]
    B --> IS["Image and IaC scan"]
    IS --> SB["SBOM and sign"]
    SB --> ST["Deploy to staging"]
    ST --> DA["DAST baseline"]
    DA --> PROD["Release, SBOM shared with customer"]
```

**Worked example:** the checks as plain commands you can put in any CI system (each tool must be installed; versions change, so check flags with `--help`).

```bash
#!/usr/bin/env bash
set -euo pipefail

gitleaks git --redact .                                   # secrets in the git history
semgrep scan --config p/java --error                      # SAST rules for Java; fails on findings
./mvnw -q verify                                          # build and tests
syft dir:. -o cyclonedx-json=sbom.cdx.json                # SBOM of the source tree
trivy sbom --severity HIGH,CRITICAL --exit-code 1 sbom.cdx.json   # known CVEs in dependencies
docker build -t registry.example.com/discharge-ai:"$GIT_SHA" .
trivy image --severity HIGH,CRITICAL --exit-code 1 registry.example.com/discharge-ai:"$GIT_SHA"
trivy config --exit-code 1 infra/                         # Terraform and Dockerfile misconfigurations
# after deploy to staging:
docker run --rm -t ghcr.io/zaproxy/zaproxy:stable zap-baseline.py -t https://staging.example.com
```

**Common mistakes:**
- Scanning only once before a big release.
- Hundreds of old findings that block every PR, so people bypass the gate.
- A secret found in history and "fixed" by deleting the line. It must be rotated; history keeps it.
- No SBOM, so "are you affected by this new CVE?" takes days to answer.

**Practice task:** Add the script above (or the GitHub Actions equivalent) to a sample Spring Boot repo. Commit a fake AWS key on a branch and add a library version with a known CVE.
**Done when:** the pipeline fails on both, the SBOM is stored as a build artifact, and you can answer "which builds include library X version Y?" in a minute.

**Learn more:** [roadmap.sh DevSecOps](https://roadmap.sh/devsecops), [OWASP API Security Top 10 (2023)](https://owasp.org/API-Security/editions/2023/en/0x00-toc/), [CycloneDX](https://cyclonedx.org/).

**Say this in the interview:**

> "Security checks run in the same pipeline as tests. Every PR gets secrets scanning, SAST and dependency scanning; every build gets an image and IaC scan, an SBOM and a signature; staging gets a DAST baseline. New critical findings fail the build, and older ones have fix deadlines so the gate stays trusted. For enterprise customers we share the SBOM with each release, so when a new CVE appears we can tell them in minutes whether they are affected."

**They may ask next:**
- **SAST vs DAST?** SAST reads the code without running it and finds patterns early. DAST attacks the running app from outside and finds config and runtime problems. You need both.
- **A secret was pushed to Git. What do you do?** Rotate it first, then check logs for use, then clean history if needed, and add push protection.

---

## Day-2 operations

**In one line:** Day 1 is go-live; day 2 is everything after: keeping the system healthy, upgrading it, handling surprises and handing it over, often in an environment you do not own.

**Story:** A new water purifier at home.
- Installation day is easy. The technician leaves a smile and a card.
- Day 2 is the filter that clogs in 3 months, the leak at 11 p.m., and the service visit you must book.
- A good company leaves a manual, a phone number, a service schedule, and a way to know the filter needs changing before the water tastes bad.

**Why an FDE needs it:**
- Most of an FDE's reputation is built after launch. The roadmap.sh node defines day 2 as monitoring for failures, handling edge cases that were not expected, and responding to real user feedback.
- In BYOC, on-prem and air-gapped deployments, you do not have your usual dashboards, access or on-call tools. You must design for that from day 1.

**How it works:**
- **Runbooks:** one page per known problem: symptoms, how to check, how to fix, how to roll back, who to call. Written so the customer's on-call engineer can follow it at 3 a.m. without you.
- **Monitoring a deployment you do not own:**
  - **Health endpoints** (liveness, readiness, a deep "integrations OK" check for each upstream: Salesforce, SAP, IdP).
  - **Export metrics and logs into their tools:** OpenTelemetry or Prometheus metrics to their Datadog, Splunk or Grafana. Agree the dashboards and alerts with their team.
  - **Business-level checks:** "records synced in the last hour", "reconciliation mismatches", "DLQ size". A healthy pod with a stuck sync is not healthy.
  - **Phone-home telemetry** only if the contract allows it, and only metrics, not data.
  - **Support bundle:** one command that collects versions, config (secrets removed), recent logs and health output into a file the customer can review before sending.
- **Upgrade windows:** agree a regular window (for example, the second Tuesday, 22:00 to 01:00), avoid their freeze periods, ship backward-compatible DB migrations (expand, then contract), and always have a tested rollback. See [Deploying safely](production-ready.md#deploying-safely).
- **Support handover:** before you leave the account, hand over: architecture doc, runbooks, a dashboard tour, known issues, an escalation path, and one or two shadowed on-call shifts where their team leads and you watch.
- **On-call with the customer:** agree severity levels and response times, who pages whom, a shared channel, and who owns which layer (their network and IdP, your app). Run joint incident reviews. See [Alerts, SLOs and on-call](production-ready.md#alerts-slos-and-on-call) and [Leading an incident](senior-engineering.md#leading-an-incident-and-blameless-postmortems).

### FDE angle: observability and Linux on a box you do not own

- You often get access through a jump host or a screen-share, with no root and no internet. Know the basics without your usual tools: `journalctl -u app --since "1 hour ago"`, `ss -tlnp`, `df -h`, `free -m`, `top`, `curl -v`, `dig`, `openssl s_client -connect host:443` (for TLS and certificate problems, which are common behind corporate proxies). See [Linux and debugging on a server](senior-engineering.md#linux-and-debugging-on-a-server).
- In Kubernetes: `kubectl describe`, `kubectl logs --previous`, `kubectl get events`. See the [Troubleshooting runbook](docker-kubernetes.md#troubleshooting-runbook).
- For AI features, observability also means quality: sampled outputs, eval scores over time, refusal and fallback rates, token cost. See [The three pillars](production-ready.md#the-three-pillars-logs-metrics-traces-plus-profiles) and [Debugging a production incident](production-ready.md#debugging-a-production-incident-step-by-step).

**Diagram:**

```mermaid
flowchart TD
    APP["Your app in the customer's VPC"] --> H["Health and integration checks"]
    APP --> OT["OpenTelemetry metrics and logs"]
    OT --> CM["Customer monitoring: Datadog, Splunk, Grafana"]
    CM --> AL["Alert"]
    AL --> L1["Customer on-call: follows runbook"]
    L1 -->|"not solved in 30 min or Sev 1"| L2["Your on-call: shared channel"]
    L2 --> SB["Support bundle reviewed and sent"]
    L2 --> FIX["Fix, then joint incident review"]
```

**Worked example:** one runbook entry and a severity table, as you would hand them over.

```markdown
**Runbook: Salesforce sync stopped**
**Alert:** `sync_records_last_hour{source="salesforce"} == 0` for 30 min during business hours
**Impact:** AI account summaries show data older than the "as of" time. No data loss.
**Check:**
1. `GET /actuator/health/salesforce` -> look at `details.error`
2. Logs: `kubectl logs deploy/sync-worker --since=1h | grep -i salesforce`
3. Salesforce Setup > System Overview: API usage near the daily limit?
**Fix:**
- 401 / invalid_grant: the integration user's certificate or permission changed -> ask the Salesforce admin; re-run `scripts/check-sf-auth.sh`
- REQUEST_LIMIT_EXCEEDED: pause the backfill job (`kubectl scale deploy/backfill --replicas=0`); sync resumes when usage drops
- CDC replay ID too old (down more than 72 h): run `scripts/resync-salesforce.sh --since <last-success-time>`, then reconcile
**Rollback:** not needed; the sync is idempotent and resumes from its watermark.
**Escalate:** Sev 2 -> vendor on-call in #medline-vendor-support, then +91-XXXXXXXXXX
```

| Severity | Example | Customer responds | Vendor responds |
|---|---|---|---|
| Sev 1 | App down for all users, or data exposed | 15 min | 30 min, 24x7 |
| Sev 2 | A major feature broken, sync stopped | 1 hour | 2 hours, business hours plus on-call |
| Sev 3 | Minor bug, workaround exists | Next business day | 3 business days |

**Common mistakes:**
- Alerting only on CPU and pod restarts, while the integration has been silently stuck for two days.
- Runbooks that say "check the logs" without saying which logs or what to look for.
- Upgrades without a rollback plan "because the migration is small".
- Leaving the account without a shadowed handover. The first incident after you leave becomes a trust problem.

**Good and bad:**

| Good | Bad |
|---|---|
| Business-level alerts: synced records, DLQ size, reconciliation | Only "pod is up" |
| Support bundle the customer reviews before sending | "Give us VPN access to debug" on day 1 of every incident |
| Agreed upgrade window and tested rollback | Upgrading in the middle of their month-end close |

**Practice task:** For a service you run, write three runbook entries in the format above and a support bundle script that collects versions, health output and the last 1,000 log lines with secrets removed.
**Done when:** a teammate who has never seen the service fixes a staged failure using only your runbook, and the bundle contains no secret (check with `gitleaks dir`).

**Learn more:** [Google SRE book](https://sre.google/sre-book/table-of-contents/), [Alerts, SLOs and on-call](production-ready.md#alerts-slos-and-on-call), [Working embedded with a customer team](fde-customer-skills.md#working-embedded-with-a-customer-team).

**Say this in the interview:**

> "I plan day 2 before day 1. The app exposes health and integration checks, exports metrics and logs into the customer's own monitoring, and alerts on business signals like records synced and DLQ size, not just pod health. Every known failure has a runbook their on-call can follow, and a support bundle lets them send us diagnostics without giving us access. Upgrades go in an agreed window with backward-compatible migrations and a tested rollback. Before I leave an account, their team runs on-call with me shadowing, so the handover is real."

**They may ask next:**
- **How do you debug when you have no access to their environment?** Runbooks and a support bundle first, then a screen-share with their engineer driving. Good structured logs and health details make most issues solvable that way.
- **Who is on call: you or the customer?** Both, by layer and severity. Their team owns the network, IdP and first response; we own the application and join Sev 1 and Sev 2 within agreed times.

---

## Interview questions

Each question links to the section that answers it.

1. **What does enterprise integration mean for an FDE, and what do you ask in week one?** [What enterprise integration means for an FDE](#what-enterprise-integration-means-for-an-fde)
2. **What is a system of record, and what do you do when two systems disagree?** [System of record](#system-of-record)
3. **How would you get data out of a 20-year-old system with no API?** [Working with legacy systems](#working-with-legacy-systems)
4. **What is an anti-corruption layer, and when would you use the strangler fig pattern?** [Working with legacy systems](#working-with-legacy-systems)
5. **Database triggers or polling to capture changes from an old database?** [Working with legacy systems](#working-with-legacy-systems)
6. **How do you make a sync job idempotent?** [Idempotent sync and reconciliation](#idempotent-sync-and-reconciliation)
7. **What is a watermark, and why add a lookback window?** [Idempotent sync and reconciliation](#idempotent-sync-and-reconciliation)
8. **How do you prove two systems hold the same data? (counts, checksums, DLQ)** [Idempotent sync and reconciliation](#idempotent-sync-and-reconciliation)
9. **Webhooks or polling? How do you secure a webhook endpoint?** [Webhooks vs polling](#webhooks-vs-polling)
10. **How would you sync accounts with Salesforce without hitting API limits?** [Salesforce: REST, Bulk API 2.0, CDC and Platform Events](#salesforce-rest-bulk-api-20-cdc-and-platform-events)
11. **What are OData, BAPI and IDoc in SAP?** [SAP: OData, BAPI, IDoc and S/4HANA](#sap-odata-bapi-idoc-and-s4hana)
12. **How do you read data from Workday?** [Workday: SOAP web services, REST and RaaS](#workday-soap-web-services-rest-and-raas)
13. **What is last-mile integration, and how do you avoid forking the product per customer?** [Last-mile integration](#last-mile-integration)
14. **How do you fit an AI feature into a bank's approval process?** [Fitting into the enterprise workflow](#fitting-into-the-enterprise-workflow)
15. **Which OAuth 2.0 grant would you use for a web app, a nightly job and a CLI? Why is implicit gone?** [OAuth 2.0 grant types](#oauth-20-grant-types)
16. **What is the difference between an ID token and an access token?** [OIDC: ID token vs access token](#oidc-id-token-vs-access-token)
17. **Walk me through an SP-initiated SAML login. What do you validate?** [SAML 2.0: the SP-initiated flow](#saml-20-the-sp-initiated-flow)
18. **What is JIT provisioning, and why is it not enough?** [IdPs, multi-tenant SSO and JIT provisioning](#idps-multi-tenant-sso-and-jit-provisioning)
19. **What is SCIM, and what must happen when a user is deactivated?** [SCIM: creating and removing users automatically](#scim-creating-and-removing-users-automatically)
20. **RBAC vs ABAC? How do you isolate tenants in a shared database?** [Roles and permissions: RBAC and ABAC](#roles-and-permissions-rbac-and-abac)
21. **How would you deploy into an air-gapped network with no LLM API?** [Where the software runs: SaaS, customer VPC, on-prem, air-gapped](#where-the-software-runs-saas-customer-vpc-on-prem-air-gapped)
22. **VPC peering, Transit Gateway, PrivateLink or VPN: which and why?** [Private networking: VPC peering vs PrivateLink](#private-networking-vpc-peering-vs-privatelink)
23. **What is envelope encryption, and what does BYOK give the customer?** [Secrets and keys](#secrets-and-keys)
24. **How do you deploy the same stack into 20 customer AWS accounts with Terraform?** [Terraform basics](#terraform-basics)
25. **Workspaces or separate state per customer?** [Terraform basics](#terraform-basics)
26. **SOC 2 Type I vs Type II? What does HIPAA ask of engineers? What does GDPR ask?** [Security and compliance: SOC 2, HIPAA, GDPR, data residency](#security-and-compliance-soc-2-hipaa-gdpr-data-residency)
27. **How do you keep PII out of an LLM and out of your logs?** [PII and LLMs](#pii-and-llms)
28. **How do you govern an AI agent that makes decisions? What goes in the audit log?** [AI governance and audit logs](#ai-governance-and-audit-logs)
29. **What security checks run in your pipeline? SAST vs DAST?** [DevSecOps basics](#devsecops-basics)
30. **How do you run and support a system in an environment you do not own?** [Day-2 operations](#day-2-operations)
