import { computerNetworksData } from './computerNetworksData';

export interface SubtopicStep {
  id: string;
  title: string;
  desc: string;
  theory: string;
  estimatedHours?: number;
  subtopics?: SubtopicStep[];
}

export interface SubtopicData {
  title: string;
  description: string;
  steps: SubtopicStep[];
}

export const roadmapData: Record<string, SubtopicData> = {
  'full-stack-developer': {
    title: "Mastering Full Stack Development",
    description: "An exhaustive, deep-dive path from browser rendering mechanics to distributed backend architecture.",
    steps: [
      {
        id: "1",
        title: "Internet & Networking Fundamentals",
        desc: "Understand how the web actually works before writing code.",
        theory: "## How the Internet Works\n\n![Internet Architecture Map](https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&q=80&w=1000)\n\nBefore you can build robust web applications, you must understand the underlying infrastructure. The internet is a global network of interconnected computers communicating via standardized protocols.\n\n### 1. IP Addresses and TCP/IP\nEvery device connected to the internet has a unique IP address (e.g., `192.168.1.1` for IPv4 or a longer alphanumeric string for IPv6). The **TCP/IP** (Transmission Control Protocol/Internet Protocol) model dictates how data is packaged, routed, and received.\n- **IP** handles the routing of packets.\n- **TCP** ensures that all packets arrive reliably and in the correct order, requesting retransmission if any are lost.\n\n### 2. DNS (Domain Name System)\nHumans cannot remember IP addresses, so we use domain names like `google.com`. When you type a URL:\n1. The browser checks its cache.\n2. It queries the OS cache.\n3. It queries the local router cache.\n4. It queries the ISP's DNS resolver, which initiates a recursive search through Root Name Servers, TLD (Top Level Domain) Name Servers, and Authoritative Name Servers to find the IP.\n\n### 3. HTTP/HTTPS\nHypertext Transfer Protocol is the foundation of data communication on the Web. HTTPS is the encrypted version using TLS/SSL to prevent man-in-the-middle attacks. It operates as a Request-Response cycle between a Client (browser) and Server.",
        estimatedHours: 4,
        subtopics: [
          {
            id: "1-1",
            title: "DNS & Hosting",
            desc: "Domain registrars, A records, CNAMEs, and Name Servers.",
            theory: "### Deep Dive: DNS Architecture\n\n```animation\ndns\n```\n\nThe Domain Name System is a hierarchical and decentralized naming system. Understanding DNS records is vital when deploying applications.\n\n#### Key DNS Record Types\n- **A Record**: Maps a domain directly to an IPv4 address.\n- **AAAA Record**: Maps a domain to an IPv6 address.\n- **CNAME (Canonical Name)**: Maps a domain to another domain name (an alias). Often used for subdomains pointing to a main domain.\n- **MX (Mail Exchange)**: Directs email to a mail server.\n- **TXT Record**: Holds arbitrary text data, often used for verification (like Google Search Console) or email spoofing prevention (SPF, DKIM, DMARC).\n\n#### Propagation\nWhen DNS records are updated, it doesn't happen globally across the entire internet instantly. **DNS Propagation** is the time it takes for DNS caches around the world to expire (based on the TTL - Time To Live setting) and fetch the new records. A low TTL (e.g., 5 minutes) is recommended during migrations.",
            estimatedHours: 2,
          },
          {
            id: "1-2",
            title: "HTTP Methods & Status Codes",
            desc: "GET, POST, PUT, DELETE and interpreting 200s, 400s, 500s.",
            theory: "### Deep Dive: HTTP Protocols\n\n```animation\nhttp-flow\n```\n\n#### HTTP Verbs (Methods)\nRESTful APIs rely heavily on correct verb usage to signify intent:\n- **GET**: Retrieve a resource. Must be *safe* and *idempotent* (meaning making the request multiple times has the same effect as making it once).\n- **POST**: Create a new resource. Not idempotent.\n- **PUT**: Update an existing resource entirely (replace it). Idempotent.\n- **PATCH**: Partially update an existing resource.\n- **DELETE**: Remove a resource. Idempotent.\n\n#### Essential Status Code Ranges\n- **2xx Success**: \n  - `200 OK`: Standard success.\n  - `201 Created`: Usually returned after a successful POST.\n  - `204 No Content`: Successful deletion.\n- **3xx Redirection**:\n  - `301 Moved Permanently`: SEO juice is passed to the new URL.\n  - `304 Not Modified`: Tells the browser to use its cached version.\n- **4xx Client Errors**:\n  - `400 Bad Request`: Invalid payload.\n  - `401 Unauthorized`: Missing or invalid authentication token.\n  - `403 Forbidden`: Authenticated, but lacking permissions (authorization failure).\n  - `404 Not Found`: Route doesn't exist.\n- **5xx Server Errors**:\n  - `500 Internal Server Error`: Your backend crashed.\n  - `502 Bad Gateway`: Reverse proxy (like Nginx) received an invalid response from the upstream Node server.",
            estimatedHours: 2,
          }
        ]
      },
      {
        id: "2",
        title: "Frontend Foundation",
        desc: "HTML semantics, CSS mastery, and JavaScript engines.",
        theory: "# The Frontend Trinity: HTML, CSS, JS\n\nThese three languages form the structural, aesthetic, and behavioral layers of the web.\n\n### 1. HTML5 Semantics\nAccessibility and SEO depend on proper tag usage (`<article>`, `<nav>`, `<section>`). Stop using `<div>` for everything!\n\n### 2. CSS Architecture\nUnderstanding the Box Model, Flexbox, CSS Grid, and responsive design queries. Moving into BEM, Sass, or utility-classes like Tailwind.\n\n### 3. JavaScript Execution\nUnderstanding single-threaded asynchronous execution, the DOM, and modern ES6+ features.",
        estimatedHours: 15,
        subtopics: [
          {
            id: "2-1",
            title: "JavaScript Ecosystem",
            desc: "The language of the web. Scope, closures, and async.",
            theory: "## JavaScript: The Lingua Franca\n\nJavaScript is what breathes life into the web. It's a high-level, often just-in-time compiled language that conforms to the ECMAScript standard.\n\nTo become a Full Stack Developer, your JavaScript foundation must be rock solid. You need to understand how the interpreter executes your code before you ever touch a framework like React or a runtime like Node.js.",
            estimatedHours: 8,
            subtopics: [
              {
                id: "2-1-1",
                title: "Memory, Types & Scope",
                desc: "The V8 Engine, primitive wrappers, and the Lexical Environment.",
                theory: "### Deep Dive: Memory Allocation & Scope\n\nJavaScript is a dynamically-typed, garbage-collected language. To write highly performant applications, you must understand how engines like V8 (Chrome/Node) and SpiderMonkey (Firefox) allocate memory.\n\n#### 1. Primitive vs Reference Types\n- **Primitives** (`string`, `number`, `boolean`, `undefined`, `null`, `symbol`, `bigint`) are immutable and stored directly in the **Stack**, which makes access lightning-fast. They are copied by *value*.\n- **Reference Types** (Objects, Arrays, Functions) are mutable and stored in the **Heap** (which is dynamically allocated). The Stack simply holds a pointer (reference) to the Heap location. They are copied by *reference*.\n\n```js\n// Stack copy (Value)\nlet a = 10;\nlet b = a;\nb = 20; // 'a' is still 10\n\n// Heap copy (Reference)\nlet obj1 = { name: 'John' };\nlet obj2 = obj1;\nobj2.name = 'Doe'; // 'obj1.name' is now 'Doe' as well!\n```\n\n#### 2. Lexical Scope and Execution Context\nWhenever code is executed in JavaScript, it runs inside an **Execution Context**. The most important one is the Global Execution Context.\n\nWhen a function is called, a new Functional Execution Context is pushed onto the **Call Stack**. This context has a **Lexical Environment** which holds local bindings (`let`, `const`, `function` declarations) and a reference to its outer (parent) lexical environment.\n\n**Hoisting** is simply a byproduct of the creation phase of the Execution Context: memory for variables and functions is set up *before* execution. \n- `var` is initialized with `undefined`.\n- `let` and `const` remain uninitialized in the **Temporal Dead Zone (TDZ)** until their declaration line is reached.",
              },
              {
                id: "2-1-2",
                title: "Closures & Higher-Order Functions",
                desc: "Module patterns, currying, and data privacy.",
                theory: "### Master Class: Closures\n\nA **closure** is the combination of a function bundled together (enclosed) with references to its surrounding state (the lexical environment).\n\nIn JavaScript, closures are created every time a function is created, at function creation time. This means an inner function always has access to the outer function's variables, **even after the outer function has returned**.\n\n#### Why do we need Closures?\n\n**1. Data Privacy (Emulating Private Methods)**\nBefore ES6 classes and `#private` fields, closures were the only way to create private scope.\n\n```js\nfunction createCounter() {\n  let count = 0; // Private variable\n  return {\n    increment: () => ++count,\n    decrement: () => --count,\n    getCount: () => count\n  };\n}\nconst counter = createCounter();\nconsole.log(counter.increment()); // 1\nconsole.log(counter.count); // undefined (Private!)\n```\n\n**2. Currying and Partial Application**\nClosures allow us to lock in arguments to a function to create more specific, reusable functions.\n\n```js\nconst multiply = (a) => (b) => a * b;\nconst double = multiply(2);\nconst triple = multiply(3);\n\nconsole.log(double(5)); // 10\n```\n\n**3. React Hooks**\nUnder the hood, hooks like `useState` and `useEffect` rely entirely on closures to 'remember' state across rendering cycles while retaining the correct lexical scope for that specific render.",
              },
              {
                id: "2-1-3",
                title: "The Event Loop architecture",
                desc: "Concurrency, Macrotasks, Microtasks, and the V8 Call Stack.",
                theory: "### Architecture of the Event Loop\n\n```animation\nevent-loop\n```\n\nJavaScript is intrinsically **single-threaded**, meaning it has exactly one Call Stack and one Heap memory allocation. It executes code synchronously, line by line.\n\nSo how does a browser render UI, listen for clicks, and make network fetch requests simultaneously without freezing?\n\nBy leveraging the browser's external **Web APIs** (like `setTimeout`, `fetch`, `DOM Events`).\n\n#### The Concurrency Model\n\n1. **Call Stack**: Where synchronous code executes.\n2. **Web APIs**: Where asynchronous operations (timers, IO) are offloaded. They run thread pools written in C++.\n3. **Task Queue (Macrotask Queue)**: Where Web APIs push callbacks when their background timers/fetches finish (e.g. `setTimeout`, `setInterval`).\n4. **Microtask Queue**: A specialized queue with **higher priority**, dedicated purely to Promise resolutions (`.then()`, `await`) and `MutationObserver`.\n\n#### The Event Loop Algorithm\n\nThe Event Loop is literally just a constant infinite loop inside the JS engine:\n\n```js\nwhile (queue.waitForMessage()) {\n  queue.processNextMessage();\n}\n```\n\n**The absolute rule:**\nThe Event Loop will *never* move an item from a queue onto the Call Stack until the Call Stack is completely empty. \nFurthermore, the Event Loop will empty the *entire* Microtask Queue before it even looks at the Macrotask Queue. This is why a rapidly resolving Promise chain can completely starve rendering and user input!",
              },
              {
                id: "2-1-4",
                title: "Promises & Async/Await",
                desc: "Avoiding callback hell with modern asynchronous control flows.",
                theory: "### Handling Asynchronicity: The Promise Internal Architecture\n\n```animation\npromise-states\n```\n\nA **Promise** is a proxy for a value not necessarily known when the promise is created. It represents the eventual completion (or failure) of an asynchronous operation.\n\n#### The Three States\n1. **Pending**: Initial state, neither fulfilled nor rejected.\n2. **Fulfilled**: The operation completed successfully.\n3. **Rejected**: The operation failed.\n\nCrucially, a promise is **Settled** the moment it leaves the Pending state. Once settled, its state and value referential identity cannot change.\n\n#### Async / Await Syntactic Sugar\n\nIntroduced in ES2017, `async/await` completely revolutionized JS readability. It is effectively a wrapper around Generators and Promises.\n\nWhenever you mark a function as `async`, it is guaranteed to return a Promise, even if you just `return 'hello'`. When the interpreter hits `await`, it pauses execution of that specific `async` function, allowing the main thread/Call Stack to continue working on other things.\n\n```js\n// Best Practice: Concurrent Execution\nasync function fetchParallel() {\n  try {\n    // Don't await them sequentially if they don't depend on each other!\n    const userPromise = fetch('/user');\n    const postsPromise = fetch('/posts');\n    \n    // Wait for both to resolve simultaneously (approx 2x faster)\n    const [user, posts] = await Promise.all([userPromise, postsPromise]);\n    return { user, posts };\n  } catch (error) {\n    // A single try/catch block captures rejections from ANY awaited promise in the block\n    console.error('Network Error:', error);\n  }\n}\n```",
              }
            ]
          },
          {
            id: "2-2",
            title: "CSS Grid & Flexbox",
            desc: "Mastering modern layout techniques without hacks.",
            theory: "## Modern CSS Layouts\n\n```animation\ncss-grid\n```\n\n**Flexbox** is designed for 1-dimensional layouts (rows OR columns). Space distribution and alignment are its superpowers.\n\n**Grid** is for 2-dimensional layouts (rows AND columns). It allows you to design complex matrix-like interfaces cleanly.\n\n*Rule of thumb*: Use Grid for the overall page skeleton, and Flexbox for the components inside those skeletal regions.",
            estimatedHours: 5,
          }
        ]
      },
      {
        id: "3",
        title: "Modern Frontend Frameworks",
        desc: "React.js, Component Lifecycles, and State Management.",
        theory: "# Building Single Page Applications\n\nModern web apps rely on frameworks to manage complex state and synchronize it with the UI efficiently using Virtual DOMs or reactive primitives.\n\nWe will focus heavily on **React**, the industry standard.",
        estimatedHours: 25,
        subtopics: [
          {
            id: "3-1",
            title: "React Fundamentals",
            desc: "JSX, Hooks (useState, useEffect), Props.",
            theory: "### Master Class: React Fundamentals & Component Lifecycle\n\n```animation\nvirtual-dom\n```\n\nReact is a declarative, component-based view library. It uses a **Virtual DOM** (an in-memory javascript representation of the actual DOM) to compute diffs (Reconciliation engine) and apply only the minimal necessary changes to the real DOM.\n\n#### Understanding `useState` and Re-rendering\nReact components re-render when their State or Props change. \n```tsx\nconst [count, setCount] = useState(0);\n```\nCalling `setCount(1)` schedules a re-render. State updates are **asynchronous** and batched for performance.\n\n#### The `useEffect` Hook\n`useEffect` allows you to sync a component with an external system (Network, Browser DOM, Subscriptions).\n```tsx\nuseEffect(() => {\n  const connection = createConnection();\n  connection.connect();\n  \n  // The cleanup function runs before the next effect runs, and on unmount\n  return () => connection.disconnect();\n}, [roomId]); // Dependency array\n```\n- **Empty Array `[]`**: Runs once on mount.\n- **No Array**: Runs after *every* render (usually a bad idea).\n- **Populated Array `[val]`**: Runs when `val` changes between renders.",
            estimatedHours: 10,
          },
          {
            id: "3-2",
            title: "Global State Management",
            desc: "Zustand, Redux, or Context API.",
            theory: "### Deep Dive: Global State and Flux Architecture\n\n```animation\nstate-management\n```\n\nWhen applications grow, passing props down through 5 levels of nested components (**Prop Drilling**) becomes an anti-pattern. Global state solutions address this.\n\n#### React Context API\nThe built-in solution. It allows you to wrap a component tree in a Context Provider, and any child component can read from it using `useContext(MyContext)`. \n*Warning*: When Context value changes, **every** component consuming that context re-renders. It is best for low-frequency updates like 'Theme' or 'Current User'.\n\n#### Redux & Flux Pattern\nRedux relies on a strict unidirectional data flow:\n1. **Store**: The single source of truth tree.\n2. **Actions**: Plain objects describing *what* happened (`{ type: 'TODO_ADDED', payload: 'Buy milk' }`).\n3. **Reducers**: Pure functions that take the previous State + Action and return the *new* State.\n\n#### Zustand\nA modern, hook-based alternative that removes the boilerplate of Redux while avoiding the re-rendering traps of Context API by allowing components to select specific slices of state.\n```tsx\nconst useStore = create((set) => ({\n  bears: 0,\n  increasePopulation: () => set((state) => ({ bears: state.bears + 1 })),\n}))\n```",
            estimatedHours: 8,
          }
        ]
      },
      {
        id: "4",
        title: "Backend Engineering",
        desc: "Servers, Runtimes, and API Design.",
        theory: "# The Server Side\n\nThe backend is responsible for business logic, data persistence, authentication, and serving data securely to clients.\n\nPrimary toolsets often include Node.js (Express/Nest), Python (FastAPI/Django), Java (Spring Boot), or Go.",
        estimatedHours: 30,
        subtopics: [
          {
            id: "4-1",
            title: "Node.js & Express",
            desc: "Building non-blocking IO servers.",
            theory: "### Understanding Node.js & The Event Loop\n\n```mermaid\ngraph LR\n    A[Incoming Request] --> B(Event Queue)\n    B --> C{Call Stack}\n    C -->|Async DB Query| D[Worker Threads]\n    C -->|Fast CPU Task| E[Response]\n    D -->|\"callback\"| B\n```\n\nNode.js executes JavaScript on the server using Google Chrome's V8 engine. Unlike traditional thread-per-request models (like Apache/PHP), Node uses an **Event-Driven, Non-Blocking I/O** model.\n\nWhen a network request or database query is made, Node delegates the task to the underlying OS (via `libuv`) and immediately continues executing other code. When the DB query finishes, its callback is pushed to the Event Queue.\n\n#### Express.js Fundamentals\nExpress is a minimalist web framework for Node. It operates almost entirely on the concept of **Middleware**.\n\nMiddleware are functions that have access to the request (`req`), response (`res`), and the next middleware function (`next()`).\n\n```javascript\n// Global Middleware (Logging)\napp.use((req, res, next) => {\n  console.log(`${req.method} ${req.url}`);\n  next(); // Pass control to the next handler\n});\n\n// Route specific handler\napp.post('/login', async (req, res) => {\n   const user = await db.findUser(req.body.email);\n   if (!user) return res.status(401).send('Unauthorized');\n   res.json({ token: generateJWT(user) });\n});\n```",
            estimatedHours: 10,
          },
          {
            id: "4-2",
            title: "RESTful vs GraphQL APIs",
            desc: "Designing scalable data endpoints.",
            theory: "### API Paradigms: REST vs GraphQL\n\n```mermaid\ngraph TD\n    A[Client Request] -->|REST| B(Multiple Endpoints)\n    A -->|GraphQL| C(Single /graphql Endpoint)\n    B -->|GET /users| D[(Users DB)]\n    B -->|GET /posts| E[(Posts DB)]\n    C -->|Query Resolution| F{Resolver Engine}\n    F -->|Fetch requested fields| D\n    F -->|Fetch requested fields| E\n```\n\n#### REST (Representational State Transfer)\nREST is stateless and resource-oriented. Endpoints are nouns (URLs) and actions are inferred from HTTP Methods.\n- `GET /articles/123`: Fetch article 123.\n- `PUT /articles/123`: Update article 123.\n\n**Pros**: Leverages standard HTTP caching perfectly, universally understood, easily scaling microservices.\n**Cons**: \n- **Over-fetching**: Getting the entire User object just to show their avatar URL.\n- **Under-fetching**: Requiring multiple roundtrips (N+1 query problem) to fetch a User, their Posts, and Comments on those Posts.\n\n#### GraphQL\nInvented by Facebook to solve mobile payload size and under-fetching. Uses a single endpoint (`POST /graphql`). Clients send a heavily structured query asking for *exactly* what they want.\n\n```graphql\nquery {\n  user(id: \"123\") {\n    name\n    avatarUrl\n    posts(limit: 5) {\n      title\n    }\n  }\n}\n```\n**Pros**: Incredible developer experience for frontend engineers, completely eliminates over/under fetching.\n**Cons**: Cannot use standard HTTP caching, incredibly complex to secure against malicious deeply nested queries, N+1 query problems move to the backend Resolvers.",
            estimatedHours: 8,
          }
        ]
      },
      {
        id: "5",
        title: "Database Architectures",
        desc: "SQL vs NoSQL, Indexing, and Data Modeling.",
        theory: "# Storing Data Safely\n\nChoosing the right database is critical. \n\n**Relational (SQL)**: PostgreSQL, MySQL. Strict schemas, ACID compliance, complex JOIN relations. Best for structured, highly relational data (finance, e-commerce).\n\n**NoSQL**: MongoDB, Redis. Flexible schemas, highly horizontally scalable. Best for unstructured data, rapid iteration, or caching.",
        estimatedHours: 20,
        subtopics: [
          {
            id: "5-1",
            title: "PostgreSQL & ORMs",
            desc: "Writing efficient queries and using Prisma/TypeORM.",
            theory: "### Relational Modeling with PostgreSQL & ORMs\n\nPostgreSQL is an advanced, open-source object-relational database block known for ACID compliance (Atomicity, Consistency, Isolation, Durability).\n\n#### Normalization\nThe process of organizing data to minimize redundancy. Instead of storing a user's address data on every single order row, we store `user_id` on the order, and join it to a `Users` table.\n\n#### Indexing\nA database index is exactly like the index at the back of a book. Without an index on a `users` table's `email` column, finding `john@gmail.com` requires a **Sequential Scan** (checking every row one by one). An index structures the data (often as a B-Tree) allowing algorithmic logarithmic lookups `O(log n)`.\n*Warning*: Every index slows down `INSERT` and `UPDATE` statements, because the index tree must be updated in tandem.\n\n#### ORMs (Object-Relational Mapping)\nTools like **Prisma**, **TypeORM**, or **Sequelize** abstract SQL syntax into backend language objects. They help prevent SQL injection and dramatically speed up development by ensuring schema synchronization and type safety.",
            estimatedHours: 10,
          },
          {
            id: "5-2",
            title: "Caching Strategies",
            desc: "Redis and In-Memory stores.",
            theory: "### Caching Dynamics with Redis\n\nReading from a physical Solid State Drive is magnitudes slower than reading from RAM. **Redis** is an in-memory data structure store used as a database, cache, and message broker.\n\n#### Caching Strategies\n1. **Cache-Aside (Lazy Loading)**:\n   The application code checks the cache first. \n   - If *Cache Hit* -> return data.\n   - If *Cache Miss* -> query primary Database -> Write response to Cache with an expiration -> return data.\n   *Best for read-heavy workloads.* \n2. **Write-Through**:\n   Data is written precisely simultaneously matching across the Cache and the primary Database. Ensures the cache is never stale, but incurs a penalty on write speed.\n\n#### Eviction Policies\nWhen RAM fills up, Redis must choose what to delete. Common policies include **LRU (Least Recently Used)**, which drops keys that haven't been requested in a long time.",
            estimatedHours: 6,
          }
        ]
      },
      {
        id: "6",
        title: "DevOps & Deployment",
        desc: "Docker, CI/CD, and Cloud Providers.",
        theory: "# Shipping to Production\n\nIt works on your machine. Now how do you make it work everywhere?\n\nDevOps bridges the gap between writing code and delivering it to millions of users reliably.",
        estimatedHours: 15,
        subtopics: [
          {
            id: "6-1",
            title: "Containerization (Docker)",
            desc: "Isolating environments ensuring consistency.",
            theory: "### Application Virtualization: Docker\n\n```animation\ndocker\n```\n\nBefore Docker, teams deployed apps natively onto server OS environments, leading to the infamous \"It works on my machine\" problem.\n\n#### The Docker Engine\nDocker packages an app and its exact runtime environment (OS libs, node version, port mappings) into an immutable artifact called an **Image**. A running instance of an image is a **Container**.\nContainers share the host machine's OS kernel, making them incredibly lightweight compared to full Virtual Machines.\n\n#### Architecture\n- **Dockerfile**: The text file that defines the steps to build the image.\n```dockerfile\nFROM node:18-alpine\nWORKDIR /app\nCOPY package.json .\nRUN npm install\nCOPY . .\nCMD [\"npm\", \"start\"]\n```\n- **Layer Caching**: Every line in a Dockerfile creates an immutable layer. Docker caches these layers. If source code changes (COPY . .), Docker only rebuilds from that line downward. This is why we COPY package.json and RUN npm install *before* copying source code. It caches NPM dependencies until package.json actually changes!",
            estimatedHours: 8,
          },
          {
            id: "6-2",
            title: "CI/CD Platforms",
            desc: "GitHub Actions & Automated Testing.",
            theory: "### DevOps Automation: CI/CD\n\n```animation\ncicd\n```\n\nContinuous Integration (CI) and Continuous Deployment (CD) form the pipeline that automatically tests and delivers code changes from the developer's laptop down to production servers.\n\n#### Continuous Integration (CI)\nWhenever a PR is opened, a CI platform (GitHub Actions, GitLab CI, Jenkins) spins up an ephemeral runner.\n1. It clones the code.\n2. It installs dependencies.\n3. It runs Linters (ESLint, Prettier).\n4. It runs Unit and Integration Tests (Jest, Cypress).\nIf any step fails, the pipeline fails and blocks the PR from merging.\n\n#### Continuous Deployment/Delivery (CD)\nOnce the PR is merged to `main`, the CD pipeline kicks in.\n1. It requests the CI steps to run again for safety.\n2. It builds the production artifact (e.g., builds a Next.js static output, or builds a Docker image).\n3. It pushes the Docker image to a Container Registry (e.g., Docker Hub, AWS ECR).\n4. It securely executes commands on the remote production server (via SSH or orchestration APIs like Kubernetes) to pull down the new image, gracefully drain traffic from the old containers, and boot up the new ones.",
            estimatedHours: 5,
          }
        ]
      }
    ]
  },
  // Computer Networks
  'computer-networks': computerNetworksData,
  'computer-network': computerNetworksData,
  'cn': computerNetworksData,
  'system-design': {
    title: "System Design Blueprint for Scalable Services",
    description: "A hands-on, interview-focused journey from fundamentals to designing internet-scale systems like Instagram, Netflix, and URL shorteners.",
    steps: [
      {
        id: "sd-1",
        title: "System Design Foundations",
        desc: "Clarifying requirements, constraints, and translating them into a high-level architecture.",
        theory: `# Step 1: Clarify & Frame Any System Design Problem

Before drawing boxes and arrows, you **must** clarify the problem. All strong system-design answers follow the same rhythm:

1. **Clarify requirements** (functional + non-functional)
2. **Estimate scale** (QPS, data size, R/W ratio)
3. **Propose a high-level architecture**
4. **Drill into key components** (APIs, DB schema, caching, queues, consistency model)
5. **Address bottlenecks & trade-offs** (sharding, replication, partitioning, failure modes)

> Interviewers care less about the “perfect” design and more about how you reason about **bottlenecks**, **trade‑offs**, and **evolution over time**.

## 1. Functional vs Non-Functional Requirements

- **Functional**: What the system must do.
  - For a URL shortener: generate short URLs, redirect to long URL, track basic analytics.
- **Non-Functional**: How well the system must do it.
  - Latency, availability, durability, scalability, security, cost.

### Example: URL Shortener Requirements

**Functional**
- Shorten a long URL -> \`short.ly/abcd12\`
- Redirect quickly when hitting the short URL
- Track click count, basic geo/UA analytics (optional)

**Non-Functional**
- P99 latency < 100ms for redirects
- Highly available (no single point of failure)
- Handle 10M new URLs/day, 100M redirects/day
- Data must not “forget” existing links

## 2. Rough Back-of-the-Envelope Estimation

Assume:
- 10M new URLs/day → ~115 URLs/sec (10M / 86400)
- 100M redirects/day → ~1157 requests/sec
- Each URL row is ~500 bytes raw (long URL, short code, metadata)

Storage after **1 year**:
- 10M URLs/day × 365 ≈ 3.65B URLs
- 3.65B × 500B ≈ 1.8 TB (before indexes & replication; realistically 3–5 TB)

> These napkin numbers help justify **horizontal scaling** (sharding, partitioning) instead of a single SQL instance forever.

## 3. High-Level Architecture Template

Use this mental template for almost every system:

\`\`\`mermaid
graph LR
    Client[Client / Browser / Mobile] 
        --> CDN[(CDN)]
        --> APIGW[API Gateway / Load Balancer]

    APIGW --> SVC[Stateless App Servers]
    SVC --> CACHE[(Redis Cache)]
    SVC --> DB[(Primary DB)]
    SVC --> MQ[[Message Queue]]
    MQ --> ASYNC[Async Workers]
    ASYNC --> DB
    ASYNC --> ANALYTICS[(Analytics Store)]
\`\`\`

**Patterns to highlight out loud:**
- Stateless app servers + horizontal scaling behind a load balancer
- Read-heavy paths accelerated by caches (CDN + Redis)
- Asynchronous, non-critical work via message queues + workers
- Separate OLTP DB (serving traffic) from OLAP/analytics stores

## 4. Design Checklist (Use This in Every Interview)

1. **API & data model** — what are the core entities and endpoints?
2. **Storage choice** — SQL vs NoSQL, single region vs multi-region.
3. **Caching strategy** — what to cache, where, and invalidation rules.
4. **Indexing & access patterns** — which queries need fast lookups?
5. **Scaling strategy** — vertical vs horizontal; sharding keys.
6. **Consistency model** — strong vs eventual; which parts can be async?
7. **Availability & failure handling** — replication, leader election, retries, circuit breakers.
8. **Security & abuse** — auth, rate limiting, input validation, quota.

> Practice by taking simple apps you use daily (Twitter, WhatsApp, YouTube) and informally walking through this checklist.`,
        estimatedHours: 4,
        subtopics: [
          {
            id: "sd-1-1",
            title: "Vertical vs Horizontal Scaling",
            desc: "Scale up vs scale out, stateless services, and when to use each.",
            theory: `## Scaling 101 — Vertical vs Horizontal

\`\`\`animation
scaling-basics
\`\`\`

### Vertical Scaling (Scale Up)
- Add more **CPU/RAM/SSD** to a single machine.
- Easy to reason about, but has **hard physical limits** and becomes a single point of failure.

**Pros**
- Simple to implement.
- No code changes (just buy a bigger box).

**Cons**
- Expensive at high tiers.
- No redundancy — if the box dies, everything dies.

### Horizontal Scaling (Scale Out)
- Add **more machines** behind a load balancer.
- Requires stateless services or careful state partitioning.

\`\`\`mermaid
graph LR
    C[Clients] --> LB[Load Balancer]
    LB --> A1[App Server 1]
    LB --> A2[App Server 2]
    LB --> A3[App Server 3]
\`\`\`

**Key patterns:**
- Store **session state** in shared stores (Redis, DB, JWT) instead of in-memory.
- Use **idempotent APIs** so retries don’t corrupt state.

> In interviews, say: “We’ll start with vertical scaling until we hit a limit, then move to horizontally scaled, stateless services behind a load balancer.”`,
            estimatedHours: 2,
          },
          {
            id: "sd-1-2",
            title: "Latency, Throughput & Availability",
            desc: "Core performance metrics and trade-offs in distributed systems.",
            theory: `## Latency, Throughput, Availability — The Trade-off Triangle

### 1. Latency
- Time taken to serve a single request (e.g., p95 = 200ms).
- Dominated by network hops, disk access, and heavy computation.

### 2. Throughput
- Number of requests the system can process per unit time (e.g., 10k RPS).
- Increases with more parallelism and horizontal scaling.

### 3. Availability
- Probability that the system is **up and serving requests**.
- Often expressed as “nines”: 99.9%, 99.99%, etc.

\`\`\`mermaid
graph TD
    SLO["Service Level Objective"] --> LAT["Latency SLO<br/>p95 < 150ms"]
    SLO --> THR["Throughput SLO<br/>10k RPS"]
    SLO --> AV["Availability SLO<br/>99.99% uptime"]
\`\`\`

> A common trade-off: adding more validation, synchronous joins, or cross-region calls may improve correctness but hurt latency and availability.`,
            estimatedHours: 2,
          }
        ]
      },
      {
        id: "sd-2",
        title: "CAP Theorem & Data Consistency",
        desc: "Understanding CAP, consistency models, and how real systems choose trade-offs.",
        theory: `# CAP Theorem & Consistency Models

**CAP**: In the presence of a network **Partition**, a distributed system must choose between:
- **C — Consistency**: Every read sees the most recent write.
- **A — Availability**: Every request receives a response (success or failure).

> You cannot simultaneously guarantee *strict* Consistency and *full* Availability under partitions. Real systems pick a point on this spectrum.

\`\`\`mermaid
graph TD
    P["Network Partition"] --> CA["CP Systems<br/>(Consistency + Partition tolerance)"]
    P --> AP["AP Systems<br/>(Availability + Partition tolerance)"]

    CA -->|Examples| ZK["Zookeeper"], ETCD["etcd"], RDB["Strongly consistent SQL cluster"]
    AP -->|Examples| DNS["DNS"], CAS["Cassandra"], DDB["Dynamo-style stores"]
\`\`\`

## Strong vs Eventual Consistency

- **Strong Consistency**: After a successful write, all subsequent reads return that value.
  - Good for money transfers, inventory counts, auth.
- **Eventual Consistency**: Replicas catch up **over time**; short windows of stale reads allowed.
  - Good for timelines, like counts, analytics dashboards.

### Real-World Examples
- **Banking**: Use strong consistency for balances and transfers (often via ACID transactions).
- **Social Feeds**: Eventual consistency is acceptable; a like counter being off by 1 for a second is fine.

> In design interviews, explicitly call out: “For this part (payments), we’ll favor strong consistency, but for likes/views we can accept eventual consistency to get better availability and latency.”`,
        estimatedHours: 3,
        subtopics: [
          {
            id: "sd-2-1",
            title: "Replication Strategies (Master–Replica, Multi-Leader)",
            desc: "How data is copied across nodes and what it means for reads/writes.",
            theory: `## Replication Patterns in Distributed Databases

\`\`\`mermaid
graph LR
    W[Write Traffic] --> M[Primary / Leader]
    M --> R1[Read Replica 1]
    M --> R2[Read Replica 2]
    R1 --> RQ1[Read Traffic]
    R2 --> RQ2[Read Traffic]
\`\`\`

### 1. Single-Leader (Primary-Replica)
- All **writes** go to a single leader.
- **Replicas** asynchronously replicate from the leader and serve **reads**.

**Pros**
- Simple mental model.
- Easy to implement with most SQL databases.

**Cons**
- Leader is a bottleneck and single write-failure point.
- Replicas are slightly stale (replication lag).

### 2. Multi-Leader
- Multiple leaders accept writes and replicate to each other.
- Reduces write latency for geo-distributed users, but introduces **conflict resolution** complexity.

### 3. Leaderless (Dynamo-style)
- No single leader; writes go to **multiple nodes** with quorum logic (\`W\`, \`R\`, \`N\`).
- Highly available, AP-leaning systems (Cassandra, DynamoDB-style designs).`,
            estimatedHours: 2,
          }
        ]
      },
      {
        id: "sd-3",
        title: "Designing a URL Shortener",
        desc: "End-to-end design of a production-grade URL shortening service.",
        theory: `# Case Study: Design a URL Shortener (bit.ly)

This is a **classic** system design problem: small enough to fit in 45 minutes, rich enough to talk about **hashing, collisions, DB schema, caching, and analytics**.

## 1. APIs & Data Model

**Core APIs**
- \`POST /shorten\` → takes a long URL, returns short code.
- \`GET /:code\` → redirects to long URL.

**Core Table**

| Field        | Type        | Notes                              |
|--------------|------------|------------------------------------|
| id           | bigint PK  | internal numeric id (auto-inc)    |
| short_code   | varchar    | base62 encoded string             |
| long_url     | text       | original URL                      |
| created_at   | timestamp  | when it was created               |
| expires_at   | timestamp  | optional, for expiring links      |
| click_count  | bigint     | cached counter (optional)         |

## 2. Generating Short Codes (Base62)

We can generate unique short codes by:
- Inserting a new row, getting **auto-increment id** (e.g., 1, 2, 3, …).
- Encoding this id into **Base62** (\`0-9a-zA-Z\`), giving compact strings like \`b9\`, \`Xa\`, \`Q1cZ\`.

\`\`\`mermaid
graph LR
    NEW[New URL Request] --> INSERT[Insert row, get id]
    INSERT --> ENCODE[Base62 Encode id]
    ENCODE --> SAVE[Save short_code]
    SAVE --> RESP[Return https://short.ly/<short_code>]
\`\`\`

> This avoids collisions entirely, unlike random hash-only approaches, and gives us sequential locality for storage.

## 3. High-Level Architecture

\`\`\`mermaid
graph TD
    C[Clients] --> LB[Global Load Balancer]
    LB --> API[Shorten API Service]
    LB --> REDIR[Redirect Edge Service]

    API --> CACHE[(Redis: code→URL cache)]
    API --> DB[(URLs DB)]

    REDIR --> CACHE
    REDIR --> DB
\`\`\`

### Read Path (Redirect)
1. User hits \`https://short.ly/abcd12\`.
2. Edge service checks **Redis**: \`GET abcd12\`.
3. On cache hit → return HTTP 301/302 redirect immediately.
4. On miss → query DB, populate cache, then redirect.

### Write Path (Shorten)
1. Client sends long URL to \`POST /shorten\`.
2. Service normalizes URL (protocol, trimming).
3. Inserts row, encodes id, returns short code.

> For analytics (per-click logs, geo, device), send events asynchronously to a **Kafka-like queue** or analytics DB and keep the redirect path hot and slim.`,
        estimatedHours: 4,
        subtopics: [
          {
            id: "sd-3-1",
            title: "Caching Strategy & Hot Keys",
            desc: "Using Redis and CDN to serve popular links at low latency.",
            theory: `## Caching in a URL Shortener

\`\`\`animation
url-cache
\`\`\`

**What to cache**
- Mapping: \`short_code → long_url\`.
- Frequently accessed analytics (e.g., last N destinations for a user).

**Where to cache**
- CDN/edge (for static redirects or precomputed responses).
- Redis cluster close to application servers.

### Hot Key Problem
- A viral link may dominate traffic (e.g., 30–40% of all requests).
- That key may overflow a single Redis node’s CPU/network.

**Mitigations**
- Use consistent hashing or key-tagging across Redis shards.
- Introduce tiny, per-instance in-memory LRU caches for top N keys.
- Employ request coalescing (first miss loads from DB, others wait).`,
            estimatedHours: 2,
          }
        ]
      },
      {
        id: "sd-4",
        title: "Load Balancing & Reverse Proxies",
        desc: "Designing entry points using L4/L7 load balancers, reverse proxies, and health checks.",
        theory: `# Load Balancing & Reverse Proxies

High-traffic systems distribute load **across many instances** so that no single server becomes a bottleneck.

\`\`\`mermaid
graph LR
    C1[Client 1] --> LB[Load Balancer]
    C2[Client 2] --> LB
    C3[Client 3] --> LB
    LB --> S1[App Server 1]
    LB --> S2[App Server 2]
    LB --> S3[App Server 3]
\`\`\`

## Types of Load Balancers

- **L4 (Transport-level)** — uses IP + port; oblivious to HTTP/HTTPS specifics.
- **L7 (Application-level)** — understands HTTP headers, cookies, paths; can route \`/api\` and \`/static\` differently.

### Common Algorithms
- **Round Robin** — each request goes to the next server in a cycle.
- **Least Connections** — favor the server with the fewest active connections.
- **IP Hash** — same client IP tends to hit the same server (good for sticky sessions).

### Health Checks & Circuit Breaking
- Periodic pings (\`/healthz\`) to remove unhealthy instances from pool.
- Circuit breakers to **stop** sending traffic to flappy downstream services.`,
        estimatedHours: 3,
      },
      {
        id: "sd-5",
        title: "Database Sharding & Partitioning",
        desc: "Splitting data across shards, choosing keys, and avoiding hotspots.",
        theory: `# Sharding & Partitioning

When a single database instance cannot handle your throughput or data volume, you **partition** (shard) data across multiple machines.

\`\`\`mermaid
graph TD
    APP[Application Layer] --> SHARDER[Sharding Logic]
    SHARDER --> S1[Shard 1]
    SHARDER --> S2[Shard 2]
    SHARDER --> S3[Shard 3]
\`\`\`

## Choosing a Shard Key

**Good shards:**
- Evenly distribute traffic and storage.
- Are stable over time.

Common strategies:
- **Hash-based**: \`hash(user_id) % N\` — good distribution, but bad for range queries.
- **Range-based**: \`created_at\` or numeric ID ranges — good for range queries, but can create hot shards.
- **Directory-based**: lookup table that maps a key to a shard id — flexible but adds one more hop.

> In interviews, explicitly mention the trade-off: hashing helps with “even distribution”, but range scans require scatter-gather queries across shards.`,
        estimatedHours: 3,
      },
      {
        id: "sd-6",
        title: "Putting It Together: High-Level System Design Template",
        desc: "A reusable storytelling structure you can apply to any system design question.",
        theory: `# Final Blueprint: Answering Any System Design Question

Use this **repeatable template** as your mental “script” during interviews:

1. **Clarify** — restate problem, confirm functional & non-functional requirements.
2. **Estimate scale** — QPS, data size, R/W ratio.
3. **Define APIs and main entities** — how clients interact with the system.
4. **Propose a high-level architecture** — draw boxes & arrows, call out major components.
5. **Deep dive into 2–3 focus areas** — e.g., storage, caching, messaging, consistency.
6. **Discuss bottlenecks & evolution** — what breaks first and how you’d fix it.

\`\`\`mermaid
graph TD
    A[Clarify Requirements] --> B[Estimate Scale]
    B --> C[Define APIs & Data Model]
    C --> D[High-Level Architecture]
    D --> E[Deep Dive: Storage / Caching / Queues]
    E --> F[Discuss Bottlenecks, Failures, Trade-offs]
\`\`\`

> Practice 4–5 canonical systems (URL shortener, news feed, chat app, ride hailing, file storage), and you’ll see the **same building blocks** over and over again.`,
        estimatedHours: 2,
      }
    ]
  },
  // We map variations to the main detailed one for this demo
  'fullstack': { /* Fallback handled in code */ } as any,
  '1': { /* Mock generic node handling */ } as any,
}
