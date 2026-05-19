import { useState } from 'react';
import { Layers, Network, Server, Database, Globe, MemoryStick as Memory, Link as LinkIcon } from 'lucide-react';
import { AnimatedVisualizer } from '@/components/ui/AnimatedVisualizer';

interface ConceptContent {
  id: string;
  name: string;
  animationType: string;
  theory: {
    overview: string;
    details: string[];
    useCases: string[];
  };
}

const SD_DATA: Record<string, { name: string, icon: any, color: string, concepts: ConceptContent[] }> = {
  networks: {
    name: 'Computer Networks',
    icon: Network,
    color: 'emerald',
    concepts: [
      {
        id: 'tcp-handshake',
        name: 'TCP 3-way Handshake',
        animationType: 'tcp-handshake',
        theory: {
          overview: "The TCP 3-way handshake is the process used by a TCP/IP network to make a connection between a server and a client before data is transferred.",
          details: [
            "1. SYN: Client sends a SYN (synchronize) packet to the server to initiate connection.",
            "2. SYN-ACK: Server responds with a SYN-ACK (synchronize-acknowledge) packet to acknowledge the request.",
            "3. ACK: Client replies with an ACK (acknowledge) packet. Connection is established."
          ],
          useCases: ["Web Browsing (HTTP/HTTPS)", "Email delivery (SMTP)", "File transfers (FTP)"]
        }
      },
      {
        id: 'osi-model',
        name: 'OSI Model',
        animationType: 'osi-model',
        theory: {
          overview: "The Open Systems Interconnection (OSI) model describes seven layers that computer systems use to communicate over a network.",
          details: [
            "Layer 7 (Application): End-user layer (HTTP, FTP, DNS)",
            "Layer 4 (Transport): End-to-end connections and reliability (TCP, UDP)",
            "Layer 3 (Network): Path determination and logical addressing (IP, ICMP)",
            "Layer 2 (Data Link): Physical addressing (MAC, Ethernet)"
          ],
          useCases: ["Network troubleshooting", "Understanding protocol stacks", "Designing network hardware"]
        }
      },
      {
        id: 'packet-journey',
        name: 'Packet Journey',
        animationType: 'packet-journey',
        theory: {
          overview: "How a data packet travels from a source computer to a destination server across the internet through multiple routers.",
          details: [
            "Encapsulation: Data is wrapped with layer headers (TCP, IP, MAC).",
            "Routing: Routers use IP headers to forward packets to the next hop.",
            "Decapsulation: The destination server unwraps the headers to read the payload."
          ],
          useCases: ["Internet Routing", "Traceroute operations", "Network performance analysis"]
        }
      },
      {
        id: 'subnetting',
        name: 'Subnetting',
        animationType: 'subnetting',
        theory: {
          overview: "Subnetting is the practice of dividing a larger network into smaller, more manageable sub-networks (subnets).",
          details: [
            "Improves network performance by reducing broadcast traffic.",
            "Enhances security by isolating sections of a network.",
            "Conserves IPv4 addresses through efficient allocation."
          ],
          useCases: ["Enterprise network design", "Cloud Virtual Private Clouds (VPC)", "Datacenter management"]
        }
      }
    ]
  },
  os: {
    name: 'Operating Systems',
    icon: Server,
    color: 'violet',
    concepts: [
      {
        id: 'process-lifecycle',
        name: 'Process Lifecycle',
        animationType: 'os-process', // Assuming fallback to event-loop for general processes
        theory: {
          overview: "A process goes through several states from its creation to its termination under the OS scheduler.",
          details: [
            "New: The process is being created.",
            "Ready: Waiting to be assigned to a processor.",
            "Running: Instructions are being executed.",
            "Waiting: Waiting for an event (like I/O completion).",
            "Terminated: Finished execution."
          ],
          useCases: ["Task Manager / Activity Monitor", "Server process limits", "Debugging zombie processes"]
        }
      },
      {
        id: 'deadlocks',
        name: 'Deadlocks',
        animationType: 'os-deadlock',
        theory: {
          overview: "A situation where a set of processes are blocked because each process is holding a resource and waiting for another resource acquired by some other process.",
          details: [
            "Mutual Exclusion: Resources cannot be shared.",
            "Hold and Wait: A process holds a resource while waiting for others.",
            "No Preemption: Resources cannot be forcibly taken.",
            "Circular Wait: A closed chain of processes waiting on each other."
          ],
          useCases: ["Database transaction deadlocks", "Multithreaded app debugging", "Banker's Algorithm"]
        }
      }
    ]
  },
  sd: {
    name: 'System Design',
    icon: Layers,
    color: 'amber',
    concepts: [
      {
        id: 'scaling-basics',
        name: 'Vertical vs Horizontal Scaling',
        animationType: 'scaling-basics',
        theory: {
          overview: "Scaling refers to adding resources to your system to handle increased load.",
          details: [
            "Vertical Scaling (Scale-Up): Adding more power (CPU, RAM) to an existing machine. Limited by hardware maximums and has a single point of failure.",
            "Horizontal Scaling (Scale-Out): Adding more machines to your pool of resources. Requires load balancing but offers infinite scalability and fault tolerance."
          ],
          useCases: ["Database scaling", "Web server fleets", "Cloud autoscaling groups"]
        }
      },
      {
        id: 'cap-theorem',
        name: 'CAP Theorem',
        animationType: 'cap-theorem',
        theory: {
          overview: "In a distributed data store, it is impossible to simultaneously provide more than two out of three guarantees: Consistency, Availability, and Partition Tolerance.",
          details: [
            "Consistency: Every read receives the most recent write or an error.",
            "Availability: Every request receives a non-error response, without guarantee it's the most recent write.",
            "Partition Tolerance: System continues to operate despite network partitions dropping messages between nodes."
          ],
          useCases: ["Choosing a NoSQL database", "Designing distributed systems", "Microservice data synchronization"]
        }
      },
      {
        id: 'load-balancer',
        name: 'Load Balancing',
        animationType: 'load-balancer',
        theory: {
          overview: "A load balancer distributes incoming network traffic across a group of backend servers to ensure high availability and reliability.",
          details: [
            "Algorithms: Round Robin, Least Connections, IP Hash.",
            "Layer 4 vs Layer 7: Load balancing at the transport layer (IP/Port) vs the application layer (HTTP headers/cookies).",
            "Health Checks: Regularly pinging servers to ensure they can handle requests."
          ],
          useCases: ["High-traffic websites", "API Gateways", "Preventing DDoS attacks"]
        }
      },
      {
        id: 'url-cache',
        name: 'Caching (Redis/Memcached)',
        animationType: 'url-cache',
        theory: {
          overview: "A cache is a high-speed data storage layer that stores a subset of data, typically transient, so future requests are served faster than accessing the primary storage.",
          details: [
            "Cache Hit: Data is found in the cache. Fast response.",
            "Cache Miss: Data is not in cache. Must fetch from database and write to cache.",
            "Eviction Policies: LRU (Least Recently Used), LFU (Least Frequently Used), TTL (Time to Live)."
          ],
          useCases: ["Session management", "Database query caching", "CDN (Content Delivery Networks)"]
        }
      }
    ]
  },
  db: {
    name: 'Databases',
    icon: Database,
    color: 'blue',
    concepts: [
      {
        id: 'sharding',
        name: 'Sharding',
        animationType: 'sharding',
        theory: {
          overview: "Sharding is a database architecture pattern related to horizontal partitioning. It splits a database into smaller, faster, more easily managed parts called data shards.",
          details: [
            "Shard Key: The column used to distribute data across shards (e.g., User ID).",
            "Algorithmic Sharding: Using a hash function to determine the shard.",
            "Directory-Based Sharding: Using a lookup table to find the shard."
          ],
          useCases: ["Massive global databases", "Multi-tenant SaaS apps", "High-throughput write scenarios"]
        }
      },
      {
        id: 'acid',
        name: 'ACID Properties',
        animationType: 'db-acid',
        theory: {
          overview: "ACID is a set of properties of database transactions intended to guarantee data validity despite errors, power failures, and other mishaps.",
          details: [
            "Atomicity: Transactions are 'all or nothing'.",
            "Consistency: Transactions bring the database from one valid state to another.",
            "Isolation: Concurrent execution results in a state identical as if executed serially.",
            "Durability: Once committed, a transaction remains committed securely."
          ],
          useCases: ["Financial transactions", "Inventory management", "Relational Database Management Systems (RDBMS)"]
        }
      }
    ]
  }
};

export default function SystemDesignPage() {
  const [activeTab, setActiveTab] = useState<string>('networks');
  const [activeConceptId, setActiveConceptId] = useState<string>('tcp-handshake');

  const currentCategory = SD_DATA[activeTab];
  const currentConcept = currentCategory.concepts.find(c => c.id === activeConceptId) || currentCategory.concepts[0];

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col pt-4 px-8 max-w-7xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <div className="p-3 bg-accent-amber/20 rounded-xl">
          <Layers className="w-6 h-6 text-accent-amber" />
        </div>
        <div>
          <h1 className="text-2xl font-display font-bold text-white">System Design & Core Fundamentals</h1>
          <p className="text-text-secondary text-sm">Interactive deep-dives into core internet architecture and system scaling (No backend required).</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1 min-h-0 pb-8">
        
        {/* Navigation Sidebar */}
        <div className="lg:col-span-1 flex flex-col gap-6 overflow-y-auto pr-2 pb-4 min-h-0">
          {Object.entries(SD_DATA).map(([key, pillar]) => (
            <div key={key} className="space-y-2">
              <div className="flex items-center gap-2 text-white font-semibold mb-3 px-2">
                <pillar.icon className={`w-4 h-4 text-accent-${pillar.color}`} /> {pillar.name}
              </div>
              <div className="flex flex-col gap-1">
                {pillar.concepts.map(concept => (
                  <button
                    key={concept.id}
                    onClick={() => {
                      setActiveTab(key);
                      setActiveConceptId(concept.id);
                    }}
                    className={`text-left px-4 py-2 rounded-lg text-sm transition-all ${
                      activeConceptId === concept.id
                      ? `bg-accent-${pillar.color}/10 text-accent-${pillar.color} font-medium border border-accent-${pillar.color}/20`
                      : 'text-text-secondary hover:bg-white/5 hover:text-white border border-transparent'
                    }`}
                  >
                    {concept.name}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Animation & Explanation Panel */}
        <div className="lg:col-span-3 flex flex-col min-h-0 gap-6">
          
          {/* Visual Animation Box */}
          <div className="h-72 bg-[#05070F] border border-bg-border rounded-xl shadow-lg relative overflow-hidden flex flex-col">
            <div className={`absolute top-4 left-4 text-sm font-semibold tracking-wider uppercase text-accent-${currentCategory.color} opacity-80 flex items-center gap-2 z-10`}>
              <Globe className="w-4 h-4" /> Interactive Architecture Viewer
            </div>
            
            <div className="flex-1 w-full h-full relative">
               <AnimatedVisualizer type={currentConcept.animationType} />
            </div>
          </div>

          {/* Theory Panel */}
          <div className="flex-1 bg-bg-surface border border-bg-border rounded-xl p-8 overflow-y-auto flex flex-col gap-8">
            <div>
              <h2 className="text-2xl font-display font-bold text-white mb-2">
                {currentConcept.name}
              </h2>
              <p className="text-text-secondary leading-relaxed text-lg">
                {currentConcept.theory.overview}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* How it works */}
              <div>
                <h3 className={`text-sm font-bold uppercase tracking-wider text-accent-${currentCategory.color} mb-4 flex items-center gap-2`}>
                  <Memory className="w-4 h-4" /> Key Details
                </h3>
                <ul className="space-y-3">
                  {currentConcept.theory.details.map((detail, idx) => {
                    const [bold, ...rest] = detail.split(':');
                    return (
                      <li key={idx} className="text-sm text-text-secondary leading-relaxed flex gap-3">
                        <span className={`w-1.5 h-1.5 rounded-full bg-accent-${currentCategory.color} shrink-0 mt-2`} />
                        <span>
                          {rest.length > 0 ? (
                            <>
                              <strong className="text-gray-200">{bold}:</strong>
                              {rest.join(':')}
                            </>
                          ) : (
                            detail
                          )}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Real World Uses */}
              <div>
                <h3 className={`text-sm font-bold uppercase tracking-wider text-accent-${currentCategory.color} mb-4 flex items-center gap-2`}>
                  <LinkIcon className="w-4 h-4" /> Real-World Use Cases
                </h3>
                <ul className="space-y-3">
                  {currentConcept.theory.useCases.map((useCase, idx) => (
                    <li key={idx} className="bg-bg-elevated px-4 py-2 bg-opacity-50 rounded-lg border border-bg-border/50 text-sm text-gray-300">
                      {useCase}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
