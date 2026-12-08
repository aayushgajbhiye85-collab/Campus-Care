import {
  CampusNotice,
  CampusTicket,
  IssueCategory,
  LostFoundItem,
  PlacementOpportunity,
  PrepModule,
  StudentProfile,
  TicketPriority,
} from '../types/campus';

import campusHeroImg from '../assets/images/campus_hero_quad_1796699559290.jpg';
import lostLaptopSleeveImg from '../assets/images/lost_laptop_sleeve_1796699560216.jpg';
import lostScientificCalcImg from '../assets/images/lost_scientific_calc_1796699561353.jpg';
import lostWaterBottleImg from '../assets/images/lost_water_bottle_1796699560844.jpg';
import lostWirelessEarbudsImg from '../assets/images/lost_wireless_earbuds_1796699562131.jpg';

export const CAMPUS_HERO_IMAGE = campusHeroImg;

export const CATEGORY_ROUTING: Record<
  IssueCategory,
  { department: string; defaultTechnician: string }
> = {
  'Electrical & Fans': {
    department: 'Electrical & HVAC Unit',
    defaultTechnician: 'R. Deshmukh (Lead Electrician)',
  },
  'Classroom Maintenance': {
    department: 'Facilities & Civil Works',
    defaultTechnician: 'M. Kulkarni (Estate Supervisor)',
  },
  'Water & Plumbing': {
    department: 'Campus Plumbing Division',
    defaultTechnician: 'S. Yadav (Waterworks Tech)',
  },
  'Wi-Fi & Network': {
    department: 'IT & Campus Network Desk',
    defaultTechnician: 'A. Nair (Network Engineer)',
  },
  'Cleanliness & Sanitation': {
    department: 'Housekeeping & Sanitation',
    defaultTechnician: 'K. Sharma (Facility Lead)',
  },
};

export const PRIORITY_SLA_HOURS: Record<TicketPriority, number> = {
  Urgent: 4,
  High: 12,
  Medium: 24,
  Low: 48,
};

export const INITIAL_TICKETS: CampusTicket[] = [
  {
    id: 'TKT-2026-0418',
    title: 'Two ceiling fans not rotating in Lecture Hall 204',
    category: 'Electrical & Fans',
    building: 'Academic Block B',
    room: 'LH-204',
    description:
      'Rows 3 and 4 ceiling fans make a humming noise when switched on and fail to spin. Room becomes warm during afternoon lectures.',
    priority: 'High',
    status: 'in_progress',
    department: 'Electrical & HVAC Unit',
    assignedTo: 'R. Deshmukh (Lead Electrician)',
    slaHours: 12,
    reportedBy: 'Ananya Verma',
    reporterEmail: 'ananya.verma@campus.edu',
    upvotes: 14,
    createdAt: '2026-12-07T08:45:00.000Z',
    updatedAt: '2026-12-07T11:20:00.000Z',
    timeline: [
      {
        id: 'log-1',
        timestamp: '2026-12-07T08:45:00.000Z',
        actor: 'Automated Ticketing System',
        role: 'system',
        status: 'not_started',
        message: 'Ticket auto-assigned to Electrical & HVAC Unit with 12h SLA target.',
      },
      {
        id: 'log-2',
        timestamp: '2026-12-07T11:20:00.000Z',
        actor: 'R. Deshmukh',
        role: 'admin',
        status: 'in_progress',
        message: 'Capacitor replacement kit issued; technician currently inspecting LH-204 switchboard.',
      },
    ],
  },
  {
    id: 'TKT-2026-0417',
    title: 'Campus Wi-Fi intermittent packet drop on 3rd floor',
    category: 'Wi-Fi & Network',
    building: 'Central Library',
    room: '3F Reading Wing',
    description:
      'eduroam and Campus-5G SSIDs disconnect every 10 minutes near the north study carrels, interrupting online assessments.',
    priority: 'Urgent',
    status: 'not_started',
    department: 'IT & Campus Network Desk',
    assignedTo: 'A. Nair (Network Engineer)',
    slaHours: 4,
    reportedBy: 'Rohan Mehta',
    reporterEmail: 'rohan.mehta@campus.edu',
    upvotes: 27,
    createdAt: '2026-12-07T14:10:00.000Z',
    updatedAt: '2026-12-07T14:10:00.000Z',
    timeline: [
      {
        id: 'log-3',
        timestamp: '2026-12-07T14:10:00.000Z',
        actor: 'Automated Ticketing System',
        role: 'system',
        status: 'not_started',
        message: 'Urgent ticket logged and routed to IT & Campus Network Desk (4h SLA).',
      },
    ],
  },
  {
    id: 'TKT-2026-0416',
    title: 'RO water cooler leaking onto corridor floor',
    category: 'Water & Plumbing',
    building: 'Hostel Block C',
    room: 'Ground Floor East Wing',
    description:
      'Drainage pipe behind the drinking water dispenser has detached, causing continuous water pooling near the stairwell.',
    priority: 'High',
    status: 'in_progress',
    department: 'Campus Plumbing Division',
    assignedTo: 'S. Yadav (Waterworks Tech)',
    slaHours: 12,
    reportedBy: 'Priya Nair',
    reporterEmail: 'priya.nair@campus.edu',
    upvotes: 9,
    createdAt: '2026-12-07T06:30:00.000Z',
    updatedAt: '2026-12-07T09:15:00.000Z',
    timeline: [
      {
        id: 'log-4',
        timestamp: '2026-12-07T06:30:00.000Z',
        actor: 'Automated Ticketing System',
        role: 'system',
        status: 'not_started',
        message: 'Ticket created and assigned to Campus Plumbing Division (12h SLA).',
      },
      {
        id: 'log-5',
        timestamp: '2026-12-07T09:15:00.000Z',
        actor: 'S. Yadav',
        role: 'admin',
        status: 'in_progress',
        message: 'Inlet valve isolated and replacement PVC coupler ordered from campus stores.',
      },
    ],
  },
  {
    id: 'TKT-2026-0414',
    title: 'Projector mount loose and desk hinge broken in CS-108',
    category: 'Classroom Maintenance',
    building: 'Computer Science Wing',
    room: 'CS-108',
    description:
      'Ceiling projector vibrates slightly during fan operation, and two bench folding desks in row 2 have snapped hinges.',
    priority: 'Medium',
    status: 'completed',
    department: 'Facilities & Civil Works',
    assignedTo: 'M. Kulkarni (Estate Supervisor)',
    slaHours: 24,
    reportedBy: 'Kabir Joshi',
    reporterEmail: 'kabir.joshi@campus.edu',
    upvotes: 5,
    createdAt: '2026-12-05T10:00:00.000Z',
    updatedAt: '2026-12-06T16:40:00.000Z',
    timeline: [
      {
        id: 'log-6',
        timestamp: '2026-12-05T10:00:00.000Z',
        actor: 'Automated Ticketing System',
        role: 'system',
        status: 'not_started',
        message: 'Routed to Facilities & Civil Works (24h SLA).',
      },
      {
        id: 'log-7',
        timestamp: '2026-12-06T09:30:00.000Z',
        actor: 'M. Kulkarni',
        role: 'admin',
        status: 'in_progress',
        message: 'Carpenter and AV technician dispatched to CS-108.',
      },
      {
        id: 'log-8',
        timestamp: '2026-12-06T16:40:00.000Z',
        actor: 'M. Kulkarni',
        role: 'admin',
        status: 'completed',
        message: 'Projector bracket tightened with locknuts and both desk hinges replaced and tested.',
      },
    ],
  },
  {
    id: 'TKT-2026-0411',
    title: 'Low water pressure in second floor washrooms',
    category: 'Water & Plumbing',
    building: 'Mechanical Engineering Block',
    room: '2F West Restroom',
    description:
      'Overhead tank feed seems throttled; taps only trickle during peak break hours between 11:00 and 13:00.',
    priority: 'Medium',
    status: 'not_started',
    department: 'Campus Plumbing Division',
    assignedTo: 'S. Yadav (Waterworks Tech)',
    slaHours: 24,
    reportedBy: 'Siddharth Rao',
    reporterEmail: 'siddharth.rao@campus.edu',
    upvotes: 11,
    createdAt: '2026-12-07T12:20:00.000Z',
    updatedAt: '2026-12-07T12:20:00.000Z',
    timeline: [
      {
        id: 'log-9',
        timestamp: '2026-12-07T12:20:00.000Z',
        actor: 'Automated Ticketing System',
        role: 'system',
        status: 'not_started',
        message: 'Logged and queued for Campus Plumbing Division inspection.',
      },
    ],
  },
  {
    id: 'TKT-2026-0409',
    title: 'Ethernet ports inactive on Lab Row 4 workstations',
    category: 'Wi-Fi & Network',
    building: 'Innovation & AI Lab',
    room: 'Lab-302',
    description:
      'Workstations 19 through 24 show no link light after yesterday evening power surge.',
    priority: 'High',
    status: 'completed',
    department: 'IT & Campus Network Desk',
    assignedTo: 'A. Nair (Network Engineer)',
    slaHours: 12,
    reportedBy: 'Meera Iyer',
    reporterEmail: 'meera.iyer@campus.edu',
    upvotes: 6,
    createdAt: '2026-12-04T09:05:00.000Z',
    updatedAt: '2026-12-04T15:10:00.000Z',
    timeline: [
      {
        id: 'log-10',
        timestamp: '2026-12-04T09:05:00.000Z',
        actor: 'Automated Ticketing System',
        role: 'system',
        status: 'not_started',
        message: 'Assigned to IT & Campus Network Desk.',
      },
      {
        id: 'log-11',
        timestamp: '2026-12-04T11:00:00.000Z',
        actor: 'A. Nair',
        role: 'admin',
        status: 'in_progress',
        message: 'Faulty PoE access switch identified in Lab-302 rack.',
      },
      {
        id: 'log-12',
        timestamp: '2026-12-04T15:10:00.000Z',
        actor: 'A. Nair',
        role: 'admin',
        status: 'completed',
        message: 'Replaced 24-port switch module and verified gigabit uplink on all 6 stations.',
      },
    ],
  },
];

export const INITIAL_LOST_FOUND: LostFoundItem[] = [
  {
    id: 'LF-104',
    kind: 'found',
    title: 'Charcoal 14-inch Laptop Sleeve with Room Keytag',
    category: 'Accessories & Keys',
    location: 'Central Library, 2nd Floor Quiet Zone',
    date: '2026-12-07',
    description:
      'Found on the oak reading table near window bay 4 around 1:30 PM. Contains a silver hostel room keytag attached to the zipper pull.',
    imageUrl: lostLaptopSleeveImg,
    contactName: 'Devika Menon',
    contactPhone: '+91 98204 51238',
    contactEmail: 'devika.menon@campus.edu',
    status: 'open',
    createdAt: '2026-12-07T13:50:00.000Z',
  },
  {
    id: 'LF-103',
    kind: 'lost',
    title: 'White Wireless Earbuds Case & Blue Campus Lanyard',
    category: 'Electronics & ID',
    location: 'Student Activity Center Cafeteria',
    date: '2026-12-06',
    description:
      'Misplaced my white earbuds charging case along with a navy woven campus lanyard and room key after lunch break.',
    imageUrl: lostWirelessEarbudsImg,
    contactName: 'Arjun Deshpande',
    contactPhone: '+91 97652 38410',
    contactEmail: 'arjun.deshpande@campus.edu',
    status: 'open',
    createdAt: '2026-12-06T16:15:00.000Z',
  },
  {
    id: 'LF-102',
    kind: 'found',
    title: 'Matte Navy Insulated Steel Water Bottle',
    category: 'Personal Gear',
    location: 'Academic Block A, Lecture Hall 118',
    date: '2026-12-06',
    description:
      'Left on the second bench row after the 10:00 AM Thermodynamics lecture. Has a black wrist strap attached to the cap.',
    imageUrl: lostWaterBottleImg,
    contactName: 'Tanvi Kulkarni',
    contactPhone: '+91 99103 77421',
    contactEmail: 'tanvi.k@campus.edu',
    status: 'open',
    createdAt: '2026-12-06T11:40:00.000Z',
  },
  {
    id: 'LF-101',
    kind: 'found',
    title: 'Casio Scientific Graphing Calculator',
    category: 'Academic Gear',
    location: 'Engineering Design Studio, Room 210',
    date: '2026-12-05',
    description:
      'Found beside a dark blue drafting notebook on workbench 6. Currently kept safely at my hostel room; contact to verify serial initials.',
    imageUrl: lostScientificCalcImg,
    contactName: 'Nikhil Subramanian',
    contactPhone: '+91 98451 20943',
    contactEmail: 'nikhil.s@campus.edu',
    status: 'open',
    createdAt: '2026-12-05T17:25:00.000Z',
  },
];

export const INITIAL_PLACEMENTS: PlacementOpportunity[] = [
  {
    id: 'PLC-201',
    company: 'Atlassian',
    role: 'Software Development Engineer I',
    type: 'Full-Time',
    location: 'Bengaluru (Hybrid)',
    compensation: '24 LPA CTC',
    eligibility: 'B.Tech CSE / IT / ECE · CGPA >= 7.5 · 0 Active Backlogs',
    minCgpa: 7.5,
    eligibleBranches: ['CSE', 'IT', 'ECE'],
    deadline: '2026-12-14',
    skills: ['TypeScript', 'Distributed Systems', 'DSA', 'REST APIs'],
    description:
      'Join core engineering teams building collaborative developer tools. Process includes an online coding assessment followed by two technical interviews and one values round.',
    stage: 'Online Assessment',
    interviewDate: '2026-12-16',
    notes: 'Completed practice graph problems; OA link received on campus mail.',
  },
  {
    id: 'PLC-202',
    company: 'Razorpay',
    role: 'Backend Engineering Intern',
    type: 'PPO Track',
    location: 'Bengaluru',
    compensation: '75,000 / month Stipend',
    eligibility: 'Penultimate Year · B.Tech All Circuits · CGPA >= 7.0',
    minCgpa: 7.0,
    eligibleBranches: ['CSE', 'IT', 'ECE', 'EEE'],
    deadline: '2026-12-18',
    skills: ['Go / Java', 'PostgreSQL', 'Concurrency', 'System Design'],
    description:
      '6-month internship working on high-throughput payment gateway settlement pipelines with direct PPO conversion evaluation.',
    stage: 'Applied',
    notes: 'Submitted updated resume highlighting payment ledger project.',
  },
  {
    id: 'PLC-203',
    company: 'Texas Instruments',
    role: 'Embedded Systems & Firmware Engineer',
    type: 'Full-Time',
    location: 'Bengaluru / Pune',
    compensation: '19.5 LPA CTC',
    eligibility: 'B.Tech ECE / EEE / Instrumentation · CGPA >= 7.5',
    minCgpa: 7.5,
    eligibleBranches: ['ECE', 'EEE', 'Instrumentation'],
    deadline: '2026-12-20',
    skills: ['Embedded C', 'RTOS', 'SPI/I2C', 'Microcontrollers'],
    description:
      'Design low-power firmware and board bring-up validation suites for next-generation automotive microcontrollers.',
    stage: 'Saved',
  },
  {
    id: 'PLC-204',
    company: 'Zscaler',
    role: 'Cloud Security Analyst Intern',
    type: 'Internship',
    location: 'Hyderabad / Remote',
    compensation: '55,000 / month Stipend',
    eligibility: 'B.Tech CSE / IT / Cyber · CGPA >= 7.0',
    minCgpa: 7.0,
    eligibleBranches: ['CSE', 'IT'],
    deadline: '2026-12-22',
    skills: ['Networking', 'Linux', 'Python', 'TLS / Zero Trust'],
    description:
      'Work with threat research and cloud proxy teams analyzing telemetry anomalies and automating security triage workflows.',
    stage: 'Not Applied',
  },
  {
    id: 'PLC-205',
    company: 'PhonePe',
    role: 'Product Data Analyst',
    type: 'Full-Time',
    location: 'Bengaluru',
    compensation: '16 LPA CTC',
    eligibility: 'All Engineering Branches · CGPA >= 7.0',
    minCgpa: 7.0,
    eligibleBranches: ['All'],
    deadline: '2026-12-12',
    skills: ['SQL', 'Python', 'A/B Testing', 'Product Metrics'],
    description:
      'Partner with merchant growth squads to build funnel diagnostics, retention cohorts, and experimentation scorecards.',
    stage: 'Interview',
    interviewDate: '2026-12-13',
    notes: 'Round 1 SQL case study scheduled for 10:30 AM at Placement Cell Room 2.',
  },
];

export const INITIAL_PREP_MODULES: PrepModule[] = [
  {
    id: 'prep-dsa',
    title: 'Data Structures & Algorithms Sprint',
    category: 'DSA & Coding',
    topics: [
      {
        id: 'dsa-1',
        title: 'Sliding Window, Two Pointers & Prefix Sums',
        resourceNote: '12 curated medium problems · Focus on invariant maintenance',
        completed: true,
      },
      {
        id: 'dsa-2',
        title: 'Trees, BSTs & Lowest Common Ancestor',
        resourceNote: '10 recursion + iterative BFS traversal patterns',
        completed: true,
      },
      {
        id: 'dsa-3',
        title: 'Graphs: Topological Sort, Dijkstra & Union-Find',
        resourceNote: 'High frequency in Atlassian & Razorpay online assessments',
        completed: false,
      },
      {
        id: 'dsa-4',
        title: 'Dynamic Programming on Grids & Subsequences',
        resourceNote: 'Space-optimized 1D/2D transition drills',
        completed: false,
      },
    ],
  },
  {
    id: 'prep-core',
    title: 'Core Computer Science Foundations',
    category: 'Core CS',
    topics: [
      {
        id: 'core-1',
        title: 'OS: Process Scheduling, Deadlocks & Virtual Memory',
        resourceNote: 'Review banker algorithm and page replacement trade-offs',
        completed: true,
      },
      {
        id: 'core-2',
        title: 'DBMS: Indexing (B+ Trees), Normalization & ACID Isolation',
        resourceNote: 'Practice complex SQL window functions and query plans',
        completed: false,
      },
      {
        id: 'core-3',
        title: 'Computer Networks: TCP Handshake, DNS, HTTP/2 & TLS',
        resourceNote: 'Essential for cloud & backend interviews',
        completed: false,
      },
    ],
  },
  {
    id: 'prep-aptitude',
    title: 'Aptitude & Quantitative Speed',
    category: 'Aptitude & Quant',
    topics: [
      {
        id: 'apt-1',
        title: 'Probability, Permutations & Bayes Theorem',
        resourceNote: '25-minute timed set for analyst & fintech screening tests',
        completed: true,
      },
      {
        id: 'apt-2',
        title: 'Data Interpretation & Mental Estimation',
        resourceNote: 'Charts, ratios, and percentage delta shortcuts',
        completed: false,
      },
    ],
  },
  {
    id: 'prep-hr',
    title: 'Behavioral & System Walkthroughs',
    category: 'Behavioral & HR',
    topics: [
      {
        id: 'hr-1',
        title: 'STAR Stories: Conflict Resolution & Tight Deadlines',
        resourceNote: 'Prepare 3 crisp 90-second project ownership examples',
        completed: true,
      },
      {
        id: 'hr-2',
        title: 'Resume Deep-Dive: Trade-offs & Bottlenecks',
        resourceNote: 'Be ready to justify database schema & caching choices',
        completed: false,
      },
    ],
  },
];

export const INITIAL_NOTICES: CampusNotice[] = [
  {
    id: 'NTC-01',
    title: 'Central Library 3F Wi-Fi Access Point Upgrade',
    message:
      'IT Network Desk is replacing two ceiling APs in the North Reading Wing tonight (10:00 PM – 11:30 PM). Expect brief 5-minute reconnects.',
    category: 'Maintenance',
    postedBy: 'IT & Campus Network Desk',
    createdAt: '2026-12-07T15:00:00.000Z',
  },
  {
    id: 'NTC-02',
    title: 'PhonePe & Atlassian Pre-Placement Briefing',
    message:
      'Shortlisted candidates should carry college ID and two printed resumes to Placement Cell Seminar Hall at 9:30 AM.',
    category: 'Placement',
    postedBy: 'Training & Placement Cell',
    createdAt: '2026-12-07T11:30:00.000Z',
  },
];

export const DEFAULT_STUDENT_PROFILE: StudentProfile = {
  branch: 'CSE',
  cgpa: 8.1,
};

export const CAMPUS_HELPLINE_DIRECTORY = [
  {
    unit: '24/7 Campus Security',
    location: 'Main Gate Control Room',
    phone: '+91 20 2550 7100',
  },
  {
    unit: 'Campus Medical Center',
    location: 'Health Wing, Ground Floor',
    phone: '+91 20 2550 7112',
  },
  {
    unit: 'IT & Wi-Fi Helpdesk',
    location: 'Innovation Block, Room 104',
    phone: '+91 20 2550 7205',
  },
  {
    unit: 'Hostel & Estate Office',
    location: 'Admin Annex, Window 3',
    phone: '+91 20 2550 7310',
  },
];

