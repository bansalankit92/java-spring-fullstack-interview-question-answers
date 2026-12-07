# Data engineering for FDEs: pipelines, Spark, warehouses and data models

[← Back to README](../README.md)

This page teaches data engineering to a Java/Spring backend engineer who knows SQL and Kafka but has never built a data pipeline.
It covers batch and streaming, ETL and ELT, Airflow, Spark and PySpark, warehouses and lakehouses, file formats, dbt, star schemas and SCD2, change data capture, data quality and Palantir Foundry.
It ends with a full design walkthrough: a bank that must unify three legacy systems into one customer model. That is the shape of the data design round reported at Palantir (Aced guide, 2026) and similar data-heavy companies.

Related pages: [Forward Deployed Engineer hub](forward-deployed-engineer.md), [Python for Java engineers](python-for-java-engineers.md), [Enterprise integration](enterprise-integration.md), [FDE customer skills](fde-customer-skills.md), [SQL](sql.md), [Kafka](kafka.md), [MongoDB](mongodb.md), [System design](system-design.md).

**Contents**

- [What a data engineer does, and why an FDE needs it](#what-a-data-engineer-does-and-why-an-fde-needs-it)
- [Batch vs streaming](#batch-vs-streaming)
- [ETL vs ELT](#etl-vs-elt)
- [Designing a good pipeline: idempotent, re-runnable, backfills](#designing-a-good-pipeline-idempotent-re-runnable-backfills)
- [Airflow](#airflow)
- [Apache Spark and PySpark](#apache-spark-and-pyspark)
- [Data warehouse, data lake and lakehouse](#data-warehouse-data-lake-and-lakehouse)
- [File formats: CSV, JSON, Parquet, Avro](#file-formats-csv-json-parquet-avro)
- [dbt](#dbt)
- [Data modelling: star schema and slowly changing dimensions](#data-modelling-star-schema-and-slowly-changing-dimensions)
- [Change data capture (CDC)](#change-data-capture-cdc)
- [Data quality, testing and lineage](#data-quality-testing-and-lineage)
- [Palantir Foundry in simple words](#palantir-foundry-in-simple-words)
- [Design walkthrough: unify three legacy sources into one model](#design-walkthrough-unify-three-legacy-sources-into-one-model)
- [Interview questions](#interview-questions)

**How the code was checked:** the SQL examples (SCD2, star schema, dedupe, partition overwrite) were run in SQLite 3.54. The Python matching, salting and anomaly examples were run with Python 3.14. The Airflow DAG and PySpark code were syntax-checked with Python, and the API names were checked against the official Airflow 3.4, Spark 4.x, dbt and Delta docs. Spark and Airflow were not run.

---

## What a data engineer does, and why an FDE needs it

**In one line:** A data engineer builds the roads that move data from the systems where it is born to the places where people and models use it, and keeps those roads safe, correct and on time.

**Story:** A milk cooperative in a village.
- Hundreds of farmers bring milk twice a day. Some come by cycle, some by tractor, one sends his son late every evening.
- The collection centre tests each can (fat, water), writes it in a register, and pours good milk into a cold tank.
- A truck takes the tank to the dairy. The dairy makes packets, curd and ghee for shops.
- If one farmer adds water, the whole tank is spoiled. So the test happens **before** mixing.
- The data engineer is the person who runs the collection centre, the test, the register and the truck timetable.

**Why an FDE needs it:**
- On almost every enterprise engagement, the first real blocker is data, not the model or the UI. "Your AI is only as good as the data we can get to it."
- You will be asked to pull data out of an old Oracle or SAP system, clean it, join it with something else, and serve it to an app, a dashboard or an LLM. That is a pipeline.
- Palantir's system/data design round is reported to be "Foundry-style pipelines", Databricks asks about Spark, SQL and the lakehouse, and Scale AI asks about PySpark and data cleaning (all reported by the Aced guide, 2026).
- The enterprise-software tier of FDE work is defined by roadmap.sh as needing "data platform depth" and integration with existing data infrastructure. See the [roadmap](https://roadmap.sh/forward-deployed-engineer).

**How it works:** the daily work of a data engineer falls into six jobs.

| Job | What it means | Typical tools |
|---|---|---|
| **Ingest** | Copy data out of source systems | Fivetran, Airbyte, Debezium, Kafka Connect, custom Python, SFTP pulls |
| **Store** | Keep raw and cleaned data cheaply and safely | S3/ADLS/GCS, Snowflake, BigQuery, Redshift, Delta Lake, Iceberg |
| **Transform** | Clean, join, model and aggregate | SQL, dbt, Spark/PySpark |
| **Orchestrate** | Run steps in the right order, on time, with retries | Airflow, Dagster, Prefect, Databricks Workflows |
| **Check** | Prove the data is correct and fresh | dbt tests, Great Expectations, Soda, Monte Carlo |
| **Serve** | Give data to users | BI tools, reverse ETL, APIs, feature stores, vector stores |

A backend engineer's instincts transfer well, but three habits change:
- **You think in sets, not rows.** A pipeline handles 50 million rows at once. Loops in Python are a smell; set-based SQL or Spark is the norm.
- **You plan for re-runs.** Every job will be re-run, by retry or by backfill. It must give the same answer every time.
- **Data lives longer than code.** A bad API response is gone in a second. A bad row in a warehouse is read by 40 dashboards for 2 years.

**Diagram:**

```mermaid
flowchart LR
    A["Source systems: OLTP DBs, files, APIs, events"] --> B["Ingest"]
    B --> C["Raw / bronze"]
    C --> D["Clean / silver"]
    D --> E["Modelled / gold"]
    E --> F["BI dashboards"]
    E --> G["Apps and APIs"]
    E --> H["ML and LLM features"]
    I["Orchestrator: Airflow"] -.-> B
    I -.-> D
    I -.-> E
    J["Quality checks and lineage"] -.-> C
    J -.-> D
    J -.-> E
```

**Worked example:** the source inventory you fill in during week 1 at a customer (Sahyadri Bank, fictional).

| Source | Owner | System of record for | Access method | Volume | Freshness needed | PII | Known issues |
|---|---|---|---|---|---|---|---|
| Oracle core banking | Core banking IT (DBA team) | Accounts, balances, card txns | Read replica + CDC after DBA approval | 24 M accounts, 30 M txns/day | 15 min for fraud | PAN, phone, address | No `updated_at` on 3 tables |
| Mainframe (ex-cooperative bank) | Ops vendor | Its own accounts until migration | Nightly fixed-width file on SFTP | 4 M accounts | T+1 | Name, DOB | EBCDIC, file sometimes late |
| Postgres digital app | Digital team | App users, KYC uploads | CDC + outbox | 2 M users | Minutes | Phone, email | Soft deletes only |

This one table answers half the design questions: ingestion method, latency floor, PII handling and who to call when it breaks.

**Common mistakes:**
- Treating data work as "just ETL" and skipping the questions about who owns which field.
- Writing row-by-row Python loops over millions of rows instead of set-based SQL or Spark.
- Building a pipeline that only works when run once, on the day it was written.
- Running a big extract on the customer's production primary database during business hours.

| Good | Bad |
|---|---|
| "Who owns the address field, CRM or core banking?" | "We'll take whatever the latest row says" |
| Extract from a replica, off-peak, with a row count check | Full table scan on the primary at 11 AM |
| Raw data kept unchanged, so you can rebuild | Transforming in place and losing the original |

**Practice task:** Pick any app you built with Spring and a Postgres database. Draw its data flow as if a company wanted a daily revenue dashboard from it: which tables, which grain, which layer, which schedule.
**Done when:**
- Your drawing has raw, clean and modelled layers.
- Each output column names its system of record.
- You can say how the job behaves if it runs twice for the same day.

**Learn more:** [roadmap.sh data engineer roadmap](https://roadmap.sh/data-engineer), [roadmap.sh FDE roadmap](https://roadmap.sh/forward-deployed-engineer).

**Say this in the interview:**

> "On a customer site, data is usually the first blocker, so I treat pipelines as a core part of the delivery, not a side task. I start by finding the system of record for each field and the grain of each table. Then I land raw data unchanged, clean it in a separate layer, and model it for the use case. Every job is idempotent, so retries and backfills give the same answer. And I put checks between layers, so bad data stops before a dashboard or a model reads it."

**They may ask next:**
- **How is this different from backend work?** I work on sets of millions of rows, I plan for re-runs and backfills, and the data I write lives for years, so correctness checks matter more than latency.
- **What is OLTP vs OLAP?** OLTP serves many small transactions with row storage and indexes; OLAP scans and aggregates huge tables with columnar storage.
- **What if two systems disagree?** I write a survivorship rule per field, agreed with the business owner, and I keep both source values for audit.

### The data words you must know

| Word | Simple meaning |
|---|---|
| **OLTP** | The app database. Many small reads and writes. Postgres, Oracle, MySQL. |
| **OLAP** | The analytics database. Few huge reads that scan and sum millions of rows. Snowflake, BigQuery. |
| **Pipeline** | A chain of steps that moves and changes data. |
| **DAG** | Directed acyclic graph: the steps and their order, with no loops. |
| **Partition** | One slice of a table, usually one day or one region, stored separately so you can read or rewrite only that slice. |
| **Grain** | What one row means. "One row per transaction" or "one row per account per day". |
| **Fact / dimension** | Facts are events with numbers (a payment). Dimensions describe them (the customer, the branch). |
| **SCD** | Slowly changing dimension: how you keep history when a customer moves city. |
| **CDC** | Change data capture: copying every insert, update and delete from a source database. |
| **Backfill** | Running a pipeline for past dates, for example after a bug fix. |
| **Lineage** | The map of which data came from which data, through which job. |
| **Medallion** | Bronze (raw), silver (cleaned), gold (business-ready) layers. |

### SQL, PostgreSQL and NoSQL: the FDE angle

This guide already teaches these in depth. Here is what changes when you use them as a data engineer on a customer site.

**SQL** is the main language of data work. In ELT, almost every transform is SQL.
- Know [window functions](sql.md#window-functions) cold: `ROW_NUMBER()` for "latest row per key" dedupe, `LAG()` for change detection, running totals for balances. Most data cleaning questions are window function questions.
- Use [CTEs](sql.md#ctes-and-recursive-ctes) to write a transform as readable steps. dbt models are mostly CTE chains.
- [GROUP BY and HAVING](sql.md#group-by-and-having) and [UNION vs UNION ALL](sql.md#union-vs-union-all) show up when you merge sources. Use `UNION ALL` plus explicit dedupe, never a lazy `UNION` that hides duplicates you should know about.
- [Normalization](sql.md#normalization-1nf-2nf-3nf-and-when-to-denormalize) is right for the app database. Analytics models deliberately denormalize. See [data modelling](#data-modelling-star-schema-and-slowly-changing-dimensions).

**PostgreSQL** is the most common "modern app" source you will extract from.
- Do not run heavy extracts on the primary. Use a [read replica](sql.md#replication-and-read-replicas), and expect replica lag.
- Long extract queries hold back cleanup. Read [MVCC and VACUUM](sql.md#mvcc-and-vacuum-in-postgresql): a 3-hour `SELECT` on the primary can cause table bloat.
- For CDC, Postgres needs `wal_level = logical` and a replication slot. A slot whose consumer stops will keep WAL files forever and can fill the disk. This is the number one Postgres CDC incident. See [CDC](#change-data-capture-cdc).
- Check the plan of your extract query with [EXPLAIN ANALYZE](sql.md#reading-explain-and-explain-analyze). Incremental extracts need an index on `updated_at`.
- [Partitioning](sql.md#partitioning) and [isolation levels](databases.md#transactions-and-isolation-levels) matter when you read a consistent snapshot of several tables.

**NoSQL** sources (MongoDB, DynamoDB, Cassandra) are common in modern apps and hard to flatten.
- Documents have nested arrays and optional fields. You must pick a grain when you flatten them: one row per order, or one row per order line. See [embed or reference](mongodb.md#schema-design-embed-or-reference).
- Schemas drift. Field `phone` is a string in old documents and an object in new ones. Land the raw JSON first, then parse in a later step.
- For CDC from MongoDB, use [change streams](mongodb.md#change-streams) (Debezium's MongoDB connector reads them).
- Know [when MongoDB fits and when SQL is better](mongodb.md#when-mongodb-fits-and-when-sql-is-better) and [SQL vs NoSQL: how to decide](sql.md#sql-vs-nosql-how-to-decide). For analytics the answer is almost always: copy the NoSQL data into a columnar store and query it there.

### System of record

**In one line:** The system of record is the one system that owns the truth for one kind of data, such as customers in Salesforce, money in SAP or the core banking ledger, and people in Workday.

- Every pipeline must know, for every column, which system owns it. If the CRM and the core banking system disagree on a customer's address, the pipeline needs a written rule for who wins.
- The warehouse is almost never the system of record. It is a copy for reading. If users want to **change** data, the change must go back to the owning system (writeback), or you create a second, drifting truth.
- In the design walkthrough below, the "golden customer" is a derived record. The source systems stay the systems of record for their own fields.
- The full topic, with integration patterns, is in [System of record](enterprise-integration.md#system-of-record).

---

## Batch vs streaming

**In one line:** Batch moves data in scheduled chunks (every night, every hour); streaming moves each event within seconds of it happening.

**Story:** Two ways to collect a kirana shop's sales.
- **Batch:** at 10 PM the owner closes the shop, counts the cash drawer and writes one line in the ledger. Cheap and simple, but at 4 PM nobody knows today's sales.
- **Streaming:** every sale is pinged to the owner's phone as it happens. He knows at once, but the phone buzzes all day, and a lost ping is hard to notice.
- Most shops do both: pings for "low stock now" and the night count for the real accounts.

**Why an FDE needs it:**
- Customers always say "we want real time". Your job is to ask "what decision changes if the data is 5 seconds old vs 1 hour old?" Most answers are "none", and batch is 5–10 times cheaper to build and run.
- Some cases truly need streaming: fraud scoring before a payment is approved, live vehicle tracking, alerting. You must know when to say yes.

**How it works:**

| | Batch | Micro-batch | Streaming |
|---|---|---|---|
| **Latency** | Minutes to a day | Seconds to minutes | Milliseconds to seconds |
| **Tools** | Airflow + SQL/dbt, Spark batch | Spark Structured Streaming, Snowpipe, dbt every 15 min | Kafka Streams, Apache Flink |
| **Unit of work** | A partition (one day) | A small time slice | One event |
| **Re-run** | Easy: overwrite the partition | Medium: checkpoints | Hard: replay from Kafka offsets |
| **Late data** | Picked up by the next run or a backfill | Watermarks | Watermarks, allowed lateness |
| **Cost** | Low: compute only when running | Medium | Highest: always on |
| **Debugging** | Re-run the day and look | Medium | Hard: state is in memory and checkpoints |

Key streaming ideas you must be able to explain:
- **Event time vs processing time.** A payment made at 23:59 may arrive at 00:02. Group by when it happened (event time), not when you saw it.
- **Windows.** Tumbling (fixed 5-minute buckets), sliding (last 5 minutes, every minute), session (until 30 minutes of silence).
- **Watermarks.** "I will wait 10 minutes for late events, then close the window." Events later than that go to a side output or a correction job.
- **State and checkpoints.** A running count is state. Flink and Spark save it to durable storage so a crash does not reset it.
- **Delivery.** End-to-end exactly-once needs a replayable source, checkpointed state and an idempotent or transactional sink. See [Kafka exactly-once](kafka.md#exactly-once-and-kafka-transactions) and [why exactly once is really effectively once](distributed-systems.md#why-exactly-once-is-really-effectively-once).

Two classic architectures:
- **Lambda:** a streaming path for fast, rough numbers plus a batch path that recomputes the correct numbers each night. Two codebases that must agree.
- **Kappa:** one streaming path; to recompute, replay the Kafka topic from the start. Needs long retention or [log compaction](kafka.md#retention-and-log-compaction).

In practice, most enterprise stacks in 2026 are "batch plus a few streams": CDC lands into the lake continuously, and transforms run every 15–60 minutes.

**Diagram:**

```mermaid
flowchart LR
    subgraph Batch
      A1["Source DB"] -->|"nightly extract"| B1["Files in S3"] --> C1["SQL / dbt"] --> D1["Warehouse table"]
    end
    subgraph Streaming
      A2["Source DB"] -->|"CDC events"| B2["Kafka topic"] --> C2["Flink or Spark Streaming"] --> D2["Alert or live table"]
    end
```

**Worked example:** the same question, two answers.

```sql
-- Batch: daily card spend per customer, run once per day for one partition
SELECT customer_id, DATE(txn_ts) AS txn_date, SUM(amount) AS spend
FROM silver.card_txns
WHERE DATE(txn_ts) = '2026-06-01'
GROUP BY customer_id, DATE(txn_ts);
```

```python
# Streaming (PySpark Structured Streaming): spend per customer in 5-minute event-time windows
from pyspark.sql import functions as F

events = (spark.readStream.format("kafka")
          .option("kafka.bootstrap.servers", "broker:9092")
          .option("subscribe", "card_txns")
          .load()
          .select(F.from_json(F.col("value").cast("string"),
                              "customer_id STRING, amount DOUBLE, txn_ts TIMESTAMP").alias("e"))
          .select("e.*"))

spend = (events
         .withWatermark("txn_ts", "10 minutes")                 # wait 10 min for late events
         .groupBy(F.window("txn_ts", "5 minutes"), "customer_id")
         .agg(F.sum("amount").alias("spend")))

(spend.writeStream.format("delta")
      .outputMode("append")                                    # a window is written once it closes
      .option("checkpointLocation", "s3://sahyadri-lake/_chk/spend_5m")
      .toTable("gold.card_spend_5m"))
```

**Common mistakes:**
- Building streaming because the customer said "real time", without asking which decision needs it.
- Grouping by processing time, so a slow consumer moves sales into the wrong day.
- No watermark, so streaming state grows until the job runs out of memory.
- Forgetting that a stream also needs a backfill story (replay, or a batch job for history).

| Good | Bad |
|---|---|
| "Fraud score needs under 1 second; the board report is fine at T+1 day" | "Everything must be real time" |
| Group by event time with a watermark | Group by `current_timestamp()` |
| Streaming sink is idempotent (MERGE by key) | Streaming sink blindly appends |

**Practice task:** For each of these, choose batch, micro-batch or streaming and write one sentence why: monthly regulator report, card fraud block, branch cash forecast, live ATM-down alert, customer 360 page for call-centre agents.
**Done when:** you named the freshness each one needs in minutes, and only one or two are true streaming.

**Learn more:** [Spark Structured Streaming guide](https://spark.apache.org/docs/latest/streaming/index.html), [Kafka Streams and Kafka Connect](kafka.md#kafka-streams-and-kafka-connect).

**Say this in the interview:**

> "I start from the decision, not the technology. I ask how fresh the data must be for each use, in minutes. Most reporting is fine as batch, which is cheaper and easier to re-run. For the few cases that truly need seconds, like fraud scoring, I use Kafka plus a stream processor with event-time windows and watermarks, and an idempotent sink. And I always plan how to replay or backfill the stream."

**They may ask next:**
- **What is a watermark?** A rule like "events up to 10 minutes late still count"; after that the window closes and its state is dropped.
- **Lambda vs Kappa?** Lambda runs a batch and a stream path side by side; Kappa uses only the stream and replays it to recompute.
- **How do you get exactly-once?** Replayable source, checkpointed offsets and state, and an idempotent or transactional sink.

---

## ETL vs ELT

**In one line:** ETL transforms data before loading it into the warehouse; ELT loads raw data first and transforms it inside the warehouse with SQL.

**Story:** A wedding caterer.
- **ETL:** vegetables are cut and cooked at the caterer's own kitchen, then only the finished dishes travel to the wedding hall. If the guest list changes, you must go back to the kitchen.
- **ELT:** raw vegetables are taken to the hall, which has a big kitchen. Cooks prepare dishes there, as needed. If someone asks for a new dish, the raw stuff is already on site.
- Modern warehouses are the big kitchen in the hall. So most teams now load raw and cook inside.

**Why an FDE needs it:**
- Most modern customers run ELT: Fivetran or Airbyte loads raw tables into Snowflake or Databricks, and dbt transforms them. You need to slot into that.
- Regulated customers (banks, hospitals) sometimes require ETL-style masking **before** data lands, because raw PII may not be allowed in the warehouse at all. You must spot this in discovery.

**How it works:**

| | ETL | ELT |
|---|---|---|
| **Where transform runs** | Outside the warehouse (Spark, Informatica, Java/Python app) | Inside the warehouse (SQL, dbt) |
| **Raw data kept?** | Often no | Yes, in a raw schema |
| **Change a rule later** | Re-extract from source | Re-run SQL on raw data already loaded |
| **Good for** | Heavy non-SQL work (parsing PDFs, images), PII masking before landing, very large files | Most business transforms, fast iteration |
| **Risk** | Slow to change, logic hidden in code | Warehouse bill grows; raw PII sits in the warehouse |
| **Typical stack** | Informatica, SSIS, Talend, Spark jobs | Fivetran/Airbyte + Snowflake/BigQuery/Databricks + dbt |

Related words:
- **EL tools** (Fivetran, Airbyte, Stitch, cloud-native connectors) only extract and load. They handle API paging, schema changes and incremental sync for hundreds of SaaS sources.
- **Reverse ETL** (Hightouch, Census) copies modelled data from the warehouse back into Salesforce or HubSpot, so sales teams see a "churn risk" field. Remember the [system of record](#system-of-record) rule: you are writing a derived field, not the truth.
- **Zero-ETL** is a vendor term for managed replication from an OLTP database into a warehouse (for example Aurora to Redshift). It is still CDC under the hood.

**Diagram:**

```mermaid
flowchart LR
    subgraph ETL
      S1["Source"] --> T1["Transform in Spark or app"] --> W1["Warehouse: clean tables only"]
    end
    subgraph ELT
      S2["Source"] --> L2["Load raw as-is"] --> R2["Warehouse raw schema"] --> T2["dbt SQL inside warehouse"] --> M2["Modelled tables"]
    end
```

**Worked example:** ELT in practice, raw to cleaned in one SQL model.

```sql
-- raw.core_customers was loaded as-is: strings everywhere, padded, mixed date formats
CREATE OR REPLACE TABLE silver.customers AS
SELECT
    TRIM(cust_no)                                   AS customer_id,
    INITCAP(TRIM(cust_name))                        AS full_name,
    COALESCE(TRY_TO_DATE(dob, 'YYYY-MM-DD'),
             TRY_TO_DATE(dob, 'DD/MM/YYYY'))        AS date_of_birth,   -- Snowflake TRY_TO_DATE
    RIGHT(REGEXP_REPLACE(mobile, '[^0-9]', ''), 10) AS mobile_10,
    _load_date
FROM raw.core_customers
QUALIFY ROW_NUMBER() OVER (PARTITION BY TRIM(cust_no) ORDER BY _load_date DESC) = 1;
```

`QUALIFY` filters on a window function result. It exists in Snowflake, BigQuery and Databricks SQL, but not in Postgres, where you wrap the query in a subquery and filter `WHERE rn = 1`.

**Common mistakes:**
- Loading raw PII into the warehouse when the customer's policy forbids it.
- "ELT" that never keeps raw data, so a rule change means re-extracting from a fragile source.
- Putting business rules in the EL tool's settings, where nobody can review or test them.

| Good | Bad |
|---|---|
| Raw schema is append-only, transforms are versioned SQL | Transforms edited by hand in a GUI |
| Mask or tokenize PII at landing when policy requires | "We'll restrict access later" |

**Practice task:** Take a CSV with 10 messy customer rows (mixed date formats, extra spaces, duplicate IDs). Load it raw into SQLite, then write one SQL statement that produces a clean, deduped table.
**Done when:** the clean table has one row per customer, every date parses, and re-running the SQL gives the same table.

**Learn more:** [dbt: what is ELT](https://docs.getdbt.com/terms/elt), [Snowflake TRY_TO_DATE](https://docs.snowflake.com/en/sql-reference/functions/try_to_date).

**Say this in the interview:**

> "Most customers today run ELT: land raw data with an EL tool, then transform inside the warehouse with dbt. I like it because raw data is kept, so a rule change is just a SQL re-run. I still use ETL-style steps when the work is not SQL-shaped, like parsing PDFs, or when policy says PII must be masked before it lands. The deciding questions are where the transform logic lives, who can review it, and whether we can rebuild from raw."

**They may ask next:**
- **What is reverse ETL?** Pushing modelled warehouse data back into operational tools like Salesforce, as derived fields.
- **When is ETL still right?** Non-SQL transforms, masking before landing, or when the warehouse is too expensive for huge raw volumes.

---

## Designing a good pipeline: idempotent, re-runnable, backfills

**In one line:** A good pipeline gives the same correct result no matter how many times you run it for the same period, so retries and backfills are safe and boring.

**Story:** A railway booking clerk with a stamp.
- A passenger hands over a form. The clerk stamps it "BOOKED - PNR 4521" and files it.
- The power goes out. When it comes back, the clerk is not sure if he finished.
- A good clerk checks the PNR register first. If PNR 4521 exists, he does nothing. He never books a second seat.
- An idempotent pipeline is that clerk: run it again and the end state is the same.

**Why an FDE needs it:**
- On customer sites, jobs fail all the time: VPN drops, the legacy DB restarts, the mainframe file arrives late. Your pipeline will be retried by Airflow, by you, and by the customer's ops team at 3 AM.
- Business rules change after go-live ("count reversed payments differently"). You will need to backfill 18 months of history. If your pipeline only works "for today", you cannot.
- This is also the same idea as [idempotent sync and reconciliation](enterprise-integration.md#idempotent-sync-and-reconciliation) and [handling duplicate events](kafka.md#handling-duplicate-events).

**How it works:** the rules.

1. **Parameterise by time, never by "now".** A run processes a fixed window: `[data_interval_start, data_interval_end)`. Never `WHERE date = CURRENT_DATE`, because a re-run tomorrow would process the wrong day.
2. **Overwrite, do not append.** Each run replaces its own partition ("delete then insert" in one transaction, `INSERT OVERWRITE`, dynamic partition overwrite, or `MERGE` by a key). Plain `INSERT` doubles the data on retry.
3. **Deterministic logic.** No `random()`, no `current_timestamp()` in business columns, stable sort keys for "latest row" (add a tiebreaker column).
4. **Keep raw immutable.** Land source data unchanged with a load date. Everything else can be rebuilt from it.
5. **Make each step atomic.** Write to a temp table or path, then swap. Readers never see half a day.
6. **Checkpoint or high-water mark for incremental loads.** Store "last `updated_at` loaded" and re-read with a small overlap (for example 1 hour) to catch late commits; dedupe by key afterwards.
7. **Separate "late data" from "re-run".** Late events either reprocess a small lookback window every run (last 3 days) or trigger a targeted backfill.
8. **Small units, clear dependencies.** One task, one job. Easier to retry and to reason about.

**Backfills** are re-runs for past windows. A safe backfill:
- Runs in order or in parallel only when partitions are independent.
- Is limited in concurrency so it does not overload the source (`max_active_runs`, pools).
- Writes to a shadow table first for big changes, then you compare and swap.
- Is announced to downstream users, because numbers will change.

**Diagram:**

```mermaid
flowchart TD
    A["Run for day D starts"] --> B["Read source rows for window D"]
    B --> C["Transform deterministically"]
    C --> D["Write to temp table"]
    D --> E{"Checks pass?"}
    E -->|"no"| F["Fail run, alert, nothing published"]
    E -->|"yes"| G["In one transaction: delete partition D, insert from temp"]
    G --> H["Run for D can repeat any number of times: same result"]
```

**Worked example:** append vs partition overwrite (run in SQLite).

```sql
CREATE TABLE src_orders (order_id TEXT, order_date TEXT, amount REAL);
INSERT INTO src_orders VALUES ('O1','2024-06-01',100),('O2','2024-06-01',250),('O3','2024-06-02',80);
CREATE TABLE daily_sales (sales_date TEXT PRIMARY KEY, total REAL, orders INTEGER);

-- GOOD: replace exactly one partition (the run's date) inside one transaction.
BEGIN;
DELETE FROM daily_sales WHERE sales_date = '2024-06-01';
INSERT INTO daily_sales
SELECT order_date, SUM(amount), COUNT(*) FROM src_orders
WHERE order_date = '2024-06-01' GROUP BY order_date;
COMMIT;
-- run the same block again (a retry) and the table is unchanged:
-- | 2024-06-01 | 350.0 | 2 |
```

The same idea in other engines:

| Engine | Idempotent write for one day |
|---|---|
| Snowflake / Postgres | `BEGIN; DELETE ... WHERE d = :day; INSERT ...; COMMIT;` or `MERGE` by key |
| BigQuery | Write to the partition decorator `table$20260601` with `WRITE_TRUNCATE`, or `MERGE` |
| Spark + Parquet | `.mode("overwrite").option("partitionOverwriteMode", "dynamic")` |
| Delta Lake | `.option("replaceWhere", "txn_date = '2026-06-01'")` or `MERGE` |
| dbt | `incremental` model with `unique_key` and `merge`, or `insert_overwrite` |

**Common mistakes:**
- `WHERE created_at > now() - interval '1 day'`: a retry 3 hours later loses 3 hours of data and double counts others.
- Appending to the target, so every retry duplicates rows.
- Incremental load by `updated_at` with no overlap, missing rows from transactions that committed late.
- Backfilling 2 years with 50 parallel runs and knocking over the customer's database.
- Publishing a partial day because step 3 of 5 failed after step 2 already overwrote the target.

| Good | Bad |
|---|---|
| `WHERE ts >= :start AND ts < :end` from the scheduler | `WHERE ts > now() - 1 day` |
| Delete-then-insert or MERGE per partition | Plain INSERT |
| Write to temp, check, then swap | Write straight into the live table |
| Backfill with `max_active_runs=3` and a pool | Backfill everything at once |

**Practice task:** Write a Python script with SQLite that loads one day of orders into `daily_sales`. Run it 3 times for the same day and once for a second day.
**Done when:** the table has exactly 2 rows, the totals are right, and a crash halfway (raise an exception between delete and insert) leaves the old data in place because of the transaction.

**Learn more:** [Airflow best practices](https://airflow.apache.org/docs/apache-airflow/stable/best-practices.html), [Functional data engineering by Maxime Beauchemin](https://maximebeauchemin.medium.com/functional-data-engineering-a-modern-paradigm-for-batch-data-processing-2327ec32c42a).

**Say this in the interview:**

> "Every job I write is idempotent: it takes a fixed time window from the scheduler and overwrites exactly that partition, or merges by a business key. That way a retry or a backfill gives the same answer. I keep raw data immutable, so I can always rebuild. I write to a temp table, run checks, and only then swap, so nobody sees half a day. For backfills I limit concurrency, so I don't overload the customer's source system."

**They may ask next:**
- **How do you handle late-arriving data?** Reprocess a short lookback window on each run, or trigger a targeted backfill for the affected partitions.
- **Incremental by `updated_at`: what can go wrong?** Clock skew, late commits, and missing deletes; use an overlap window plus dedupe, and CDC if deletes matter.
- **What makes a backfill safe?** Independent partitions, limited concurrency, a shadow table for large changes, and telling users numbers will change.

---

## Airflow

**In one line:** Apache Airflow is a scheduler and runner for data workflows, where each workflow is a Python-defined DAG of tasks with dependencies, retries, schedules and a UI.

**Story:** The kitchen ticket rail in a busy restaurant.
- Each order is a ticket. The head chef knows the order: chop, then cook, then plate.
- If the gas runs out, the cook retries in 5 minutes. If the fish has not arrived, the station waits for the delivery boy (a sensor).
- Only two people may use the tandoor at once (a pool).
- The head chef does not cook. He watches the rail and tells people when to start. Airflow is the head chef, not the cook.

**Why an FDE needs it:**
- Airflow (open source, or managed as Astronomer, Amazon MWAA or Google Cloud Composer) is the most common orchestrator in enterprise data teams. You will join a customer that already runs it, or set it up for one.
- The Aced guide lists Airflow in the core FDE data stack, next to Snowflake, BigQuery, Databricks and dbt (reported, 2026).
- Most interview questions are about doing it right: idempotent tasks, catchup, backfills, sensors, XCom size.

**How it works:** the parts below cover the core ideas, scheduling, task behaviour and the Airflow 3 changes.

### Airflow core ideas

| Concept | What it is |
|---|---|
| **DAG** | A workflow: tasks plus dependencies, with a schedule. Defined in a Python file. |
| **Task** | One unit of work: run a query, call an API, copy a file. |
| **Operator** | A ready-made task type: `BashOperator`, `SQLExecuteQueryOperator`, `KubernetesPodOperator`, plus hundreds in provider packages. |
| **TaskFlow API** | Write a task as a plain Python function with `@task`. Return values pass to the next task through XCom. |
| **Sensor** | A task that waits for something: a file on SFTP, a row in a table, another DAG. |
| **DAG run** | One execution of a DAG for one data interval (for example "business day 2026-06-01"). |
| **Data interval / logical date** | The time window this run is responsible for. Use it in queries, never `now()`. |
| **XCom** | Small values passed between tasks (a file path, a row count). Stored in the metadata DB. Not for data. |
| **Pool** | A limited number of slots shared by tasks, to protect a fragile system. |
| **Connection** | Stored credentials for a system (`legacy_pg`, `snowflake_dwh`), ideally backed by a secrets manager. |
| **Executor** | How tasks run: Local, Celery workers, Kubernetes pods, or Edge workers in Airflow 3. |

Components: the **scheduler** decides what runs, the **DAG processor** parses DAG files, **workers** run tasks, the **API server** serves the UI and REST API, and a **metadata database** (Postgres) stores state.

### Operators vs the TaskFlow API

```python
# Classic operator style
from airflow.providers.standard.operators.python import PythonOperator

def count_rows(**context):
    ...

count = PythonOperator(task_id="count_rows", python_callable=count_rows)
```

```python
# TaskFlow style: a decorated function; return values become XComs automatically
from airflow.sdk import task

@task
def count_rows(path: str) -> int:
    ...
    return 42

n = count_rows("s3://bucket/key")   # n is an XComArg; pass it to the next task
```

- Use **operators** when a provider already does the job well (`SQLExecuteQueryOperator`, `SFTPSensor`, `KubernetesPodOperator`).
- Use **TaskFlow** for custom Python glue. It reads better and wires dependencies from function arguments.
- Mix them freely. `a >> b` sets order between any two tasks.
- Keep heavy work **out** of the Airflow worker. Airflow should tell Snowflake, Spark or a Kubernetes pod to do the work, not load 10 GB into a Python list.

### Scheduling, catchup and backfill

- `schedule` takes a cron string, a preset like `"@daily"`, a timetable object, or assets (run when upstream data updates).
- A run for a data interval starts **after** the interval ends. The run for business day June 1 starts at 00:00 on June 2.
- **Airflow 3 trap:** a bare cron string now gives a **zero-width** interval (`CronTriggerTimetable`), so `data_interval_start == data_interval_end == run time`. If your SQL uses the interval to mean "yesterday", pass `CronDataIntervalTimetable` explicitly or set `[scheduler] create_cron_data_intervals = True`. Teams upgrading from 2.x have hit this.
- **catchup:** when `True`, Airflow creates runs for every missed interval since `start_date`. In Airflow 3 the default is `False`.
- **Backfill** in Airflow 3 is run by the scheduler and started from the UI, API or CLI:

```bash
airflow backfill create --dag-id bank_nightly_load \
    --from-date 2026-01-01 --to-date 2026-03-31 \
    --reprocess-behavior failed \
    --max-active-runs 3
```

`--reprocess-behavior` is `none` (only missing runs), `failed` (missing and failed), or `completed` (re-run everything).

### Retries, sensors, XComs and pools

- **Retries:** set `retries`, `retry_delay` and `retry_exponential_backoff` in `default_args`. Retries only help if the task is idempotent.
- **Sensors:** use `mode="reschedule"` or `deferrable=True` so a sensor waiting 6 hours does not hold a worker slot. Always set a `timeout`, so a missing file fails loudly instead of waiting forever.
- **XComs:** pass a path or a count, never a DataFrame. Big XComs bloat the metadata DB and slow the scheduler. For larger values, write to S3 and pass the key (or use an object-storage XCom backend).
- **Pools:** create a pool `legacy_pg` with 2 slots and set `pool="legacy_pg"` on every task that hits the old database. Now 30 parallel backfill runs still send at most 2 queries.
- **Top-level code:** the DAG file is parsed every few seconds. Do not call databases or APIs at import time.
- **Alerts:** use `on_failure_callback` to page or post to Slack. In Airflow 3, SLAs were removed and replaced by Deadline Alerts (added in 3.1, still marked experimental).

### What changed in Airflow 3

Airflow 3.0 was released on 2025-04-22. The current line at the time of writing is 3.4 (2026-11). The changes you should know:

| Area | Airflow 2.x | Airflow 3.x |
|---|---|---|
| Authoring imports | `from airflow.decorators import dag, task`, `from airflow.models import DAG` | `from airflow.sdk import dag, task, DAG` (Task SDK) |
| Core operators | `airflow.operators.bash`, `airflow.operators.python` | `apache-airflow-providers-standard` package: `airflow.providers.standard.operators.bash` |
| DB access from tasks | Tasks could open a metadata DB session | Removed. Tasks talk to the API server through the Task Execution API |
| Schedule argument | `schedule_interval` (deprecated in 2.4+) | `schedule` only |
| Cron string meaning | Data interval timetable (logical date = interval start) | Trigger timetable by default (zero-width interval) |
| `catchup` default | `True` | `False` |
| Context keys | `execution_date`, `next_ds`, `prev_ds` | Removed; use `logical_date`, `data_interval_start/end`. Manual runs may have no logical date |
| Backfill | CLI process on your laptop or a box | Managed by the scheduler, visible in the UI |
| Datasets | `Dataset` | Renamed to `Asset` (`airflow.sdk.Asset`), plus event-driven scheduling from external sources |
| SubDAGs | Deprecated | Removed; use TaskGroups |
| SLAs | `sla=` on tasks | Removed; Deadline Alerts (3.1+, still marked experimental) |
| UI and server | Flask webserver, `airflow webserver` | React UI, `airflow api-server`; DAG processor runs as its own service |
| DAG versioning | A run could pick up a changed DAG mid-run | With a versioned DAG bundle (such as Git), a run keeps the DAG version it started with. The default local folder bundle is not versioned, so tasks still run the latest code |
| REST API | `/api/v1` | `/api/v2` |

### Airflow: worked example DAG

**Diagram:** the nightly load for Sahyadri Bank (a fictional bank).

```mermaid
flowchart LR
    A["extract_accounts: legacy Postgres, pool legacy_pg"] --> D["load_raw: COPY INTO Snowflake raw"]
    B["wait_for_branch_file: SFTP sensor"] --> C["copy_branch_file: SFTP to S3"]
    C --> D
    D --> E["dbt_build: models, snapshots, tests"]
    E --> F["quality_gate: SQL check"]
```

**Worked example:** extract from a legacy Postgres and an SFTP CSV, land in S3, load to a Snowflake raw stage, run dbt, then a quality gate. Airflow 3.x style.

```python
"""Sahyadri Bank nightly load (Airflow 3.x, Task SDK style).

legacy Postgres + mainframe SFTP CSV -> S3 landing -> Snowflake raw -> dbt build -> quality gate
"""
from __future__ import annotations

import tempfile
from datetime import timedelta

import pendulum
from airflow.sdk import dag, task
from airflow.timetables.interval import CronDataIntervalTimetable   # current docs also show: from airflow.sdk import CronDataIntervalTimetable
from airflow.providers.amazon.aws.hooks.s3 import S3Hook
from airflow.providers.common.sql.operators.sql import SQLCheckOperator, SQLExecuteQueryOperator
from airflow.providers.postgres.hooks.postgres import PostgresHook
from airflow.providers.sftp.hooks.sftp import SFTPHook
from airflow.providers.sftp.sensors.sftp import SFTPSensor
from airflow.providers.standard.operators.bash import BashOperator

BUCKET = "sahyadri-landing"
IST = pendulum.timezone("Asia/Kolkata")


@dag(
    dag_id="bank_nightly_load",
    # A real "yesterday" window: data_interval_start = 00:00, data_interval_end = next 00:00.
    # A bare cron string in Airflow 3 gives a zero-width interval instead.
    schedule=CronDataIntervalTimetable("0 0 * * *", timezone=IST),
    start_date=pendulum.datetime(2026, 1, 1, tz=IST),
    catchup=False,          # the Airflow 3 default; backfill on purpose with the CLI
    max_active_runs=1,      # one business day at a time
    default_args={
        "retries": 3,
        "retry_delay": timedelta(minutes=5),
        "retry_exponential_backoff": True,
    },
    tags=["bank", "nightly"],
)
def bank_nightly_load():

    @task(pool="legacy_pg")  # pool with 2 slots: never hit the old database with 20 queries
    def extract_accounts(data_interval_start=None, data_interval_end=None, ds=None) -> str:
        """Copy one day of changed rows out of the legacy Postgres. Returns a small S3 key."""
        sql = f"""
            COPY (
              -- keep the legacy column names; dbt renames them later (stg_core__accounts)
              SELECT acct_no, cust_no, prod_cd, bal, status, updated_at
              FROM accounts
              WHERE updated_at >= '{data_interval_start.isoformat()}'
                AND updated_at <  '{data_interval_end.isoformat()}'
            ) TO STDOUT WITH CSV HEADER
        """
        key = f"core_accounts/{ds}/accounts.csv"          # same key on every retry
        with tempfile.NamedTemporaryFile(suffix=".csv") as tmp:
            PostgresHook(postgres_conn_id="legacy_pg").copy_expert(sql, tmp.name)
            S3Hook(aws_conn_id="aws_landing").load_file(
                filename=tmp.name, key=key, bucket_name=BUCKET, replace=True
            )
        return key                                        # XCom: a path, not the data

    wait_for_branch_file = SFTPSensor(
        task_id="wait_for_branch_file",
        sftp_conn_id="mainframe_sftp",
        path="/outbound/branches_{{ ds_nodash }}.csv",
        poke_interval=300,          # check every 5 minutes
        timeout=6 * 60 * 60,        # give up after 6 hours and alert
        mode="reschedule",          # free the worker slot between checks
    )

    @task
    def copy_branch_file(ds=None, ds_nodash=None) -> str:
        key = f"branches/{ds}/branches.csv"
        with tempfile.NamedTemporaryFile(suffix=".csv") as tmp:
            SFTPHook(ssh_conn_id="mainframe_sftp").retrieve_file(
                f"/outbound/branches_{ds_nodash}.csv", tmp.name
            )
            S3Hook(aws_conn_id="aws_landing").load_file(
                filename=tmp.name, key=key, bucket_name=BUCKET, replace=True
            )
        return key

    load_raw = SQLExecuteQueryOperator(
        task_id="load_raw",
        conn_id="snowflake_dwh",
        sql=[
            # delete-then-load makes the task safe to re-run for the same day
            "DELETE FROM raw.core_accounts WHERE _load_date = '{{ ds }}'",
            # name the target columns: _loaded_at is left out, so it takes its
            # column default (DEFAULT CURRENT_TIMESTAMP() in the table DDL)
            """COPY INTO raw.core_accounts (acct_no, cust_no, prod_cd, bal, status, updated_at, _load_date)
               FROM (SELECT t.$1, t.$2, t.$3, t.$4, t.$5, t.$6, '{{ ds }}'::date
                     FROM @raw.landing/core_accounts/{{ ds }}/ t)
               FILE_FORMAT = (TYPE = CSV SKIP_HEADER = 1 FIELD_OPTIONALLY_ENCLOSED_BY = '"')
               FORCE = TRUE""",
            "DELETE FROM raw.branches WHERE _load_date = '{{ ds }}'",
            """COPY INTO raw.branches (branch_code, branch_name, opened_on, cash_limit, _load_date)
               FROM (SELECT t.$1, t.$2, t.$3, t.$4, '{{ ds }}'::date
                     FROM @raw.landing/branches/{{ ds }}/ t)
               FILE_FORMAT = (TYPE = CSV SKIP_HEADER = 1)
               FORCE = TRUE""",
        ],
    )

    dbt_build = BashOperator(
        task_id="dbt_build",
        # build = run models + snapshots + tests, in dependency order
        bash_command=(
            "cd /opt/dbt/sahyadri && "
            "dbt build --select tag:nightly --vars '{run_date: \"{{ ds }}\"}' --target prod"
        ),
    )

    quality_gate = SQLCheckOperator(
        task_id="quality_gate",
        conn_id="snowflake_dwh",
        # every value in the first row must be true, or the task fails
        sql="""
            SELECT
              COUNT(*) > 0                                   AS has_rows,
              COUNT(*) = COUNT(DISTINCT account_id)          AS no_duplicate_accounts,
              SUM(CASE WHEN customer_sk IS NULL THEN 1 ELSE 0 END) = 0 AS every_account_has_customer
            FROM marts.fct_account_daily
            WHERE balance_date = '{{ ds }}'
        """,
    )

    accounts_key = extract_accounts()
    branches_key = copy_branch_file()
    wait_for_branch_file >> branches_key
    [accounts_key, branches_key] >> load_raw >> dbt_build >> quality_gate


bank_nightly_load()
```

Why each choice matters:
- **`FORCE = TRUE` after a delete.** Snowflake's `COPY INTO` remembers which files it already loaded and skips them. On a re-run, the `DELETE` would remove the day and the `COPY` would then load nothing. `FORCE` reloads, and the `DELETE` before it stops doubles.
- **Same S3 key on every retry**, so a retry overwrites instead of adding a second file.
- **`pool="legacy_pg"`** protects the old database during backfills.
- **The sensor uses `mode="reschedule"`** and a 6-hour timeout, so a missing mainframe file becomes an alert, not a stuck worker.
- **Interval values come from the scheduler.** The f-string here is fine because the values come from Airflow, not users. For any user-supplied value, use bound parameters.
- **On Airflow 2.x:** import `dag` and `task` from `airflow.decorators`, `BashOperator` from `airflow.operators.bash`, and the default cron behaviour already gives a data interval.

### Airflow: mistakes, practice and interview

**Common mistakes:**
- Using `datetime.now()` inside tasks instead of the data interval.
- Passing DataFrames through XCom.
- Doing heavy processing in the Airflow worker instead of pushing it to the warehouse or Spark.
- Sensors in `poke` mode with no timeout, filling all worker slots.
- A dynamic `start_date` like `datetime.now()`, which confuses the scheduler.
- Setting `catchup=True` on a new DAG with a 2-year-old `start_date` and launching 700 runs.
- Upgrading to Airflow 3 without checking the cron data-interval change, so "yesterday" becomes "today".

| Good | Bad |
|---|---|
| Task reads `data_interval_start/end` | Task reads `now()` |
| XCom holds an S3 key | XCom holds 200 MB of JSON |
| Airflow tells Snowflake to run `COPY INTO` | Airflow downloads the data and inserts row by row |
| Pool and `max_active_runs` on backfills | 50 parallel runs against a legacy DB |

**Practice task:** Run Airflow locally (`pip install apache-airflow` in a fresh venv, then `airflow standalone`) and write a 3-task DAG: create a SQLite table, load one day of a CSV into it idempotently, and check the row count with `SQLCheckOperator`. Trigger it twice for the same date, then backfill 5 days.
**Done when:**
- The second run for a date leaves the same row count.
- The backfill creates 5 runs with at most 2 running at once.
- You can point to the data interval of each run in the UI.

**Learn more:** [Airflow docs](https://airflow.apache.org/docs/apache-airflow/stable/index.html), [Upgrading to Airflow 3](https://airflow.apache.org/docs/apache-airflow/stable/installation/upgrading_to_airflow3.html), [Backfill](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/backfill.html).

**Say this in the interview:**

> "I use Airflow as the conductor, not the engine. Tasks tell Snowflake, Spark or a pod to do the heavy work, and pass only small things like file paths through XCom. Every task reads its data interval from the scheduler and overwrites its own partition, so retries and backfills are safe. I put fragile systems behind pools, use reschedule or deferrable sensors with timeouts, and limit backfill concurrency. On Airflow 3 I watch for the new imports from the Task SDK and the change in how cron schedules set the data interval."

**They may ask next:**
- **What is catchup?** Creating runs for every missed interval since `start_date`; off by default in Airflow 3, and I backfill on purpose instead.
- **Why not pass data through XCom?** It is stored in the metadata database; large values slow the scheduler. Pass a pointer to S3 instead.
- **Sensor poke vs reschedule vs deferrable?** Poke holds a worker slot the whole time; reschedule frees it between checks; deferrable hands the wait to the triggerer process.
- **Airflow vs Dagster vs Prefect?** Airflow is the most common in enterprises; Dagster is asset-centred with strong typing and lineage; Prefect is lighter Python-first. I pick what the customer already runs.

---

## Apache Spark and PySpark

**In one line:** Apache Spark is an engine that splits a big data job into many small tasks and runs them in parallel on a cluster; PySpark is its Python API.

**Story:** Counting votes after an election.
- One person cannot count 10 lakh ballots in a night. So the returning officer (the **driver**) splits the boxes across 50 counting tables (the **executors**).
- Each table counts its own boxes. No talking needed. That is a **narrow** step.
- Then all tables must send their counts **per candidate** to one place per candidate. Papers move across the hall. That is a **shuffle**, and it is the slow part.
- If one booth had 5 lakh ballots and the rest had 10 thousand each, one table works all night while others go home. That is **skew**.

**Why an FDE needs it:**
- Databricks interviews ask about Spark, and Scale AI asks for PySpark and data cleaning (reported by the Aced guide, 2026). Palantir Foundry's Python transforms can run on Spark DataFrames (Foundry also has single-node "lightweight" transforms with pandas or Polars for smaller data).
- When a customer's data does not fit in one machine (a bank's 5 billion card transactions), you need Spark or a warehouse.
- Most real work is not writing new jobs. It is "why is this job slow or failing?", which needs the mental model below.

**How it works:** the sub-parts below go from the execution model to joins, skew, AQE and writing files.

### Driver, executors and lazy evaluation

- The **driver** runs your Python program, builds the plan and hands out tasks. The **executors** are JVM processes on worker nodes that run tasks and hold cached data.
- A **DataFrame** is a description of a computation, not the data. Code like `df.filter(...).join(...)` only builds a plan. This is **lazy evaluation**.
- **Transformations** (`select`, `filter`, `join`, `groupBy`, `withColumn`) return a new DataFrame and do nothing yet.
- **Actions** (`count`, `collect`, `show`, `write`, `toPandas`) make Spark run the plan.
- Because it is lazy, the **Catalyst** optimizer sees the whole plan and can push filters down to the file read, prune columns, and pick join strategies. `df.explain("formatted")` shows the plan.
- PySpark DataFrame code runs as JVM code. Plain Python UDFs break this: each row goes to a Python worker and back. Prefer built-in functions in `pyspark.sql.functions`; if you must, use pandas UDFs (Arrow-based, vectorized).

### Narrow vs wide, stages and shuffles

| | Narrow transformation | Wide transformation |
|---|---|---|
| **Meaning** | Each output partition needs one input partition | Output partitions need data from many input partitions |
| **Examples** | `select`, `filter`, `withColumn`, `union` | `groupBy`, `join` (non-broadcast), `distinct`, `orderBy`, window `partitionBy` |
| **Data movement** | None | A **shuffle**: write to local disk, send over the network |
| **Cost** | Cheap | The most expensive thing in Spark |

- A **job** is created per action. A job is split into **stages** at every shuffle boundary. A stage is split into **tasks**, one per partition.
- **Partitions:** reading files gives about one partition per 128 MB (`spark.sql.files.maxPartitionBytes`). After a shuffle, Spark uses `spark.sql.shuffle.partitions` (default 200), and AQE then merges small ones.
- `repartition(n)` does a full shuffle to n partitions. `coalesce(n)` only merges partitions without a shuffle, so use it to reduce the file count before a write.

**Diagram:** the stages of the daily job below.

```mermaid
flowchart LR
    subgraph S1["Stage 1: narrow"]
      A["Read Parquet, 40 tasks"] --> B["filter amount > 0"] --> C["select columns"]
    end
    subgraph S2["Stage 2: after shuffle by txn_id"]
      D["row_number window, keep latest"] --> E["broadcast join merchants"]
    end
    subgraph S3["Stage 3: after shuffle by category"]
      F["groupBy and sum"] --> G["write partitioned Parquet"]
    end
    C -->|"shuffle"| D
    E -->|"shuffle"| F
```

### Joins: broadcast vs sort-merge

| Strategy | How it works | When Spark picks it |
|---|---|---|
| **Broadcast hash join** | Copy the small table to every executor; the big table does not move | Small side under `spark.sql.autoBroadcastJoinThreshold` (default 10 MB), or a `broadcast()` hint |
| **Sort-merge join** | Shuffle both sides by the join key, sort, then merge | Default for two big tables |
| **Shuffle hash join** | Shuffle both, build a hash table per partition | When one side is medium and hinted (`SHUFFLE_HASH`) or preferred |

- Hints: `F.broadcast(df)`, or SQL `/*+ BROADCAST(m) */`, `MERGE`, `SHUFFLE_HASH`.
- Do not broadcast a 2 GB table: it is collected to the driver first and can cause out-of-memory errors.

### Skew and salting

Skew means one key holds far more rows than others. In a sort-merge join or `groupBy`, all rows of that key land in one task. The Spark UI shows 199 tasks finishing in 20 seconds and one task running for 40 minutes.

Fixes, in order:
1. **Let AQE split it.** With `spark.sql.adaptive.skewJoin.enabled` (on by default), a partition bigger than 5x the median and above 256 MB is split for sort-merge joins.
2. **Broadcast the other side** if it is small enough.
3. **Filter or handle the hot key separately**, for example null keys or a "UNKNOWN" merchant. Nulls never match in an equi-join anyway, so filter them before the join.
4. **Salt the key:** add a random number 0..N-1 to the big side, and copy the small side N times with each salt value. The hot key now spreads over N tasks.

A small simulation (run in Python, not Spark) shows the effect: 1 million rows, one merchant owns 60% of them, 8 partitions.

```text
no salt        biggest partition = 649,930  average =   125,000  ratio = 5.2x
salt 0..7      biggest partition = 200,010  average =   125,000  ratio = 1.6x
```

### AQE, caching and writing files

- **AQE (Adaptive Query Execution)** re-plans the query at each shuffle using real sizes. It merges tiny shuffle partitions, switches a sort-merge join to broadcast when one side turned out small, and splits skewed partitions. On by default since Spark 3.2.
- **Caching:** `df.cache()` keeps a DataFrame in executor memory (spilling to disk) after the first action. Cache only when you reuse a DataFrame in 2+ actions, and `unpersist()` it after. Caching everything evicts useful data and slows jobs down.
- **Writing:** write Parquet or Delta, partitioned by a low-cardinality column you filter on, usually a date. Never partition by `customer_id` (millions of folders).
- **Small files:** 10,000 files of 50 KB are slower to read than 40 files of 128 MB. Fix with `coalesce` before writing, Delta `OPTIMIZE`, or AQE coalescing.
- **Dynamic partition overwrite:** `.option("partitionOverwriteMode", "dynamic")` replaces only the partitions present in the output, so re-runs are idempotent.

### Spark: worked example

**Worked example:** a daily job with a dedupe, a broadcast join, an aggregate and an idempotent write. Then salting and a Delta upsert. Works on Spark 3.5 and 4.x.

```python
from pyspark.sql import SparkSession, Window
from pyspark.sql import functions as F

spark = (
    SparkSession.builder.appName("daily-txn-summary")
    .config("spark.sql.adaptive.enabled", "true")          # on by default since Spark 3.2
    .getOrCreate()
)

run_date = "2026-06-01"

# 1. Read only the partition we need (partition pruning: Spark lists one folder)
txns = (
    spark.read.parquet("s3://sahyadri-lake/bronze/txns/")
    .where(F.col("txn_date") == run_date)
    .select("txn_id", "account_id", "merchant_id", "amount", "currency", "_ingested_at", "txn_date")
)

# 2. Clean: drop bad rows, keep the latest copy of each txn (CDC can deliver twice)
latest_first = Window.partitionBy("txn_id").orderBy(F.col("_ingested_at").desc())
clean = (
    txns.where(F.col("amount").isNotNull() & (F.col("amount") > 0))
    .withColumn("rn", F.row_number().over(latest_first))     # wide: shuffle by txn_id
    .where("rn = 1")
    .drop("rn")
)

# 3. Join with a small dimension: broadcast it, so the big side does not shuffle
merchants = spark.read.parquet("s3://sahyadri-lake/silver/merchants/")   # ~50k rows
enriched = clean.join(F.broadcast(merchants), "merchant_id", "left")

# 4. Aggregate (wide: shuffle by merchant_category)
summary = (
    enriched.groupBy("txn_date", "merchant_category")
    .agg(F.count("*").alias("txns"), F.sum("amount").alias("total_amount"))
)

# 5. Write: replace only this day's folder, so a re-run is safe
(
    summary.write.mode("overwrite")
    .option("partitionOverwriteMode", "dynamic")
    .partitionBy("txn_date")
    .parquet("s3://sahyadri-lake/gold/daily_merchant_summary/")
)

# ----- salting a skewed join -----
SALT_BUCKETS = 16
big = enriched.withColumn("salt", (F.rand(seed=42) * SALT_BUCKETS).cast("int"))
rules = spark.read.parquet("s3://sahyadri-lake/silver/merchant_rules/")   # too big to broadcast
rules_salted = rules.crossJoin(spark.range(SALT_BUCKETS).withColumnRenamed("id", "salt"))
joined = big.join(rules_salted, ["merchant_id", "salt"]).drop("salt")

# ----- upsert into Delta Lake -----
from delta.tables import DeltaTable

updates = spark.read.parquet("s3://sahyadri-lake/bronze/customers/" + run_date)
target = DeltaTable.forName(spark, "silver.customers")
(
    target.alias("t")
    .merge(updates.alias("s"), "t.customer_id = s.customer_id")
    .whenMatchedUpdateAll(condition="s.updated_at > t.updated_at")   # ignore old replays
    .whenNotMatchedInsertAll()
    .execute()
)
```

Note on salting with `F.rand`: if a task is retried, it draws new random salts. That is fine for an inner join, because every salt value exists on the other side, so each row still matches exactly once.

### Walkthrough: why is my Spark job slow?

Go in this order. Say it out loud in the interview.

1. **Open the Spark UI, Jobs and Stages tabs.** Find the stage that takes most of the time. Do not guess.
2. **Look at task time spread in that stage.** Max task time much bigger than the median (for example 40 min vs 20 s) means **skew**. Fix with AQE skew join, broadcast, null filtering or salting.
3. **Look at shuffle read/write size.** Hundreds of GB of shuffle means a wide step you might avoid: broadcast the small side, filter and select columns before the join, pre-aggregate before joining.
4. **Look at spill (memory and disk).** Spill means partitions are too big for executor memory. Increase partitions, or give executors more memory.
5. **Count tasks.** 200 tiny tasks of 1 MB each: too many partitions, overhead dominates (AQE coalescing helps). 4 tasks on a 100-core cluster: too few, the cluster is idle.
6. **Check the input side.** Thousands of small files, no partition pruning (filter is not on the partition column), or reading CSV/JSON instead of Parquet. `explain()` should show `PartitionFilters` and `PushedFilters`.
7. **Check Python UDFs.** A plain Python UDF in the plan (`BatchEvalPython`) is often the bottleneck. Replace it with built-in functions.
8. **Check `collect()` and `toPandas()`.** Pulling a big result to the driver causes driver out-of-memory errors.
9. **Check repeated work.** The same expensive DataFrame used in 3 actions without `cache()` is computed 3 times.
10. **Only then add hardware.** More executors do not fix skew: the one slow task stays slow.

### Spark: mistakes, practice and interview

**Common mistakes:**
- Calling `count()` "to check" between every step, which runs the whole plan each time.
- `collect()` on a large DataFrame.
- Python UDFs for things `F.regexp_replace`, `F.when` or `F.to_date` already do.
- `partitionBy("customer_id")` on write, creating millions of tiny folders.
- Raising `spark.sql.shuffle.partitions` to 5000 for a 2 GB job.

| Good | Bad |
|---|---|
| Filter and select columns before joins | Join full tables, filter after |
| `F.broadcast(small_dim)` | Sort-merge join with a 5 MB table |
| Built-in functions | Python UDF per row |
| Partition by date, compact files | Partition by a high-cardinality ID |

**Practice task:** Install PySpark locally (`pip install pyspark`) and generate 5 million rows where one key has 50% of rows. Run a `groupBy` + join with AQE off (`spark.sql.adaptive.enabled=false`), then on, then with salting.
**Done when:** you can show the task time spread in the Spark UI (http://localhost:4040) for each run and explain which fix helped and why.

**Learn more:** [Spark SQL performance tuning](https://spark.apache.org/docs/latest/sql-performance-tuning.html), [PySpark docs](https://spark.apache.org/docs/latest/api/python/index.html).

**Say this in the interview:**

> "Spark builds a lazy plan; actions run it as jobs, split into stages at each shuffle, and tasks per partition. Shuffles are the expensive part, so I filter early, select only needed columns, and broadcast small dimensions. When a job is slow, I open the Spark UI and find the slowest stage first. If one task is much slower than the rest, it is skew, and I use AQE skew handling, null filtering or salting. I write partitioned Parquet or Delta with dynamic overwrite, so re-runs are idempotent."

**They may ask next:**
- **repartition vs coalesce?** `repartition` shuffles to any number and balances data; `coalesce` only reduces partitions without a shuffle.
- **What does AQE do?** It re-optimizes at shuffle boundaries using real statistics: merges small partitions, switches to broadcast joins, splits skewed partitions.
- **When do you cache?** When a DataFrame is reused in two or more actions and is expensive to compute, and only if it fits.
- **Why avoid Python UDFs?** Rows move between the JVM and Python workers, and Catalyst cannot optimize inside them.

---

## Data warehouse, data lake and lakehouse

**In one line:** A warehouse is a managed SQL database built for analytics, a lake is cheap files in object storage, and a lakehouse adds warehouse features (transactions, schemas, time travel) on top of lake files.

**Story:** Three ways to store grain in a village.
- **Warehouse:** the government godown. Every sack is weighed, labelled and on the right shelf. Fast to find, but you pay rent per shelf, and you must fit their sack format.
- **Lake:** a big open barn. Throw anything in, cheap. After a year, nobody can find anything and some sacks are rotten. A "data swamp".
- **Lakehouse:** the same cheap barn, but with a register at the door, labelled racks and a rule that a sack is either fully on the rack or not at all.

**Why an FDE needs it:**
- The enterprise-software FDE tier is about Snowflake, BigQuery, Redshift and Databricks. You will deploy into whichever one the customer already pays for.
- Customers ask "should we move to a lakehouse?" and "why is our Snowflake bill so high?". You need honest, specific answers.

**How it works:**

### Snowflake

- **Storage and compute are separate.** Data sits once in cloud storage in compressed columnar **micro-partitions** (50–500 MB of uncompressed data each), with min/max stats per column for pruning.
- **Virtual warehouses** are compute clusters (XS, S, M, L ... each size doubles credits per hour). Many warehouses read the same data without copying it, so the ETL warehouse does not slow down the BI warehouse.
- Billing is per second with a **60-second minimum each time a warehouse resumes**. Use `AUTO_SUSPEND` (for example 60 seconds) and `AUTO_RESUME`.
- **Multi-cluster warehouses** add clusters for many concurrent users; a bigger size helps one heavy query.
- **Time Travel:** query or restore data as it was in the past: 1 day by default, up to 90 days on Enterprise edition. Then, for permanent tables, 7 days of **Fail-safe**, which only Snowflake support can recover (transient and temporary tables have no Fail-safe).
- **Zero-copy clone:** `CREATE TABLE dev.x CLONE prod.x` makes a copy instantly without duplicating storage.
- Loading: `COPY INTO` from a stage, **Snowpipe** for continuous file loads, and Snowpipe Streaming for rows.

### BigQuery

- Fully serverless: no clusters to size. Compute is measured in **slots**.
- **On-demand pricing** charges by bytes scanned: $6.25 per TiB, first 1 TiB per month free (Google's pricing page). **Capacity pricing** (editions) buys slots instead.
- **Partition** tables by date and **cluster** by common filter columns. Set `require_partition_filter = TRUE` so nobody scans 5 years by accident.
- `SELECT *` scans every column, and `LIMIT 10` does not reduce bytes scanned on an unclustered table. Use the dry run to see bytes before running.

### Redshift

- A cluster-based warehouse from AWS, based on a columnar MPP design. **RA3** nodes separate storage (managed, in S3) from compute; **Redshift Serverless** bills by RPU-hours.
- You choose a **distribution style** (`KEY`, `EVEN`, `ALL`, `AUTO`) to decide which node holds which rows, and **sort keys** for range pruning. A bad distribution key causes data movement on every join.
- Fits customers who are deep in AWS. Redshift Spectrum queries files in S3.

### Databricks and Delta Lake

- Databricks runs Spark (plus its Photon engine and SQL warehouses) over files in the customer's own cloud storage. **Unity Catalog** governs tables, permissions and lineage. **MLflow** tracks ML experiments and models; it is part of the Databricks platform and often comes up in Databricks interviews (reported by the Aced guide, 2026).
- **Delta Lake** is an open table format: Parquet files plus a `_delta_log/` folder of JSON commit files. Each commit lists files added and removed.
- That log gives **ACID on files:** writers commit with optimistic concurrency, so readers see either the old version or the new one, never half.
- **Time travel:** `SELECT * FROM silver.customers VERSION AS OF 42` or `TIMESTAMP AS OF '2026-06-01'`. `DESCRIBE HISTORY` shows commits. `VACUUM` deletes old unreferenced files (7-day default retention), which also limits time travel.
- `MERGE INTO` for upserts, `OPTIMIZE` to compact small files, and liquid clustering (or older Z-ordering) to co-locate related rows.
- **Medallion architecture:** bronze (raw), silver (cleaned, conformed), gold (business aggregates and models).

### Apache Iceberg

- Another open table format, started at Netflix, now an Apache project. Metadata is a tree: a table metadata file points to **snapshots**, each snapshot to a manifest list, then **manifests**, then data files.
- **Hidden partitioning:** you declare `PARTITIONED BY (days(txn_ts))`; users filter on `txn_ts` and still get pruning. **Partition evolution** lets you change the scheme without rewriting old data.
- Needs a **catalog** (AWS Glue, a REST catalog such as Apache Polaris, Nessie, or a vendor catalog) that holds the pointer to the current metadata file.
- Engine-neutral: Spark, Trino, Flink, Snowflake, BigQuery, Athena and others can read and write it. That is the main reason customers pick it: no lock-in to one engine.
- Delta and Iceberg are getting closer: Delta's UniForm writes Iceberg metadata too, and Databricks bought Tabular (the company of Iceberg's creators) in 2024.

### Comparison table

| | Snowflake | BigQuery | Redshift | Databricks + Delta | Iceberg on a lake |
|---|---|---|---|---|---|
| **Model** | Managed warehouse | Serverless warehouse | Cluster or serverless warehouse | Lakehouse | Open table format |
| **Storage** | Snowflake-managed (or Iceberg tables) | Google-managed (or BigLake) | Managed storage on S3 | Customer's S3/ADLS/GCS | Customer's object storage |
| **Compute** | Virtual warehouses, per second | Slots: on-demand bytes or capacity | Nodes or RPUs | Clusters, SQL warehouses, serverless | Any engine |
| **Tuning knobs** | Warehouse size, clustering keys | Partition, cluster | Dist and sort keys | Partitioning, liquid clustering, OPTIMIZE | Partition spec, compaction |
| **Time travel** | 1 day default, up to 90 | 7 days default window | Snapshots | Yes, until VACUUM | Yes, until snapshots expire |
| **Best for** | SQL-heavy analytics, many teams, data sharing | GCP shops, spiky ad-hoc queries | AWS shops, steady BI | Spark, ML, streaming, big files | Multi-engine, avoiding lock-in |

### Cost traps

| Trap | What happens | Fix |
|---|---|---|
| Warehouse never suspends | A BI tool pings every 2 minutes, so a Large warehouse runs 24x7 | `AUTO_SUSPEND = 60`, separate small warehouse for BI, resource monitors |
| Tiny frequent jobs | 1,000 runs a day of 5 seconds each still bill 60 seconds each in Snowflake | Batch them, or use serverless tasks or Snowpipe |
| Oversized warehouse | XL for a query that is slow because of bad SQL | Fix the query and pruning first; size up only for real scans |
| Full scans in BigQuery | `SELECT *` on a 50 TB table costs about $300 per run | Partition filter required, select columns, dry run |
| Long Time Travel on churny tables | Every rewrite of a 1 TB table keeps old versions for 90 days | Short retention or transient tables for staging |
| All-purpose clusters on Databricks | Interactive clusters left running overnight | Job clusters, auto-termination, cluster policies |
| Small files | Millions of tiny files slow every read and raise API call costs | Compaction (`OPTIMIZE`), sensible write sizes |
| Copying data per team | Five copies of the same 10 TB table | Clones, views, data sharing |
| EL tool billing | Fivetran bills by monthly active rows; a full resync is expensive | Incremental syncs, exclude unused tables |

### Warehouses: diagram, commands and interview

**Diagram:**

```mermaid
flowchart TB
    subgraph WH["Warehouse: Snowflake"]
      S["Central storage: micro-partitions"]
      W1["ETL warehouse M"] --> S
      W2["BI warehouse S, multi-cluster"] --> S
      W3["Data science warehouse L"] --> S
    end
    subgraph LH["Lakehouse"]
      O["Object storage: Parquet files"]
      L["Table log: Delta or Iceberg metadata"]
      C["Catalog: Unity, Glue, Polaris"]
      E1["Spark"] --> L
      E2["SQL engine"] --> L
      C --> L
      L --> O
    end
```

**Worked example:** a few Snowflake and Delta commands you should know by heart.

```sql
-- Snowflake: a warehouse that sleeps after 60 s and a guard on spend
CREATE WAREHOUSE bi_wh WAREHOUSE_SIZE = 'SMALL' AUTO_SUSPEND = 60 AUTO_RESUME = TRUE;
CREATE RESOURCE MONITOR bi_monthly WITH CREDIT_QUOTA = 500
  TRIGGERS ON 90 PERCENT DO NOTIFY ON 100 PERCENT DO SUSPEND;
ALTER WAREHOUSE bi_wh SET RESOURCE_MONITOR = bi_monthly;

-- Snowflake: undo a bad load with Time Travel
CREATE OR REPLACE TABLE silver.customers_fixed CLONE silver.customers
  AT (TIMESTAMP => '2026-06-01 23:00:00'::timestamp_ltz);

-- Delta (Databricks SQL): see history and read an older version
DESCRIBE HISTORY silver.customers;
SELECT COUNT(*) FROM silver.customers VERSION AS OF 41;
RESTORE TABLE silver.customers TO VERSION AS OF 41;
OPTIMIZE silver.customers;
```

**Common mistakes:**
- Calling an S3 bucket of CSVs a "lakehouse". Without a table format, there are no transactions or time travel.
- Choosing a platform the customer does not already pay for. The best platform for an FDE is usually the one already signed.
- Using a warehouse like an OLTP database (single-row updates in a loop).
- Ignoring governance: who can see which column, where data lives (residency).

**Practice task:** Sign up for a Snowflake or BigQuery free trial. Load a 1 GB public dataset, run the same query with and without a partition or cluster filter, and compare bytes scanned and time.
**Done when:** you can show the query profile numbers and explain pruning in two sentences.

**Learn more:** [Snowflake warehouses](https://docs.snowflake.com/en/user-guide/warehouses-overview), [Delta Lake docs](https://docs.delta.io/latest/index.html), [Apache Iceberg docs](https://iceberg.apache.org/docs/latest/).

**Say this in the interview:**

> "A warehouse like Snowflake gives managed storage and separate compute clusters per workload, billed per second. A lake is cheap files, and a lakehouse adds a table format like Delta or Iceberg on top, which gives ACID commits, schema enforcement and time travel on plain Parquet. I usually go with what the customer already runs. If they need many engines on one copy of the data, I lean to Iceberg. And I always check the cost traps early: auto-suspend, full scans, small files and idle clusters."

**They may ask next:**
- **How does Delta give ACID on S3?** Each write adds a numbered commit file to `_delta_log`; writers use optimistic concurrency and readers read only committed file lists.
- **Delta vs Iceberg?** Both add transactions and time travel to Parquet; Delta is deepest in Databricks, Iceberg is the most engine-neutral with hidden partitioning and partition evolution.
- **Why separate storage and compute?** Each team gets its own compute without copying data, and you scale and pay for each independently.

---

## File formats: CSV, JSON, Parquet, Avro

**In one line:** CSV and JSON are row-based text formats people can read; Parquet is a columnar binary format for analytics; Avro is a row-based binary format with a schema, built for messages and evolving records.

**Story:** Storing exam results for a whole school.
- **CSV** is a register with one line per student. Easy to read, but to find the class average in maths you must read every line.
- **Parquet** keeps one notebook per subject. For the maths average, open only the maths notebook. The cover also says "lowest mark 12, highest 98", so you can skip notebooks that cannot match.
- **Avro** is a printed form with a fixed layout and a version number at the top. Good for passing one student's record between offices.

**Why an FDE needs it:**
- The mainframe sends fixed-width or CSV files. The modern app sends JSON. Kafka carries Avro. The lake stores Parquet. You will convert between all of them.
- Choosing CSV for a 500 GB lake table can make queries 10–50 times slower and more expensive than Parquet.

**How it works:**

| | CSV | JSON / JSON Lines | Parquet | Avro |
|---|---|---|---|---|
| **Layout** | Row, text | Row, text | Column, binary | Row, binary |
| **Schema** | None (header only) | None, self-describing keys | In the file footer | Required, stored with the data or in a registry |
| **Types** | All strings | Strings, numbers, bools, nested | Rich types, nested, decimals, timestamps | Rich types, nested, unions |
| **Compression** | Poor (gzip whole file) | Poor | Very good per column (dictionary, RLE, Snappy/Zstd) | Good per block |
| **Splittable for Spark** | Yes if not gzipped | JSON Lines yes | Yes, by row group | Yes |
| **Read 3 of 100 columns** | Reads all | Reads all | Reads only 3 | Reads all |
| **Schema evolution** | Breaks on new columns | Flexible but unchecked | Add columns OK, rename is hard | Strong rules: add with default, reader/writer schemas |
| **Best for** | Exchange with legacy and humans | APIs, logs, raw landing | Lake and warehouse tables | Kafka messages, CDC, row-at-a-time pipelines |

Parquet internals, because interviewers ask:
- A file has **row groups** (often 128 MB). Inside each, one **column chunk** per column, split into pages.
- The **footer** holds the schema and **min/max statistics** per column chunk. Engines skip row groups whose min/max cannot match the filter. This is **predicate pushdown**.
- Delta and Iceberg are not file formats. They are **table formats**: metadata layers over many Parquet files.

CSV traps from legacy systems: commas inside quoted names, embedded newlines, a different encoding (EBCDIC from mainframes, Windows-1252), dates as `DD/MM/YYYY`, numbers with Indian grouping like `1,00,000`, a trailer row with the record count, and fixed-width files described by a COBOL copybook.

Avro and Kafka: the schema lives in a [Schema Registry](kafka.md#schema-registry-with-avro-and-protobuf). Producers can only register compatible changes, so consumers do not break.

**Diagram:**

```mermaid
flowchart LR
    A["Mainframe: fixed-width or CSV, EBCDIC"] -->|"decode, validate"| D["Bronze: Parquet or Delta"]
    B["App API: JSON"] -->|"land raw, parse later"| D
    C["Kafka CDC: Avro + Schema Registry"] -->|"sink connector"| D
    D --> E["Silver and gold: Parquet / Delta / Iceberg"]
```

**Worked example:** reading a messy CSV safely in PySpark with an explicit schema and a bad-records column.

```python
from pyspark.sql import functions as F
from pyspark.sql.types import StructType, StructField, StringType

schema = StructType([
    StructField("branch_code", StringType()),
    StructField("branch_name", StringType()),
    StructField("opened_on", StringType()),      # parse dates ourselves
    StructField("cash_limit", StringType()),
    StructField("_corrupt_record", StringType()),
])

raw = (spark.read
       .option("header", True)
       .option("mode", "PERMISSIVE")                     # keep bad lines, do not crash
       .option("columnNameOfCorruptRecord", "_corrupt_record")
       .option("multiLine", True)                        # quoted fields with newlines
       .option("encoding", "UTF-8")
       .schema(schema)
       .csv("s3://sahyadri-landing/branches/2026-06-01/"))

raw = raw.cache()   # Spark requires caching before filtering only on the corrupt column
bad = raw.where(F.col("_corrupt_record").isNotNull())
good = (raw.where(F.col("_corrupt_record").isNull())
        .withColumn("opened_on", F.to_date("opened_on", "dd/MM/yyyy"))
        .withColumn("cash_limit", F.regexp_replace("cash_limit", ",", "").cast("decimal(18,2)"))
        .drop("_corrupt_record"))

bad.write.mode("overwrite").json("s3://sahyadri-lake/quarantine/branches/2026-06-01/")
good.write.mode("overwrite").parquet("s3://sahyadri-lake/bronze/branches/load_date=2026-06-01/")
```

**Common mistakes:**
- Letting Spark infer CSV schemas in production. Account numbers like `000123` lose their leading zeros.
- Storing the lake as gzipped CSV.
- Using floats for money. Use `DECIMAL(18,2)` or larger.
- Writing JSON with no schema checks, then discovering field type drift months later.

| Good | Bad |
|---|---|
| Explicit schema, keep IDs as strings | `inferSchema=true` on account numbers |
| Quarantine bad rows and count them | Drop them silently |
| Parquet or Delta for tables | CSV in the lake |

**Practice task:** Write a 1,000-row CSV with 5 bad lines (wrong column count, bad date, embedded newline). Read it with the code above in local PySpark.
**Done when:** exactly 5 rows land in quarantine, the rest parse, and the Parquet output is smaller than the CSV.

**Learn more:** [Apache Parquet docs](https://parquet.apache.org/docs/), [Apache Avro specification](https://avro.apache.org/docs/).

**Say this in the interview:**

> "For analytics tables I use Parquet, usually under Delta or Iceberg, because it is columnar, compressed, and has min/max stats so engines skip data. For Kafka and CDC I use Avro with a schema registry, because it is row-based and has clear evolution rules. CSV and JSON are for exchange and raw landing only. With legacy files I always use an explicit schema, keep IDs as strings, use decimals for money, and quarantine bad rows instead of dropping them."

**They may ask next:**
- **What is predicate pushdown?** The engine passes the filter to the reader, which skips row groups using footer min/max stats.
- **Why is Avro good for Kafka?** Compact rows, and writer/reader schema rules let producers and consumers evolve separately.

---

## dbt

**In one line:** dbt (data build tool) lets you write warehouse transforms as version-controlled SQL `SELECT` files, and it builds them in dependency order, tests them and documents them.

**Story:** A recipe book in a sweet shop.
- Each recipe (a **model**) says what it is made from: "kaju katli uses cashew paste and sugar syrup".
- The head cook reads all recipes and works out the order: make syrup first, then paste, then katli. Nobody writes the order by hand.
- Before a tray goes to the counter, someone tastes it (a **test**).
- Every recipe is in one book that everyone can read and correct (Git).

**Why an FDE needs it:**
- dbt is the standard transform layer in the modern stack the Aced guide lists for FDEs (Snowflake, BigQuery, Databricks, dbt, Airflow). Many customers already have a dbt project; you will add models to it.
- It turns SQL into software: code review, CI, tests and docs. That is how you hand a pipeline over to the customer's team and leave.

**How it works:**

| Piece | What it does |
|---|---|
| **Model** | A `.sql` file with one `SELECT`. dbt wraps it in `CREATE TABLE/VIEW AS`. |
| **`ref('model')`** | Points to another model. dbt builds the DAG from these and resolves the right schema per environment. |
| **`source('src', 'table')`** | Points to a raw table loaded by someone else. Declared in YAML, with freshness rules. |
| **Materialization** | `view`, `table`, `incremental`, `ephemeral` (inlined CTE), `materialized_view`. |
| **Data tests** | `unique`, `not_null`, `accepted_values`, `relationships`, plus custom SQL tests that return failing rows. Under the `data_tests:` key since dbt 1.8. |
| **Unit tests** | Since dbt 1.8: give fixed input rows and expected output rows for one model. |
| **Snapshots** | Record changes in a source table over time as SCD Type 2. |
| **Seeds** | Small CSVs in the repo (country codes, branch mapping) loaded as tables. |
| **Macros** | Jinja functions to reuse SQL. |
| **`dbt build`** | Runs models, tests, snapshots and seeds in DAG order; a failed test stops the models downstream of it. |

**Incremental models** process only new or changed rows. On the first run (or `--full-refresh`) they build the full table. After that, `is_incremental()` is true and you filter to recent rows. With `incremental_strategy='merge'` and a `unique_key`, dbt generates a `MERGE` so reloaded rows update instead of duplicating. Other strategies: `append`, `delete+insert`, `insert_overwrite` (by partition) and `microbatch` (dbt 1.9+, processes time batches and can backfill by date range).

**Diagram:**

```mermaid
flowchart LR
    S1["source: raw.core_accounts"] --> M1["stg_core__accounts"]
    S2["source: raw.app_customers"] --> M2["stg_app__customers"]
    S3["snapshot: customers_snapshot"] --> M4["dim_customer"]
    M2 --> S3
    M1 --> M3["int_accounts_enriched"]
    M4 --> M5["fct_account_daily"]
    M3 --> M5
    T["data tests"] -.-> M4
    T -.-> M5
```

**Worked example:** a small dbt project for Sahyadri Bank.

`models/staging/_sources.yml`:

```yaml
sources:
  - name: core
    schema: raw
    config:
      loaded_at_field: _loaded_at
      freshness:
        warn_after: {count: 26, period: hour}
        error_after: {count: 36, period: hour}
    tables:
      - name: core_accounts
      - name: app_customers
```

(`freshness` moved under `config:` in dbt 1.9 and `loaded_at_field` in dbt 1.10; older versions put them at the top level of the source.)

`models/staging/stg_core__accounts.sql`:

```sql
with src as (
    select * from {{ source('core', 'core_accounts') }}
),
renamed as (
    select
        trim(acct_no)                          as account_id,
        trim(cust_no)                          as customer_id,
        upper(prod_cd)                         as product_code,
        cast(bal as decimal(18, 2))            as balance,
        case status when 'A' then 'ACTIVE'
                    when 'C' then 'CLOSED'
                    else 'UNKNOWN' end         as status,
        updated_at,
        _load_date
    from src
)
select * from renamed
qualify row_number() over (partition by account_id order by updated_at desc, _load_date desc) = 1
```

`models/marts/fct_account_daily.sql`, an incremental model with merge:

```sql
{{ config(
    materialized = 'incremental',
    incremental_strategy = 'merge',
    unique_key = ['account_id', 'balance_date'],
    on_schema_change = 'append_new_columns',
    tags = ['nightly']
) }}

select
    a.account_id,
    d.customer_sk,
    cast('{{ var("run_date") }}' as date)  as balance_date,
    a.balance,
    a.status
from {{ ref('stg_core__accounts') }} a
left join {{ ref('dim_customer') }} d
  on d.customer_id = a.customer_id
 and d.dbt_valid_to is null                 -- current version of the customer
{% if is_incremental() %}
where a._load_date >= dateadd(day, -3, cast('{{ var("run_date") }}' as date))  -- 3-day lookback
{% endif %}
```

`models/marts/_marts.yml`, data tests (dbt 1.10.5+ puts test inputs under `arguments:`; older versions put `to` and `field` directly under `relationships`):

```yaml
models:
  - name: fct_account_daily
    columns:
      - name: account_id
        data_tests:
          - not_null
      - name: customer_sk
        data_tests:
          - not_null
          - relationships:
              arguments:
                to: ref('dim_customer')
                field: customer_sk
      - name: status
        data_tests:
          - accepted_values:
              arguments:
                values: ['ACTIVE', 'CLOSED', 'UNKNOWN']
  - name: dim_customer
    columns:
      - name: customer_sk
        data_tests: [unique, not_null]
```

`snapshots/customers_snapshot.yml`, SCD Type 2 with the YAML snapshot syntax (dbt 1.9+):

```yaml
snapshots:
  - name: customers_snapshot
    relation: ref('stg_app__customers')
    config:
      schema: snapshots
      unique_key: customer_id
      strategy: timestamp
      updated_at: updated_at
      hard_deletes: invalidate      # close the row when the customer disappears from the source
```

`dbt snapshot` adds `dbt_valid_from`, `dbt_valid_to` (null for the current row), `dbt_scd_id` and `dbt_updated_at`. The `check` strategy compares listed columns instead, for sources with no reliable `updated_at`. A snapshot only sees the state at the moment it runs: if a row changes twice between runs, the middle version is lost. For full history, use CDC.

**Common mistakes:**
- Hard-coding table names instead of `ref()`, which breaks the DAG and environments.
- Incremental models with no `unique_key`, so re-runs duplicate rows.
- Incremental filter with no lookback, so late rows are missed forever.
- Tests only on the final mart. Put `unique` and `not_null` on every primary key at every layer.
- Putting business logic in snapshots. Snapshot the source as it is; transform afterwards.

| Good | Bad |
|---|---|
| `{{ ref('stg_core__accounts') }}` | `analytics.prod.stg_core__accounts` |
| `incremental` + `merge` + `unique_key` + lookback | `incremental` with `append` and `where updated_at > max(updated_at)` only |
| `dbt build` in CI on a pull request | Manual `dbt run` from a laptop |

**Practice task:** Install `dbt-duckdb` in a venv, create a project with 2 seeds (customers, accounts), one staging model, one incremental fact with merge, a snapshot, and tests. Change one customer's city in the seed and run `dbt build` and `dbt snapshot` again.
**Done when:** the snapshot has two rows for that customer with correct `dbt_valid_from/to`, all tests pass, and a second `dbt build` changes nothing.

**Learn more:** [dbt incremental models](https://docs.getdbt.com/docs/build/incremental-models), [dbt snapshots](https://docs.getdbt.com/docs/build/snapshots), [dbt data tests](https://docs.getdbt.com/docs/build/data-tests).

**Say this in the interview:**

> "dbt lets me treat warehouse SQL as software. Each model is one SELECT, `ref` builds the dependency graph, and `dbt build` runs models and tests in order, so a failed test stops bad data from flowing down. For big tables I use incremental models with merge on a unique key and a short lookback for late rows. For history I use snapshots, which give SCD Type 2 rows with valid-from and valid-to. And I put unique and not-null tests on every key, in every layer."

**They may ask next:**
- **What does `is_incremental()` do?** It is true only when the target table already exists and this is not a full refresh, so you can filter to new rows.
- **Snapshot vs CDC?** A snapshot samples state at run time and misses changes between runs; CDC captures every change.
- **How do you test dbt in CI?** `dbt build --select state:modified+` against a CI schema, using the production manifest to find changed models.

---

## Data modelling: star schema and slowly changing dimensions

**In one line:** Data modelling decides what each table means and how tables connect, so analysts get correct answers with simple queries; the star schema puts events in a fact table surrounded by descriptive dimension tables.

**Story:** A cricket scorebook.
- The ball-by-ball sheet is the **fact table**: over, ball, batter, bowler, runs. One row per ball. That is the **grain**.
- The team sheets describe players: name, role, batting style. Those are **dimensions**.
- If a player moves from Mumbai to Chennai Super Kings mid-season, old balls must still show "Mumbai". You keep both versions of the player with dates. That is **SCD Type 2**.

**Why an FDE needs it:**
- In a data design round, the interviewer wants to hear the grain, the facts, the dimensions and how history works, before any tool names.
- On a customer site, the model is the contract with users. A wrong grain (mixing one row per account with one row per transaction) creates double counting that nobody notices for months.

**How it works:**

**Steps (Kimball's four):** pick the business process (card payments), declare the **grain** (one row per payment), choose the dimensions (customer, merchant, date, card), and identify the facts (amount, fee).

| Kind of fact table | Grain | Example |
|---|---|---|
| **Transaction** | One row per event | `fct_card_txn` |
| **Periodic snapshot** | One row per thing per period | `fct_account_daily` (balance at end of each day) |
| **Accumulating snapshot** | One row per process, updated as it moves | `fct_loan_application` with applied, approved, disbursed dates |

Facts can be **additive** (amount: sum across anything), **semi-additive** (balance: sum across accounts, but never across days; take the last value), or **non-additive** (ratios: recompute from parts).

**Dimensions** use a **surrogate key** (`customer_sk`, a warehouse-generated integer or hash) instead of the source's business key, because one business key can have many versions, and three sources may use three different IDs.

**Slowly changing dimensions:**

| Type | What happens when a value changes | Use for |
|---|---|---|
| **0** | Never change | Date of birth, original sign-up channel |
| **1** | Overwrite, no history | Fixing a typo in a name |
| **2** | Close the old row, add a new row with `valid_from`, `valid_to`, `is_current` | City, segment, risk rating: anything you report "as it was" |
| **3** | Keep a `previous_value` column | Rare: one prior value only |

**Wide tables vs normalized:**

| | Normalized (3NF) | Star schema | One big table (OBT) |
|---|---|---|---|
| **Shape** | Many small tables | Facts + dimensions | One wide flat table |
| **Good for** | OLTP writes | Most analytics, BI tools, history | Dashboards on columnar engines, ML features |
| **Joins at query time** | Many | A few | None |
| **History** | Hard | SCD2 in dimensions | Must be baked in at build time |
| **Risk** | Slow, hard to query | Needs modelling discipline | Duplication, grain confusion, rebuild cost |

A common pattern is star schema in gold, plus a few OBTs built from it for specific dashboards. The **medallion** layers (bronze/silver/gold) describe the data's stage; the star schema describes the shape of the gold layer.

**Diagram:**

```mermaid
flowchart TB
    F["fct_card_txn: one row per txn - amount, fee"]
    C["dim_customer SCD2: customer_sk, city, segment, valid_from, valid_to"]
    M["dim_merchant: merchant_sk, category"]
    D["dim_date: date_key, month, is_holiday"]
    B["dim_branch: branch_sk, region"]
    C --- F
    M --- F
    D --- F
    B --- F
```

**Worked example:** SCD2 by hand, then a point-in-time fact join. Run in SQLite.

```sql
CREATE TABLE dim_customer (
  customer_sk   INTEGER PRIMARY KEY,   -- surrogate key
  customer_id   TEXT NOT NULL,         -- business key
  name          TEXT,
  city          TEXT,
  segment       TEXT,
  valid_from    TEXT NOT NULL,
  valid_to      TEXT,                  -- NULL = still current
  is_current    INTEGER NOT NULL
);
INSERT INTO dim_customer (customer_id,name,city,segment,valid_from,valid_to,is_current) VALUES
 ('C1','Meera Iyer','Pune','RETAIL','2024-01-01',NULL,1),
 ('C2','Ravi Kumar','Delhi','RETAIL','2024-01-01',NULL,1);

-- today's cleaned snapshot from the source
CREATE TABLE stg_customer (customer_id TEXT, name TEXT, city TEXT, segment TEXT);
INSERT INTO stg_customer VALUES
 ('C1','Meera Iyer','Bengaluru','RETAIL'),   -- moved city: tracked change
 ('C2','Ravi Kumar','Delhi','RETAIL'),       -- no change
 ('C3','Sana Shaikh','Mumbai','PREMIUM');    -- new customer

-- step 1: close the current row when a tracked column changed
UPDATE dim_customer
SET valid_to = '2024-06-01', is_current = 0
WHERE is_current = 1
  AND EXISTS (
    SELECT 1 FROM stg_customer s
    WHERE s.customer_id = dim_customer.customer_id
      AND (s.city IS NOT dim_customer.city OR s.segment IS NOT dim_customer.segment)
  );

-- step 2: insert a new current row for new or changed customers
INSERT INTO dim_customer (customer_id,name,city,segment,valid_from,valid_to,is_current)
SELECT s.customer_id, s.name, s.city, s.segment, '2024-06-01', NULL, 1
FROM stg_customer s
LEFT JOIN dim_customer d
  ON d.customer_id = s.customer_id AND d.is_current = 1
WHERE d.customer_id IS NULL;
```

Result (running both steps a second time with the same input changes nothing, so it is idempotent):

```text
| customer_sk | customer_id |   city    | valid_from |  valid_to  | is_current |
|           1 | C1          | Pune      | 2024-01-01 | 2024-06-01 |          0 |
|           3 | C1          | Bengaluru | 2024-06-01 |            |          1 |
|           2 | C2          | Delhi     | 2024-01-01 |            |          1 |
|           4 | C3          | Mumbai    | 2024-06-01 |            |          1 |
```

`IS NOT` is SQLite's null-safe "not equal"; in Snowflake and Postgres use `IS DISTINCT FROM`. Without it, a change from `NULL` to `'Pune'` is missed.

Now the fact table picks the customer version valid **on the transaction date**:

```sql
SELECT t.txn_id, d.customer_sk, t.amount
FROM stg_txn t
JOIN dim_customer d
  ON d.customer_id = t.customer_id
 AND d.valid_from <= t.txn_date
 AND (d.valid_to IS NULL OR d.valid_to > t.txn_date);

-- revenue by month and by the city the customer lived in at the time:
-- | 2024-03 | Pune      | 500.0 | 1 |
-- | 2024-07 | Bengaluru | 900.0 | 1 |
-- | 2024-07 | Delhi     | 120.0 | 1 |
```

Meera's March payment stays in Pune even after she moved. That is the whole point of SCD2. Use half-open ranges (`valid_from <= d < valid_to`), so a date never matches two versions.

**Common mistakes:**
- Not writing down the grain, then joining a daily snapshot to a transaction fact and doubling numbers.
- Summing a semi-additive fact (balances) across days.
- Using the source business key as the dimension key, so history and multi-source IDs break.
- SCD2 with closed ranges (`BETWEEN valid_from AND valid_to`), so the change day matches two rows.
- Tracking every column as Type 2, so a typo fix creates a new "version".

| Good | Bad |
|---|---|
| "Grain: one row per account per day" written in the model docs | Grain discovered by an angry analyst |
| Half-open SCD2 ranges | `BETWEEN` on both ends |
| Type 1 for typos, Type 2 for business changes | Everything Type 2 |

**Practice task:** Extend the SQLite example: add a `segment` change for C2 on 2024-09-01, a transaction for C2 on 2024-10-05, and a report of revenue by segment "as it was" and "as it is now".
**Done when:** the two reports differ for C2, and you can explain which one finance wants and which one marketing wants.

**Learn more:** [Kimball dimensional modeling techniques](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/), [Normalization in this guide](sql.md#normalization-1nf-2nf-3nf-and-when-to-denormalize).

**Say this in the interview:**

> "I start a model by naming the business process and the grain, for example one row per card transaction. Then I add dimensions with surrogate keys, and decide per attribute whether it is Type 1, overwrite, or Type 2, keep history. Facts join to the dimension version that was valid at the event time, using half-open date ranges. I watch for semi-additive facts like balances, which you never sum across days. In gold I use a star schema, and I build wide tables from it only for specific dashboards."

**They may ask next:**
- **Why surrogate keys?** One business entity can have many versions and several source IDs; the surrogate key identifies one version in the warehouse.
- **What is a periodic snapshot fact?** One row per entity per period, like each account's balance at day end.
- **Star vs snowflake schema?** A snowflake schema normalizes dimensions into sub-tables; it saves little space and adds joins, so star is the default.

---

## Change data capture (CDC)

**In one line:** CDC copies every insert, update and delete from a source database as a stream of change events, so other systems stay in sync without full reloads.

**Story:** Two ways to keep a branch passbook in sync with head office.
- **Query-based:** every hour a clerk asks the branch, "show me every account changed since 10 o'clock". If the branch forgot to update the "last changed" stamp, or an account was closed and removed, the clerk never hears about it.
- **Log-based:** the branch already writes every entry in a day book (the transaction log). Head office gets a photocopy of each new page. Nothing is missed, including closed accounts, and the branch is not interrupted.

**Why an FDE needs it:**
- "Unify these systems" usually means "get their changes out continuously". CDC is how you do that without hurting the source.
- Deletes, ordering and schema changes are where interviewers dig, and where real projects break.
- Legacy systems often allow only one method. Oracle may need a DBA to enable supplemental logging; a mainframe may only give a nightly file. You must design for what is possible.

**How it works:**

| | Query-based (polling `updated_at`) | Log-based (Debezium and similar) |
|---|---|---|
| **How** | `SELECT ... WHERE updated_at > :last_seen` on a schedule | Read the DB's transaction log: Postgres WAL via logical decoding, MySQL binlog, Oracle redo via LogMiner, SQL Server CDC tables |
| **Deletes** | Missed (unless soft delete) | Captured as delete events |
| **Every change?** | Only the latest state at poll time | Every change, in commit order |
| **Load on source** | A query each poll; needs an index | Low; reads the log |
| **Needs** | A reliable `updated_at` column set by every writer | DB permissions, log settings, a connector to run |
| **Latency** | Poll interval | Seconds |
| **Setup effort** | Low | Medium to high, needs the customer DBA |

**Debezium → Kafka → sink:**
- Debezium runs as Kafka Connect source connectors. It first takes an **initial snapshot** (default `snapshot.mode=initial`), then streams changes.
- Each event has `before`, `after`, `source` (log position, transaction id, table) and `op`: `c` create, `u` update, `d` delete, `r` read (snapshot row).
- One topic per table by default, keyed by the primary key.
- A sink (JDBC sink, Snowflake Kafka connector, Spark Structured Streaming into Delta, or a Databricks pipeline) applies the events to a target with **MERGE by key**.

**Ordering:** Kafka keeps order only inside a partition. Because events are keyed by primary key, all changes to one row stay in order. There is no order across tables or across keys. If your sink needs "account before transaction", make it tolerant: upsert late parents, or process with a delay. Use the log position (Postgres LSN, Oracle SCN) in the event as the version, and only apply an event if it is newer than what the target holds. See [Kafka message ordering](kafka.md#kafka-message-ordering).

**Deletes:** a delete produces a `d` event (with `before` filled) and then a **tombstone** (key with null value) so [log compaction](kafka.md#retention-and-log-compaction) can drop the key later. Your sink should soft-delete (`is_deleted = true, deleted_at`) in silver, so history and audits still work. In Postgres, set `REPLICA IDENTITY FULL` on a table if you need all old column values in update and delete events.

**Schema changes:** a new column appears in events. With Avro and a [schema registry](kafka.md#schema-registry-with-avro-and-protobuf), compatible changes (add a nullable column) flow through; a sink set to evolve the schema adds the column. Renames and type changes are breaking: plan them with the source team, add the new column, backfill, then drop the old one.

**Duplicates:** connectors give at-least-once delivery. After a restart, some events repeat. The sink must be idempotent: MERGE by key and only apply newer versions. See [handling duplicate events](kafka.md#handling-duplicate-events).

**Postgres specifics:** `wal_level = logical`, a **publication** for the tables, and a **replication slot** using the built-in `pgoutput` plugin. The slot keeps WAL until the connector confirms it. If the connector is down for a weekend, the primary's disk fills. Monitor slot lag and set `max_slot_wal_keep_size`.

**The outbox pattern:** CDC on raw tables exposes the source's internal schema to everyone. The [transactional outbox](microservices.md#transactional-outbox-pattern) is cleaner for apps you control: the app writes the business row and an `outbox` row (`aggregatetype`, `aggregateid`, `type`, `payload`) in the same transaction. Debezium reads only the outbox table and its **Outbox Event Router** routes each event to a topic by `aggregatetype`, keyed by `aggregateid`. Consumers get stable, designed events instead of table rows.

**Diagram:**

```mermaid
sequenceDiagram
    participant App as Postgres app
    participant WAL as WAL and replication slot
    participant DBZ as Debezium connector
    participant K as Kafka topic per table
    participant S as Sink job
    participant T as Delta silver table
    App->>WAL: COMMIT update account 42
    DBZ->>WAL: read change at LSN 9001
    DBZ->>K: key 42, op u, before, after, lsn 9001
    K->>S: poll batch
    S->>T: MERGE on key 42 only if lsn is newer
    S->>K: commit offset after write
```

**Worked example:** a Debezium Postgres connector config and the sink MERGE.

```json
{
  "name": "sahyadri-app-cdc",
  "config": {
    "connector.class": "io.debezium.connector.postgresql.PostgresConnector",
    "database.hostname": "app-db.internal",
    "database.port": "5432",
    "database.user": "debezium",
    "database.password": "${file:/secrets/db.properties:password}",
    "database.dbname": "retail",
    "topic.prefix": "app",
    "plugin.name": "pgoutput",
    "slot.name": "debezium_retail",
    "publication.name": "dbz_retail",
    "table.include.list": "public.customers,public.accounts",
    "snapshot.mode": "initial",
    "heartbeat.interval.ms": "10000"
  }
}
```

The heartbeat keeps the slot moving even when the captured tables are quiet, so WAL does not pile up.

```sql
-- Sink: apply a micro-batch of change events to silver (Delta / Snowflake MERGE syntax)
MERGE INTO silver.customers t
USING (
    SELECT * FROM staging.customer_changes
    QUALIFY ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY source_lsn DESC) = 1
) s
ON t.customer_id = s.customer_id
WHEN MATCHED AND s.op = 'd' AND s.source_lsn > t.source_lsn THEN
    UPDATE SET is_deleted = TRUE, deleted_at = s.event_ts, source_lsn = s.source_lsn
WHEN MATCHED AND s.op IN ('c', 'u', 'r') AND s.source_lsn > t.source_lsn THEN
    UPDATE SET full_name = s.full_name, city = s.city, is_deleted = FALSE, source_lsn = s.source_lsn
WHEN NOT MATCHED AND s.op <> 'd' THEN
    INSERT (customer_id, full_name, city, is_deleted, source_lsn)
    VALUES (s.customer_id, s.full_name, s.city, FALSE, s.source_lsn);
```

The `QUALIFY` keeps only the last change per key in the batch (MERGE fails if two source rows hit one target row). The `source_lsn >` guards make replays and duplicates harmless.

**Common mistakes:**
- Polling `updated_at` when the source app does not always set it (batch jobs, triggers, manual fixes).
- Ignoring deletes, so closed accounts live forever in the warehouse.
- Applying events with plain INSERT, so a connector restart duplicates rows.
- Leaving a Postgres replication slot with no consumer.
- CDC on every internal table of an app you own, instead of an outbox with designed events.

| Good | Bad |
|---|---|
| MERGE by key, only newer versions win | Append every event to the target table |
| Soft delete in silver | Hard delete, no trace |
| Slot lag alert plus heartbeat | Discover the slot when the disk is full |

**Practice task:** Run Postgres, Kafka and Debezium with the Debezium tutorial's Docker Compose. Insert, update and delete a row, then read the three events from the topic.
**Done when:** you can point to `op`, `before`, `after` and the LSN in each event, and you see the tombstone after the delete.

**Learn more:** [Debezium PostgreSQL connector](https://debezium.io/documentation/reference/stable/connectors/postgresql.html), [Debezium Outbox Event Router](https://debezium.io/documentation/reference/stable/transformations/outbox-event-router.html), [Kafka Connect in this guide](kafka.md#kafka-streams-and-kafka-connect).

**Say this in the interview:**

> "If deletes or every intermediate change matter, I use log-based CDC like Debezium into Kafka, because polling on updated_at misses deletes and depends on every writer setting the column. Events are keyed by primary key, so per-row order holds, and the sink does a MERGE that only applies newer log positions, which makes duplicates and replays harmless. Deletes become soft deletes in silver. For apps we control, I prefer the outbox pattern, so consumers get designed events, not internal tables. And I monitor replication slot lag, because a stuck slot can fill the source disk."

**They may ask next:**
- **How do you handle ordering across tables?** I don't rely on it; the sink tolerates out-of-order parents, or I join later in batch.
- **What happens on a connector restart?** It resumes from the last committed offset, so some events repeat; the idempotent MERGE absorbs them.
- **When is polling fine?** Small tables, append-only data, or when the source has a trusted `updated_at` and soft deletes.

---

## Data quality, testing and lineage

**In one line:** Data quality work proves, on every run, that data is complete, correct, fresh and as expected, stops bad data before users see it, and records where every table came from.

**Story:** A hospital blood bank.
- Every bag is tested before it goes on the shelf: blood group, infections, expiry date.
- A bag that fails goes to a separate fridge with a red label (quarantine). It is not thrown away, because someone must find out why.
- Every bag has a label tracing it back to the donor and the camp (lineage). If a camp had a problem, you find every bag from it in minutes.
- Nobody says "we'll test the blood after the patient complains".

**Why an FDE needs it:**
- The fastest way to lose a customer's trust is a dashboard number that the CFO knows is wrong. After that, every number is doubted.
- Legacy sources fail quietly: a half-sent file, a column filled with nulls after an upgrade, a duplicate night. You must catch these before they flow into models and AI answers.
- Regulated customers (banks, hospitals) ask "where did this number come from?". Lineage is the answer.

**How it works:** six kinds of checks.

| Check | Question | Example |
|---|---|---|
| **Schema** | Are the columns and types what we expect? | `balance` is still a decimal, no column vanished |
| **Validity** | Are values allowed? | `status in (ACTIVE, CLOSED)`, IFSC matches its pattern |
| **Uniqueness and keys** | One row per key? Do foreign keys resolve? | `unique(account_id)`, every txn has a customer |
| **Completeness / volume** | Did we get roughly the usual amount? | Today's row count vs the last 14 days |
| **Freshness** | Is the data recent enough? | Latest `_loaded_at` within 26 hours |
| **Reconciliation** | Does it match the source? | Sum of balances equals the core system's control total |

Where checks live:
- **dbt tests** for keys, accepted values and relationships, on every layer.
- **Source freshness** in dbt or a monitoring tool.
- **Anomaly detection** on volume, null rates and distributions: Elementary, Monte Carlo, Soda, Great Expectations, or a simple z-score you write yourself.
- **Reconciliation** against control totals the source provides. Mainframe files often have a trailer row with record count and amount total: always check it.

**Patterns:**
- **Write-audit-publish (WAP):** write to a hidden staging table or branch, run checks, publish (swap or merge) only if they pass. Delta, Iceberg branches and Snowflake clones make this cheap.
- **Quarantine:** bad rows go to a `_rejected` table with a reason, not to `/dev/null`. Alert if the reject rate crosses a threshold.
- **Severity:** `warn` for "look at this", `error` for "stop the pipeline". Too many hard errors and people turn tests off.
- **Data contracts:** a written, versioned agreement with the source team: schema, meaning of fields, freshness SLA, allowed changes, and an owner. In code this can be a dbt model contract (`contract: {enforced: true}` with column types), a schema in the registry, or a JSON schema checked in CI. Breaking changes need notice.

**Lineage:**
- **Table and column lineage** answer "what feeds this dashboard?" and "what breaks if I drop this column?".
- **OpenLineage** is an open standard for lineage events. Each run of a job sends events (`START`, `RUNNING`, `COMPLETE`, `FAIL`, `ABORT`, `OTHER`) that name the **job**, the **run**, and the input and output **datasets**, with extra details in **facets** (schema, row counts, SQL). Airflow (the `apache-airflow-providers-openlineage` package), Spark, dbt and Flink have integrations. Marquez is the reference backend; many catalogs accept OpenLineage events.
- dbt docs, Unity Catalog, Snowflake and Foundry's Data Lineage show lineage inside their own platform.

**Diagram:**

```mermaid
flowchart LR
    A["Load to staging"] --> B{"Schema and key checks"}
    B -->|"fail"| Q["Quarantine and alert"]
    B -->|"pass"| C{"Volume, freshness, reconciliation"}
    C -->|"fail"| Q
    C -->|"pass"| D["Publish: swap or MERGE into live"]
    D --> E["Emit lineage event: COMPLETE"]
```

**Worked example:** a volume anomaly check you can write in 10 lines (run with Python 3).

```python
from statistics import mean, stdev

# rows loaded per day for the last 14 days, then today
history = [10_120, 10_340, 9_980, 10_200, 10_410, 10_050, 10_300,
           10_150, 10_280, 9_900, 10_220, 10_390, 10_100, 10_260]
today = 4_870   # the mainframe sent half a file

mu, sd = mean(history), stdev(history)
z = (today - mu) / sd
print(f"mean={mu:,.0f} stdev={sd:,.0f} today={today:,} z={z:.1f}")
if abs(z) > 3:
    print("ALERT: volume anomaly, stop the publish step")
# mean=10,193 stdev=152 today=4,870 z=-35.1
# ALERT: volume anomaly, stop the publish step
```

Add day-of-week seasonality (compare Mondays with Mondays) before using this for real; month-end and holidays will otherwise page you.

And a reconciliation check against a mainframe trailer row:

```sql
-- trailer says: 10,212 records, total amount 48,90,15,220.50
SELECT
  COUNT(*)            = t.record_count  AS count_matches,
  SUM(r.amount)       = t.amount_total  AS amount_matches
FROM raw.mainframe_txns r
CROSS JOIN raw.mainframe_trailer t
WHERE r._load_date = '2026-06-01' AND t._load_date = '2026-06-01'
GROUP BY t.record_count, t.amount_total;
```

**Common mistakes:**
- Testing only the final table, so you learn about a problem 6 steps after it started.
- Alerts with no owner, or so many warnings that everyone ignores the channel.
- Dropping bad rows silently. The counts no longer reconcile, and nobody knows why.
- No freshness check, so a stopped pipeline shows yesterday's numbers as if they were today's.

| Good | Bad |
|---|---|
| Write-audit-publish with quarantine | Write straight to live, fix later |
| Freshness and volume checks on every source | "The job is green, so the data is fine" |
| Reconcile with source control totals | Trust row counts alone |

**Practice task:** Add three checks to your dbt or SQLite project: a `unique` test, a freshness check, and a volume z-score check. Break each one on purpose.
**Done when:** each broken case stops publishing and produces an alert message that says what failed, on which table, for which date.

**Learn more:** [OpenLineage docs](https://openlineage.io/docs/), [dbt model contracts](https://docs.getdbt.com/docs/mesh/govern/model-contracts).

**Say this in the interview:**

> "I put checks between every layer, not just at the end: schema and key tests, accepted values, freshness, volume anomalies, and reconciliation against the source's control totals. I use write-audit-publish, so data only goes live after checks pass, and bad rows go to quarantine with a reason. With source teams I agree a data contract, so breaking changes come with notice. And I emit lineage, using OpenLineage where possible, so I can answer 'where did this number come from' and 'what breaks if this column changes'."

**They may ask next:**
- **What is a data contract?** A versioned agreement on schema, meaning, freshness and change rules between a data producer and its consumers, enforced in code.
- **How do you avoid alert fatigue?** Few hard-fail checks on what truly matters, warnings routed to owners, and seasonality-aware thresholds.

---

## Palantir Foundry in simple words

**In one line:** Foundry is Palantir's data platform: it brings an organisation's data in, transforms it in versioned pipelines, and maps it into an **Ontology** of real-world objects, links and actions that apps and AI can work with.

**Story:** A city's master map.
- Raw data is like a pile of separate registers: one for buses, one for depots, one for drivers.
- Pipelines clean them and join them.
- The Ontology is the master map on the wall. It shows "Bus 214" as a thing, linked to "Depot Andheri" and "Driver Suresh". Officers do not read registers; they look at the map.
- When an officer moves a bus to another route, he does it on the map (an **action**), and the change is recorded and can flow back to the right register.

**Why an FDE needs it:**
- Palantir's system/data design round is reported to be "Foundry-style pipelines" (Aced guide, 2026). Even if you never touch Foundry, the round expects you to think the Foundry way: sources, versioned transforms, a clean object model, and actions with permissions.
- Palantir's decomposition round, the most common rejection point (reported, Aced guide), rewards the same order of thinking: what are the objects, where does their data come from, who acts on them.

**How it works:** only what Palantir documents publicly at palantir.com/docs.

| Foundry piece | What it does | Closest open-source idea |
|---|---|---|
| **Data Connection** | Connectors and syncs bring data in: batch to datasets, streaming, CDC, or media | Fivetran, Airbyte, Kafka Connect |
| **Datasets** | Versioned through transactions, with full history and branches | Delta / Iceberg tables with time travel |
| **Pipeline Builder** | Point-and-click batch and streaming pipelines | dbt + a visual editor |
| **Code Repositories** | Web IDE for transforms in Python, Java or SQL, with Git | dbt or Spark jobs in Git |
| **Transforms** | Code that takes input datasets and writes output datasets (Python transforms run on Spark DataFrames, or on one machine with pandas or Polars as "lightweight" transforms) | A dbt model or Spark job |
| **Ontology** | Object types, properties, link types, action types, functions, interfaces | A semantic layer plus a domain model |
| **Health checks / Data expectations** | Freshness, job status and content checks on datasets | dbt tests, freshness |
| **Data Lineage** | Graph of how each dataset was produced | OpenLineage + a catalog |
| **Projects and markings** | Projects are the main security boundary; markings add mandatory controls on sensitive data; row- and column-level security exist | RBAC plus data classification tags |

The Ontology, in Palantir's own definitions:
- **Object type:** the schema of a real-world entity or event (Customer, Account, Transaction). Backed by one or more datasets; the primary key maps to a column, each row becomes an object, columns become properties.
- **Link type:** the schema of a relationship between two object types (Customer owns Account).
- **Action type:** a defined set of edits users can make to objects, properties and links, which can also trigger side effects such as webhooks to external systems.
- **Function:** code-based logic that takes inputs and returns an output, usable in actions and apps.
- **Interface:** a shared shape that several object types can implement.

A Python transform, from Palantir's public docs:

```python
from transforms.api import transform_df, Input, Output

@transform_df(
    Output("/Sahyadri/clean/customers"),
    raw_customers=Input("/Sahyadri/raw/core_customers"),
)
def clean_customers(raw_customers):
    # raw_customers is a Spark DataFrame
    return raw_customers.filter(raw_customers.status != "TEST")
```

The `transforms.api` module also has an `incremental` decorator that turns inputs and outputs into incremental versions, so a transform processes only new data.

**Diagram:**

```mermaid
flowchart LR
    A["Source systems"] --> B["Data Connection syncs"]
    B --> C["Raw datasets"]
    C --> D["Transforms: Pipeline Builder or Code Repositories"]
    D --> E["Clean datasets"]
    E --> F["Ontology: objects, links"]
    F --> G["Apps and AI use objects"]
    G --> H["Actions edit objects"]
    H -->|"writeback or webhook"| A
```

**Worked example:** how to talk through a Foundry-style design for the bank (no internals, just the shape).

| Layer | What you say |
|---|---|
| Sources | Oracle core banking via CDC sync, mainframe nightly file via a file sync, Postgres app via CDC |
| Raw datasets | One per source table, unchanged, versioned |
| Transforms | Clean and standardise per source, then a matching transform builds `golden_customer` and `customer_source_link` |
| Ontology | Object types: Customer, Account, Transaction, Branch, FraudAlert. Links: Customer has Accounts, Account has Transactions. |
| Actions | "Mark alert as false positive", "Merge two customers", "Split a wrong merge", each with permissions and an audit trail |
| Checks | Freshness and row-count checks on every raw dataset; key uniqueness on the golden customer |
| Security | Separate projects per data owner; PII columns marked; analysts see masked data |

**Common mistakes:**
- Inventing Foundry internals in an interview. Say what is public and reason from general principles.
- Designing the object model as a copy of source tables ("ORACLE_CUST_MASTER object") instead of real-world things.
- Forgetting actions: an object model nobody can act on is just a read-only report.

**Practice task:** Pick the 911-response decomposition prompt from the Aced guide (call data, traffic data, ambulance GPS). Write the object types, link types, and two action types, plus the source and freshness of each object.
**Done when:** every object names its backing sources, and every action names who may run it and what it changes.

**Learn more:** [Foundry Ontology core concepts](https://www.palantir.com/docs/foundry/ontology/core-concepts/), [Python transforms API](https://www.palantir.com/docs/foundry/transforms-python/transforms-python-api/), [Foundry platform summary](https://www.palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm).

**Say this in the interview:**

> "I think of Foundry in three layers. Data comes in through connectors into versioned raw datasets. Transforms, written in Pipeline Builder or as code, clean and join them into trusted datasets with checks and lineage. Then the Ontology maps those datasets into real-world objects, links and actions, which is what users and AI work with. So in a design, I start from the objects and the decisions people make, then work back to the sources and pipelines that feed them."

**They may ask next:**
- **Why an object layer instead of tables?** Users think in customers and accounts, not joins; actions on objects carry permissions and audit, and can write back to source systems.
- **How would you handle a wrong merge of two customers?** An action to split, which writes a correction the matching transform respects on its next run.

---

## Design walkthrough: unify three legacy sources into one model

**In one line:** A regional bank, Sahyadri Bank, bought two other banks. It now has three systems with three versions of each customer, and it wants one trusted customer and account model, first for fraud detection and later for a customer 360 view.

This is the shape of the Aced guide's decomposition prompt "A regional bank wants to unify fraud detection across three legacy systems acquired through M&A" (reported, 2026), and of Foundry-style data design rounds. Use the decomposition steps from the [hub's decomposition round](forward-deployed-engineer.md#the-decomposition-round): clarify, stakeholders and metrics, map inputs, workstreams, walking skeleton.

**Story:** Three joint families merge into one house after a wedding.
- Each family had its own ration card, address book and kitchen ledger. "Raju chacha" in one book is "R. K. Sharma" in another.
- You do not burn the old books. You make one master register that says "these three entries are the same person" and keeps where each fact came from.
- When the books disagree on a phone number, the family agrees on a rule: the newest entry from the person himself wins.

**Why an FDE needs it:** this is the most common real FDE data project. Every merger, every "single view of the customer", every fraud or risk program starts here. The interview is testing whether you scope before you build.

**How it works:** eight steps, in the order you would say them in the interview.

### Step 1: requirements and clarifying questions

Ask before drawing anything:

| Question | Why it matters | Assumed answer for this walkthrough |
|---|---|---|
| What is the first use case? | Sets latency and scope | Cross-system fraud signals, then customer 360 |
| Who are the users? | Access, UX | Fraud analysts (about 40), later branch staff |
| How fresh must data be? | Batch vs CDC | Fraud: under 15 min for card and UPI transactions; customer profile: daily is fine |
| Data volumes? | Engine choice | 12 M customers, 30 M accounts, 40 M transactions a day across all three |
| Which system is the system of record for what? | Survivorship | Each source owns its own accounts; KYC data owned by the new central KYC team |
| Regulation? | PII, residency, audit | RBI rules: data stays in India; full audit of who saw PII |
| Can we touch the sources? | Ingestion method | Oracle DBA will enable supplemental logging; mainframe can only send files; Postgres app team is friendly |
| What does "done" look like? | Success metric | Fraud analysts see one customer across all 3 banks; match precision above 99% on a labelled sample |

### Step 2: ingestion choice per source

| Source | What it is | Ingestion | Why | Latency |
|---|---|---|---|---|
| **A: Oracle core banking** | Customers, accounts, card txns; 15 years old | Log-based CDC (Debezium Oracle connector using LogMiner, or a vendor tool like GoldenGate if the bank already licenses it) into Kafka | Deletes and every change matter; polling would load the core DB | Seconds to minutes |
| **B: Mainframe** | Ex-cooperative bank, COBOL; nightly fixed-width file drop over SFTP with a trailer row | Airflow SFTP sensor, decode EBCDIC with the copybook layout, check trailer totals, land as Parquet | Only option offered; no DB access | Daily (T+1, file at about 02:00) |
| **C: Modern Postgres app** | Digital-only bank, Spring Boot services | Outbox table + Debezium for business events; Debezium CDC on the customers table | We can ask the team for designed events | Seconds |

Say the trade-off out loud: the mainframe sets the floor. Customer 360 across all three can only be as fresh as T+1 for bank B customers. Fraud signals for A and C can be near real time; for B, the bank should ask the mainframe team for an intraday transaction feed (a phase-2 item).

### Step 3: layers

| Layer | Contents | Rules |
|---|---|---|
| **Raw / bronze** | Every source table and file exactly as received, plus `_source`, `_load_date`, `_ingested_at`, log position | Append-only, immutable, PII encrypted at rest, retention per policy |
| **Cleaned / silver** | Per-source standardised tables: trimmed names, parsed dates (`DD/MM/YYYY` from B), phone to 10 digits, PAN uppercased, status codes mapped, deduped by key, soft deletes applied | One model per source table, tests on keys |
| **Conformed / silver+** | A common schema for all three: `customer_source` (one row per source customer), `account`, `txn` with `source_system` column | Same column names and types for A, B, C |
| **Modelled / gold** | `golden_customer`, `customer_source_link` (golden id to source ids, with match rule and score), `dim_customer` SCD2, `dim_account`, `fct_txn`, `fraud_features` | Star schema, SCD2, documented grain |
| **Served** | Fraud feature table / online store, BI for analysts, a customer 360 API or Ontology objects | Masked views per role, audit |

### Step 4: architecture diagram

**Diagram:**

```mermaid
flowchart LR
    subgraph Sources
      A["A: Oracle core banking"]
      B["B: Mainframe nightly file"]
      C["C: Postgres app"]
    end
    A -->|"Debezium LogMiner CDC"| K["Kafka"]
    C -->|"Outbox + Debezium"| K
    B -->|"SFTP, Airflow sensor"| L["Landing in S3, India region"]
    K --> R["Bronze raw tables, immutable"]
    L -->|"EBCDIC decode, trailer check"| R
    R --> S["Silver: cleaned per source"]
    S --> CF["Conformed common schema"]
    CF --> ER["Entity resolution: block, match, cluster"]
    RV["Analyst review queue"] --> ER
    ER --> G["Gold: golden_customer, links, dim_customer SCD2, fct_txn"]
    G --> FF["Fraud features, under 15 min for A and C"]
    G --> BI["Customer 360 and BI, masked views"]
    Q["Quality gates and lineage"] -.-> R
    Q -.-> S
    Q -.-> G
    O["Airflow orchestration"] -.-> L
    O -.-> S
    O -.-> G
```

### Step 5: entity resolution (customer matching)

Three banks, no shared customer ID. Matching is the heart of the design.

1. **Standardise** in silver: lowercase, remove punctuation, sort name tokens ("IYER MEERA" = "Meera Iyer"), normalise dates and phones, uppercase PAN.
2. **Block:** only compare records that share something cheap (same date of birth, or same PAN, or same phone). Comparing 12 M x 12 M pairs is impossible; blocking cuts it to a few million.
3. **Match rules, strongest first:**
   - Rule 1: same PAN (a government ID) → match.
   - Rule 2: same normalised name + date of birth + phone → match.
   - Rule 3: fuzzy name (for example Jaro-Winkler above 0.92) + same date of birth + same PIN code → **send to review**, not auto-match.
4. **Cluster:** matches are transitive (A~B and B~C means A, B, C are one person). Use union-find or connected components (GraphFrames in Spark).
5. **Survivorship:** per field, a rule for which source wins. For example: legal name from the KYC-verified source, phone from the most recently updated source, address from the most recent KYC document.
6. **Stable golden IDs:** a cluster keeps its golden ID across runs. When clusters merge or split, record it in a history table so downstream systems can follow.
7. **Human review loop:** a queue for uncertain matches; analysts' decisions ("same person", "not the same") are stored and win over the rules on the next run.
8. **Measure:** precision (wrong merges are dangerous: one customer sees another's accounts) and recall (missed matches weaken fraud detection). For a bank, favour precision.

**Worked example:** a runnable toy version (Python 3, standard library only).

```python
import re
import unicodedata
from collections import defaultdict

records = [
    # source, source_id, name, dob, phone, pan
    ("oracle_core", "OC-1001", "Meera  IYER", "1988-04-12", "+91 98450 12345", "ABCPI1234F"),
    ("mainframe",   "MF-77",   "IYER MEERA",  "12/04/1988", "9845012345",     None),
    ("pg_app",      "APP-9",   "Meera Iyer",  "1988-04-12", "098450-12345",   "abcpi1234f"),
    ("pg_app",      "APP-10",  "Ravi Kumar",  "1990-01-01", "9811111111",     None),
    ("mainframe",   "MF-78",   "Ravi Kumar",  "01/01/1991", "9822222222",     None),  # same name, other person
]

def norm_name(n: str) -> str:
    n = unicodedata.normalize("NFKD", n).lower()
    return " ".join(sorted(re.findall(r"[a-z]+", n)))   # order-free: "iyer meera" == "meera iyer"

def norm_dob(d: str) -> str:
    if re.fullmatch(r"\d{2}/\d{2}/\d{4}", d):            # mainframe sends DD/MM/YYYY
        dd, mm, yyyy = d.split("/")
        return f"{yyyy}-{mm}-{dd}"
    return d

def norm_phone(p: str) -> str:
    return re.sub(r"\D", "", p)[-10:]                     # keep the 10-digit mobile number

clean = [dict(src=s, sid=i, name=norm_name(n), dob=norm_dob(d), phone=norm_phone(ph),
              pan=pan.upper() if pan else None)
         for s, i, n, d, ph, pan in records]

parent = {r["sid"]: r["sid"] for r in clean}              # union-find
def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]
        x = parent[x]
    return x
def union(a, b):
    parent[find(a)] = find(b)

def match_reason(a, b):
    if a["pan"] and a["pan"] == b["pan"]:
        return "rule 1: same PAN"
    if a["name"] == b["name"] and a["dob"] == b["dob"] and a["phone"] == b["phone"]:
        return "rule 2: same name + dob + phone"
    return None

blocks = defaultdict(list)                                # blocking key: date of birth
for r in clean:
    blocks[r["dob"]].append(r)

for block in blocks.values():
    for i in range(len(block)):
        for j in range(i + 1, len(block)):
            reason = match_reason(block[i], block[j])
            if reason:
                union(block[i]["sid"], block[j]["sid"])
                print(f"match {block[i]['sid']} ~ {block[j]['sid']}  ({reason})")

clusters = defaultdict(list)
for r in clean:
    clusters[find(r["sid"])].append(r["sid"])
for n, members in enumerate(sorted(clusters.values(), key=len, reverse=True), start=1):
    print(f"golden customer G{n}: {sorted(members)}")
```

Output:

```text
match OC-1001 ~ MF-77  (rule 2: same name + dob + phone)
match OC-1001 ~ APP-9  (rule 1: same PAN)
match MF-77 ~ APP-9  (rule 2: same name + dob + phone)
golden customer G1: ['APP-9', 'MF-77', 'OC-1001']
golden customer G2: ['APP-10']
golden customer G3: ['MF-78']
```

The two "Ravi Kumar" records stay separate because their dates of birth differ. A name-only rule would have merged two different people, which in a bank is a serious incident. In production this runs in Spark or SQL with the same steps, and the golden IDs are kept stable between runs.

### Step 6: history, quality, reprocessing and latency

- **SCD2:** `dim_customer` keeps versions of the golden customer's attributes (city, segment, risk rating), so a fraud analyst sees the profile as it was on the transaction date. Also keep the history of cluster membership: "on 2026-06-01, APP-9 joined G1".
- **Data quality gates:**
  - Mainframe file: trailer count and amount totals must match, volume z-score within 3, every account has a customer.
  - CDC streams: consumer lag under 5 minutes, Postgres slot lag alert, daily count reconciliation against the source.
  - Golden layer: `unique(golden_id)`, no source record in two clusters, a weekly sampled precision check by analysts.
- **Reprocessing:** raw is immutable and partitioned by load date. When a matching rule changes, re-run silver and gold from raw for all dates with a backfill (limited concurrency), write to a shadow `golden_customer_v2`, compare cluster changes (how many merged, how many split), review a sample with the fraud team, then swap.
- **Latency targets:** CDC from A and C to silver under 5 minutes; fraud features for A and C under 15 minutes end to end; B by 06:00 IST daily; customer 360 refreshed daily by 07:00 IST. Each target gets a freshness check and an owner.

### Step 7: access control and PII

- **Classify** columns at landing: PAN, Aadhaar-linked fields, phone, address, date of birth are PII. Store Aadhaar numbers only if the bank is allowed to, and masked or tokenised if so.
- **Encrypt** at rest and in transit; keys in the bank's KMS. Keep all data in an India region (residency).
- **Least privilege by role:** fraud analysts see full PII only for customers with an open alert; BI users see masked views (`XXXXX1234F`); data engineers work on tokenised data in non-production.
- **Row and column security:** Snowflake masking and row access policies, Unity Catalog row filters and column masks, or Foundry markings. Use attribute rules (role, purpose, region); see [RBAC and ABAC](enterprise-integration.md#roles-and-permissions-rbac-and-abac).
- **Audit:** log every query and every PII view, keep logs per the bank's policy.
- **LLM features later:** send only masked or minimal fields to a model; see [PII and LLMs](enterprise-integration.md#pii-and-llms).

### Step 8: trade-offs to say out loud

| Decision | Option chosen | Alternative | Why |
|---|---|---|---|
| Oracle ingestion | Log-based CDC | Nightly full extract | Need deletes and intraday changes for fraud; full extracts load the core DB |
| Mainframe | Nightly file | Mainframe CDC tools | Only option today; ask for intraday feed in phase 2 |
| Matching | Deterministic rules + review queue | ML matching model | Rules are explainable to auditors; add ML scoring later on the review queue |
| Golden record | Derived in the warehouse, sources stay systems of record | Write back merged data into all three systems | Writeback is a larger, riskier project; do it later with action-based corrections |
| Storage | Lakehouse (Delta or Iceberg) or the bank's existing Snowflake | New platform | Use what the bank already licenses and secures |
| Processing | Micro-batch every 5–15 minutes | True streaming for everything | Meets the fraud target at lower cost; true streaming only for the scoring path if needed |
| Precision vs recall | Favour precision | Favour recall | A wrong merge shows one person another's data |

**Walking skeleton first:** week 1–2, one source (C, the friendliest) end to end: CDC → bronze → silver → a trivial golden customer → one fraud analyst screen. Then add A, then B, then matching rules, then SCD2 and the review queue. Ship something real early; see [time-to-value and the walking skeleton](fde-customer-skills.md#time-to-value-and-the-walking-skeleton).

### Walkthrough: mistakes, practice and interview

**Common mistakes:**
- Jumping to "Kafka + Spark + Snowflake" before asking about use case, freshness and who owns which field.
- Matching on name only, or auto-merging fuzzy matches with no review.
- Overwriting sources with the golden record in phase 1.
- No plan to re-run matching when rules change, and golden IDs that change every run.
- Ignoring that the mainframe sets the freshness floor.

| Good | Bad |
|---|---|
| "First use case is fraud; freshness 15 minutes for A and C, T+1 for B" | "Everything real time" |
| PAN, then name + DOB + phone, fuzzy to review | Fuzzy name match auto-merges |
| Raw immutable, shadow rebuild, compare, swap | Rebuild in place and hope |
| Masked views by role, audited PII access | One `analyst` role that sees everything |

**Practice task:** Do this walkthrough out loud in 45 minutes with a timer, for a different domain: a hospital group with three acquired hospitals (an old Oracle HIS, a nightly CSV from a lab system, and a modern FHIR API).
**Done when:**
- You asked at least 6 clarifying questions before drawing.
- You named an ingestion method and latency for each source.
- You described matching, SCD2, quality gates, reprocessing and PII controls.
- You named 3 trade-offs and a walking skeleton.

**Learn more:** [roadmap.sh FDE roadmap](https://roadmap.sh/forward-deployed-engineer), [Customer-framed system design](forward-deployed-engineer.md#customer-framed-system-design), [Working with legacy systems](enterprise-integration.md#working-with-legacy-systems).

**Say this in the interview:**

> "Before drawing, I'd confirm the first use case, freshness per source, volumes, who owns which field, and the regulatory limits. Then I'd ingest each source with the best method it allows: log-based CDC for Oracle, outbox plus CDC for the modern app, and the nightly file with trailer checks for the mainframe, which also sets our freshness floor. Data lands raw and immutable, gets cleaned per source, conformed to one schema, and then entity resolution builds a golden customer with deterministic rules, blocking, clustering and a human review queue, favouring precision. Gold has SCD2 dimensions, quality gates between every layer, masked views by role, and because raw is immutable, I can rebuild everything into a shadow table when rules change. I'd start with a walking skeleton on the friendliest source in the first two weeks."

**They may ask next:**
- **How do you keep golden IDs stable?** Reuse the existing golden ID of the cluster's oldest member; record merges and splits in a history table.
- **What if two sources disagree on a phone number?** A per-field survivorship rule agreed with the business owner, with both values kept for audit.
- **How do you measure match quality?** A labelled sample reviewed by analysts each week; track precision and recall, and the review queue size.
- **What changes for real-time fraud?** The scoring path reads CDC streams with a small online feature store; the golden mapping is cached and updated as new matches land.

---

## Interview questions

Each question links to the section that answers it.

**Basics**
1. [What does a data engineer do, and why does an FDE need it?](#what-a-data-engineer-does-and-why-an-fde-needs-it)
2. [What is a system of record, and why identify it early?](#system-of-record)
3. [When do you choose batch vs streaming?](#batch-vs-streaming)
4. [What are watermarks and event time?](#batch-vs-streaming)
5. [ETL vs ELT: which and when?](#etl-vs-elt)

**Pipelines and Airflow**
6. [What makes a pipeline idempotent? How do you run a safe backfill?](#designing-a-good-pipeline-idempotent-re-runnable-backfills)
7. [How do you handle late-arriving data?](#designing-a-good-pipeline-idempotent-re-runnable-backfills)
8. [Explain DAGs, operators, TaskFlow, sensors, XComs and pools in Airflow.](#airflow-core-ideas)
9. [What is catchup, and how does backfill work in Airflow 3?](#scheduling-catchup-and-backfill)
10. [Why should XComs hold only small values?](#retries-sensors-xcoms-and-pools)
11. [What changed in Airflow 3 compared to 2.x?](#what-changed-in-airflow-3)
12. [Walk me through a DAG that loads a legacy database and an SFTP file into a warehouse.](#airflow-worked-example-dag)

**Spark**
13. [What are the driver and executors? What is lazy evaluation?](#driver-executors-and-lazy-evaluation)
14. [Narrow vs wide transformations: what is a shuffle and a stage?](#narrow-vs-wide-stages-and-shuffles)
15. [Broadcast join vs sort-merge join?](#joins-broadcast-vs-sort-merge)
16. [What is data skew, and how does salting fix it?](#skew-and-salting)
17. [What does AQE do, and when do you cache?](#aqe-caching-and-writing-files)
18. [My Spark job is slow. How do you debug it?](#walkthrough-why-is-my-spark-job-slow)

**Storage and formats**
19. [Warehouse vs lake vs lakehouse? Compare Snowflake, BigQuery, Redshift, Databricks and Iceberg.](#comparison-table)
20. [How does Delta Lake give ACID and time travel on object storage?](#databricks-and-delta-lake)
21. [What are the common warehouse cost traps?](#cost-traps)
22. [Why Parquet for analytics and Avro for Kafka?](#file-formats-csv-json-parquet-avro)

**Modelling and transforms**
23. [What are dbt models, ref, sources and tests? How do incremental models with merge work?](#dbt)
24. [What is the grain? Facts vs dimensions? Star schema vs wide tables?](#data-modelling-star-schema-and-slowly-changing-dimensions)
25. [Explain SCD Type 1 vs Type 2 with an example.](#data-modelling-star-schema-and-slowly-changing-dimensions)

**CDC, quality and platforms**
26. [Log-based vs query-based CDC? How do you handle ordering, deletes and schema changes?](#change-data-capture-cdc)
27. [What is the outbox pattern, and when is it better than table CDC?](#change-data-capture-cdc)
28. [How do you test data quality? What are data contracts and lineage?](#data-quality-testing-and-lineage)
29. [What is the Palantir Foundry Ontology?](#palantir-foundry-in-simple-words)
30. [Design: unify three legacy banking systems into one customer model.](#design-walkthrough-unify-three-legacy-sources-into-one-model)
31. [How do you match customers across systems with no shared ID?](#step-5-entity-resolution-customer-matching)
32. [Where does Postgres or MongoDB knowledge matter in data work?](#sql-postgresql-and-nosql-the-fde-angle)
