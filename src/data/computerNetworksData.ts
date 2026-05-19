import { SubtopicData } from './roadmapData';

export const computerNetworksData: SubtopicData = {
  title: "Mastering Computer Networks",
  description: "A complete deep-dive from physical signals to application-layer protocols — everything a placement-ready engineer must know.",
  steps: [
    {
      id: "cn-1",
      title: "Network Models & Architecture",
      desc: "OSI 7-Layer Model, TCP/IP Model, and how data flows through the stack.",
      theory: `## Network Reference Models

\`\`\`animation
osi-model
\`\`\`

Before understanding any protocol, you must understand **how** network communication is layered. Two reference models dominate:

### 1. OSI Model (Open Systems Interconnection)
The OSI model is a **conceptual framework** created by the ISO that standardises network communication into **7 layers**. Each layer has a specific responsibility and communicates only with the layer directly above and below it.

| Layer | Name | PDU | Key Protocols | What It Does |
|-------|------|-----|---------------|-------------|
| 7 | **Application** | Data | HTTP, FTP, DNS, SMTP | End-user services & APIs |
| 6 | **Presentation** | Data | SSL/TLS, JPEG, ASCII | Encryption, compression, format translation |
| 5 | **Session** | Data | NetBIOS, RPC | Session establishment, maintenance, teardown |
| 4 | **Transport** | Segment / Datagram | TCP, UDP | Reliable/unreliable delivery, flow control |
| 3 | **Network** | Packet | IP, ICMP, ARP | Logical addressing & routing |
| 2 | **Data Link** | Frame | Ethernet, Wi-Fi (802.11), PPP | Physical addressing (MAC), error detection |
| 1 | **Physical** | Bits | Cables, Fiber, Radio waves | Actual signal transmission |

> **Interview Tip:** Remember the mnemonic — **"All People Seem To Need Data Processing"** (top to bottom) or **"Please Do Not Throw Sausage Pizza Away"** (bottom to top).

### 2. TCP/IP Model (Internet Model)
The **real-world** implementation that powers the internet uses only **4 layers**:

| TCP/IP Layer | Equivalent OSI Layers | Protocols |
|-------------|----------------------|-----------|
| Application | Application + Presentation + Session | HTTP, DNS, FTP, SSH |
| Transport | Transport | TCP, UDP |
| Internet | Network | IP, ICMP, ARP |
| Network Access | Data Link + Physical | Ethernet, Wi-Fi |

### Data Encapsulation
When data travels **down** the stack, each layer wraps it with its own header (and sometimes trailer). This process is called **encapsulation**:

\`\`\`mermaid
graph LR
    A["Application Data"] -->|"+TCP Header"| B["Segment"]
    B -->|"+IP Header"| C["Packet"]
    C -->|"+Frame Header/Trailer"| D["Frame"]
    D -->|"Converted to"| E["Bits on Wire"]
\`\`\`

At the receiving end, each layer strips its respective header — this is **de-encapsulation**.`,
      estimatedHours: 4,
      subtopics: [
        {
          id: "cn-1-1",
          title: "Data Encapsulation & PDUs",
          desc: "How data transforms as it moves through each network layer.",
          theory: `### Deep Dive: Encapsulation Process

\`\`\`animation
packet-journey
\`\`\`

At each layer, the data unit gets a new name:

- **Application Layer** → **Data** (the raw payload — HTML, JSON, file bytes)
- **Transport Layer** → **Segment** (TCP) or **Datagram** (UDP) — adds source/destination port numbers
- **Network Layer** → **Packet** — adds source/destination IP addresses
- **Data Link Layer** → **Frame** — adds source/destination MAC addresses + error-checking CRC trailer
- **Physical Layer** → **Bits** — electrical signals, light pulses, or radio waves

#### Why Layering Matters
Each layer is **independent**. You can swap Ethernet for Wi-Fi (Layer 2) without changing anything about HTTP (Layer 7). This is the power of abstraction.

#### PDU Flow Example

\`\`\`mermaid
sequenceDiagram
    participant App as Application
    participant TCP as Transport (TCP)
    participant IP as Network (IP)
    participant ETH as Data Link (Ethernet)
    participant Wire as Physical
    
    App->>TCP: HTTP GET /index.html
    TCP->>IP: Segment (SrcPort:54321, DstPort:80)
    IP->>ETH: Packet (SrcIP:10.0.0.1, DstIP:93.184.216.34)
    ETH->>Wire: Frame (SrcMAC:AA:BB, DstMAC:CC:DD) + CRC
    Wire->>Wire: Electrical signals on copper / light on fiber
\`\`\`

> **Key Concept:** The Transport layer provides **end-to-end** delivery (process to process), while the Network layer provides **host-to-host** delivery (machine to machine).`,
          estimatedHours: 2,
        },
        {
          id: "cn-1-2",
          title: "Comparing OSI & TCP/IP",
          desc: "Practical differences and when to use which model.",
          theory: `### OSI vs TCP/IP — A Practical Comparison

| Feature | OSI Model | TCP/IP Model |
|---------|-----------|-------------|
| **Layers** | 7 | 4 |
| **Developed by** | ISO (International Standards Org) | DARPA / DoD |
| **Nature** | Theoretical / Reference model | Practical / Implementation model |
| **Session & Presentation** | Separate layers | Merged into Application |
| **Usage** | Teaching & troubleshooting | Actual internet protocol suite |
| **Protocol Dependency** | Protocol-independent | Protocol-dependent |

#### When Interviewers Ask About OSI…

Most interviewers use the OSI model as a **troubleshooting framework**. They want to see you systematically debug issues layer by layer:

1. **Layer 1 (Physical):** Is the cable plugged in? Is Wi-Fi connected?
2. **Layer 2 (Data Link):** Can we see the switch? Are MAC addresses resolving?
3. **Layer 3 (Network):** Can we ping the gateway? Is the IP correct?
4. **Layer 4 (Transport):** Is the port open? Is the firewall blocking TCP connections?
5. **Layer 7 (Application):** Is the service running? Is DNS resolving?

\`\`\`mermaid
graph TD
    A["Cannot access website"] --> B{"Can you ping the gateway?"}
    B -->|No| C["Layer 1-2: Check cable/WiFi"]
    B -->|Yes| D{"Can you ping the server IP?"}
    D -->|No| E["Layer 3: Routing issue"]
    D -->|Yes| F{"Can you telnet to port 80?"}
    F -->|No| G["Layer 4: Firewall/Port blocked"]
    F -->|Yes| H["Layer 7: App/DNS issue"]
\`\`\`

This systematic approach is exactly what network engineers use in production environments.`,
          estimatedHours: 1,
        }
      ]
    },
    {
      id: "cn-2",
      title: "Physical & Data Link Layer",
      desc: "Network topologies, Ethernet, MAC addressing, switching, and VLANs.",
      theory: `## The Foundation: Physical Connectivity

Before any data can travel, there must be a **physical medium** connecting devices and a **data link protocol** to manage access to that medium.

### Network Topologies

\`\`\`mermaid
graph TD
    subgraph "Bus Topology"
        B1["PC1"] --- BUS["Shared Cable"]
        B2["PC2"] --- BUS
        B3["PC3"] --- BUS
    end
    
    subgraph "Star Topology"
        S1["PC1"] --- SW["Switch/Hub"]
        S2["PC2"] --- SW
        S3["PC3"] --- SW
    end
    
    subgraph "Ring Topology"
        R1["PC1"] --- R2["PC2"]
        R2 --- R3["PC3"]
        R3 --- R1
    end
\`\`\`

| Topology | Pros | Cons | Used In |
|----------|------|------|---------|
| **Bus** | Simple, cheap | Single point of failure (the bus) | Legacy Ethernet |
| **Star** | Easy to manage, fault-tolerant | Switch failure kills entire network | Modern LANs |
| **Ring** | Equal access, no collisions | One break stops everything | Token Ring, FDDI |
| **Mesh** | Extremely redundant | Expensive, complex | WANs, data centers |

### MAC Addresses
Every network interface card (NIC) has a globally unique **48-bit MAC address** burned into it by the manufacturer:

\`\`\`
AA:BB:CC:DD:EE:FF
|-------|  |-------|
 OUI       Device ID
(Vendor)
\`\`\`

- The first 3 bytes (**OUI** — Organizationally Unique Identifier) identify the manufacturer (e.g., Intel, Broadcom).
- The last 3 bytes are the unique device identifier.
- **MAC addresses are Layer 2** — they only matter within a local network segment.`,
      estimatedHours: 5,
      subtopics: [
        {
          id: "cn-2-1",
          title: "Ethernet & Switching",
          desc: "How Ethernet frames work and how switches forward them.",
          theory: `### Ethernet: The King of LANs

Ethernet (IEEE 802.3) is the most widely used LAN technology. It defines how data is formatted into **frames** and how devices share the physical medium.

#### Ethernet Frame Structure

\`\`\`
┌──────────┬──────────┬──────────┬──────┬─────────────┬─────┐
│ Preamble │ Dest MAC │ Src MAC  │ Type │   Payload   │ CRC │
│ (8 bytes)│ (6 bytes)│ (6 bytes)│(2 B) │(46-1500 B)  │(4 B)│
└──────────┴──────────┴──────────┴──────┴─────────────┴─────┘
\`\`\`

- **Preamble**: Synchronisation pattern (alternating 1s and 0s)
- **Dest/Src MAC**: Where the frame is going/coming from
- **Type (EtherType)**: Identifies the upper-layer protocol (e.g., 0x0800 = IPv4, 0x86DD = IPv6)
- **Payload**: The actual data (the IP packet is encapsulated here)
- **CRC (Cyclic Redundancy Check)**: Error detection — receiver recalculates and compares

#### How a Switch Works

A **switch** operates at **Layer 2** and uses a **MAC Address Table** to make forwarding decisions:

\`\`\`mermaid
sequenceDiagram
    participant PC_A as PC-A (MAC: AA:AA)
    participant Switch as Switch
    participant PC_B as PC-B (MAC: BB:BB)
    participant PC_C as PC-C (MAC: CC:CC)
    
    Note over Switch: MAC Table: Empty
    PC_A->>Switch: Frame to BB:BB (Port 1)
    Note over Switch: Learns AA:AA → Port 1
    Note over Switch: BB:BB unknown → FLOOD to all ports
    Switch->>PC_B: Frame (Port 2) ✓
    Switch->>PC_C: Frame (Port 3) ✗ Discarded
    PC_B->>Switch: Reply to AA:AA (Port 2)
    Note over Switch: Learns BB:BB → Port 2
    Note over Switch: AA:AA known → Forward to Port 1 only
    Switch->>PC_A: Frame (Port 1) ✓
\`\`\`

**Key Behaviors:**
1. **Learning**: Records source MAC + incoming port in MAC table
2. **Flooding**: If destination MAC is unknown, sends frame out ALL ports except the source
3. **Forwarding**: If destination MAC is known, sends frame out ONLY the correct port
4. **Filtering**: Never sends a frame back out the port it came from`,
          estimatedHours: 3,
        },
        {
          id: "cn-2-2",
          title: "VLANs & ARP",
          desc: "Virtual LANs for network segmentation and Address Resolution Protocol.",
          theory: `### VLANs — Virtual LANs

A VLAN (Virtual LAN) lets you logically segment a single physical switch into multiple **broadcast domains**. Devices in different VLANs cannot communicate without a **Layer 3 router**.

\`\`\`mermaid
graph LR
    subgraph "VLAN 10 - Engineering"
        E1[PC-1] 
        E2[PC-2]
    end
    subgraph "VLAN 20 - HR"
        H1[PC-3]
        H2[PC-4]
    end
    E1 --- SW[Switch]
    E2 --- SW
    H1 --- SW
    H2 --- SW
    SW ---|Trunk Port| R[Router]
\`\`\`

**Benefits:**
- **Security**: HR traffic stays isolated from Engineering
- **Performance**: Broadcast storms are contained within each VLAN
- **Flexibility**: Move users between VLANs without rewiring

**Trunk Ports** carry traffic from multiple VLANs using **802.1Q tagging** — a 4-byte VLAN tag inserted into the Ethernet frame.

---

### ARP — Address Resolution Protocol

ARP bridges **Layer 3 (IP)** and **Layer 2 (MAC)**. When a device knows the destination IP but not the MAC address, it uses ARP:

\`\`\`mermaid
sequenceDiagram
    participant A as PC-A (IP: 10.0.0.1)
    participant Broadcast as LAN Broadcast
    participant B as PC-B (IP: 10.0.0.2)
    
    A->>Broadcast: ARP Request: "Who has 10.0.0.2? Tell 10.0.0.1"
    Note over Broadcast: Broadcast to ALL devices on LAN
    B->>A: ARP Reply: "10.0.0.2 is at MAC BB:BB:BB:BB:BB:BB"
    Note over A: Caches the ARP entry for future use
\`\`\`

#### ARP Cache Poisoning (Security Threat)
An attacker can send **fake ARP replies** claiming to be the default gateway. All traffic from the victim then routes through the attacker — this is a **Man-in-the-Middle (MITM)** attack. Mitigation: **Dynamic ARP Inspection (DAI)** on managed switches.`,
          estimatedHours: 2,
        }
      ]
    },
    {
      id: "cn-3",
      title: "Network Layer (IP & Routing)",
      desc: "IPv4, IPv6, subnetting, CIDR, and routing protocols (RIP, OSPF, BGP).",
      theory: `## The Network Layer — Addressing & Routing

\`\`\`animation
subnetting
\`\`\`

The Network Layer is where **logical addressing** (IP) and **routing** decisions happen. This is the layer that enables communication across different networks (inter-networking → the "Internet").

### IPv4 Addressing

An IPv4 address is a **32-bit** number, usually written in dotted-decimal notation:

\`\`\`
192.168.1.100
= 11000000.10101000.00000001.01100100
\`\`\`

Each IPv4 address consists of two parts:
- **Network portion**: Identifies the network (like a street name)
- **Host portion**: Identifies the specific device (like a house number)

The **Subnet Mask** determines where the network part ends and the host part begins:
- \`255.255.255.0\` → First 24 bits are network, last 8 bits are host → **254 usable hosts**
- \`255.255.0.0\` → First 16 bits are network, last 16 bits are host → **65,534 usable hosts**

### IPv4 Address Classes (Legacy)

| Class | Range | Default Mask | Networks | Hosts/Network |
|-------|-------|-------------|----------|---------------|
| A | 1.0.0.0 – 126.255.255.255 | /8 | 128 | ~16 million |
| B | 128.0.0.0 – 191.255.255.255 | /16 | 16,384 | ~65,000 |
| C | 192.0.0.0 – 223.255.255.255 | /24 | ~2 million | 254 |
| D | 224.0.0.0 – 239.255.255.255 | — | Multicast | — |
| E | 240.0.0.0 – 255.255.255.255 | — | Reserved | — |

### Private IP Ranges (RFC 1918)
These are NOT routable on the public internet:
- \`10.0.0.0/8\` — Large enterprises
- \`172.16.0.0/12\` — Medium networks  
- \`192.168.0.0/16\` — Home/small office networks`,
      estimatedHours: 8,
      subtopics: [
        {
          id: "cn-3-1",
          title: "Subnetting & CIDR",
          desc: "Dividing networks and classless addressing — a must for interviews.",
          theory: `### Subnetting — The Most Asked Interview Topic

**Subnetting** is the process of dividing a large network into smaller, more manageable sub-networks.

#### Why Subnet?
1. **Reduce broadcast domains** — fewer devices = less broadcast noise
2. **Improve security** — isolate sensitive departments
3. **Efficient IP usage** — don't waste addresses

#### CIDR Notation
**CIDR (Classless Inter-Domain Routing)** replaces the old class system. The \`/n\` suffix tells you how many bits are used for the network:

\`\`\`
192.168.1.0/26
→ 26 bits for network, 6 bits for hosts
→ 2^6 = 64 total addresses
→ 64 - 2 = 62 usable hosts (subtract network & broadcast)
\`\`\`

#### Subnetting Cheat Sheet

| CIDR | Subnet Mask | Total IPs | Usable Hosts | Networks from /24 |
|------|------------|-----------|-------------|-------------------|
| /24 | 255.255.255.0 | 256 | 254 | 1 |
| /25 | 255.255.255.128 | 128 | 126 | 2 |
| /26 | 255.255.255.192 | 64 | 62 | 4 |
| /27 | 255.255.255.224 | 32 | 30 | 8 |
| /28 | 255.255.255.240 | 16 | 14 | 16 |
| /29 | 255.255.255.248 | 8 | 6 | 32 |
| /30 | 255.255.255.252 | 4 | 2 | 64 |

#### Worked Example
**Problem:** Given \`200.10.5.0/24\`, create **4 subnets**.

**Step 1:** 4 subnets → need 2 extra bits (2² = 4) → new mask = /26  
**Step 2:** Block size = 256 - 192 = 64

| Subnet | Network Address | First Host | Last Host | Broadcast |
|--------|----------------|-----------|----------|-----------|
| 1 | 200.10.5.0 | 200.10.5.1 | 200.10.5.62 | 200.10.5.63 |
| 2 | 200.10.5.64 | 200.10.5.65 | 200.10.5.126 | 200.10.5.127 |
| 3 | 200.10.5.128 | 200.10.5.129 | 200.10.5.190 | 200.10.5.191 |
| 4 | 200.10.5.192 | 200.10.5.193 | 200.10.5.254 | 200.10.5.255 |

> **Golden Rule:** Number of usable hosts = **2ⁿ - 2** (subtract network address and broadcast address).`,
          estimatedHours: 4,
        },
        {
          id: "cn-3-2",
          title: "Routing Protocols",
          desc: "Static routing, RIP, OSPF, BGP — how packets find their way.",
          theory: `### How Routers Find the Best Path

A **router** operates at Layer 3 and forwards packets between different networks using a **routing table**.

#### Static vs Dynamic Routing

| Feature | Static Routing | Dynamic Routing |
|---------|---------------|----------------|
| Configuration | Manual | Automatic |
| Scalability | Poor | Excellent |
| Overhead | None | Some CPU/bandwidth |
| Use case | Small networks, default routes | Enterprise, Internet |

#### Interior Gateway Protocols (IGP)

**RIP (Routing Information Protocol)**
- Uses **hop count** as metric (max 15 hops)
- Sends full routing table every 30 seconds
- Simple but slow to converge — **not used in modern networks**

**OSPF (Open Shortest Path First)**
- Uses **cost** (based on bandwidth) as metric
- Uses **Dijkstra's SPF algorithm** to find shortest paths
- Only sends updates when topology changes (efficient!)
- Divides network into **Areas** for scalability

\`\`\`mermaid
graph TD
    subgraph "Area 0 (Backbone)"
        R1[Router 1<br/>ABR]
        R2[Router 2<br/>ABR]
        R1 ---|Cost: 10| R2
    end
    subgraph "Area 1"
        R3[Router 3]
        R4[Router 4]
        R3 ---|Cost: 5| R4
    end
    subgraph "Area 2"
        R5[Router 5]
        R6[Router 6]
        R5 ---|Cost: 1| R6
    end
    R1 ---|Cost: 10| R3
    R2 ---|Cost: 10| R5
\`\`\`

#### Exterior Gateway Protocol: BGP

**BGP (Border Gateway Protocol)** is the protocol that runs the **entire internet**. It connects **Autonomous Systems (AS)** — large networks like ISPs, cloud providers, universities.

- Uses **path vector** routing (tracks the full AS path)
- Makes routing decisions based on **policies** (business agreements), not just shortest path
- BGP is why your Netflix traffic goes through your ISP and not a competitor's network

\`\`\`mermaid
graph LR
    AS1["AS 64500<br/>(Your ISP)"] ---|eBGP| AS2["AS 64501<br/>(Google)"]
    AS1 ---|eBGP| AS3["AS 64502<br/>(AWS)"]
    AS2 ---|eBGP| AS3
    AS1 ---|eBGP| AS4["AS 64503<br/>(Transit Provider)"]
    AS4 ---|eBGP| AS2
\`\`\`

> **Fun fact:** There are only ~70,000 Autonomous Systems on the internet, and BGP connects them all. When a BGP misconfiguration happens (like the Facebook outage in October 2021), it can take down entire services globally.`,
          estimatedHours: 4,
        }
      ]
    },
    {
      id: "cn-4",
      title: "Transport Layer (TCP & UDP)",
      desc: "Reliable vs unreliable delivery, three-way handshake, flow control, and congestion control.",
      theory: `## Transport Layer — The Reliability Engine

\`\`\`animation
tcp-handshake
\`\`\`

The Transport Layer provides **end-to-end communication** between processes running on different hosts. It uses **port numbers** (0–65535) to multiplex connections.

### TCP vs UDP — The Core Decision

| Feature | TCP | UDP |
|---------|-----|-----|
| **Full name** | Transmission Control Protocol | User Datagram Protocol |
| **Connection** | Connection-oriented (3-way handshake) | Connectionless |
| **Reliability** | Guaranteed delivery, ordering, retransmission | Best-effort, no guarantees |
| **Flow Control** | Yes (Sliding Window) | No |
| **Congestion Control** | Yes (Slow Start, AIMD) | No |
| **Header Size** | 20 bytes (minimum) | 8 bytes |
| **Speed** | Slower (overhead) | Faster (minimal overhead) |
| **Use Cases** | HTTP, Email, File Transfer, SSH | DNS queries, Video streaming, Gaming, VoIP |

> **When to use TCP vs UDP?**
> - Use **TCP** when you need every byte to arrive correctly and in order (web pages, file downloads, APIs).
> - Use **UDP** when speed matters more than perfection (live video, online gaming — a lost frame just shows a brief glitch).

### Well-Known Port Numbers

| Port | Protocol | Service |
|------|---------|---------|
| 20, 21 | TCP | FTP (Data, Control) |
| 22 | TCP | SSH |
| 23 | TCP | Telnet |
| 25 | TCP | SMTP (Email sending) |
| 53 | TCP/UDP | DNS |
| 67, 68 | UDP | DHCP |
| 80 | TCP | HTTP |
| 110 | TCP | POP3 |
| 143 | TCP | IMAP |
| 443 | TCP | HTTPS |
| 3306 | TCP | MySQL |
| 5432 | TCP | PostgreSQL |
| 27017 | TCP | MongoDB |`,
      estimatedHours: 8,
      subtopics: [
        {
          id: "cn-4-1",
          title: "TCP Three-Way Handshake & Teardown",
          desc: "SYN, SYN-ACK, ACK — establishing and closing connections.",
          theory: `### The TCP Three-Way Handshake

Every TCP connection begins with a **three-way handshake**. This establishes a reliable, bi-directional channel.

\`\`\`mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    
    Note over S: LISTEN state (port 80 open)
    C->>S: SYN (seq=100)
    Note over C: SYN_SENT state
    S->>C: SYN-ACK (seq=300, ack=101)
    Note over S: SYN_RECEIVED state
    C->>S: ACK (seq=101, ack=301)
    Note over C,S: ESTABLISHED — Data transfer begins!
    
    Note over C,S: ... data exchange ...
    
    C->>S: FIN (seq=500)
    Note over C: FIN_WAIT_1
    S->>C: ACK (ack=501)
    Note over C: FIN_WAIT_2
    S->>C: FIN (seq=700)
    Note over S: LAST_ACK
    C->>S: ACK (ack=701)
    Note over C: TIME_WAIT (2×MSL)
    Note over S: CLOSED
    Note over C: CLOSED (after timeout)
\`\`\`

#### Handshake Breakdown

1. **SYN (Synchronize):** Client says "I want to connect" and picks a random initial sequence number (ISN = 100).
2. **SYN-ACK:** Server acknowledges (ack = client's ISN + 1 = 101), and sends its own ISN (300).
3. **ACK:** Client acknowledges the server's ISN (ack = 301). Connection is now **ESTABLISHED**.

#### Connection Teardown (4-Way)
Either side can initiate teardown with a **FIN** flag. The side that sends FIN first enters a **TIME_WAIT** state for 2×MSL (Maximum Segment Lifetime, typically 60 seconds) to handle any delayed packets.

#### SYN Flood Attack
An attacker sends thousands of SYN packets with **spoofed source IPs**. The server allocates resources for each half-open connection, eventually exhausting memory → **Denial of Service (DoS)**. Mitigation: **SYN Cookies** — the server encodes connection state in the ISN so it doesn't need to store anything until the handshake completes.`,
          estimatedHours: 3,
        },
        {
          id: "cn-4-2",
          title: "Flow & Congestion Control",
          desc: "Sliding window, slow start, AIMD — how TCP manages data flow.",
          theory: `### TCP Flow Control: Sliding Window

Flow control prevents a **fast sender** from overwhelming a **slow receiver**. TCP uses a **sliding window** mechanism.

The receiver advertises a **Window Size** (rwnd) in every ACK, telling the sender: "I can accept this many more bytes before my buffer overflows."

\`\`\`mermaid
graph LR
    subgraph "Sender's View of Byte Stream"
        A["Sent & ACKed ✓"] 
        B["Sent, waiting ACK ⏳"]
        C["Can send (within window) 📤"]
        D["Cannot send yet 🔒"]
    end
    A --> B --> C --> D
\`\`\`

**Window Sliding:**
1. Sender transmits bytes within the window
2. As ACKs arrive, the window **slides forward**
3. If window size = 0, sender **stops** (zero window probe mechanism)

---

### TCP Congestion Control

Congestion control prevents the sender from overwhelming the **network** (routers, links). TCP maintains a **Congestion Window (cwnd)** that limits how much data it can have in-flight.

#### Phase 1: Slow Start
- Start with cwnd = 1 MSS (Maximum Segment Size)
- **Double cwnd** every RTT (Round Trip Time) — exponential growth
- Continue until hitting **ssthresh** (slow start threshold)

#### Phase 2: Congestion Avoidance (AIMD)
- Once cwnd ≥ ssthresh, switch to **Additive Increase**
- Increase cwnd by 1 MSS per RTT — linear growth
- On packet loss (timeout): **Multiplicative Decrease** — set ssthresh = cwnd/2, reset cwnd = 1

#### Phase 3: Fast Recovery (TCP Reno)
- On 3 duplicate ACKs (mild congestion): ssthresh = cwnd/2, cwnd = ssthresh + 3
- Retransmit lost segment immediately (**Fast Retransmit**)
- Avoids going all the way back to slow start

\`\`\`mermaid
graph LR
    A["Slow Start<br/>(Exponential)"] -->|cwnd >= ssthresh| B["Congestion Avoidance<br/>(Linear AIMD)"]
    B -->|Timeout| C["Reset cwnd=1<br/>ssthresh=cwnd/2"]
    C --> A
    B -->|3 Dup ACKs| D["Fast Recovery<br/>cwnd=ssthresh+3"]
    D --> B
\`\`\`

> **Interview Tip:** Draw the TCP congestion window graph showing exponential growth (slow start), linear growth (congestion avoidance), and the sawtooth pattern from multiplicative decrease. This is one of the most commonly asked diagrams.`,
          estimatedHours: 3,
        },
        {
          id: "cn-4-3",
          title: "UDP & Real-Time Protocols",
          desc: "When unreliable delivery is actually the right choice.",
          theory: `### UDP — Lean and Fast

UDP (User Datagram Protocol) provides a **minimal transport service**. No handshakes, no acknowledgments, no ordering guarantees.

#### UDP Header (Only 8 bytes!)

\`\`\`
┌──────────────┬──────────────┐
│ Source Port   │ Dest Port    │
│ (16 bits)     │ (16 bits)    │
├──────────────┼──────────────┤
│ Length        │ Checksum     │
│ (16 bits)     │ (16 bits)    │
└──────────────┴──────────────┘
\`\`\`

Compare this to TCP's minimum 20-byte header. UDP's simplicity is its superpower.

#### Real-World UDP Applications

**1. DNS (Port 53)**
DNS queries are tiny (usually < 512 bytes) and need to be fast. Losing one query? Just retry. No need for a full TCP handshake for a single question.

**2. Video Streaming & VoIP**
- In a Zoom call, if frame #1042 is lost, retransmitting it 200ms later is **useless** — the moment has passed
- Applications build their own lightweight reliability on top of UDP using **RTP (Real-Time Transport Protocol)**

**3. Online Gaming**
- Player position updates are sent 30-60 times per second
- A lost update is immediately superseded by the next one
- TCP's retransmission would add unacceptable latency

**4. DHCP (Dynamic Host Configuration Protocol)**
- A device joining a network doesn't have an IP yet
- It broadcasts a DHCP Discover using UDP — can't use TCP because there's no IP to establish a connection!

\`\`\`mermaid
sequenceDiagram
    participant Client as New Device
    participant Server as DHCP Server
    
    Client->>Server: DHCP Discover (Broadcast)
    Note over Client: "I need an IP address!"
    Server->>Client: DHCP Offer (10.0.0.50)
    Note over Server: "Here, you can use this one"
    Client->>Server: DHCP Request (10.0.0.50)
    Note over Client: "Yes, I'll take that one"
    Server->>Client: DHCP ACK
    Note over Server: "It's yours for 24 hours"
\`\`\`

> **Remember DORA:** Discover → Offer → Request → Acknowledge`,
          estimatedHours: 2,
        }
      ]
    },
    {
      id: "cn-5",
      title: "Application Layer Protocols",
      desc: "HTTP/HTTPS, DNS deep dive, TLS/SSL, WebSockets, and email protocols.",
      theory: `## Application Layer — Where Users Meet the Network

The Application Layer is where network communication becomes meaningful to end users. Every time you browse a website, send an email, or stream a video, you're using application-layer protocols.

### The HTTP Protocol

\`\`\`animation
http-flow
\`\`\`

HTTP (Hypertext Transfer Protocol) is the backbone of the World Wide Web. It's a **request-response** protocol that operates on top of TCP (port 80 for HTTP, port 443 for HTTPS).

#### HTTP Message Structure

**Request:**
\`\`\`
GET /api/users HTTP/1.1
Host: example.com
Accept: application/json
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9...
\`\`\`

**Response:**
\`\`\`
HTTP/1.1 200 OK
Content-Type: application/json
Content-Length: 128

{"users": [{"id": 1, "name": "Alice"}]}
\`\`\`

### HTTP Versions Evolution

| Version | Year | Key Features |
|---------|------|-------------|
| HTTP/1.0 | 1996 | One request per TCP connection |
| HTTP/1.1 | 1997 | Keep-alive connections, pipelining, chunked transfer |
| HTTP/2 | 2015 | Binary framing, multiplexing, header compression, server push |
| HTTP/3 | 2022 | Built on QUIC (UDP), eliminates head-of-line blocking |

\`\`\`mermaid
graph LR
    subgraph "HTTP/1.1"
        A1["Request 1"] --> A2["Response 1"]
        A2 --> A3["Request 2"]
        A3 --> A4["Response 2"]
    end
    subgraph "HTTP/2 Multiplexing"
        B1["Request 1 + Request 2"] --> B2["Response 1 + Response 2"]
    end
    subgraph "HTTP/3 (QUIC/UDP)"
        C1["Stream 1 + Stream 2"] --> C2["Independent streams, no HOL blocking"]
    end
\`\`\``,
      estimatedHours: 8,
      subtopics: [
        {
          id: "cn-5-1",
          title: "DNS Deep Dive",
          desc: "Recursive vs iterative queries, DNS caching, record types.",
          theory: `### DNS — The Internet's Phone Book

\`\`\`animation
dns
\`\`\`

DNS (Domain Name System) translates human-readable domain names into IP addresses. It is a **distributed, hierarchical** database.

#### DNS Hierarchy

\`\`\`mermaid
graph TD
    ROOT["Root DNS Servers<br/>(13 clusters worldwide)"] --> TLD[".com  .org  .net  .io<br/>TLD Servers"]
    TLD --> AUTH["example.com<br/>Authoritative Server"]
    AUTH --> IP["93.184.216.34"]
\`\`\`

#### Recursive vs Iterative Queries

**Recursive Query:** Your device asks the ISP's resolver → the resolver does ALL the work (contacts root, TLD, authoritative servers) and returns the final answer.

**Iterative Query:** The resolver asks root → root says "ask .com TLD" → resolver asks TLD → TLD says "ask authoritative" → resolver asks authoritative → gets IP.

#### DNS Record Types

| Record | Purpose | Example |
|--------|---------|---------|
| **A** | Maps name → IPv4 | \`example.com → 93.184.216.34\` |
| **AAAA** | Maps name → IPv6 | \`example.com → 2606:2800:220:1::248\` |
| **CNAME** | Alias to another domain | \`www.example.com → example.com\` |
| **MX** | Mail server for domain | \`example.com → mail.example.com (priority 10)\` |
| **NS** | Name servers for domain | \`example.com → ns1.dns.com\` |
| **TXT** | Arbitrary text (SPF, DKIM) | \`v=spf1 include:_spf.google.com ~all\` |
| **SOA** | Zone authority info | Start of Authority record |
| **PTR** | Reverse DNS (IP → name) | \`34.216.184.93 → example.com\` |

#### DNS Caching & TTL
Every DNS response includes a **TTL (Time To Live)** value in seconds. Once cached, the resolver won't query upstream again until TTL expires. Low TTL (300s) = frequent updates but more DNS traffic. High TTL (86400s) = less traffic but slower propagation of changes.

> **Security:** DNS queries are traditionally **unencrypted**, making them visible to ISPs. Modern solutions include **DNS over HTTPS (DoH)** and **DNS over TLS (DoT)**.`,
          estimatedHours: 3,
        },
        {
          id: "cn-5-2",
          title: "TLS/SSL & HTTPS",
          desc: "How encryption secures web communication — certificates, keys, and handshakes.",
          theory: `### TLS — Securing the Web

TLS (Transport Layer Security) is the protocol that turns HTTP into HTTPS. It provides **confidentiality**, **integrity**, and **authentication**.

#### The TLS 1.3 Handshake (Simplified)

\`\`\`mermaid
sequenceDiagram
    participant C as Browser (Client)
    participant S as Server (example.com)
    
    C->>S: ClientHello (supported ciphers, random, key share)
    Note over C: "Here are the encryption methods I support"
    S->>C: ServerHello (chosen cipher, random, key share)
    Note over S: "I've chosen AES-256-GCM, here's my cert"
    S->>C: Certificate + Certificate Verify
    Note over C: Verifies certificate chain (CA → Intermediate → Server)
    Note over C: Computes shared secret from key exchange
    S->>C: Finished (encrypted)
    C->>S: Finished (encrypted)
    Note over C,S: 🔒 All further data is encrypted with AES-256
\`\`\`

#### Key Concepts

**1. Symmetric vs Asymmetric Encryption**
- **Asymmetric (RSA/ECDSA):** Public key encrypts, private key decrypts. Slow but secure for initial key exchange.
- **Symmetric (AES):** Same key for encrypt & decrypt. Fast — used for bulk data transfer after handshake.
- TLS uses asymmetric crypto to **exchange symmetric keys**, then switches to symmetric for speed.

**2. Digital Certificates**
A certificate is a file that binds a domain name to a public key. It's signed by a trusted **Certificate Authority (CA)** like Let's Encrypt, DigiCert, or Comodo.

\`\`\`
Certificate Chain:
  Root CA (trusted by OS/browser)
    └── Intermediate CA
          └── example.com (leaf certificate)
\`\`\`

**3. Why HTTPS Matters**
- **Confidentiality:** Encrypted data — ISPs and attackers can't read it
- **Integrity:** Detects if data was tampered with in transit
- **Authentication:** Proves you're talking to the real server, not an impersonator
- **SEO:** Google ranks HTTPS sites higher
- **API Security:** Browsers block mixed content (HTTP resources on HTTPS pages)

> **Interview question:** "What happens when you type https://google.com in your browser?" — This question tests DNS resolution, TCP handshake, TLS handshake, HTTP request/response, and rendering. Be prepared to explain ALL layers.`,
          estimatedHours: 3,
        },
        {
          id: "cn-5-3",
          title: "WebSockets & Email Protocols",
          desc: "Full-duplex communication and how email actually works.",
          theory: `### WebSockets — Real-Time Bidirectional Communication

HTTP is a **request-response** protocol — the client must always initiate. But what about real-time features like chat, live notifications, or stock tickers?

**WebSocket** (RFC 6455) starts as an HTTP upgrade request, then switches to a persistent, **full-duplex** TCP connection:

\`\`\`mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    
    C->>S: GET /chat HTTP/1.1 (Upgrade: websocket)
    S->>C: HTTP 101 Switching Protocols
    Note over C,S: 🔄 Full-duplex WebSocket connection open
    C->>S: {"type": "message", "text": "Hello!"}
    S->>C: {"type": "message", "text": "Hi there!"}
    S->>C: {"type": "notification", "text": "New user joined"}
    Note over S: Server can push data WITHOUT client requesting!
    C->>S: Close frame
    S->>C: Close frame ACK
\`\`\`

**Use cases:** Chat apps (Slack, Discord), multiplayer games, live dashboards, collaborative editing (Google Docs).

---

### Email Protocols

Sending and receiving email involves **multiple protocols** working together:

\`\`\`mermaid
graph LR
    A["Your Gmail App"] -->|SMTP port 587| B["Gmail SMTP Server"]
    B -->|SMTP| C["Recipient's Mail Server"]
    C -->|"IMAP (port 993)<br/>or POP3 (port 995)"| D["Recipient's App"]
\`\`\`

| Protocol | Direction | Purpose |
|----------|-----------|---------|
| **SMTP** | Outgoing | Sending/relaying emails between servers |
| **IMAP** | Incoming | Sync emails across multiple devices (emails stay on server) |
| **POP3** | Incoming | Download emails to one device (usually deletes from server) |

#### SMTP Commands
\`\`\`
HELO mail.example.com
MAIL FROM:<alice@example.com>
RCPT TO:<bob@gmail.com>
DATA
Subject: Hello Bob

This is the email body.
.
QUIT
\`\`\`

> **Why we still use SMTP:** Despite being from 1982, SMTP remains the backbone of email because it's a universal, federated protocol — any mail server can talk to any other mail server.`,
          estimatedHours: 2,
        }
      ]
    },
    {
      id: "cn-6",
      title: "Network Security",
      desc: "Firewalls, encryption, VPNs, common attacks, and defense strategies.",
      theory: `## Network Security — Defending the Perimeter

Network Security is not an add-on — it's a fundamental requirement. Understanding attacks and defenses is critical for both system design interviews and real-world engineering.

### The CIA Triad

Every security measure aims to protect one or more of:

\`\`\`mermaid
graph TD
    CIA["Security Goals"] --> C["🔒 Confidentiality<br/>Only authorized users can read data"]
    CIA --> I["✅ Integrity<br/>Data hasn't been tampered with"]
    CIA --> A["⚡ Availability<br/>Systems are up when needed"]
\`\`\`

### Common Network Attacks

| Attack | Layer | Description | Defense |
|--------|-------|-------------|---------|
| **ARP Spoofing** | 2 | Attacker sends fake ARP replies → MITM | Dynamic ARP Inspection |
| **IP Spoofing** | 3 | Forged source IP in packets | Ingress filtering |
| **SYN Flood** | 4 | Overwhelm server with half-open TCP connections | SYN Cookies, rate limiting |
| **DNS Spoofing** | 7 | Fake DNS replies → redirect to malicious site | DNSSEC |
| **Man-in-the-Middle** | 2-7 | Intercept and possibly alter communication | TLS, certificate pinning |
| **DDoS** | 3-7 | Distributed denial of service from botnets | CDN, rate limiting, Cloudflare |
| **Phishing** | 7 | Social engineering via fake emails/sites | User training, SPF/DKIM/DMARC |

### Firewalls

A **firewall** inspects network traffic and allows or blocks it based on rules.

| Type | Operates At | Can Inspect | Example |
|------|-----------|-------------|---------|
| **Packet Filter** | Layer 3-4 | IP addresses, ports, flags | iptables |
| **Stateful Inspection** | Layer 3-4 | Connection state tracking | Cisco ASA |
| **Application Firewall (WAF)** | Layer 7 | HTTP content, SQL injection, XSS | AWS WAF, Cloudflare |
| **Next-Gen Firewall (NGFW)** | All | Deep packet inspection, IPS, user identity | Palo Alto, Fortinet |`,
      estimatedHours: 6,
      subtopics: [
        {
          id: "cn-6-1",
          title: "VPN & Tunneling",
          desc: "How VPNs create secure tunnels over public networks.",
          theory: `### VPN — Virtual Private Network

A VPN creates an **encrypted tunnel** through the public internet, allowing secure communication between two endpoints as if they were on the same private network.

\`\`\`mermaid
graph LR
    A["Your Laptop<br/>10.0.0.5"] -->|"Encrypted Tunnel<br/>(IPSec / WireGuard)"| B["VPN Server<br/>203.0.113.1"]
    B --> C["Internet / Company Network"]
    
    style A fill:#1e3a5f
    style B fill:#2d5a1e
\`\`\`

#### VPN Protocols

| Protocol | Speed | Security | Use Case |
|----------|-------|----------|----------|
| **IPSec** | Medium | Very high | Site-to-site corporate VPNs |
| **OpenVPN** | Medium | High (TLS-based) | Remote access |
| **WireGuard** | Very fast | High | Modern alternative, 4000 lines of code vs 100k for OpenVPN |
| **L2TP/IPSec** | Medium | High | Legacy mobile VPNs |
| **PPTP** | Fast | Weak (broken) | ❌ Don't use |

#### Tunneling Concepts
- **Split Tunneling**: Only company-destined traffic goes through VPN; everything else goes directly to the internet (saves bandwidth)
- **Full Tunneling**: ALL traffic goes through VPN (maximum security but slower)

#### IPSec Modes
1. **Transport Mode**: Only the payload is encrypted; original IP header intact. Used for host-to-host communication.
2. **Tunnel Mode**: Entire original packet is encrypted and wrapped in a new IP header. Used for site-to-site VPNs.

> **Interview question:** "How does a corporate VPN work?" — Explain that the VPN client encapsulates and encrypts all traffic, sends it to the VPN gateway, which decrypts it and forwards it to the internal network. Return traffic follows the reverse path.`,
          estimatedHours: 2,
        },
        {
          id: "cn-6-2",
          title: "NAT & Proxy Servers",
          desc: "Network Address Translation and intermediary servers.",
          theory: `### NAT — Network Address Translation

NAT allows multiple devices on a private network to share a **single public IP address**. Without NAT, we would have run out of IPv4 addresses long ago.

\`\`\`mermaid
graph LR
    subgraph "Private Network (192.168.1.0/24)"
        A["PC-A<br/>192.168.1.10:5000"]
        B["PC-B<br/>192.168.1.11:6000"]
        C["Phone<br/>192.168.1.12:7000"]
    end
    A --> R["NAT Router<br/>Public: 203.0.113.5"]
    B --> R
    C --> R
    R -->|"203.0.113.5:40001"| I["Internet Server<br/>93.184.216.34:80"]
    R -->|"203.0.113.5:40002"| I
    R -->|"203.0.113.5:40003"| I
\`\`\`

#### NAT Translation Table

| Private IP:Port | Public IP:Port | Destination |
|----------------|---------------|-------------|
| 192.168.1.10:5000 | 203.0.113.5:40001 | 93.184.216.34:80 |
| 192.168.1.11:6000 | 203.0.113.5:40002 | 93.184.216.34:80 |
| 192.168.1.12:7000 | 203.0.113.5:40003 | 93.184.216.34:80 |

#### Types of NAT
- **Static NAT**: 1:1 mapping (private IP ↔ public IP). Used for servers.
- **Dynamic NAT**: Pool of public IPs assigned on demand.
- **PAT (Port Address Translation)** / **NAT Overload**: Many private IPs share ONE public IP using different port numbers. This is what your home router does.

---

### Proxy Servers

A **proxy** acts as an intermediary between clients and servers.

**Forward Proxy**: Client → Proxy → Internet  
Used for: content filtering, caching, anonymity. The server sees the proxy's IP, not the client's.

**Reverse Proxy**: Internet → Proxy → Backend Servers  
Used for: load balancing, SSL termination, caching, DDoS protection. The client talks to the proxy thinking it's the actual server.

\`\`\`mermaid
graph LR
    subgraph "Forward Proxy"
        FU["Users"] --> FP["Proxy Server"] --> FI["Internet"]
    end
    subgraph "Reverse Proxy (e.g. Nginx)"
        RI["Internet Traffic"] --> RP["Reverse Proxy"]
        RP --> RS1["Server 1"]
        RP --> RS2["Server 2"]
        RP --> RS3["Server 3"]
    end
\`\`\`

> **Real-world example:** Cloudflare, Nginx, and AWS ALB/ELB are all **reverse proxies**. They terminate TLS, cache static assets, and distribute traffic across multiple backend servers.`,
          estimatedHours: 3,
        }
      ]
    }
  ]
};
