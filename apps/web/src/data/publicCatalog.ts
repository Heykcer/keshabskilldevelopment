export type CourseCategory = "Digital" | "Electronics" | "Business";

export interface CourseItem {
  slug: string;
  title: string;
  category: CourseCategory;
  duration: string;
  mode: string;
  level: string;
  summary: string;
  outcomes: string[];
  syllabus: {
    module: string;
    topics: string[];
  }[];
  eligibility: string;
  certification: string;
}

export const COURSES: CourseItem[] = [
  {
    slug: "web-application-development",
    title: "Web Application Development",
    category: "Digital",
    duration: "16 Weeks",
    mode: "Hybrid (Lab + Online)",
    level: "Intermediate",
    summary:
      "Build full-stack web applications with TypeScript, React, Next.js, and PostgreSQL through guided lab projects.",
    outcomes: [
      "Design responsive interfaces with accessible HTML, CSS, and React",
      "Build REST APIs with input validation and PostgreSQL persistence",
      "Deploy production-ready web apps with Git workflows",
    ],
    syllabus: [
      {
        module: "Module 1: Web Foundations & TypeScript",
        topics: ["Semantic HTML5 & CSS Grid/Flexbox", "Modern JavaScript & TypeScript", "Git & collaborative workflows"],
      },
      {
        module: "Module 2: Frontend Engineering with React & Next.js",
        topics: ["Component architecture & state management", "App Router, forms, and client validation", "API integration & error handling"],
      },
      {
        module: "Module 3: Backend APIs & PostgreSQL",
        topics: ["Express.js routing & middleware", "Relational schema design & SQL queries", "Capstone deployment & code review"],
      },
    ],
    eligibility: "10+2 or equivalent with basic computer familiarity",
    certification: "KSDF Certified Full-Stack Web Developer",
  },
  {
    slug: "data-analytics-office-automation",
    title: "Data Analytics & Office Automation",
    category: "Digital",
    duration: "12 Weeks",
    mode: "In-Person Lab",
    level: "Beginner",
    summary:
      "Master spreadsheets, SQL reporting, dashboarding, and workplace productivity tools for operations and analyst roles.",
    outcomes: [
      "Clean, analyze, and visualize datasets in Excel and SQL",
      "Automate recurring office reports and documentation",
      "Present actionable business metrics to stakeholders",
    ],
    syllabus: [
      {
        module: "Module 1: Workplace Productivity & Spreadsheets",
        topics: ["Advanced Excel formulas & pivot tables", "Data cleaning & validation rules", "Professional document & deck preparation"],
      },
      {
        module: "Module 2: SQL & Relational Reporting",
        topics: ["SELECT, JOIN, and aggregation queries", "Designing summary views", "Exporting and auditing operational reports"],
      },
      {
        module: "Module 3: Applied Dashboards",
        topics: ["KPI selection & chart design", "Weekly MIS reporting capstone", "Interview & portfolio readiness"],
      },
    ],
    eligibility: "10+2 or graduate in any stream",
    certification: "KSDF Certified Data & Office Operations Specialist",
  },
  {
    slug: "industrial-iot-embedded-systems",
    title: "Industrial IoT & Embedded Systems",
    category: "Electronics",
    duration: "14 Weeks",
    mode: "In-Person Lab",
    level: "Intermediate",
    summary:
      "Hands-on microcontroller programming, sensor interfacing, PCB basics, and industrial telemetry diagnostics.",
    outcomes: [
      "Program microcontrollers and interface analog/digital sensors",
      "Diagnose circuit faults using multimeters and oscilloscopes",
      "Build connected monitoring prototypes for field environments",
    ],
    syllabus: [
      {
        module: "Module 1: Electronics & Circuit Diagnostics",
        topics: ["DC/AC fundamentals & safety", "Soldering, breadboarding, and multimeter testing", "Reading schematics & datasheets"],
      },
      {
        module: "Module 2: Embedded C & Microcontrollers",
        topics: ["GPIO, ADC, PWM, and UART/I2C/SPI", "Sensor calibration & actuator control", "Firmware debugging"],
      },
      {
        module: "Module 3: Connected Telemetry Project",
        topics: ["Wireless data transmission basics", "Field enclosure & power management", "Live hardware demonstration"],
      },
    ],
    eligibility: "ITI, Diploma, or 10+2 (Science/Vocational)",
    certification: "KSDF Certified Embedded & IoT Technician",
  },
  {
    slug: "solar-pv-installation-maintenance",
    title: "Solar PV Installation & Maintenance",
    category: "Electronics",
    duration: "10 Weeks",
    mode: "Field + Lab",
    level: "Beginner",
    summary:
      "Practical training in rooftop solar sizing, inverter wiring, earthing, safety compliance, and preventive maintenance.",
    outcomes: [
      "Assess site shading, load requirements, and panel sizing",
      "Install and test DC/AC cabling, inverters, and earthing systems",
      "Perform routine fault-finding and preventive maintenance",
    ],
    syllabus: [
      {
        module: "Module 1: Solar Energy & Site Assessment",
        topics: ["PV cell & module characteristics", "Load calculation & system sizing", "Roof structure & orientation checks"],
      },
      {
        module: "Module 2: Installation & Electrical Safety",
        topics: ["Mounting structures & DC stringing", "Inverter, battery, and earthing setup", "PPE & lockout/tagout protocols"],
      },
      {
        module: "Module 3: Commissioning & Maintenance",
        topics: ["Performance testing & commissioning", "Troubleshooting common faults", "Field practicum"],
      },
    ],
    eligibility: "10th pass or ITI Electrician",
    certification: "KSDF Certified Solar PV Technician",
  },
  {
    slug: "accounting-gst-tally-operations",
    title: "Accounting, GST & Tally Operations",
    category: "Business",
    duration: "12 Weeks",
    mode: "In-Person Lab",
    level: "Beginner",
    summary:
      "Job-ready bookkeeping, GST return preparation, payroll basics, and TallyPrime workflows for MSMEs.",
    outcomes: [
      "Maintain day-to-day ledgers, vouchers, and bank reconciliations",
      "Prepare GST invoices, GSTR summaries, and TDS records",
      "Manage inventory and payroll entries in TallyPrime",
    ],
    syllabus: [
      {
        module: "Module 1: Practical Accounting Foundations",
        topics: ["Double-entry bookkeeping & trial balance", "Bank reconciliation & petty cash", "Financial statement basics"],
      },
      {
        module: "Module 2: TallyPrime & Inventory",
        topics: ["Company creation & voucher workflows", "GST-compliant invoicing", "Stock & godown management"],
      },
      {
        module: "Module 3: GST & Compliance Filing",
        topics: ["GSTR-1 & GSTR-3B preparation", "TDS & payroll fundamentals", "Mock audit & assessment"],
      },
    ],
    eligibility: "10+2 (Commerce preferred, open to all streams)",
    certification: "KSDF Certified Accounts & GST Executive",
  },
  {
    slug: "retail-micro-enterprise-management",
    title: "Retail & Micro-Enterprise Management",
    category: "Business",
    duration: "8 Weeks",
    mode: "Hybrid (Lab + Field)",
    level: "Beginner",
    summary:
      "Customer service, inventory control, digital payments, and local enterprise planning for aspiring entrepreneurs.",
    outcomes: [
      "Manage store inventory, pricing, and supplier relationships",
      "Use digital POS, UPI, and basic bookkeeping tools",
      "Draft a practical micro-enterprise business plan",
    ],
    syllabus: [
      {
        module: "Module 1: Retail Operations & Customer Experience",
        topics: ["Store layout & merchandising", "Customer communication & grievance handling", "POS & digital payment workflows"],
      },
      {
        module: "Module 2: Inventory & Unit Economics",
        topics: ["Stock rotation & reorder levels", "Margin calculation & cost control", "Vendor negotiation"],
      },
      {
        module: "Module 3: Micro-Enterprise Launchpad",
        topics: ["Business registration & compliance overview", "Local marketing & WhatsApp Commerce", "Pitching your enterprise plan"],
      },
    ],
    eligibility: "10th pass or equivalent",
    certification: "KSDF Certified Retail & Enterprise Associate",
  },
];

export type DistrictName = "Jajpur" | "Cuttack" | "Bhubaneswar";

export interface CenterItem {
  id: string;
  name: string;
  district: DistrictName;
  address: string;
  phone: string;
  hours: string;
  facilities: string[];
  programs: string[];
}

export const CENTERS: CenterItem[] = [
  {
    id: "jajpur-bidapada",
    name: "KSDF Bidapada Flagship Center",
    district: "Jajpur",
    address: "At-Bidapada, PO-Sayedpur, PS-Binjharpur, Jajpur, Odisha 755027",
    phone: "+91 6728 240 112",
    hours: "Mon – Sat · 8:30 AM – 5:30 PM",
    facilities: ["40-Seat Computer Lab", "Electronics & IoT Workbench", "Solar Rooftop Rig", "Counseling Desk"],
    programs: ["Digital", "Electronics", "Business"],
  },
  {
    id: "cuttack-link-road",
    name: "KSDF Cuttack Skill Hub",
    district: "Cuttack",
    address: "Plot 42, Link Road, Near Badambadi Bus Stand, Cuttack, Odisha 753012",
    phone: "+91 671 231 4480",
    hours: "Mon – Sat · 9:00 AM – 6:00 PM",
    facilities: ["Digital & Tally Lab", "Placement Cell", "Smart Classroom"],
    programs: ["Digital", "Business"],
  },
  {
    id: "bhubaneswar-saheed-nagar",
    name: "KSDF Bhubaneswar Innovation Center",
    district: "Bhubaneswar",
    address: "2nd Floor, Janpath Tower, Saheed Nagar, Bhubaneswar, Odisha 751007",
    phone: "+91 674 254 9021",
    hours: "Mon – Sat · 9:00 AM – 6:30 PM",
    facilities: ["Full-Stack & Analytics Lab", "Embedded Systems Studio", "Employer Interview Suites"],
    programs: ["Digital", "Electronics"],
  },
];
