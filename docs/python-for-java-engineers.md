# Python for Java engineers

[← Back to README](../README.md)

This page teaches Python to someone who already knows Java well. Every topic shows Java and Python side by side and names the traps a Java engineer falls into.
It covers the language, the tools (uv, ruff, mypy), concurrency and the GIL, pandas, a small FastAPI service with pytest, and the Python you need for a timed coding round.
It ends with six classic interview problems solved in both languages.

Related pages: [Forward Deployed Engineer hub](forward-deployed-engineer.md), [Data engineering](data-engineering.md) (PySpark, Airflow), [Enterprise integration](enterprise-integration.md), [DSA and the coding round](dsa-coding-round.md), [Java concurrency](java-concurrency.md), [RAG in Python](ai-rag.md#rag-in-python).

**Contents**

- [Why Python, and how much you need](#why-python-and-how-much-you-need)
- [Setting up: Python, uv, venv and project layout](#setting-up-python-uv-venv-and-project-layout)
- [Syntax side by side with Java](#syntax-side-by-side-with-java)
- [Data types and collections](#data-types-and-collections)
- [Comprehensions and generators](#comprehensions-and-generators)
- [Functions, closures and decorators](#functions-closures-and-decorators)
- [Classes, dataclasses and protocols](#classes-dataclasses-and-protocols)
- [Type hints and mypy](#type-hints-and-mypy)
- [Exceptions and context managers](#exceptions-and-context-managers)
- [Concurrency: threads, asyncio, multiprocessing and the GIL](#concurrency-threads-asyncio-multiprocessing-and-the-gil)
- [pandas basics for data work](#pandas-basics-for-data-work)
- [A small REST service with FastAPI](#a-small-rest-service-with-fastapi)
- [Testing with pytest](#testing-with-pytest)
- [Python for the coding round](#python-for-the-coding-round)
- [Six problems in Python and Java](#six-problems-in-python-and-java)
- [Interview questions](#interview-questions)

**Versions used:** Python 3.12 or newer (examples were run on 3.14), uv 0.13, FastAPI 0.16x with Pydantic 2, pandas 3, pytest 9. Java examples use Java 21.

---

## Why Python, and how much you need

**In one line:** For an FDE job, Python is the language of the coding round, of data work and of small scripts at the customer, so you need to write it fast and correctly, not know every corner of it.

**Story:** You are a good cook of North Indian food. A wedding caterer hires you for a South Indian wedding.
- Your knife skills, timing and hygiene all carry over.
- But the spices and the order of steps are different. If you cook dosa like a paratha, it goes wrong.
- You do not need to learn every dish in South India. You need the 15 dishes on this menu, cooked well.
- Java is your North Indian kitchen. Python is the new menu. Learn the menu, and the traps in it.

**Why an FDE needs it:**
- **Coding rounds.** Palantir's Karat round and onsite coding are reported to accept Python and Java, with Python preferred. BFS is the most reported graph topic (reported by the Sundeep Teki guide, 2026). Python code is shorter, so you finish faster and have time to talk.
- **Data work.** Customer data arrives as CSV dumps, Excel files and database exports. pandas and PySpark are how you clean and join it. See [Data engineering](data-engineering.md#apache-spark-and-pyspark).
- **Glue at the customer site.** A script that pulls from the customer's SAP export, fixes it and loads it into your platform. A small API in front of a model. A one-off backfill. These are Python almost every time.
- **AI work.** Most LLM SDKs, eval tools and RAG libraries ship Python first. See [RAG in Python](ai-rag.md#rag-in-python).

**How it works:** what to learn, and how deep.

| Area | Depth you need | Why |
|---|---|---|
| Core syntax, collections, comprehensions | Fluent, without looking things up | Coding round speed |
| Functions, classes, dataclasses, exceptions | Solid | Every script and service |
| Type hints, mypy, ruff, pytest | Solid | Code a customer team can maintain |
| `collections`, `heapq`, `bisect`, `itertools` | Fluent | Coding round |
| asyncio, threads, processes, the GIL | Know when to use which | Senior questions, API clients |
| pandas | Basics: read, clean, join, group | Data work |
| FastAPI + Pydantic | Build a small service | Internal tools, model endpoints |
| Metaclasses, descriptors, C extensions | Skip for now | Rarely asked |

- Your Java knowledge of big-O, hashing, OOP design, testing and HTTP all carries over. The new parts are syntax, idioms, tooling and the runtime model.
- **The runtime model is the biggest change.** Python is interpreted (CPython compiles to bytecode and runs it; the JIT added in 3.13 is experimental and off by default). Everything is an object, variables are names that point to objects, and types are checked at run time, not compile time.

**Diagram:**

```mermaid
flowchart LR
    J["Your Java skills"] --> A["Algorithms and big-O carry over"]
    J --> B["OOP and testing carry over"]
    N["New in Python"] --> C["Syntax and idioms"]
    N --> D["Tooling: uv, ruff, mypy"]
    N --> E["Runtime: dynamic types, GIL"]
    A --> G["Coding round in Python"]
    C --> G
    B --> H["Scripts and services at the customer"]
    D --> H
    E --> H
```

**Worked example:** the same task in both languages. Count orders per city from a list.

```java
// Java 21
record Order(String city, int amount) {}
List<Order> orders = List.of(new Order("Pune", 100), new Order("Delhi", 50), new Order("Pune", 70));
Map<String, Long> perCity = orders.stream()
        .collect(Collectors.groupingBy(Order::city, Collectors.counting()));
```

```python
from collections import Counter

orders = [("Pune", 100), ("Delhi", 50), ("Pune", 70)]
per_city = Counter(city for city, _ in orders)
print(per_city)          # Counter({'Pune': 2, 'Delhi': 1})
```

**Common mistakes:**
- Writing Java in Python: getters and setters everywhere, a class for every function, index loops instead of `for x in items`.
- Learning Django, Flask, FastAPI and pandas all at once before the basics are fluent.
- Skipping the traps (next sections). They cost the most time in a live round, because the code looks right.

**Practice task:** Pick three easy problems you have already solved in Java (two sum, valid anagram, reverse a linked list). Solve them again in Python with a 15-minute timer each.
**Done when:** all three pass, you used no index loop where `for x in` works, and you used `Counter` or a `dict` at least once.

**Learn more:** [The Python Tutorial](https://docs.python.org/3/tutorial/index.html), [roadmap.sh Python roadmap](https://roadmap.sh/python), [roadmap.sh FDE roadmap](https://roadmap.sh/forward-deployed-engineer).

**Say this in the interview:**

> "I have ten years of Java, and I use Python for coding rounds, data work and scripts. I know where the two differ: dynamic typing, the GIL, mutable defaults, and how copying works. On a customer site I reach for Python for glue code and data cleaning, and I still add type hints, tests and a linter, so the customer's team can maintain what I leave behind."

**They may ask next:**
- **Why not just use Java in the round?** Java is accepted, but Python is shorter, so I spend more of the hour on the problem and on talking.
- **What is the biggest difference from Java?** Types are checked at run time. A typo in a rarely used branch only fails when that branch runs, so tests and mypy matter more.

---

## Setting up: Python, uv, venv and project layout

**In one line:** Use uv to install Python, create the virtual environment, add packages and run commands; `pyproject.toml` is your `pom.xml` and `uv.lock` is your locked dependency tree.

**Story:** A railway booking counter.
- Each train has its own reserved seat list. Two trains never share seats.
- A virtual environment (venv) is that seat list for one project: its own Python and its own packages.
- Without it, every project fights over the same seats, which is the system Python and global `pip install`.
- uv is the clerk who books everything for you in one quick step.

**Why an FDE needs it:**
- At a customer you often get a locked-down VM with an old system Python. You need your own Python version without admin rights. `uv python install 3.12` puts it in your home folder.
- A script you hand over must run the same way next month. A lock file (`uv.lock`) makes that true.
- Air-gapped sites cannot reach PyPI. You may need a private index (`UV_DEFAULT_INDEX` or `[[tool.uv.index]]` in pyproject.toml) or wheels copied in. Ask about this in week one.

**How it works:**

| Java / Maven | Python / uv | Notes |
|---|---|---|
| `pom.xml` | `pyproject.toml` | The standard project file (PEP 621) |
| Resolved tree, a lock plugin | `uv.lock` | Exact versions with hashes. Commit it |
| `~/.m2/repository` | uv cache + `.venv/` | `.venv` is per project. Never commit it |
| `mvn dependency:add` (not real) | `uv add requests` | Updates `pyproject.toml`, `uv.lock` and `.venv` |
| test scope | `uv add --dev pytest` | Goes to `[dependency-groups] dev` |
| `mvn exec:java` | `uv run python script.py` | Syncs the venv first, then runs |
| SDKMAN for JDKs | `uv python install 3.13` | Many Pythons side by side |
| `mvnw` | `uvx ruff check` | Runs a tool without installing it into the project |

**The commands you will use daily:**

```bash
uv init orders-api            # new project: pyproject.toml, .python-version, README, git repo
cd orders-api
uv add "fastapi[standard]"    # runtime dependency
uv add --dev pytest ruff mypy # dev-only tools
uv run pytest                 # run inside the project venv, no "activate" needed
uv sync                       # make .venv match uv.lock exactly (CI does this)
uv lock --upgrade-package fastapi   # bump one package
```

- **Layout.** With uv 0.13, `uv init name` creates a packaged app with a `src/` layout: `src/orders_api/__init__.py` plus a `[project.scripts]` entry. Older uv versions created a flat `main.py`. Both work. `--app`, `--lib`, `--package` and `--bare` change this.
- **venv without uv.** `python3 -m venv .venv`, then `source .venv/bin/activate`, then `pip install -r requirements.txt`. Know this, because some customer servers only have pip.
- **ruff** is the linter and formatter (it replaces flake8, isort and black). `ruff check --fix` and `ruff format`.
- **mypy** is the type checker. `mypy --strict src`. See [Type hints and mypy](#type-hints-and-mypy).

**Diagram:**

```mermaid
flowchart LR
    P["pyproject.toml: what you want"] --> L["uv lock"]
    L --> K["uv.lock: exact versions"]
    K --> S["uv sync"]
    S --> V[".venv: installed packages"]
    V --> R["uv run pytest"]
```

**Worked example:** a `pyproject.toml` close to what `uv init` and `uv add` produce, with tool settings added.

```toml
[project]
name = "orders-api"
version = "0.1.0"
requires-python = ">=3.12"
dependencies = [
    "fastapi[standard]>=0.165",
    "pandas>=3.0",
]

[dependency-groups]
dev = ["pytest>=9", "ruff>=0.17", "mypy>=2"]

[project.scripts]
orders-api = "orders_api:main"

[build-system]
requires = ["uv_build>=0.13.7,<0.14.0"]
build-backend = "uv_build"

[tool.ruff]
line-length = 100

[tool.ruff.lint]
select = ["E", "F", "I", "B", "UP"]   # pycodestyle, pyflakes, isort, bugbear, pyupgrade

[tool.mypy]
strict = true
```

```text
orders-api/
├── pyproject.toml
├── uv.lock              # commit this
├── .python-version      # "3.14", read by uv
├── src/orders_api/
│   ├── __init__.py
│   └── main.py
└── tests/
    └── test_orders.py
```

**Common mistakes:**
- `sudo pip install` into the system Python. With Homebrew Python and on Debian or Ubuntu this is blocked (PEP 668, "externally managed environment") for a good reason.
- Committing `.venv/`, or not committing `uv.lock`.
- Running `python script.py` with the wrong interpreter. `uv run` removes that whole class of bug.
- Mixing pip and uv in one venv. Pick one.

**Good and bad:**

| Good | Bad |
|---|---|
| `uv run pytest` | `pip install pytest` globally, then `pytest` |
| `uv.lock` in git, `uv sync --locked` in CI | "works on my laptop" with no lock |
| One venv per project | One shared venv for everything |

**Practice task:** Create `orders-api` with uv. Add `fastapi[standard]` and dev tools. Run `uv run ruff check`, `uv run mypy src` and `uv run pytest`.
**Done when:** `uv.lock` exists, `git status` does not show `.venv`, and all three commands run from a clean clone after `uv sync`.

**Learn more:** [uv: working on projects](https://docs.astral.sh/uv/guides/projects/), [Ruff docs](https://docs.astral.sh/ruff/), [venv docs](https://docs.python.org/3/library/venv.html).

**Say this in the interview:**

> "I use uv for Python projects. pyproject.toml declares what I need, uv.lock pins exact versions, and uv run makes sure every command uses the project's own environment. In CI I run uv sync with the locked flag, then ruff, mypy and pytest. At a customer with no internet I point uv at their internal package mirror, or bring wheels in."

**They may ask next:**
- **What is a virtual environment?** A folder with its own Python link and its own `site-packages`, so each project has its own dependency versions.
- **requirements.txt or pyproject.toml?** pyproject.toml plus a lock file. I can still export a `requirements.txt` with `uv export` if a customer's deploy tool needs one.

---

## Syntax side by side with Java

**In one line:** Python uses indentation instead of braces, has no `;`, no `new`, no declared types at run time, and many small shortcuts that Java does not have.

**Story:** Learning to drive in India after driving in Europe.
- The car, the brakes and the rules of physics are the same.
- But you sit on the other side and the traffic flows the other way.
- The first week, your hand reaches for the gear stick on the wrong side. That is the Java habit.
- After a week of practice it feels normal.

**Why an FDE needs it:** In a live round, small syntax slips (forgetting `:`, writing `&&`, `i++`, `null`) eat minutes and confidence. Know the mapping cold.

**How it works:**

| Java | Python |
|---|---|
| `int x = 5;` | `x = 5` |
| `final int MAX = 10;` | `MAX = 10` (a naming convention only) |
| `null` | `None` |
| `true && !false \|\| x` | `True and not False or x` |
| `if (a) {...} else if (b) {...}` | `if a: ... elif b: ...` |
| `for (int i = 0; i < n; i++)` | `for i in range(n):` |
| `for (String s : list)` | `for s in items:` |
| index and value | `for i, s in enumerate(items):` |
| two lists together | `for a, b in zip(xs, ys):` |
| `i++` | `i += 1` (no `++`) |
| `x > 0 ? "pos" : "neg"` | `"pos" if x > 0 else "neg"` |
| `switch` with patterns | `match` / `case` (3.10+) |
| `String.format("%s=%d", k, v)` | `f"{k}={v}"` |
| `a.equals(b)` | `a == b` |
| `a == b` (same object) | `a is b` |
| `list.size()`, `s.length()` | `len(x)` |
| `Math.floorDiv(7, 2)` | `7 // 2` |
| `7 / 2` is `3` | `7 / 2` is `3.5` |
| `public static void main` | `if __name__ == "__main__": main()` |
| `// comment`, `/** doc */` | `# comment`, `"""docstring"""` |

- **Blocks** start with `:` and are defined by indentation (4 spaces). There are no braces.
- **Scope:** `if` and `for` blocks do NOT create a new scope. A variable set inside a loop is still visible after it. Only functions, classes and modules make a scope.
- **Everything is an object**, even `int` and functions. There are no primitives and no autoboxing.
- **`int` never overflows.** `2 ** 100` just works. No `long` or `BigInteger` needed.

**Diagram:** how a name works in Python.

```mermaid
flowchart LR
    A["a = [1, 2]"] --> O["list object in memory"]
    B["b = a"] --> O
    C["b.append 3"] --> O
    O --> R["a and b both see 1, 2, 3"]
```

**Worked example:** a first real file, with `match`, f-strings, unpacking and a ternary.

```python
from dataclasses import dataclass


@dataclass
class Shipment:
    id: str
    city: str
    weight_kg: float
    delivered: bool = False


def heavy_pending(shipments: list[Shipment], min_kg: float = 10.0) -> list[str]:
    """Return ids of shipments that are heavy and not delivered."""
    result = []
    for s in shipments:
        if s.weight_kg >= min_kg and not s.delivered:
            result.append(s.id)
    return result


def label(s: Shipment) -> str:
    match s:
        case Shipment(delivered=True):
            return "done"
        case Shipment(weight_kg=w) if w > 50:
            return "truck"
        case _:
            return "bike"


shipments = [
    Shipment("S1", "Pune", 12.5),
    Shipment("S2", "Pune", 3.0, delivered=True),
    Shipment("S3", "Nashik", 80.0),
]
print(heavy_pending(shipments))          # ['S1', 'S3']
print([label(s) for s in shipments])     # ['bike', 'done', 'truck']
for i, s in enumerate(shipments, start=1):
    print(f"{i}. {s.id:<3} {s.city:>7} {s.weight_kg:6.1f} kg")
total = sum(s.weight_kg for s in shipments)
status = "heavy day" if total > 50 else "light day"
print(f"{total=} {status}")              # total=95.5 heavy day
a, b = 1, 2
a, b = b, a                              # swap, no temp variable
first, *rest = [10, 20, 30]              # first=10, rest=[20, 30]
print(1 < 5 < 10)                        # chained comparison: True
```

### The Java engineer's trap list

Each of these was run on Python 3.14. The comment shows the real output.

```python
import copy

# 1. Mutable default argument: the list is created ONCE, when "def" runs
def add_item_bad(item, cart=[]):
    cart.append(item)
    return cart

print(add_item_bad("tea"))     # ['tea']
print(add_item_bad("sugar"))   # ['tea', 'sugar']  <- the same list again!

def add_item(item, cart=None): # the fix
    if cart is None:
        cart = []
    cart.append(item)
    return cart

# 2. "is" is Java's ==, and "==" is Java's equals()
a, b = [1, 2], [1, 2]
print(a == b, a is b)          # True False

# 3. Small int cache: CPython shares -5..256 (Java's Integer cache is -128..127)
x, y = int("256"), int("256")
p, q = int("257"), int("257")
print(x is y, p is q)          # True False -> never use "is" for numbers or strings

# 4. Late-binding closures: the loop variable is read when the lambda RUNS
funcs = [lambda: i for i in range(3)]
print([f() for f in funcs])    # [2, 2, 2]
funcs = [lambda i=i: i for i in range(3)]
print([f() for f in funcs])    # [0, 1, 2]

# 5. Shallow copy: [[0] * 3] * 2 makes two references to ONE row
grid = [[0] * 3] * 2
grid[0][0] = 9
print(grid)                    # [[9, 0, 0], [9, 0, 0]]
grid = [[0] * 3 for _ in range(2)]   # the fix
orig = {"items": [1, 2]}
shallow, deep = copy.copy(orig), copy.deepcopy(orig)
orig["items"].append(3)
print(shallow["items"], deep["items"])   # [1, 2, 3] [1, 2]

# 6. dict keeps insertion order (guaranteed since 3.7), like LinkedHashMap
d = {"b": 1, "a": 2}
d["c"] = 3
print(list(d))                 # ['b', 'a', 'c']

# 7. Truthiness: 0, 0.0, "", [], {}, set() and None are False. "0" and [0] are True
print(bool([]), bool("0"), bool([0]))    # False True True

# 8. "/" is true division. "//" floors (toward minus infinity, not toward zero)
print(7 / 2, 7 // 2, -7 // 2, int(-7 / 2), -7 % 3)   # 3.5 3 -4 -3 2

# 9. No overloading: the second def replaces the first
def area(r):
    return 3.14 * r * r
def area(w, h):
    return w * h
# area(2) -> TypeError: area() missing 1 required positional argument: 'h'

# 10. Iterators are consumed once
nums = map(int, ["1", "2", "3"])
print(sum(nums), sum(nums))    # 6 0
```

| Trap | Java habit | Python fix |
|---|---|---|
| Mutable default | Defaults are evaluated per call | `def f(x=None): x = [] if x is None else x` |
| `is` vs `==` | `==` compares references | Use `==` for values; `is` only for `None`, `True`, `False` |
| Int cache | `Integer` cache -128..127 | Never rely on it. Use `==` |
| Late binding | Lambdas capture effectively-final values | Default arg `i=i` or `functools.partial` |
| Shallow copy | `clone()` is shallow too | `copy.deepcopy`, or build rows in a comprehension |
| Truthiness | Only `boolean` in `if` | `if items:` means "not empty". Use `if x is None` when 0 is a valid value |
| `//` and `%` | Truncate toward zero | Floor toward minus infinity. `int(a / b)` for Java behaviour |
| No overloading | Many methods, one name | Default args, `*args`, or `functools.singledispatch` |
| No checked exceptions | Compiler forces `throws` | Document raises in the docstring; test error paths |
| Iterator used up | Streams also single-use | `list(it)` if you need it twice |

**Common mistakes:**
- `if x:` when `x` can be `0` or `""` and those are valid values. Write `if x is not None:`.
- Comparing strings with `is`. It sometimes works because of string interning, then breaks in production.
- Forgetting `self` as the first parameter of a method.

**Practice task:** Copy the trap list into a file and predict each output before you run it.
**Done when:** you predicted at least 9 of 10 correctly, and you can explain the fix for each one out loud in one sentence.

**Learn more:** [Python FAQ: why are default values shared](https://docs.python.org/3/faq/programming.html#why-are-default-values-shared-between-objects), [Control flow tools](https://docs.python.org/3/tutorial/controlflow.html).

**Say this in the interview:**

> "Coming from Java, the traps I watch for are mutable default arguments, using 'is' where I mean equals, closures in loops that bind late, and shallow copies of nested lists. I also remember that double slash floors toward minus infinity, so negative numbers behave differently from Java. In a coding round I build a 2D grid with a comprehension, never by multiplying a list of lists."

**They may ask next:**
- **Why are default arguments shared?** Defaults are evaluated once, when the `def` statement runs, and stored on the function object.
- **When is `is` correct?** For singletons: `None`, `True`, `False`, and sentinel objects you created.

---

## Data types and collections

**In one line:** `list`, `tuple`, `dict` and `set` cover 90% of your needs, and the `collections` module adds `Counter`, `defaultdict`, `deque` and `OrderedDict`.

**Story:** A kirana shop.
- The **list** is the queue of customers at the counter: ordered, can change.
- The **tuple** is the printed bill: fixed once made.
- The **dict** is the shopkeeper's notebook: item name to price.
- The **set** is the list of regular customers: no duplicates, fast "is this person a regular?"
- **Counter** is the tally marks for how many of each item sold today.

**Why an FDE needs it:** Most customer data work starts with "read rows, group them, count them, find duplicates". The right collection turns 30 lines of Java into 3 lines.

**How it works:**

| Java | Python | Big-O notes |
|---|---|---|
| `ArrayList<T>` | `list` | index O(1), append O(1) amortised, `insert(0, x)` and `pop(0)` O(n) |
| `List.of(...)`, record | `tuple` | Immutable and hashable if its items are |
| `LinkedHashMap<K,V>` | `dict` | get/set O(1) average, keeps insertion order |
| `HashSet<T>` | `set`, `frozenset` | `in` is O(1) average |
| `ArrayDeque<T>` | `collections.deque` | O(1) at both ends |
| `PriorityQueue<T>` | `heapq` on a `list` | Min-heap. See [the coding round](#python-for-the-coding-round) |
| `Map.merge(k, 1, Integer::sum)` | `Counter` | Counts, `most_common(k)` |
| `computeIfAbsent(k, x -> new ArrayList<>())` | `defaultdict(list)` | Creates the missing value for you |
| `TreeMap<K,V>` | none built in | Use `sorted()` + `bisect`, or the `sortedcontainers` package |
| `String` (immutable) | `str` (immutable, Unicode) | `len` counts code points |
| `BigDecimal` | `decimal.Decimal` | Use for money, never `float` |
| `int`/`long`/`BigInteger` | `int` | No overflow ever |

- **Hashable** means it can be a dict key or set item. `str`, `int`, `tuple` of hashables and frozen dataclasses are hashable. `list`, `dict` and `set` are not.
- **Slicing** works on lists, tuples and strings: `xs[1:3]`, `xs[-1]`, `xs[::-1]` (reversed copy). A slice is a shallow copy.
- **`round(2.5)` is `2`.** Python uses banker's rounding (round half to even). Use `Decimal.quantize` with `ROUND_HALF_UP` for invoices.

**Diagram:** which collection to pick.

```mermaid
flowchart TD
    Q["What do you need?"] --> A{"Key to value?"}
    A -->|"yes"| D{"Counting?"}
    D -->|"yes"| C["Counter"]
    D -->|"no, grouping"| DD["defaultdict list"]
    D -->|"plain lookup"| DI["dict"]
    A -->|"no"| B{"Unique items or fast in?"}
    B -->|"yes"| S["set"]
    B -->|"no"| E{"Add or remove at both ends?"}
    E -->|"yes"| DQ["deque"]
    E -->|"no"| L["list or tuple"]
```

**Worked example:**

```python
from collections import Counter, defaultdict, deque, namedtuple

nums = [5, 3, 8, 1]
nums.append(9); nums.insert(0, 0); last = nums.pop()
print(nums, last, nums[-1], nums[1:3], nums[::-1])   # [0, 5, 3, 8, 1] 9 1 [5, 3] [1, 8, 3, 5, 0]

point = (3, 4)                       # tuple: hashable, so it can be a key
seen = {point: "visited"}

stock = {"rice": 40, "dal": 25}
print(stock.get("oil", 0))           # 0, no KeyError
stock.setdefault("oil", 10)
for item, qty in stock.items():
    print(item, qty)

a, b = {1, 2, 3}, {2, 3, 4}
print(a & b, a | b, a - b)           # {2, 3} {1, 2, 3, 4} {1}

words = "to be or not to be that is the question".split()
print(Counter(words).most_common(2)) # [('to', 2), ('be', 2)]
by_len = defaultdict(list)
for w in words:
    by_len[len(w)].append(w)
print(dict(by_len))  # {2: ['to', 'be', 'or', 'to', 'be', 'is'], 3: ['not', 'the'], 4: ['that'], 8: ['question']}

q = deque([1, 2]); q.append(3); q.appendleft(0)
print(q.popleft(), q.pop(), q)       # 0 3 deque([1, 2])

Point = namedtuple("Point", "x y")
print(Point(1, 2).x)                 # 1

print(2 ** 100)                      # 1267650600228229401496703205376
print(0.1 + 0.2 == 0.3, round(2.5), round(3.5))   # False 2 4
# {[1, 2]: "x"}  -> TypeError: cannot use 'list' as a dict key (unhashable type: 'list')
```

**Common mistakes:**
- `list.pop(0)` or `list.insert(0, x)` in a BFS loop. It is O(n). Use `deque`.
- `x in some_list` inside a loop. It is O(n) each time. Make a `set` first.
- `dict[key]` for a key that may be missing. Use `.get(key, default)` or `defaultdict`.
- Using `float` for money. Use `Decimal` built from a string: `Decimal("19.99")`, not `Decimal(19.99)`.

**Good and bad:**

| Good | Bad |
|---|---|
| `seen = set(ids)` then `if x in seen` | `if x in ids` on a 1M-item list in a loop |
| `Counter(items)` | Manual `if k in d: d[k] += 1 else: d[k] = 1` |
| `Decimal("0.10")` | `0.1` for a price |

**Practice task:** Given a list of `(customer_id, city, amount)` tuples, return the top 3 cities by total amount and the set of customers who ordered in more than one city.
**Done when:** you used `Counter` or `defaultdict`, the code is under 15 lines, and it handles an empty list.

**Learn more:** [Data structures tutorial](https://docs.python.org/3/tutorial/datastructures.html), [collections module](https://docs.python.org/3/library/collections.html), [Time complexity of built-ins](https://wiki.python.org/moin/TimeComplexity).

**Say this in the interview:**

> "A Python dict is a hash map that keeps insertion order, so it behaves like LinkedHashMap. For counting I use Counter, for grouping defaultdict of list, and for a queue deque, because popping from the front of a list is linear. Dict keys must be hashable, so I use tuples for things like grid coordinates."

**They may ask next:**
- **How is dict implemented?** An open-addressing hash table plus a compact array of entries in insertion order. Average O(1) get and set.
- **Tuple vs list?** A tuple is immutable and hashable, so it can be a key. A list can grow and change.
- **Is there a TreeMap?** Not in the standard library. Use `sorted()` with `bisect`, a heap, or the `sortedcontainers` package.

---

## Comprehensions and generators

**In one line:** A comprehension builds a list, dict or set in one expression (like a stream that collects), and a generator produces values lazily one at a time (like a stream that is not collected yet).

**Story:** A wedding caterer making rotis.
- A **comprehension** is making all 500 rotis first and stacking them. Fast to serve, but you need space for 500.
- A **generator** is the cook at the live counter. He makes one roti when a guest arrives.
- If 2,000 guests come, the live counter never runs out of table space.

**Why an FDE needs it:** Customer exports are often bigger than memory: a 20 GB log file, a 50M-row CSV. Generators let you stream them line by line with flat memory. Comprehensions are the everyday tool for clean, short transforms.

**How it works:**

| Java Streams | Python |
|---|---|
| `.filter(o -> o.amount() > 500).map(Order::id).toList()` | `[o.id for o in orders if o.amount > 500]` |
| `Collectors.toMap(...)` | `{o.id: o.amount for o in orders}` |
| `Collectors.toSet()` | `{o.city for o in orders}` |
| A lazy `Stream` | `(x for x in ...)` generator expression |
| `Stream.iterate`, `Spliterator` | a function with `yield` |
| `.limit(3)` | `itertools.islice(gen, 3)` |
| `.flatMap` | nested comprehension, or `itertools.chain.from_iterable` |

- `yield` turns a function into a generator. Each `next()` runs it until the next `yield`, then pauses with its local variables kept.
- Generators are single-use, like Java streams. A second loop over the same generator gets nothing.
- `sum(x for x in ...)`: when a generator is the only argument, you can drop the extra brackets.
- Nested comprehension order is the same as nested `for` loops: `[(r, c) for r in range(2) for c in range(3)]`.

**Diagram:** a lazy pipeline. Nothing runs until `sum` pulls.

```mermaid
flowchart LR
    F["file on disk"] -->|"one line"| R["read_lines: yield"]
    R -->|"one line"| P["parse: skip comments, yield tuple"]
    P -->|"one tuple"| S["sum pulls the next value"]
```

**Worked example:**

```python
import itertools
import os
import tempfile

orders = [{"id": 1, "city": "Pune", "amount": 1200},
          {"id": 2, "city": "Delhi", "amount": 300},
          {"id": 3, "city": "Pune", "amount": 800}]
big_ids = [o["id"] for o in orders if o["amount"] > 500]   # [1, 3]
by_id = {o["id"]: o["amount"] for o in orders}             # {1: 1200, 2: 300, 3: 800}
cities = {o["city"] for o in orders}                        # {'Pune', 'Delhi'}


def read_lines(path):
    with open(path, encoding="utf-8") as f:
        for line in f:                  # a file is already a lazy iterator
            yield line.rstrip("\n")


def parse(lines):
    for line in lines:
        if line and not line.startswith("#"):
            order_id, amount = line.split(",")
            yield int(order_id), float(amount)


with tempfile.TemporaryDirectory() as tmp:
    path = os.path.join(tmp, "orders.csv")
    with open(path, "w", encoding="utf-8") as f:
        f.write("# id,amount\n1,100.5\n2,20\n\n3,300\n")
    pipeline = parse(read_lines(path))          # nothing is read yet
    print(next(pipeline))                       # (1, 100.5)
    print(sum(amount for _, amount in pipeline))  # 320.0 -- only the rest

squares = (n * n for n in range(5))
print(list(squares), list(squares))             # [0, 1, 4, 9, 16] []
print(sum(n for n in range(10_000_000) if n % 7 == 0))   # flat memory
print(list(itertools.islice(itertools.count(100, 5), 3)))   # [100, 105, 110]
print(list(itertools.batched(range(7), 3)))     # [(0, 1, 2), (3, 4, 5), (6,)]  (3.12+)
```

**Common mistakes:**
- A list comprehension inside `sum()` or `any()` on huge data: `sum([x for x in big])` builds the whole list first. Drop the brackets.
- A three-level nested comprehension nobody can read. Use a normal loop.
- Using a comprehension only for side effects: `[print(x) for x in xs]`. Use a `for` loop.
- Looping twice over a generator and wondering why the second result is empty.

**Good and bad:**

| Good | Bad |
|---|---|
| `any(o.amount > 1000 for o in orders)` | `len([o for o in orders if o.amount > 1000]) > 0` |
| `for line in f:` on a 20 GB file | `f.readlines()` on a 20 GB file |

**Practice task:** Write a generator `chunks(path, size)` that reads a large CSV and yields lists of `size` parsed rows, ready for a bulk insert.
**Done when:** memory stays flat on a 1 GB test file (check with `top` or `/usr/bin/time -l`), and the last chunk is shorter, not lost.

**Learn more:** [Generators HOWTO](https://docs.python.org/3/howto/functional.html#generators), [itertools](https://docs.python.org/3/library/itertools.html).

**Say this in the interview:**

> "A comprehension is the Python way to filter and map into a new list, dict or set. When the data is large I use a generator instead, so I process one row at a time with flat memory, much like a lazy Java stream. Generators are single-use, so if I need the data twice I either materialise it or recreate the generator."

**They may ask next:**
- **What does `yield` do?** It pauses the function and hands one value to the caller. The next `next()` resumes right after it.
- **What is `yield from`?** It delegates to another iterable, yielding each of its values.

---

## Functions, closures and decorators

**In one line:** Functions are normal objects you can pass, return and wrap; a closure is a function that remembers variables from where it was made; a decorator wraps a function to add behaviour, like a Spring aspect.

**Story:** A railway ticket counter.
- The clerk (the function) books tickets.
- A **decorator** is the security guard at the door who checks ID before anyone reaches the clerk, and writes a log after. The clerk's work does not change.
- A **closure** is the token machine at the door. It remembers the last token number it gave, even between customers.

**Why an FDE needs it:**
- Retry and timeout wrappers around a flaky customer API are decorators.
- FastAPI routes (`@app.get`), pytest fixtures (`@pytest.fixture`) and caching (`@lru_cache`) are decorators. You must read them fluently.
- Keyword-only arguments make script functions safe to call: `export(path, dry_run=True)` cannot be mixed up.

**How it works:**

| Java | Python |
|---|---|
| Method overloading | Default values, keyword arguments, `*args`, `**kwargs` |
| `String... args` (varargs) | `*args` (a tuple) |
| A `Map<String,Object>` of options | `**kwargs` (a dict) |
| Builder pattern for many options | Keyword-only args after `*` |
| Lambda capturing effectively-final vars | Closure; use `nonlocal` to change an outer variable |
| `@Around` aspect in Spring AOP | A decorator |
| `@Cacheable` | `functools.lru_cache` / `functools.cache` |

- **Argument order in a signature:** positional, then `*args`, then keyword-only, then `**kwargs`. A bare `*` means "everything after me must be named". A `/` means "everything before me must be positional".
- **LEGB rule** for name lookup: Local, Enclosing function, Global (module), Built-in.
- To **rebind** an outer variable inside an inner function, use `nonlocal` (or `global` for module level). Without it, `count += 1` raises `UnboundLocalError`. Mutating an outer list (`items.append`) needs no keyword.
- A **decorator** is just `func = decorator(func)`. `@decorator` is sugar for that. A decorator with arguments, like `@retry(times=3)`, is a function that returns a decorator.
- Always use `@functools.wraps(func)` inside a decorator, or the wrapped function loses its name and docstring (which breaks logs, FastAPI and pytest).

**Diagram:** what happens when you call a decorated function.

```mermaid
sequenceDiagram
    participant C as Caller
    participant W as retry wrapper
    participant F as fetch_rates
    C->>W: fetch_rates
    W->>F: attempt 1
    F-->>W: ConnectionError
    W->>F: attempt 2
    F-->>W: ConnectionError
    W->>F: attempt 3
    F-->>W: rates
    W-->>C: rates
```

**Worked example:**

```python
import functools
import time


def book_ticket(train: str, *, seat_class: str = "SL", passengers: int = 1) -> str:
    return f"{train} {seat_class} x{passengers}"

print(book_ticket("12951", seat_class="3A", passengers=2))   # 12951 3A x2
# book_ticket("12951", "3A") -> TypeError: takes 1 positional argument but 2 were given


def make_counter():
    count = 0
    def next_token():
        nonlocal count            # needed to REBIND count
        count += 1
        return count
    return next_token

token = make_counter()
print(token(), token(), token())  # 1 2 3


def retry(times: int = 3, delay_s: float = 0.5):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return func(*args, **kwargs)
                except ConnectionError as e:
                    print(f"attempt {attempt} failed: {e}")
                    if attempt == times:
                        raise
                    time.sleep(delay_s * 2 ** (attempt - 1))   # exponential backoff
        return wrapper
    return decorator


calls = {"n": 0}

@retry(times=3, delay_s=0.01)
def fetch_rates() -> dict:
    """Call a flaky partner API."""
    calls["n"] += 1
    if calls["n"] < 3:
        raise ConnectionError("partner API timeout")
    return {"USD": 83.2}

print(fetch_rates(), fetch_rates.__name__)   # {'USD': 83.2} fetch_rates


@functools.lru_cache(maxsize=None)
def fib(n: int) -> int:
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(80))                      # 23416728348467685, instant
print(sorted(["bb", "a", "ccc"], key=len))   # functions as arguments: ['a', 'bb', 'ccc']
```

**Common mistakes:**
- Forgetting `functools.wraps`. Your function now shows up as `wrapper` in logs and in FastAPI.
- `lru_cache` on a method: the cache keeps `self` alive until the entry is pushed out (forever with `maxsize=None`), a memory leak. Cache a module-level function, or use `functools.cached_property`.
- `lru_cache` with unhashable arguments (a list): `TypeError`. Pass a tuple.
- Retrying on every `Exception`, including bugs like `KeyError`. Retry only on network and timeout errors, and only for idempotent calls.

**Practice task:** Write a `@timed` decorator that logs the run time of a function, and a `@retry` that takes `exceptions=(ConnectionError, TimeoutError)` as an argument.
**Done when:** both keep `__name__`, the retry re-raises the last error after the final attempt, and a `KeyError` is never retried.

**Learn more:** [Defining functions](https://docs.python.org/3/tutorial/controlflow.html#defining-functions), [functools](https://docs.python.org/3/library/functools.html).

**Say this in the interview:**

> "In Python a function is an object, so I can pass it, return it and wrap it. A decorator is a function that takes a function and returns a new one, which is how I add retries, timing or auth checks without touching the business logic, like an aspect in Spring. I always use functools.wraps, and I make option arguments keyword-only so callers cannot mix them up."

**They may ask next:**
- **What is a closure?** An inner function plus the variables it captured from the outer function, kept alive after the outer function returns.
- **Why does `count += 1` fail in a closure?** Assignment makes `count` local. `nonlocal count` tells Python to use the outer one.

---

## Classes, dataclasses and protocols

**In one line:** Python classes are like Java classes with less ceremony: no access modifiers, `self` is explicit, `@dataclass` is your `record`, and `Protocol` gives you interfaces that a class matches without saying `implements`.

**Story:** A cricket team.
- A **class** is the role "batsman": what every batsman has and can do.
- A **dataclass** is the scorecard row: name, runs, balls. Just data, printed nicely.
- A **Protocol** is the rule "anyone who can bowl may bowl". The captain does not check a certificate. If you can bowl, you bowl. That is duck typing, with a type checker on top.

**Why an FDE needs it:** You model customer records (dataclasses or Pydantic models), write small service classes, and swap a real client for a fake in tests. Protocols let you do that cleanly without inheritance.

**How it works:**

| Java | Python |
|---|---|
| Constructor | `__init__(self, ...)` |
| `this` (implicit) | `self` (explicit first parameter) |
| `private` / `protected` | None. `_name` means "internal" by convention; `__name` mangles the name |
| `static` field | Class attribute |
| `static` method | `@staticmethod`; factory methods use `@classmethod` |
| getter / setter | `@property` (add it later without changing callers) |
| `toString()` | `__repr__` (for developers) and `__str__` (for users) |
| `equals()` / `hashCode()` | `__eq__` / `__hash__` (define both or neither) |
| `compareTo()` | `__lt__` etc., or `@dataclass(order=True)` |
| `record` | `@dataclass(frozen=True)` |
| `abstract class` | `class X(ABC)` with `@abstractmethod` |
| `interface` | `typing.Protocol` (structural) or an ABC (nominal) |
| Multiple interfaces | Multiple inheritance is allowed. Method order follows the MRO |

- **Dunder methods** ("double underscore") hook into the language: `__len__` makes `len(x)` work, `__iter__` makes `for` work, `__getitem__` makes `x[i]` work, `__enter__`/`__exit__` make `with` work.
- **`@dataclass`** writes `__init__`, `__repr__` and `__eq__` for you. `frozen=True` makes it immutable and hashable. `slots=True` saves memory and blocks typos like `obj.amout = 5`.
- **Mutable default in a dataclass** is rejected for `list`, `dict` and `set`. Use `field(default_factory=list)`.
- **Pydantic `BaseModel`** is a dataclass that also validates and parses input. Use it at the edges (HTTP, files). Use plain dataclasses inside.

**Diagram:**

```mermaid
flowchart LR
    S["Sender Protocol: send to, text"] -.->|"matches by shape"| E["FakeEmail, no base class"]
    S -.->|"matches by shape"| M["SmsNotifier"]
    N["Notifier ABC"] -->|"inherits"| M
    A["alert_ops sender: Sender"] --> S
```

**Worked example:**

```python
from __future__ import annotations

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Protocol


class Account:
    bank_name = "Sahyadri Bank"            # class attribute, like a static field

    def __init__(self, owner: str, balance: float = 0.0) -> None:
        self.owner = owner
        self._balance = balance            # "_" = internal, by convention only

    @property
    def balance(self) -> float:            # read as acc.balance, no ()
        return self._balance

    def deposit(self, amount: float) -> None:
        if amount <= 0:
            raise ValueError("amount must be positive")
        self._balance += amount

    @classmethod
    def empty(cls, owner: str) -> Account:   # factory
        return cls(owner)

    def __repr__(self) -> str:
        return f"Account({self.owner!r}, {self._balance})"

    def __eq__(self, other: object) -> bool:
        return isinstance(other, Account) and self.owner == other.owner

    def __hash__(self) -> int:
        return hash(self.owner)


acc = Account.empty("Meera")
acc.deposit(500)
print(acc, acc.balance)                     # Account('Meera', 500.0) 500.0
print(acc == Account("Meera"), len({acc, Account("Meera")}))   # True 1


@dataclass(frozen=True, slots=True)
class Money:
    amount: int                             # in paise; never float for money
    currency: str = "INR"


@dataclass
class Cart:
    owner: str
    items: list[str] = field(default_factory=list)


print(Money(100) == Money(100))             # True
# Money(100).amount = 5 -> FrozenInstanceError: cannot assign to field 'amount'


class Notifier(ABC):
    @abstractmethod
    def send(self, to: str, text: str) -> bool: ...


class SmsNotifier(Notifier):
    def send(self, to: str, text: str) -> bool:
        print(f"SMS to {to}: {text}")
        return True


class Sender(Protocol):                     # an interface matched by shape
    def send(self, to: str, text: str) -> bool: ...


class FakeEmail:                            # no base class at all
    def __init__(self) -> None:
        self.sent: list[str] = []

    def send(self, to: str, text: str) -> bool:
        self.sent.append(to)
        return True


def alert_ops(sender: Sender) -> None:
    sender.send("ops@northwind.example", "disk 90% full")


alert_ops(SmsNotifier())
fake = FakeEmail()
alert_ops(fake)                             # mypy accepts this: the shape matches
print(fake.sent)                            # ['ops@northwind.example']
```

**Common mistakes:**
- Defining `__eq__` without `__hash__`. Python then sets `__hash__` to `None`, and the object cannot go in a set or be a dict key.
- Writing `get_x()` and `set_x()` for every field. Use plain attributes, and switch to `@property` only when you need logic.
- Deep inheritance trees. Prefer small classes, composition and Protocols.
- Class attribute holding a list (`items = []` at class level): it is shared by every instance, like a `static` field.

**Good and bad:**

| Good | Bad |
|---|---|
| `@dataclass(frozen=True)` for value objects | A hand-written class with 40 lines of boilerplate |
| `Protocol` for the thing you want to fake in tests | A base class created only so a test double can inherit it |

**Practice task:** Model `Order` and `OrderLine` as frozen dataclasses with a computed `total` property. Add a `PaymentGateway` Protocol and a `FakeGateway` used by an `OrderService`.
**Done when:** `mypy --strict` passes, orders can go into a `set`, and `OrderService` is tested with the fake only.

**Learn more:** [Classes tutorial](https://docs.python.org/3/tutorial/classes.html), [dataclasses](https://docs.python.org/3/library/dataclasses.html), [Protocols in the typing spec](https://typing.python.org/en/latest/spec/protocol.html).

**Say this in the interview:**

> "For plain data I use a frozen dataclass, which is close to a Java record. For interfaces I like typing.Protocol: any class with the right methods matches, so a test fake does not need to inherit anything. Python has no private keyword, so I use a leading underscore and trust the convention. If I define equality I also define the hash, or the object cannot go in a set."

**They may ask next:**
- **What is the MRO?** Method Resolution Order: the order Python searches parent classes in multiple inheritance (C3 linearisation). See it with `Cls.__mro__`.
- **`@staticmethod` vs `@classmethod`?** A class method gets the class as `cls`, so it works for factories and subclasses. A static method gets nothing.
- **What does `__slots__` do?** It fixes the set of attributes, saving memory per object and blocking typos.

---

## Type hints and mypy

**In one line:** Type hints are optional labels that Python itself ignores at run time; a checker like mypy reads them and catches type bugs before the code runs, which gives you back part of what `javac` gave you.

**Story:** A wedding seating plan.
- Name cards on the tables say who sits where. The cards do not stop anyone from sitting in the wrong seat.
- The event manager (mypy) walks round before the guests arrive and checks every card against the guest list.
- If a card says "vegetarian" but the plate is chicken, the manager finds it before dinner, not during.

**Why an FDE needs it:** The code you leave at a customer will be changed by their team after you leave. Type hints are live documentation, and mypy in CI stops the most common Python bug: `None` where you expected a value.

**How it works:**

| Java | Python hint |
|---|---|
| `List<String>` | `list[str]` |
| `Map<String, Integer>` | `dict[str, int]` |
| `Optional<String>` / nullable | `str \| None` |
| `<T> T first(List<T> xs)` | `def first[T](xs: list[T]) -> T:` (3.12 syntax) |
| `Function<A, B>` | `Callable[[A], B]` |
| `enum` | `enum.Enum`, `StrEnum`, or `Literal["NEW", "PAID"]` |
| A DTO for JSON | `TypedDict` (a dict with known keys) or a Pydantic model |
| `final` | `typing.Final` |
| `@Override` | `typing.override` (3.12+) |

- **Hints are not checked at run time.** `find_user("abc")` still runs if the hint says `int`. Only mypy, pyright or your IDE complain. Pydantic is the exception: it checks at run time on purpose.
- **Gradual typing.** Code without hints is treated as `Any` and is not checked. Turn on `--strict` for new code, so missing hints are errors.
- **`from __future__ import annotations`** stores all hints as strings, so you can refer to a class before it is defined. In 3.14, annotations are evaluated lazily by default (PEP 649), which solves the same problem.
- **Other checkers:** pyright (used by VS Code's Pylance) is faster and stricter on some rules. Pick one for CI.

**Diagram:**

```mermaid
flowchart LR
    C["code with hints"] --> M["mypy in CI"]
    M -->|"type error"| X["build fails"]
    M -->|"clean"| R["python runs it"]
    R --> N["hints are ignored at run time"]
```

**Worked example:** mypy catches the bug that crashes at run time.

```python
from collections.abc import Callable, Iterable
from typing import Literal, TypedDict

type UserId = int                         # 3.12 type alias
Status = Literal["NEW", "PAID", "CANCELLED"]


class OrderRow(TypedDict):
    id: int
    status: Status
    note: str | None


def first[T](items: Iterable[T], default: T) -> T:   # 3.12 generic syntax
    for item in items:
        return item
    return default


def find_user(user_id: UserId) -> str | None:
    return {1: "Meera"}.get(user_id)


def apply_all(rows: list[OrderRow], fn: Callable[[OrderRow], str]) -> list[str]:
    return [fn(r) for r in rows]


rows: list[OrderRow] = [{"id": 1, "status": "NEW", "note": None}]
print(first([3, 4], 0), apply_all(rows, lambda r: r["status"]))   # 3 ['NEW']

name = find_user(2)
print(name.upper())     # run time: AttributeError: 'NoneType' object has no attribute 'upper'
```

```text
$ uv run mypy --strict types_demo.py
types_demo.py:32: error: Item "None" of "str | None" has no attribute "upper"  [union-attr]
Found 1 error in 1 file (checked 1 source file)
```

The fix is to narrow the type first: `if name is not None: print(name.upper())`. mypy understands `if x is None: return` and `isinstance` checks.

**Common mistakes:**
- Thinking hints make Python safe at run time. Validate outside input with Pydantic.
- Sprinkling `Any` and `# type: ignore` to make mypy quiet. Each one is a hole.
- Using `List`, `Dict`, `Optional` from `typing`. Since 3.9/3.10, write `list[str]` and `str | None`. Ruff's `UP` rules fix this for you.

**Practice task:** Add hints to a 100-line script you wrote earlier, then run `mypy --strict`.
**Done when:** mypy reports zero errors with no `Any` and no `type: ignore`, and you found at least one real `None` bug.

**Learn more:** [typing module](https://docs.python.org/3/library/typing.html), [mypy docs](https://mypy.readthedocs.io/en/stable/).

**Say this in the interview:**

> "Python's type hints are not enforced at run time. I run mypy in strict mode in CI, which catches most None bugs and wrong arguments before they ship, much like javac would. At the edges, where data comes from HTTP or files, I use Pydantic, because it validates at run time."

**They may ask next:**
- **What is a `Protocol` vs an `ABC`?** Protocol is structural (matches by shape, checked by mypy). ABC is nominal (you must inherit; checked at run time when you instantiate).
- **What is `TypedDict` for?** Describing the keys of a plain dict, such as parsed JSON, without converting it to a class.

---

## Exceptions and context managers

**In one line:** Python has only unchecked exceptions, `try/except/else/finally` works much like Java, and a context manager (`with`) is Python's try-with-resources.

**Story:** Returning a hired car.
- You rent a car (open a resource). Whatever happens on the trip, a flat tyre or a perfect day, the car must go back.
- `with` is the rental contract that returns the car automatically.
- An exception is the flat tyre. You can handle it on the road (`except`), or report it to the office and let them decide (re-raise).

**Why an FDE needs it:** Sync jobs at a customer read thousands of messy records. You need to catch the bad ones, keep going, report them clearly, and always release connections, files and locks.

**How it works:**

| Java | Python |
|---|---|
| `try { } catch (IOException e) { }` | `try: ... except OSError as e: ...` |
| multi-catch `A \| B e` | `except (A, B) as e:` |
| `finally` | `finally:` |
| (no equivalent) | `else:` runs only if `try` raised nothing |
| `throw new X("msg", cause)` | `raise X("msg") from cause` |
| checked exceptions, `throws` | None. Every exception is unchecked |
| `RuntimeException` | `Exception` (catch this, never bare `except:`) |
| `IllegalArgumentException` | `ValueError` (right type, bad value), `TypeError` (wrong type) |
| `NoSuchElementException`, `NullPointerException` | `KeyError`, `IndexError`, `AttributeError` on `None` |
| try-with-resources, `AutoCloseable` | `with`, `__enter__` / `__exit__` |
| `addSuppressed` / many failures | `ExceptionGroup` and `except*` (3.11+) |

- **No checked exceptions** means the compiler never reminds you. Write what a function raises in its docstring, and test the error paths.
- **`raise ... from e`** keeps the cause (`__cause__`), like passing `cause` to a Java exception. `from None` hides it.
- **EAFP vs LBYL.** Python style is "Easier to Ask Forgiveness than Permission": try the dict lookup and catch `KeyError`, rather than checking first. Both are fine; be consistent.
- **Build a small hierarchy** for your module: one base `SyncError`, then specific ones. Callers can catch the base.
- **`contextlib.contextmanager`** turns a generator into a context manager. Code before `yield` is "enter", code after is "exit".

**Diagram:**

```mermaid
flowchart TD
    T["try block"] -->|"no error"| EL["else block"]
    T -->|"error matches"| EX["except block"]
    T -->|"error does not match"| UP["propagates up"]
    EL --> F["finally always runs"]
    EX --> F
    UP --> F
```

**Worked example:** a record loader that keeps going on bad rows, plus two kinds of context manager.

```python
import json
import time
from contextlib import contextmanager


class SyncError(Exception):
    """Base error for our sync job."""


class BadRecordError(SyncError):
    def __init__(self, line_no: int, reason: str) -> None:
        super().__init__(f"line {line_no}: {reason}")
        self.line_no = line_no


def parse_record(line_no: int, raw: str) -> dict:
    try:
        data = json.loads(raw)
    except json.JSONDecodeError as e:
        raise BadRecordError(line_no, "not JSON") from e   # keep the cause
    if "id" not in data:
        raise BadRecordError(line_no, "missing id")
    return data


def load(lines: list[str]) -> tuple[list[dict], list[str]]:
    good, bad = [], []
    for n, raw in enumerate(lines, start=1):
        try:
            record = parse_record(n, raw)
        except BadRecordError as e:
            bad.append(str(e))
        else:
            good.append(record)          # only if no exception
    return good, bad


good, bad = load(['{"id": 1}', "oops", '{"name": "x"}'])
print(len(good), bad)    # 1 ['line 2: not JSON', 'line 3: missing id']


@contextmanager
def timer(label: str):
    start = time.perf_counter()
    try:
        yield
    finally:
        print(f"{label} took {time.perf_counter() - start:.3f}s")


class Lease:
    def __init__(self, name: str) -> None:
        self.name = name

    def __enter__(self) -> "Lease":
        print("acquire", self.name)
        return self

    def __exit__(self, exc_type, exc, tb) -> bool:
        print("release", self.name, "error:", exc_type.__name__ if exc_type else None)
        return False                     # False = do not swallow the error


with timer("batch"), Lease("db-conn"):
    total = sum(range(1000))

try:
    with Lease("file-lock"):
        raise RuntimeError("disk full")  # prints: release file-lock error: RuntimeError
except RuntimeError as e:
    print("caught:", e)

try:                                     # many failures at once (3.11+)
    raise ExceptionGroup("batch failed", [ValueError("row 3"), KeyError("sku")])
except* ValueError as eg:
    print("value errors:", eg.exceptions)
except* KeyError as eg:
    print("key errors:", eg.exceptions)
```

**Common mistakes:**
- Bare `except:` or `except Exception: pass`. It hides bugs and even catches `KeyboardInterrupt` (bare form). Catch the narrowest type, and log what you skip.
- Catching an exception just to log and re-raise at every layer. Log once, at the top.
- Opening files without `with`, then the file stays open on error.
- `return` inside `finally`: it swallows the exception. Python 3.14 now warns about this (PEP 765).

**Good and bad:**

| Good | Bad |
|---|---|
| `except json.JSONDecodeError as e: raise BadRecordError(...) from e` | `except: pass` |
| `with open(path, encoding="utf-8") as f:` | `f = open(path)` with no close |
| A small custom hierarchy with a base class | Raising plain `Exception("bad")` everywhere |

**Practice task:** Write `load_customers(path)` that returns good rows and a list of `(line_no, reason)` for bad rows, and never stops on a bad row. Wrap the DB write in a context manager that commits on success and rolls back on error.
**Done when:** a file with 3 bad lines out of 10 loads 7 rows, reports 3 reasons with line numbers, and a forced error in the write leaves the table unchanged.

**Learn more:** [Errors and exceptions](https://docs.python.org/3/tutorial/errors.html), [contextlib](https://docs.python.org/3/library/contextlib.html).

**Say this in the interview:**

> "Python has no checked exceptions, so I document what a function raises and I test the error paths. I catch the narrowest exception, chain the cause with raise-from, and keep a small error hierarchy per module. For anything that must be released, files, connections, locks, I use a with block, which is Python's try-with-resources."

**They may ask next:**
- **What is the `else` clause for?** Code that should run only when `try` succeeded, kept outside the `try` so its own errors are not caught by mistake.
- **How do you write a context manager?** A class with `__enter__`/`__exit__`, or a generator with `@contextmanager`.

---

## Concurrency: threads, asyncio, multiprocessing and the GIL

**In one line:** In the normal CPython build, the GIL lets only one thread run Python code at a time, so threads and asyncio help with waiting (I/O), processes help with CPU work, and the newer free-threaded build removes the GIL but is still a separate, optional build.

**Story:** A wedding kitchen with one big ladle.
- Many cooks (threads) share the kitchen, but there is one ladle (the GIL). Only the cook holding it can stir.
- If the work is waiting for the oven or the milk delivery (I/O), cooks hand the ladle over while they wait. So many cooks still help.
- If the work is chopping vegetables nonstop (CPU), extra cooks just queue for the ladle. You need a second kitchen (a process), each with its own ladle.
- **asyncio** is one very organised cook who starts the oven, starts the milk, and stirs the dal, switching only at the moments he would wait.
- The **free-threaded build** gives every cook their own ladle. Not every recipe book (C library) is ready for that yet.

**Why an FDE needs it:**
- Calling a customer API for 5,000 stores: I/O bound. Threads or asyncio give a 10–50x speed-up.
- Hashing or parsing 10 GB of files: CPU bound. Use processes, or push the work into pandas, NumPy or Spark, which run in C and release the GIL.
- Senior interviews ask "what is the GIL and how do you work around it?" Get the facts right, including the version facts.

**How it works:**

| Tool | Runs Python in parallel? | Good for | Java comparison |
|---|---|---|---|
| `threading` / `ThreadPoolExecutor` | No with the GIL; yes on the free-threaded build | Blocking I/O with sync libraries (`requests`, DB drivers) | Platform threads, `ExecutorService` |
| `asyncio` | No, one thread, one event loop | Thousands of concurrent network calls (`httpx`, `asyncpg`), FastAPI | Netty / WebFlux event loop; virtual threads solve the same problem with blocking code |
| `multiprocessing` / `ProcessPoolExecutor` | Yes, one interpreter and GIL per process | CPU-heavy pure-Python work | Separate JVMs |
| Free-threaded build (`python3.13t`, `python3.14t`) | Yes, threads run truly in parallel | CPU work in threads, if your C extensions support it | Normal Java threads |
| `concurrent.interpreters` (3.14) | Yes, one GIL per interpreter in one process | Isolated workers, like small processes in one process (new and still young; many C extensions do not support it yet) | No direct match |

**The GIL facts, by version (checked against python.org):**
- **3.12:** each sub-interpreter can have its own GIL (PEP 684), but only through the C API.
- **3.13:** an **experimental** free-threaded build (PEP 703). Separate executable, usually `python3.13t`. Not the default. A large single-threaded slowdown at the time.
- **3.14:** free-threaded Python is **officially supported** (PEP 779), no longer called experimental, but it is **still an optional, separate build**. The default `python3` still has the GIL. The single-threaded cost is about 5–10%. The new `concurrent.interpreters` module (PEP 734) exposes sub-interpreters from Python.
- **How to check:** `sysconfig.get_config_var("Py_GIL_DISABLED") == 1` tells you the build supports free threading. `sys._is_gil_enabled()` tells you if the GIL is on right now. A free-threaded build turns the GIL back on if you import a C extension not marked safe, or if you set `PYTHON_GIL=1`.
- **What the GIL does NOT do:** it does not make your code thread-safe. `counter += 1` is several bytecode steps, and a thread switch can happen between them. Use `threading.Lock`, `queue.Queue`, or avoid shared state.
- **Libraries that release the GIL:** NumPy, pandas internals, hashlib on large inputs, `time.sleep`, and socket and file I/O all release it, so threads can still help there.

**asyncio in short:**
- `async def` makes a coroutine. `await` is the point where it gives control back to the event loop.
- **One blocking call blocks everything.** `time.sleep`, `requests.get` or a sync DB driver inside `async def` freezes every other task. Use async libraries, or `await asyncio.to_thread(blocking_fn)`.
- Use `asyncio.TaskGroup` (3.11+) to run tasks together: if one fails, the rest are cancelled. Use `asyncio.timeout()` (3.11+) for deadlines and an `asyncio.Semaphore` to limit how many calls run at once.

**Compared with Java virtual threads (Java 21):**
- A virtual thread lets you write plain blocking code, and the JVM parks the thread cheaply while it waits. You get the scale of async without `async`/`await` everywhere. Since Java 24 (JEP 491), `synchronized` no longer pins the carrier thread in almost all cases (a few rare cases, such as native code, still pin).
- Python asyncio needs "async all the way down": every library on the path must be async. Mixing sync and async is the main source of bugs.
- Java virtual threads also run CPU work in parallel across cores. Python threads do not, unless you use the free-threaded build.
- See [Java virtual threads](java-concurrency.md#era-6-virtual-threads-java-21).

**Diagram:** which tool to pick.

```mermaid
flowchart TD
    W["What does the work do?"] --> IO{"Mostly waiting on network or disk?"}
    IO -->|"yes"| AL{"Are your libraries async?"}
    AL -->|"yes, httpx, asyncpg"| AS["asyncio with TaskGroup and Semaphore"]
    AL -->|"no, requests, JDBC-style drivers"| TP["ThreadPoolExecutor"]
    IO -->|"no, CPU"| NP{"Can NumPy, pandas or Spark do it?"}
    NP -->|"yes"| VEC["Vectorise it, the C code releases the GIL"]
    NP -->|"no"| PP["ProcessPoolExecutor, or the free-threaded build"]
```

**Worked example:** the same jobs with each tool. Timings are from one run on an Apple silicon laptop with Python 3.14 (GIL build); yours will differ, but the pattern will not.

```python
import asyncio
import sys
import sysconfig
import time
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor


def cpu_work(n: int) -> int:
    return sum(i * i for i in range(n))


def io_work(store_id: int) -> str:
    time.sleep(0.2)                       # pretend: a slow HTTP call
    return f"store-{store_id}"


def timed(label, fn):
    start = time.perf_counter()
    result = fn()
    print(f"{label:<18} {time.perf_counter() - start:5.2f}s")
    return result


async def fetch_store(store_id: int, limit: asyncio.Semaphore) -> str:
    async with limit:                      # at most 5 calls in flight
        await asyncio.sleep(0.2)           # real code: await client.get(url)
        return f"store-{store_id}"


async def fetch_all(ids) -> list[str]:
    limit = asyncio.Semaphore(5)
    async with asyncio.timeout(5):         # one deadline for everything
        async with asyncio.TaskGroup() as tg:
            tasks = [tg.create_task(fetch_store(i, limit)) for i in ids]
    return [t.result() for t in tasks]


def main() -> None:
    print("free-threaded build:", sysconfig.get_config_var("Py_GIL_DISABLED") == 1)  # False
    print("GIL enabled now:", sys._is_gil_enabled())                                 # True
    N, JOBS = 3_000_000, 4
    timed("cpu, sequential", lambda: [cpu_work(N) for _ in range(JOBS)])              # 0.26s
    with ThreadPoolExecutor(max_workers=JOBS) as pool:
        timed("cpu, 4 threads", lambda: list(pool.map(cpu_work, [N] * JOBS)))        # 0.25s, no gain
    with ProcessPoolExecutor(max_workers=JOBS) as pool:
        timed("cpu, 4 processes", lambda: list(pool.map(cpu_work, [N] * JOBS)))      # 0.12s
    timed("io, sequential", lambda: [io_work(i) for i in range(10)])                 # 2.03s
    with ThreadPoolExecutor(max_workers=10) as pool:
        timed("io, 10 threads", lambda: list(pool.map(io_work, range(10))))          # 0.20s
    timed("io, asyncio", lambda: asyncio.run(fetch_all(range(10))))                  # 0.40s, limit is 5


if __name__ == "__main__":     # required: child processes re-import this module
    main()
```

- The 4 processes are only about 2x faster, not 4x, because starting processes and sending data to them costs time. Processes pay off for longer jobs.
- On macOS and Windows the default start method is `spawn`, and since 3.14 Linux uses `forkserver`. Both re-import your module in the child, so the `if __name__ == "__main__":` guard is required.

**Common mistakes:**
- Using threads for CPU-heavy pure-Python code on the GIL build and expecting a speed-up.
- Calling `requests.get` or `time.sleep` inside `async def`. The whole event loop stops.
- Firing 10,000 coroutines at a customer API with no `Semaphore`, then getting rate-limited or blocked.
- Believing the GIL makes `count += 1` safe. It does not.
- Assuming the free-threaded build is the default in 3.14. It is not.

**Good and bad:**

| Good | Bad |
|---|---|
| `ThreadPoolExecutor(max_workers=20)` for 5,000 sync HTTP calls | A `for` loop over 5,000 calls |
| `async with asyncio.TaskGroup()` plus a `Semaphore` | `asyncio.gather` of 10,000 tasks with no limit |
| `ProcessPoolExecutor` or pandas for CPU work | 16 threads parsing JSON on the GIL build |

**Practice task:** Fetch 200 pages of a public test API (or a local FastAPI app with a 100 ms sleep) three ways: a loop, a thread pool of 20, and asyncio with `httpx.AsyncClient` and a semaphore of 20.
**Done when:** you have a table of the three timings, the async version uses one shared client, and a timeout on one request does not crash the whole run.

**Learn more:** [Python support for free threading](https://docs.python.org/3/howto/free-threading-python.html), [What's new in 3.14](https://docs.python.org/3/whatsnew/3.14.html), [asyncio](https://docs.python.org/3/library/asyncio.html).

**Say this in the interview:**

> "In the standard CPython build the GIL lets one thread run Python bytecode at a time. So for I/O, like calling a customer's API thousands of times, I use threads or asyncio, because the GIL is released while waiting. For CPU work I use processes, or push the work into pandas or Spark. Python 3.13 added an experimental free-threaded build, and 3.14 made it officially supported, but it is still a separate optional build and some C extensions are not ready. Compared with Java virtual threads, asyncio needs async libraries all the way down, while virtual threads let you keep blocking code."

**They may ask next:**
- **Does the GIL make Python code thread-safe?** No. It protects the interpreter's own state. Your read-modify-write still needs a lock.
- **When would you pick asyncio over threads?** Many thousands of concurrent connections with async libraries, such as a FastAPI service. Threads are simpler when the libraries are sync.
- **How do you call blocking code from async code?** `await asyncio.to_thread(fn, *args)`, which runs it in a thread pool.

---

## pandas basics for data work

**In one line:** pandas is an in-memory table library: a `DataFrame` is a table with typed columns, and you clean, filter, join and group it with fast column-wise operations instead of Python loops.

**Story:** A kirana shop owner gets two registers at the end of the month.
- One is the sales book from the billing machine. One is a handwritten list of branches.
- Some sales rows are written twice. One date says "not a date". One amount is blank.
- pandas is the accountant who copies both into a spreadsheet, fixes the bad rows, matches each sale to its branch, and gives totals per city.

**Why an FDE needs it:**
- The first week at a customer you get exports: CSV from an ERP, Excel from finance, a JSON dump from a CRM. pandas is how you profile them fast: how many rows, how many nulls, how many duplicates, which keys do not match.
- Data that fits in memory (up to a few GB) is pandas work. Bigger data goes to Spark or the warehouse. See [Data engineering](data-engineering.md#apache-spark-and-pyspark).

**How it works:**

| SQL | pandas |
|---|---|
| `SELECT a, b` | `df[["a", "b"]]` |
| `WHERE status = 'PAID'` | `df[df["status"] == "PAID"]` (use `&`, `\|`, `~` with brackets for many conditions) |
| `JOIN stores USING (store_id)` | `df.merge(stores, on="store_id", how="left")` |
| `GROUP BY city` with `SUM`, `COUNT` | `df.groupby("city").agg(revenue=("amount", "sum"))` |
| `ORDER BY revenue DESC` | `.sort_values("revenue", ascending=False)` |
| `DISTINCT` on a key | `df.drop_duplicates(subset="order_id")` |
| `COALESCE(amount, 0)` | `df["amount"].fillna(0)` |
| Window functions | `groupby(...).cumsum()`, `.rank()`, `.shift()`, `.rolling()` |

- **Vectorise.** `df["amount"] * 0.18` runs in C over the whole column. A Python loop with `iterrows()` can be 100x slower.
- **pandas 3 changes** (the version used here): Copy-on-Write is always on, so a filtered slice never changes its parent and the old `SettingWithCopyWarning` is gone; and text columns get a real string dtype (`str`) by default, not `object`.
- **`merge(..., validate="many_to_one")`** fails loudly if the right side has duplicate keys. Without it, a duplicate quietly multiplies your rows and your revenue.
- **Dates:** `pd.to_datetime(col, errors="coerce")` turns bad values into `NaT`, so you can count and report them instead of crashing.

**Diagram:**

```mermaid
flowchart LR
    A["read_csv orders"] --> C["clean: dedupe, fix case, parse dates"]
    B["read_csv stores"] --> J["merge on store_id, validate"]
    C --> J
    J --> G["groupby region and city"]
    G --> O["report or to_parquet"]
    C --> Q["rejected rows for the customer"]
```

**Worked example:** run with pandas 3.1.

```python
import io

import pandas as pd

orders_csv = io.StringIO("""order_id,store_id,order_date,amount,status
1001,S1,2026-11-01,1200.50,PAID
1002,S2,2026-11-01,,PAID
1003,S1,2026-11-02,300.00,cancelled
1004,S3,2026-11-02,850.00,PAID
1004,S3,2026-11-02,850.00,PAID
1005,S2,not a date,99.00,PAID
""")
stores_csv = io.StringIO("""store_id,city,region
S1,Pune,West
S2,Delhi,North
S3,Nashik,West
""")

orders = pd.read_csv(orders_csv)
stores = pd.read_csv(stores_csv)
print(orders.shape, orders.isna().sum().to_dict())   # profile first: (6, 5), amount has 1 null

orders = orders.drop_duplicates(subset="order_id", keep="first")
orders["status"] = orders["status"].str.upper()
orders["order_date"] = pd.to_datetime(orders["order_date"], errors="coerce")
print("bad dates:", orders.loc[orders["order_date"].isna(), "order_id"].tolist())   # [1005]
orders = orders.dropna(subset=["order_date"])
orders["amount"] = orders["amount"].fillna(0.0)

paid = orders[orders["status"] == "PAID"]
joined = paid.merge(stores, on="store_id", how="left", validate="many_to_one")
report = (
    joined.groupby(["region", "city"], as_index=False)
    .agg(orders=("order_id", "count"), revenue=("amount", "sum"))
    .sort_values("revenue", ascending=False)
)
print(report.to_string(index=False))
# region   city  orders  revenue
#   West   Pune       1   1200.5
#   West Nashik       1    850.0
#  North  Delhi       1      0.0

joined["gst"] = (joined["amount"] * 0.18).round(2)     # vectorised, no loop
pivot = joined.pivot_table(index="order_date", columns="city",
                           values="amount", aggfunc="sum", fill_value=0)
```

To write results for a warehouse, use `df.to_parquet("out.parquet")`, which needs the `pyarrow` package.

**Common mistakes:**
- Looping with `iterrows()` to compute a column. Use column maths, `np.where`, or `.map`.
- `merge` with no `validate=` and no row-count check before and after.
- Reading IDs as numbers, so `007` becomes `7`. Pass `dtype={"zip": "str"}` for codes.
- Using `float` totals for invoices. Round only at the end, or use integer paise.
- Loading a 30 GB file into pandas. Use `chunksize=`, DuckDB, Polars or Spark.

**Good and bad:**

| Good | Bad |
|---|---|
| `df.merge(stores, on="store_id", validate="many_to_one")` | Merge, then wonder why revenue doubled |
| `pd.to_datetime(col, errors="coerce")` and report the `NaT` rows | Drop bad rows silently |

**Practice task:** Take two CSV exports (for example "customers" and "orders") with planted problems: duplicate keys, bad dates, mixed-case status, orphan orders with no customer.
**Done when:** your script prints a profile (rows, nulls, duplicates), writes a clean file and a `rejected.csv` with a reason column, and the clean row count plus rejected row count equals the input count.

**Learn more:** [10 minutes to pandas](https://pandas.pydata.org/docs/user_guide/10min.html), [Copy-on-Write](https://pandas.pydata.org/docs/user_guide/copy_on_write.html).

**Say this in the interview:**

> "When a customer hands me exports, I profile them in pandas first: row counts, nulls, duplicate keys and keys that do not join. I clean with vectorised column operations, never row loops, and I merge with validate so a duplicate key fails loudly instead of doubling the numbers. Every rejected row goes to a file with a reason, so the customer can fix the source. When the data outgrows one machine, I move the same logic to Spark or SQL."

**They may ask next:**
- **pandas or Spark?** pandas when it fits in one machine's memory and speed is fine. Spark when it does not, or when the pipeline must run on a cluster.
- **What is Copy-on-Write?** A slice shares memory with its parent until one of them is changed; then a copy is made. In pandas 3 it is always on, so edits to a slice never leak back.

---

## A small REST service with FastAPI

**In one line:** FastAPI is a Python web framework where type hints on your function parameters drive request parsing, validation (through Pydantic v2), dependency injection and the OpenAPI docs, much like Spring Boot with `@RestController`, `@Valid` and constructor injection.

**Story:** A railway reservation window.
- The form you fill (Pydantic model) is checked at the window: a missing name or a train number with letters is sent back at once (422).
- The clerk (route function) only ever sees a correct form.
- The clerk does not own the reservation register. The station gives it to him at the start of each shift (dependency injection).
- If your PNR is not found, you get a clear printed slip saying so (an exception handler), not a shrug.

**Why an FDE needs it:**
- A thin API in front of a model, a webhook receiver for the customer's SAP events, an internal tool for their ops team: FastAPI ships these in an afternoon.
- The automatic `/docs` page (Swagger UI) lets the customer's team try the API without you on a call.
- Pydantic models are also how you validate messy JSON from a partner system, even outside a web service. See [Enterprise integration](enterprise-integration.md#idempotent-sync-and-reconciliation) for the sync patterns.

**How it works:**

| Spring Boot | FastAPI |
|---|---|
| `@RestController`, `@GetMapping("/orders/{id}")` | `@app.get("/orders/{order_id}")` |
| `@PathVariable`, `@RequestParam` | A function parameter. In the path means path, otherwise query |
| `@RequestBody @Valid OrderCreate body` | `body: OrderCreate` (a Pydantic model) |
| Bean Validation `@Min`, `@Size` | `Field(gt=0, min_length=1)` |
| 400 on validation error | 422 with a list of field errors |
| Constructor injection of a `@Service` | `Annotated[Repo, Depends(get_repo)]` |
| `@MockBean` in tests | `app.dependency_overrides[get_repo] = ...` |
| `@ControllerAdvice` + `@ExceptionHandler` | `@app.exception_handler(MyError)` |
| `ResponseStatusException` | `raise HTTPException(409, "...")` |
| springdoc OpenAPI | Built in: `/docs` and `/openapi.json` |
| Tomcat thread pool | Uvicorn (ASGI). `def` routes run in a thread pool; `async def` routes run on the event loop |

**Pydantic v2 in short:**
- `BaseModel` fields are type-hinted attributes. Input is parsed and validated; bad input raises `ValidationError`, which FastAPI turns into a 422.
- `model_config = ConfigDict(extra="forbid")` rejects unknown fields. The default is to ignore them.
- `model_dump()` gives a dict, `model_dump_json()` gives JSON, `model_validate(data)` parses a dict, `model_copy(update={...})` makes a changed copy. (v1 names were `.dict()`, `.json()`, `.parse_obj()`, `.copy()`.)
- `Decimal` fields are sent in JSON as strings (`"1020.50"`) so no precision is lost.

**`def` or `async def` for a route?**
- Use `async def` only when everything inside is async (`await httpx...`, `await asyncpg...`). One blocking call in an `async def` route blocks every request on that worker.
- Use plain `def` when you call sync libraries. FastAPI runs it in a thread pool for you. This is the safe default.

**Diagram:**

```mermaid
sequenceDiagram
    participant C as Client
    participant U as Uvicorn
    participant F as FastAPI
    participant P as Pydantic
    participant D as Depends get_repo
    participant R as create_order
    C->>U: POST /orders JSON
    U->>F: ASGI request
    F->>P: validate body as OrderCreate
    P-->>F: 422 if invalid
    F->>D: resolve dependencies
    D-->>F: OrderRepository
    F->>R: call with body and repo
    R-->>F: Order
    F-->>C: 201 JSON
```

**Worked example:** an "orders" API with Pydantic v2 models, dependency injection and error handling. It was run with FastAPI 0.165 and Pydantic 2.14.

```bash
uv init orders-api && cd orders-api
uv add "fastapi[standard]"
uv add --dev pytest
# put the code below in src/orders_api/main.py, then:
uv run fastapi dev src/orders_api/main.py     # http://127.0.0.1:8000/docs
```

```python
# src/orders_api/main.py
from decimal import Decimal
from enum import StrEnum
from typing import Annotated
from uuid import uuid4

from fastapi import Depends, FastAPI, HTTPException, Request, status
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field


class OrderStatus(StrEnum):
    NEW = "NEW"
    PAID = "PAID"
    CANCELLED = "CANCELLED"


class OrderItem(BaseModel):
    sku: str = Field(min_length=1, max_length=40)
    quantity: int = Field(gt=0, le=1000)
    unit_price: Decimal = Field(gt=0, max_digits=10, decimal_places=2)


class OrderCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")  # unknown JSON fields -> 422
    customer_id: str = Field(min_length=1)
    items: list[OrderItem] = Field(min_length=1)


class Order(BaseModel):
    id: str
    customer_id: str
    items: list[OrderItem]
    status: OrderStatus
    total: Decimal


class OrderNotFound(Exception):
    def __init__(self, order_id: str) -> None:
        super().__init__(order_id)
        self.order_id = order_id


class OrderRepository:
    """In-memory store. Swap for a real database class later."""

    def __init__(self) -> None:
        self._orders: dict[str, Order] = {}

    def save(self, order: Order) -> Order:
        self._orders[order.id] = order
        return order

    def get(self, order_id: str) -> Order:
        try:
            return self._orders[order_id]
        except KeyError:
            raise OrderNotFound(order_id) from None

    def find(self, customer_id: str | None = None) -> list[Order]:
        return [
            o
            for o in self._orders.values()
            if customer_id is None or o.customer_id == customer_id
        ]


_repo = OrderRepository()


def get_repo() -> OrderRepository:  # the "bean" FastAPI injects
    return _repo


Repo = Annotated[OrderRepository, Depends(get_repo)]

app = FastAPI(title="Orders API", version="1.0.0")


@app.exception_handler(OrderNotFound)  # like @ControllerAdvice
async def order_not_found(request: Request, exc: OrderNotFound) -> JSONResponse:
    return JSONResponse(
        status_code=status.HTTP_404_NOT_FOUND,
        media_type="application/problem+json",
        content={
            "title": "Order not found",
            "status": 404,
            "detail": f"No order with id {exc.order_id}",
        },
    )


@app.post("/orders", status_code=status.HTTP_201_CREATED)
def create_order(body: OrderCreate, repo: Repo) -> Order:
    total = sum((i.unit_price * i.quantity for i in body.items), Decimal(0))
    order = Order(
        id=str(uuid4()),
        customer_id=body.customer_id,
        items=body.items,
        status=OrderStatus.NEW,
        total=total,
    )
    return repo.save(order)


@app.get("/orders/{order_id}")
def get_order(order_id: str, repo: Repo) -> Order:
    return repo.get(order_id)


@app.get("/orders")
def list_orders(repo: Repo, customer_id: str | None = None) -> list[Order]:
    return repo.find(customer_id)


@app.post("/orders/{order_id}/cancel")
def cancel_order(order_id: str, repo: Repo) -> Order:
    order = repo.get(order_id)
    if order.status == OrderStatus.PAID:
        raise HTTPException(status.HTTP_409_CONFLICT, "Paid orders cannot be cancelled")
    return repo.save(order.model_copy(update={"status": OrderStatus.CANCELLED}))


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
```

Try it:

```bash
curl -s -X POST localhost:8000/orders -H 'content-type: application/json' \
  -d '{"customer_id":"C-9","items":[{"sku":"TEA","quantity":3,"unit_price":"99.99"}]}'
# {"id":"1e4a...","customer_id":"C-9","items":[...],"status":"NEW","total":"299.97"}
curl -i localhost:8000/orders/x
# HTTP/1.1 404 Not Found
# content-type: application/problem+json
```

- The 404 body follows the shape of RFC 9457 Problem Details. See [Error format: Problem Details](web-services.md#error-format-problem-details).
- **For production:** replace the in-memory dict with a real repository (SQLAlchemy or psycopg), read settings with `pydantic-settings`, run `fastapi run` (or `uvicorn` with several workers) behind a load balancer, add structured logs and a `/health` probe. Containerise it like any service; see [Docker and Kubernetes](docker-kubernetes.md#liveness-readiness-and-startup-probes).

The tests for this service are in the next section.

**Common mistakes:**
- `async def` routes that call `requests` or a sync DB driver. Use `def`, or async libraries.
- A module-level global state dict used by many Uvicorn workers. Each worker process has its own copy. Use a database or Redis.
- Returning ORM objects with lazy relations. Return a Pydantic model.
- Using Pydantic v1 calls (`.dict()`, `class Config:`) copied from old blog posts. They warn or break in v2.
- Forgetting `extra="forbid"` on inbound models, so typos in field names are silently ignored.

**Good and bad:**

| Good | Bad |
|---|---|
| `Annotated[Repo, Depends(get_repo)]` and override it in tests | Importing a global DB client inside the route |
| A custom exception plus one handler | `try/except` in every route that builds a JSON error by hand |
| `Decimal` with `max_digits` for money | `float` prices |

**Practice task:** Add `PATCH /orders/{id}/pay` that moves `NEW` to `PAID` and returns 409 for any other state. Add an `Idempotency-Key` header to `POST /orders` so the same key returns the same order.
**Done when:** `/docs` shows both endpoints, a repeated POST with the same key returns the same `id` with 200 or 201 (pick one and document it), and tests cover each path.

**Learn more:** [FastAPI tutorial](https://fastapi.tiangolo.com/tutorial/), [FastAPI dependencies](https://fastapi.tiangolo.com/tutorial/dependencies/), [Pydantic models](https://docs.pydantic.dev/latest/concepts/models/).

**Say this in the interview:**

> "For a small Python service I use FastAPI with Pydantic v2. The request model validates input and returns a 422 with field errors, so my route only sees clean data. I inject the repository with Depends, which lets me swap it in tests through dependency_overrides, like a MockBean. Domain errors are custom exceptions with one handler that returns Problem Details. I use plain def routes when the libraries are sync, so FastAPI runs them in a thread pool and nothing blocks the event loop."

**They may ask next:**
- **Why is the validation error 422 and not 400?** FastAPI follows "Unprocessable Content": the JSON parsed, but the values break the rules. You can override the handler if the customer's standard is 400.
- **How does FastAPI handle concurrency?** It is ASGI on Uvicorn: one event loop per worker for `async def`, plus a thread pool for `def` routes. You scale out with more worker processes.

---

## Testing with pytest

**In one line:** pytest runs plain functions that start with `test_`, uses bare `assert` with clear failure messages, and gives you fixtures (setup with dependency injection), parametrize and monkeypatch; `unittest.mock` is your Mockito.

**Story:** A cricket net session.
- Each test is one ball. The bowler (test) bowls it, and the coach (assert) says out or not out.
- **Fixtures** are the ground staff: they set up the pitch before each ball and clear it after.
- **Parametrize** is the bowling machine: the same delivery at five different speeds.
- **Mocks** are the practice batsman you control: he plays exactly the shot you tell him to.

**Why an FDE needs it:** Code at a customer must keep working after you leave. A test suite is the handover note that runs. Also, when the customer's data changes shape, a failing test tells you in CI, not in production.

**How it works:**

| JUnit 5 + Mockito | pytest |
|---|---|
| `@Test void createsOrder()` | `def test_creates_order():` |
| `assertEquals(a, b)` | `assert a == b` (pytest shows both values on failure) |
| `assertThrows(X.class, ...)` | `with pytest.raises(X, match="regex"):` |
| `@BeforeEach` / `@AfterEach` | A `@pytest.fixture`, with `yield` for teardown |
| Fixture scope: per class / per suite | `@pytest.fixture(scope="module")` / `"session"` |
| `@ParameterizedTest` + `@CsvSource` | `@pytest.mark.parametrize("a,b", [(1, 2), ...])` |
| `Mockito.mock(X.class)` | `unittest.mock.Mock()` or `create_autospec(X)` |
| `when(m.f()).thenReturn(v)` | `m.f.return_value = v` |
| `verify(m).f("x")` | `m.f.assert_called_once_with("x")` |
| `@TempDir` | `tmp_path` fixture |
| Setting system properties | `monkeypatch.setenv`, `monkeypatch.setattr` |
| `assertEquals(0.3, x, 1e-9)` | `assert x == pytest.approx(0.3)` |
| `@SpringBootTest` + MockMvc | FastAPI `TestClient` with `dependency_overrides` |

- **Fixtures are injected by name.** A test that takes `service` as a parameter gets the result of the `service` fixture. Fixtures can depend on other fixtures. Put shared ones in `conftest.py`.
- **Prefer fakes over mocks** for your own interfaces: a small class that matches a `Protocol`. Mock only at the edges (HTTP clients, clocks).
- **`create_autospec`** makes a mock that fails when you call a method that does not exist on the real class. Plain `Mock()` accepts anything, so typos pass.
- **Patch where it is used:** `monkeypatch.setattr("orders_api.main.get_rates", fake)`, not where it was defined.
- Useful flags: `-x` stop at first failure, `-k name` filter, `-q` quiet, `--lf` re-run last failures, `-s` show prints.

**Diagram:**

```mermaid
flowchart LR
    T["test_paid_order_cannot_be_cancelled"] --> C["client fixture"]
    T --> R["repo fixture"]
    C --> R
    C --> O["dependency_overrides get_repo"]
    O --> A["FastAPI app"]
    C --> Y["yield TestClient, then clear overrides"]
```

**Worked example 1:** tests for the orders API from the previous section. All 8 pass.

```python
# tests/test_orders.py
import pytest
from fastapi.testclient import TestClient

from orders_api.main import OrderRepository, OrderStatus, app, get_repo


@pytest.fixture
def repo() -> OrderRepository:
    return OrderRepository()  # fresh store for every test


@pytest.fixture
def client(repo: OrderRepository):
    app.dependency_overrides[get_repo] = lambda: repo  # like @MockBean
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


def new_order(client: TestClient, customer: str = "C-42") -> dict:
    body = {
        "customer_id": customer,
        "items": [
            {"sku": "RICE-5KG", "quantity": 2, "unit_price": "450.00"},
            {"sku": "DAL-1KG", "quantity": 1, "unit_price": "120.50"},
        ],
    }
    resp = client.post("/orders", json=body)
    assert resp.status_code == 201, resp.text
    return resp.json()


def test_create_and_get_order(client: TestClient) -> None:
    created = new_order(client)
    assert created["status"] == "NEW"
    assert created["total"] == "1020.50"  # Decimal is sent as a string
    got = client.get(f"/orders/{created['id']}")
    assert got.status_code == 200
    assert got.json() == created


def test_unknown_order_is_404_problem_json(client: TestClient) -> None:
    resp = client.get("/orders/nope")
    assert resp.status_code == 404
    assert resp.headers["content-type"] == "application/problem+json"
    assert resp.json()["title"] == "Order not found"


@pytest.mark.parametrize(
    "bad_item",
    [
        {"sku": "", "quantity": 1, "unit_price": "1.00"},
        {"sku": "X", "quantity": 0, "unit_price": "1.00"},
        {"sku": "X", "quantity": 1, "unit_price": "-5"},
    ],
)
def test_validation_errors_are_422(client: TestClient, bad_item: dict) -> None:
    resp = client.post("/orders", json={"customer_id": "C-1", "items": [bad_item]})
    assert resp.status_code == 422


def test_extra_field_rejected(client: TestClient) -> None:
    resp = client.post("/orders", json={"customer_id": "C-1", "items": [], "hack": 1})
    assert resp.status_code == 422


def test_paid_order_cannot_be_cancelled(
    client: TestClient, repo: OrderRepository
) -> None:
    created = new_order(client)
    paid = repo.get(created["id"]).model_copy(update={"status": OrderStatus.PAID})
    repo.save(paid)
    resp = client.post(f"/orders/{created['id']}/cancel")
    assert resp.status_code == 409
    assert resp.json() == {"detail": "Paid orders cannot be cancelled"}


def test_filter_by_customer(client: TestClient) -> None:
    new_order(client, "C-1")
    new_order(client, "C-2")
    resp = client.get("/orders", params={"customer_id": "C-2"})
    assert [o["customer_id"] for o in resp.json()] == ["C-2"]
```

**Worked example 2:** fakes, mocks, `tmp_path` and `monkeypatch` on a small pricing service. All 9 pass.

```python
# pricing.py
from dataclasses import dataclass
from decimal import Decimal
from typing import Protocol


class RateClient(Protocol):
    def inr_rate(self, currency: str) -> Decimal: ...


@dataclass
class PriceService:
    rates: RateClient

    def to_inr(self, amount: Decimal, currency: str) -> Decimal:
        if amount < 0:
            raise ValueError("amount must not be negative")
        if currency == "INR":
            return amount
        return (amount * self.rates.inr_rate(currency)).quantize(Decimal("0.01"))
```

```python
# test_pricing.py
import os
from decimal import Decimal
from unittest.mock import Mock

import pytest

from pricing import PriceService


class FakeRates:                                     # a hand-written fake
    def inr_rate(self, currency: str) -> Decimal:
        return {"USD": Decimal("83.50"), "EUR": Decimal("90.10")}[currency]


@pytest.fixture
def service() -> PriceService:                       # like @BeforeEach
    return PriceService(rates=FakeRates())


@pytest.mark.parametrize(
    ("amount", "currency", "expected"),
    [("10", "USD", "835.00"), ("1.5", "EUR", "135.15"), ("99", "INR", "99")],
)
def test_to_inr(service: PriceService, amount: str, currency: str, expected: str) -> None:
    assert service.to_inr(Decimal(amount), currency) == Decimal(expected)


def test_negative_amount_rejected(service: PriceService) -> None:
    with pytest.raises(ValueError, match="negative"):
        service.to_inr(Decimal("-1"), "USD")


def test_inr_skips_rate_call() -> None:
    rates = Mock()
    PriceService(rates=rates).to_inr(Decimal("5"), "INR")
    rates.inr_rate.assert_not_called()               # like verify(..., never())


def test_rate_client_called_once() -> None:
    rates = Mock()
    rates.inr_rate.return_value = Decimal("2")       # like when(...).thenReturn(...)
    assert PriceService(rates).to_inr(Decimal("3"), "USD") == Decimal("6.00")
    rates.inr_rate.assert_called_once_with("USD")


def test_reads_a_file(tmp_path) -> None:              # built-in temp folder
    f = tmp_path / "prices.csv"
    f.write_text("RICE,450.00\n", encoding="utf-8")
    assert f.read_text(encoding="utf-8").startswith("RICE")


def test_env_config(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("REGION", "ap-south-1")       # undone after the test
    assert os.environ["REGION"] == "ap-south-1"


def test_float_maths() -> None:
    assert 0.1 + 0.2 == pytest.approx(0.3)
```

**Common mistakes:**
- Tests that share module-level state (a global dict, `app.dependency_overrides` not cleared). They pass alone and fail together.
- Mocking the thing you are testing, or mocking pandas. Use small real DataFrames.
- `Mock()` without a spec, so a renamed method still "passes".
- Testing only the happy path. Customer data is never happy.

**Practice task:** For the `load_customers` function from the exceptions section, write parametrized tests for 5 bad-row cases and one fixture that builds the input file in `tmp_path`.
**Done when:** `uv run pytest -q` passes, each bad case has its own test id, and the test suite runs in under one second.

**Learn more:** [pytest getting started](https://docs.pytest.org/en/stable/getting-started.html), [unittest.mock](https://docs.python.org/3/library/unittest.mock.html), [FastAPI testing](https://fastapi.tiangolo.com/tutorial/testing/). For the Java side, see [Mockito essentials](spring-testing.md#mockito-essentials-when-verify-and-argumentcaptor).

**Say this in the interview:**

> "I test Python with pytest. Fixtures give each test a fresh setup by name, like BeforeEach with injection, and parametrize covers many inputs with one test. For my own interfaces I prefer small fakes that match a Protocol, and I use unittest.mock with autospec only at the edges. For FastAPI I use TestClient and dependency_overrides, which is the same idea as MockBean in Spring."

**They may ask next:**
- **Mock or fake?** A fake has real, simple behaviour (an in-memory repo). A mock records calls. Fakes make tests less brittle.
- **Where do shared fixtures go?** In `conftest.py`. pytest finds it on its own; no import needed.

---

## Python for the coding round

**In one line:** The coding round needs a small, sharp toolkit: `deque` for BFS, `heapq` for heaps, `Counter` and `defaultdict` for counting and graphs, `bisect` for sorted lists, `sorted(key=...)`, a few `itertools`, `lru_cache` for DP, and a plan for the recursion limit.

**Story:** A tiffin delivery boy in Mumbai.
- He does not carry the whole kitchen. He carries one well-packed bag with the 12 things he uses every day.
- He knows by feel where each thing is in the bag, so he never stops to search.
- Your coding-round toolkit is that bag. Know each tool by heart, so you spend your minutes on the problem.

**Why an FDE needs it:** Palantir's Karat round and onsite coding round are reported as 60 minutes each (Aced guide, 2026). Python is reported as preferred and Java as accepted, and BFS is the most reported graph topic (reported by the Sundeep Teki guide, 2026). The interviewer is also scoring how you talk. See [The FDE interview loop](forward-deployed-engineer.md#the-fde-interview-loop) and the general [coding round guide](dsa-coding-round.md#how-the-coding-round-works).

**How it works:** the Java-to-Python cheat sheet for interviews.

| Need | Java | Python |
|---|---|---|
| Queue / BFS | `ArrayDeque.offer/poll` | `deque.append/popleft` |
| Stack | `ArrayDeque.push/pop` | `list.append/pop` |
| Min-heap | `PriorityQueue<>()` | `heapq.heappush(h, x)`, `heapq.heappop(h)` |
| Max-heap | `PriorityQueue<>(Comparator.reverseOrder())` | push `-x` (or 3.14+: `heapq.heappush_max`) |
| Top k | heap of size k | `heapq.nlargest(k, items, key=...)` |
| Count | `map.merge(k, 1, Integer::sum)` | `Counter(items)` |
| Adjacency list | `computeIfAbsent(u, k -> new ArrayList<>())` | `defaultdict(list)` |
| Sorted search | `Collections.binarySearch` | `bisect.bisect_left(a, x)` |
| Sort by key | `list.sort(Comparator.comparing(...).thenComparing(...))` | `sorted(xs, key=lambda r: (r.city, -r.amount))` |
| Infinity | `Integer.MAX_VALUE` | `float("inf")` or `math.inf` |
| Memo DP | `HashMap` memo | `@functools.cache` |
| String building | `StringBuilder` | collect in a list, then `"".join(parts)` |
| 2D array | `new int[r][c]` | `[[0] * c for _ in range(r)]` |
| Char maths | `c - 'a'` | `ord(c) - ord("a")` |

**Five details that bite:**
- **`heapq` is a min-heap only** (before 3.14). For a max-heap, push `-x`. For ties with objects that cannot be compared, push `(priority, counter, item)` with a running counter. Python 3.14 added public `heappush_max`/`heappop_max`, but the interview platform may run an older Python, so the negation trick is the safe habit.
- **Recursion limit is 1,000 frames by default.** A DFS on a 200x200 grid can hit it. Either use an explicit stack or BFS, or call `sys.setrecursionlimit(10**6)` (risky: a very deep C stack can crash the process). Prefer iterative for grids.
- **`lru_cache` needs hashable arguments.** Pass tuples, not lists. Call `fn.cache_clear()` between test cases if the function is defined globally.
- **String `+=` in a loop** can be O(n²). Use `"".join(list_of_parts)`.
- **Mark visited when you enqueue**, not when you pop, or the same cell enters the queue many times.

**Diagram:** which tool for which signal in the problem.

```mermaid
flowchart TD
    P["Read the problem"] --> S1{"Shortest steps in a grid or graph?"}
    S1 -->|"yes"| B["deque BFS"]
    S1 -->|"no"| S2{"Top k, k-th largest, merge k lists?"}
    S2 -->|"yes"| H["heapq"]
    S2 -->|"no"| S3{"Count or group things?"}
    S3 -->|"yes"| C["Counter or defaultdict"]
    S3 -->|"no"| S4{"Sorted data, find a position?"}
    S4 -->|"yes"| BS["bisect"]
    S4 -->|"no"| S5{"Overlapping subproblems?"}
    S5 -->|"yes"| DP["lru_cache or a DP table"]
```

**Worked example:** the whole toolkit in one runnable file.

```python
import bisect
import heapq
import itertools
import sys
from collections import Counter, defaultdict, deque
from functools import cache

# BFS: popleft is O(1); list.pop(0) is O(n)
graph = {"A": ["B", "C"], "B": ["D"], "C": ["D"], "D": []}

def bfs_order(start: str) -> list[str]:
    seen, order, q = {start}, [], deque([start])
    while q:
        node = q.popleft()
        order.append(node)
        for nxt in graph[node]:
            if nxt not in seen:
                seen.add(nxt)            # mark when you ADD
                q.append(nxt)
    return order

print(bfs_order("A"))                    # ['A', 'B', 'C', 'D']

h = []
for x in [5, 1, 8, 3]:
    heapq.heappush(h, x)
print(heapq.heappop(h), h[0])            # 1 3   (min-heap)

mh = []
for x in [5, 1, 8, 3]:
    heapq.heappush(mh, -x)               # max-heap by negation
print(-heapq.heappop(mh))                # 8

tasks, counter = [], itertools.count()   # tie-breaker so dicts are never compared
heapq.heappush(tasks, (2, next(counter), {"job": "email"}))
heapq.heappush(tasks, (1, next(counter), {"job": "sms"}))
heapq.heappush(tasks, (1, next(counter), {"job": "push"}))
print([heapq.heappop(tasks)[2]["job"] for _ in range(3)])   # ['sms', 'push', 'email']
print(heapq.nlargest(2, [5, 1, 8, 3]))   # [8, 5]

print(Counter("mississippi").most_common(1))   # [('i', 4)]
adj = defaultdict(list)
for u, v in [(1, 2), (1, 3), (2, 3)]:
    adj[u].append(v)
    adj[v].append(u)

prices = [10, 20, 20, 30]
print(bisect.bisect_left(prices, 20), bisect.bisect_right(prices, 20))   # 1 3
bisect.insort(prices, 25)                # [10, 20, 20, 25, 30]

rows = [("Pune", 300), ("Delhi", 100), ("Pune", 900)]
print(sorted(rows, key=lambda r: (r[0], -r[1])))   # city ASC, amount DESC
print(max(rows, key=lambda r: r[1]))     # ('Pune', 900)

print(list(itertools.combinations("abc", 2)))      # [('a','b'), ('a','c'), ('b','c')]
print(list(itertools.product([0, 1], repeat=2)))   # all 2-bit tuples
print(list(itertools.accumulate([1, 2, 3, 4])))    # prefix sums [1, 3, 6, 10]
print(list(itertools.pairwise([1, 4, 9])))         # [(1, 4), (4, 9)]
print([(k, len(list(g))) for k, g in itertools.groupby("aaabcc")])   # run lengths

print(sys.getrecursionlimit())           # 1000
def depth(n: int) -> int:
    return 0 if n == 0 else 1 + depth(n - 1)
try:
    depth(5000)
except RecursionError as e:
    print("RecursionError:", e)          # maximum recursion depth exceeded
sys.setrecursionlimit(10_000)
print(depth(5000))                       # 5000

@cache                                   # same as lru_cache(maxsize=None)
def ways(n: int) -> int:                 # climbing stairs
    return 1 if n <= 1 else ways(n - 1) + ways(n - 2)
print(ways(90))                          # 4660046610375530309, no overflow

parts = [str(i) for i in range(5)]
print(",".join(parts), "abc"[::-1])      # 0,1,2,3,4 cba
grid = [[1, 2, 3], [4, 5, 6]]
print([list(col) for col in zip(*grid)]) # transpose: [[1, 4], [2, 5], [3, 6]]
print(divmod(17, 5), ord("a"), chr(98))  # (3, 2) 97 b
```

### Timed-round checklist

**Before you type (3–5 minutes):**
- Repeat the problem in your own words. Ask about input size, empty input, duplicates, negative numbers, and whether you may change the input.
- Say the brute force and its big-O, then the better idea. Get a nod before coding.

**While you type:**
- Write the function signature with type hints first. It doubles as your contract.
- Name things well: `rows, cols`, `seen`, `q`, `adj`. No `i2`, `tmp3`.
- Use the toolkit: `deque`, `heapq`, `Counter`, `defaultdict`. Do not hand-roll them.
- Build 2D lists with a comprehension. Use tuples for coordinates in a `set`.
- Talk while you type: "Now I mark the start as seen, so it never enters the queue twice."

**Before you say "done":**
- Walk one small example through the code by hand, out loud.
- Check edge cases: empty input, one element, all the same, no path, a cycle.
- Look for the Java habits: `pop(0)`, mutable default args, `is` on numbers, `//` with negatives.
- State time and space complexity.
- If time is left, mention what you would change for production: input validation, iterative instead of recursive, tests.

**Common mistakes:**
- `list.pop(0)` in BFS, or `x in list` in a loop.
- Forgetting the heap is a min-heap and returning the smallest instead of the largest.
- Deep recursion on a large grid, then a `RecursionError` in the last 5 minutes.
- `lru_cache` on a function with a list argument.
- Silent coding for 20 minutes. The interviewer cannot score thinking they cannot hear.

**Practice task:** Solve 10 problems from the [16 patterns](dsa-coding-round.md#the-16-patterns) in Python only, each in 25 minutes, speaking out loud (record yourself).
**Done when:** 8 of 10 pass all edge cases inside the time, you used each tool from the cheat sheet at least once, and the recording has no silence longer than one minute.

**Learn more:** [heapq](https://docs.python.org/3/library/heapq.html), [collections](https://docs.python.org/3/library/collections.html), [bisect](https://docs.python.org/3/library/bisect.html).

**Say this in the interview:**

> "I will use a deque for the BFS, since popping from the left is constant time, and I will mark cells as seen when I add them to the queue. Python's heapq is a min-heap, so for the largest values I either keep a heap of size k or push negative numbers. I will avoid deep recursion here because Python's default limit is a thousand frames, so I will do it iteratively."

**They may ask next:**
- **Why not `list.pop(0)`?** It shifts every element, so it is O(n). `deque.popleft()` is O(1).
- **How do you make a max-heap?** Push `-x` and negate on pop, or wrap items in a class with a reversed `__lt__`. In 3.14+ there is `heapq.heappush_max`.
- **How do you sort by two keys, one descending?** `key=lambda r: (r.a, -r.b)` for numbers; for strings, sort twice using stability: first by the secondary key, then by the primary.

---

## Six problems in Python and Java

**In one line:** Six classic problems with a BFS and graph bias, each solved in both languages, so you can see the same idea in Python's shorter form and choose your language with confidence.

**Story:** A cricket coach shows a new player six shots: the cover drive, the pull, the cut, and so on.
- Each shot is shown first in the style the player already knows, then in the new style.
- The footwork (the algorithm) is the same. Only the grip (the language) changes.
- After six shots, the player can build any innings from them.

**Why an FDE needs it:** These six cover the patterns most reported for FDE coding rounds: grid BFS, shortest path, topological sort (dependencies, like pipeline steps), top-k with a heap, interval merging (schedules, time windows) and an LRU cache (a design-flavoured coding question). The [DSA guide](dsa-coding-round.md#problems-with-answers) has more problems in Java.

**How it works:**

| # | Problem | Pattern | Time | Space |
|---|---|---|---|---|
| 1 | Number of islands | Grid BFS, flood fill | O(R·C) | O(R·C) |
| 2 | Shortest path in a grid | BFS with distance | O(R·C) | O(R·C) |
| 3 | Course schedule | Topological sort (Kahn) | O(V + E) | O(V + E) |
| 4 | Top k frequent elements | Hash count + heap | O(n log k) | O(n) |
| 5 | Merge intervals | Sort + sweep | O(n log n) | O(n) |
| 6 | LRU cache | Hash map + ordered list | O(1) per call | O(capacity) |

**Diagram:** BFS, the shape behind problems 1–3.

```mermaid
flowchart LR
    S["push start, mark seen"] --> L{"queue empty?"}
    L -->|"no"| P["pop left"]
    P --> N["for each neighbour"]
    N --> V{"valid and not seen?"}
    V -->|"yes"| M["mark seen, push"]
    V -->|"no"| N
    M --> L
    L -->|"yes"| D["done"]
```

**Worked example:** each problem below. All Python solutions were run against the test cases shown. The Java solutions use Java 21 and need the usual imports (`java.util.*`).

### 1. Number of islands

**Problem:** Given a grid of `"1"` (land) and `"0"` (water), count the islands. Land connects up, down, left and right.
**Idea:** Scan every cell. When you find unvisited land, count one island and BFS to mark all of its land as seen.

```python
from collections import deque


def num_islands(grid: list[list[str]]) -> int:
    if not grid:
        return 0
    rows, cols = len(grid), len(grid[0])
    seen: set[tuple[int, int]] = set()
    count = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] != "1" or (r, c) in seen:
                continue
            count += 1
            seen.add((r, c))
            q = deque([(r, c)])
            while q:
                cr, cc = q.popleft()
                for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nr, nc = cr + dr, cc + dc
                    if (0 <= nr < rows and 0 <= nc < cols
                            and grid[nr][nc] == "1" and (nr, nc) not in seen):
                        seen.add((nr, nc))
                        q.append((nr, nc))
    return count


g = [list("11000"), list("11000"), list("00100"), list("00011")]
assert num_islands(g) == 3
```

```java
class Islands {
    private static final int[][] DIRS = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};

    static int numIslands(char[][] grid) {
        if (grid.length == 0) return 0;
        int rows = grid.length, cols = grid[0].length, count = 0;
        boolean[][] seen = new boolean[rows][cols];
        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                if (grid[r][c] != '1' || seen[r][c]) continue;
                count++;
                seen[r][c] = true;
                Deque<int[]> q = new ArrayDeque<>();
                q.add(new int[]{r, c});
                while (!q.isEmpty()) {
                    int[] cur = q.poll();
                    for (int[] d : DIRS) {
                        int nr = cur[0] + d[0], nc = cur[1] + d[1];
                        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols
                                && grid[nr][nc] == '1' && !seen[nr][nc]) {
                            seen[nr][nc] = true;
                            q.add(new int[]{nr, nc});
                        }
                    }
                }
            }
        }
        return count;
    }
}
```

**Complexity:** O(R·C) time, since each cell is queued at most once. O(R·C) space for `seen` and the queue.
**Python note:** `0 <= nr < rows` is a chained comparison. A `set` of tuples replaces `boolean[][]`; a `[[False] * cols for _ in range(rows)]` grid is a little faster if the interviewer asks.

### 2. Shortest path in a grid

**Problem:** A grid has `0` (open) and `1` (wall). Return the fewest steps from `start` to `end`, moving in 4 directions, or `-1` if there is no path.
**Idea:** BFS explores in rings of equal distance, so the first time you reach `end` is the shortest path. Carry the distance in the queue.

```python
from collections import deque


def shortest_path(grid: list[list[int]], start: tuple[int, int], end: tuple[int, int]) -> int:
    rows, cols = len(grid), len(grid[0])
    if grid[start[0]][start[1]] == 1 or grid[end[0]][end[1]] == 1:
        return -1
    q = deque([(start[0], start[1], 0)])
    seen = {start}
    while q:
        r, c, dist = q.popleft()
        if (r, c) == end:
            return dist
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if (0 <= nr < rows and 0 <= nc < cols
                    and grid[nr][nc] == 0 and (nr, nc) not in seen):
                seen.add((nr, nc))
                q.append((nr, nc, dist + 1))
    return -1


maze = [[0, 0, 0],
        [1, 1, 0],
        [0, 0, 0]]
assert shortest_path(maze, (0, 0), (2, 0)) == 6
assert shortest_path([[0, 1], [1, 0]], (0, 0), (1, 1)) == -1
assert shortest_path([[0]], (0, 0), (0, 0)) == 0
```

```java
class GridPath {
    private static final int[][] DIRS = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};

    static int shortestPath(int[][] grid, int[] start, int[] end) {
        int rows = grid.length, cols = grid[0].length;
        if (grid[start[0]][start[1]] == 1 || grid[end[0]][end[1]] == 1) return -1;
        boolean[][] seen = new boolean[rows][cols];
        Deque<int[]> q = new ArrayDeque<>();
        q.add(new int[]{start[0], start[1], 0});
        seen[start[0]][start[1]] = true;
        while (!q.isEmpty()) {
            int[] cur = q.poll();
            if (cur[0] == end[0] && cur[1] == end[1]) return cur[2];
            for (int[] d : DIRS) {
                int nr = cur[0] + d[0], nc = cur[1] + d[1];
                if (nr >= 0 && nr < rows && nc >= 0 && nc < cols
                        && grid[nr][nc] == 0 && !seen[nr][nc]) {
                    seen[nr][nc] = true;
                    q.add(new int[]{nr, nc, cur[2] + 1});
                }
            }
        }
        return -1;
    }
}
```

**Complexity:** O(R·C) time and space.
**Follow-ups they ask:** 8 directions (add the 4 diagonals), weighted cells (switch to Dijkstra with `heapq`), "you may break one wall" (add `walls_broken` to the state: `(r, c, k)` in `seen`), or return the path itself (store a `parent` dict and walk back).

### 3. Course schedule (topological sort)

**Problem:** There are `n` courses. `prereqs` holds pairs `(course, before)`: you must take `before` first. Return a valid order, or an empty list if there is a cycle.
**Idea:** Kahn's algorithm. Count incoming edges. Start with courses that have none. Each time you take a course, lower the count of the courses after it. If you could not take all `n`, there is a cycle.

```python
from collections import deque


def course_order(n: int, prereqs: list[tuple[int, int]]) -> list[int]:
    adj: list[list[int]] = [[] for _ in range(n)]
    indegree = [0] * n
    for course, before in prereqs:          # edge: before -> course
        adj[before].append(course)
        indegree[course] += 1
    q = deque(i for i in range(n) if indegree[i] == 0)
    order = []
    while q:
        node = q.popleft()
        order.append(node)
        for nxt in adj[node]:
            indegree[nxt] -= 1
            if indegree[nxt] == 0:
                q.append(nxt)
    return order if len(order) == n else []


order = course_order(4, [(1, 0), (2, 0), (3, 1), (3, 2)])
assert order[0] == 0 and order[-1] == 3 and len(order) == 4
assert course_order(2, [(0, 1), (1, 0)]) == []      # cycle
```

```java
class CourseSchedule {
    static int[] courseOrder(int n, int[][] prereqs) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        int[] indegree = new int[n];
        for (int[] p : prereqs) {               // p[0] = course, p[1] = before
            adj.get(p[1]).add(p[0]);
            indegree[p[0]]++;
        }
        Deque<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < n; i++) if (indegree[i] == 0) q.add(i);
        int[] order = new int[n];
        int idx = 0;
        while (!q.isEmpty()) {
            int node = q.poll();
            order[idx++] = node;
            for (int next : adj.get(node)) {
                if (--indegree[next] == 0) q.add(next);
            }
        }
        return idx == n ? order : new int[0];
    }
}
```

**Complexity:** O(V + E) time and space.
**FDE angle:** this is the same algorithm a scheduler like Airflow uses to order the tasks of a DAG and to reject a pipeline with a cycle. See [Airflow](data-engineering.md#airflow).

### 4. Top k frequent elements

**Problem:** Return the `k` most frequent numbers in a list.
**Idea:** Count with a hash map, then keep the k largest counts with a heap of size k. A bucket sort by count gives O(n).

```python
import heapq
from collections import Counter


def top_k_frequent(nums: list[int], k: int) -> list[int]:
    counts = Counter(nums)
    return [num for num, _ in heapq.nlargest(k, counts.items(), key=lambda kv: kv[1])]


def top_k_bucket(nums: list[int], k: int) -> list[int]:       # O(n)
    counts = Counter(nums)
    buckets: list[list[int]] = [[] for _ in range(len(nums) + 1)]
    for num, freq in counts.items():
        buckets[freq].append(num)
    result = []
    for freq in range(len(buckets) - 1, 0, -1):
        for num in buckets[freq]:
            result.append(num)
            if len(result) == k:
                return result
    return result


assert sorted(top_k_frequent([1, 1, 1, 2, 2, 3], 2)) == [1, 2]
assert sorted(top_k_bucket([1, 1, 1, 2, 2, 3], 2)) == [1, 2]
```

```java
class TopK {
    static int[] topKFrequent(int[] nums, int k) {
        Map<Integer, Integer> counts = new HashMap<>();
        for (int n : nums) counts.merge(n, 1, Integer::sum);
        PriorityQueue<Map.Entry<Integer, Integer>> heap =
                new PriorityQueue<>(Map.Entry.comparingByValue());   // min-heap by count
        for (Map.Entry<Integer, Integer> e : counts.entrySet()) {
            heap.offer(e);
            if (heap.size() > k) heap.poll();     // drop the least frequent
        }
        int[] result = new int[heap.size()];
        for (int i = result.length - 1; i >= 0; i--) result[i] = heap.poll().getKey();
        return result;
    }
}
```

**Complexity:** O(n log k) time with the heap, O(n) with buckets. O(n) space for the counts.
**Python note:** `Counter(nums).most_common(k)` also works in one line. With a `k`, it uses `heapq.nlargest` inside, so it is the same O(n log k) as the heap version. Only `most_common()` with no `k` sorts all m distinct items, which is O(m log m).

### 5. Merge intervals

**Problem:** Merge all overlapping intervals, such as booking slots `[[1,3],[2,6],[8,10],[15,18]]`.
**Idea:** Sort by start. Walk through. If the next interval starts before the last merged one ends, extend the end; otherwise start a new one.

```python
def merge(intervals: list[list[int]]) -> list[list[int]]:
    merged: list[list[int]] = []
    for start, end in sorted(intervals, key=lambda iv: iv[0]):
        if merged and start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged


assert merge([[1, 3], [2, 6], [8, 10], [15, 18]]) == [[1, 6], [8, 10], [15, 18]]
assert merge([[1, 4], [4, 5]]) == [[1, 5]]          # touching intervals merge
assert merge([]) == []
```

```java
class MergeIntervals {
    static int[][] merge(int[][] intervals) {
        int[][] sorted = intervals.clone();
        Arrays.sort(sorted, Comparator.comparingInt(iv -> iv[0]));
        List<int[]> merged = new ArrayList<>();
        for (int[] iv : sorted) {
            if (!merged.isEmpty() && iv[0] <= merged.getLast()[1]) {   // getLast: Java 21
                int[] last = merged.getLast();
                last[1] = Math.max(last[1], iv[1]);
            } else {
                merged.add(new int[]{iv[0], iv[1]});
            }
        }
        return merged.toArray(new int[0][]);
    }
}
```

**Complexity:** O(n log n) time for the sort, O(n) space for the output.
**Python note:** `sorted()` returns a new list and leaves the input alone; `list.sort()` sorts in place. Ask which one the interviewer wants.

### 6. LRU cache

**Problem:** Build a cache with `get(key)` and `put(key, value)`, both O(1). When full, remove the least recently used key.
**Idea:** A hash map plus a list ordered by use. Python's `OrderedDict` and Java's `LinkedHashMap` (in access order) are exactly that.

```python
from collections import OrderedDict


class LRUCache:
    def __init__(self, capacity: int) -> None:
        self.capacity = capacity
        self.data: OrderedDict[int, int] = OrderedDict()

    def get(self, key: int) -> int:
        if key not in self.data:
            return -1
        self.data.move_to_end(key)            # now the most recently used
        return self.data[key]

    def put(self, key: int, value: int) -> None:
        if key in self.data:
            self.data.move_to_end(key)
        self.data[key] = value
        if len(self.data) > self.capacity:
            self.data.popitem(last=False)     # remove the least recently used


lru = LRUCache(2)
lru.put(1, 1); lru.put(2, 2)
assert lru.get(1) == 1
lru.put(3, 3)                                  # evicts 2
assert lru.get(2) == -1
lru.put(4, 4)                                  # evicts 1
assert lru.get(1) == -1 and lru.get(3) == 3 and lru.get(4) == 4
```

```java
class LRUCache {
    private final int capacity;
    private final LinkedHashMap<Integer, Integer> map;

    LRUCache(int capacity) {
        this.capacity = capacity;
        this.map = new LinkedHashMap<>(16, 0.75f, true) {     // true = access order
            @Override
            protected boolean removeEldestEntry(Map.Entry<Integer, Integer> eldest) {
                return size() > LRUCache.this.capacity;
            }
        };
    }

    int get(int key) { return map.getOrDefault(key, -1); }   // also updates access order

    void put(int key, int value) { map.put(key, value); }
}
```

**Complexity:** O(1) for `get` and `put`, O(capacity) space.
**Follow-up:** many interviewers then say "now without OrderedDict". Build a hash map from key to node plus a doubly linked list with dummy head and tail nodes. The Java version by hand is in the DSA guide: [LRU Cache](dsa-coding-round.md#19-lru-cache). For thread safety, wrap `get` and `put` in a `threading.Lock`.

**Common mistakes:**
- Marking a cell as seen when you pop it instead of when you push it. The queue grows with duplicates and can time out.
- Mixing up `(r, c)` and `(x, y)`. Name them `r, c` from the start.
- In topological sort, getting the edge direction backwards. Say it out loud: "before points to course."
- In top-k, using a max-heap of all n items when a min-heap of size k is enough.
- In merge intervals, forgetting to sort, or using `<` where touching intervals (`[1,4]` and `[4,5]`) should merge.
- In LRU, forgetting to move a key to the end on `get`, or on `put` of an existing key.

**Good and bad:**

| Good | Bad |
|---|---|
| `deque` and mark on push | `list.pop(0)` and mark on pop |
| Test with an empty grid and a single cell | Test only the example from the prompt |
| Say the complexity before the interviewer asks | Wait to be asked |

**Practice task:** Solve all six in Python from a blank file, without looking, with a 20-minute timer each. Then solve two of them again in Java.
**Done when:** each passes the asserts above plus two edge cases you add, every solution is under 20 minutes, and you can state time and space for each without thinking.

**Learn more:** [Pattern 11: BFS](dsa-coding-round.md#pattern-11-bfs-grid-and-level-order), [Pattern 13: Topological sort](dsa-coding-round.md#pattern-13-topological-sort), [Pattern 9: Heap and top-K](dsa-coding-round.md#pattern-9-heap-and-top-k).

**Say this in the interview:**

> "This is a shortest-path question on an unweighted grid, so I will use BFS. BFS visits cells in order of distance, so the first time I reach the target is the answer. I will use a deque, carry the distance in the queue, and mark each cell as seen when I push it. That is O of rows times columns in time and space. If the cells had different costs, I would switch to Dijkstra with heapq."

**They may ask next:**
- **Why BFS and not DFS for shortest path?** DFS finds a path, not the shortest one. BFS explores by distance.
- **How do you detect a cycle in a directed graph?** Kahn's algorithm: if fewer than n nodes come out, there is a cycle. Or DFS with three colours (unvisited, in progress, done).
- **Is `OrderedDict` allowed?** Ask. If not, build the hash map plus doubly linked list.

---

## Interview questions

**Language and traps**

1. Why do Python default arguments like `cart=[]` cause bugs, and how do you fix it? → [The Java engineer's trap list](#the-java-engineers-trap-list)
2. What is the difference between `is` and `==`? Why does `256 is 256` behave differently from `257`? → [The Java engineer's trap list](#the-java-engineers-trap-list)
3. Why does `[lambda: i for i in range(3)]` return `[2, 2, 2]`, and what does `[[0] * 3] * 2` create? → [The Java engineer's trap list](#the-java-engineers-trap-list)
4. How do `/`, `//` and `%` differ from Java for negative numbers? → [Syntax side by side with Java](#syntax-side-by-side-with-java)
5. Does a Python dict keep order? Which Java class is it like? → [Data types and collections](#data-types-and-collections)
6. List comprehension vs generator: when do you use each? → [Comprehensions and generators](#comprehensions-and-generators)
7. What is a closure, and when do you need `nonlocal`? → [Functions, closures and decorators](#functions-closures-and-decorators)
8. How do you write a retry decorator, and why use `functools.wraps`? → [Functions, closures and decorators](#functions-closures-and-decorators)
9. Dataclass vs a normal class vs a Pydantic model? → [Classes, dataclasses and protocols](#classes-dataclasses-and-protocols)
10. What is a `Protocol`, and how is it different from an ABC or a Java interface? → [Classes, dataclasses and protocols](#classes-dataclasses-and-protocols)
11. Are type hints checked at run time? What does mypy add? → [Type hints and mypy](#type-hints-and-mypy)
12. Python has no checked exceptions. How do you handle errors well? → [Exceptions and context managers](#exceptions-and-context-managers)
13. What is a context manager, and how is it like try-with-resources? → [Exceptions and context managers](#exceptions-and-context-managers)

**Concurrency, data and services**

14. What is the GIL, and does it make your code thread-safe? → [Concurrency: threads, asyncio, multiprocessing and the GIL](#concurrency-threads-asyncio-multiprocessing-and-the-gil)
15. What changed with the free-threaded build in 3.13 and 3.14? Is it the default? → [Concurrency: threads, asyncio, multiprocessing and the GIL](#concurrency-threads-asyncio-multiprocessing-and-the-gil)
16. Threads vs asyncio vs multiprocessing: which for which job? → [Concurrency: threads, asyncio, multiprocessing and the GIL](#concurrency-threads-asyncio-multiprocessing-and-the-gil)
17. How does asyncio compare with Java virtual threads? → [Concurrency: threads, asyncio, multiprocessing and the GIL](#concurrency-threads-asyncio-multiprocessing-and-the-gil)
18. How do you clean and join two messy CSV exports in pandas without doubling rows? → [pandas basics for data work](#pandas-basics-for-data-work)
19. How do you set up a Python project so it runs the same next month? → [Setting up: Python, uv, venv and project layout](#setting-up-python-uv-venv-and-project-layout)
20. Walk me through a FastAPI endpoint: validation, dependency injection and errors. → [A small REST service with FastAPI](#a-small-rest-service-with-fastapi)
21. When should a FastAPI route be `async def` and when plain `def`? → [A small REST service with FastAPI](#a-small-rest-service-with-fastapi)
22. How do you test a FastAPI service and swap its dependencies? → [Testing with pytest](#testing-with-pytest)

**Coding round**

23. How do you make a max-heap with `heapq`? → [Python for the coding round](#python-for-the-coding-round)
24. What is Python's recursion limit, and what do you do about it on a large grid? → [Python for the coding round](#python-for-the-coding-round)
25. Count the islands in a grid. → [1. Number of islands](#1-number-of-islands)
26. Find the shortest path in a grid with walls, and say how you would add weights. → [2. Shortest path in a grid](#2-shortest-path-in-a-grid)
27. Given course prerequisites, return an order or detect a cycle. → [3. Course schedule (topological sort)](#3-course-schedule-topological-sort)
28. Return the k most frequent elements. → [4. Top k frequent elements](#4-top-k-frequent-elements)
29. Merge overlapping intervals. → [5. Merge intervals](#5-merge-intervals)
30. Design an LRU cache with O(1) operations. → [6. LRU cache](#6-lru-cache)
