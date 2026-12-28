import { z } from "zod";

export const CMS_SLUGS = ["home", "about", "courses", "centers", "inquire"] as const;
export type CmsSlug = (typeof CMS_SLUGS)[number];

export const seoSchema = z.object({
  metaTitle: z.string().min(2).max(120),
  metaDescription: z.string().min(10).max(240),
  ogImage: z
    .string()
    .max(300)
    .refine(
      (v) => v === "" || v.startsWith("/") || v.startsWith("https://"),
      "OG image must be a relative path or https URL"
    )
    .default("/images/stitch/hero-banner-a318a5.jpg"),
});

export const cmsPageContentSchema = z.object({
  seo: seoSchema,
  heroKicker: z.string().min(2).max(120),
  heroTitle: z.string().min(2).max(180),
  heroHighlight: z.string().max(120).default(""),
  heroLead: z.string().min(5).max(400),
  primaryCtaLabel: z.string().max(60).default(""),
  secondaryCtaLabel: z.string().max(60).default(""),
  bannerTitle: z.string().max(180).default(""),
  bannerLead: z.string().max(400).default(""),
  contactPhone: z.string().max(60).default(""),
  contactHours: z.string().max(100).default(""),
});

export type CmsPageContent = z.infer<typeof cmsPageContentSchema>;

export const CMS_PAGE_META: Record<
  CmsSlug,
  { label: string; route: string; description: string }
> = {
  home: {
    label: "Home Page",
    route: "/",
    description: "Hero copy, primary CTAs, final call-to-action banner, and SEO metadata.",
  },
  about: {
    label: "About Page",
    route: "/about",
    description: "Hero header, mission headline, motto card, and SEO metadata.",
  },
  courses: {
    label: "Courses Page",
    route: "/courses",
    description: "Catalog header copy, counseling CTA banner, and SEO metadata.",
  },
  centers: {
    label: "Centers Page",
    route: "/centers",
    description: "Campuses header copy, visiting hours card, and SEO metadata.",
  },
  inquire: {
    label: "Admissions / Inquire",
    route: "/inquire",
    description: "Admissions header copy, helpline info, and SEO metadata.",
  },
};

export const CMS_DEFAULTS: Record<CmsSlug, CmsPageContent> = {
  home: {
    seo: {
      metaTitle: "Keshab Skill Development Foundation | Skill Training in Odisha",
      metaDescription:
        "Practical Digital, Electronics, and Business skill training across Jajpur, Cuttack, and Bhubaneswar with QR-verified certificates.",
      ogImage: "/images/stitch/hero-banner-a318a5.jpg",
    },
    heroKicker: "Where Potential Becomes Possibility",
    heroTitle: "Your Skills.",
    heroHighlight: "Your Future.",
    heroLead:
      "Build practical expertise, discover new opportunities and take your first step towards a meaningful career.",
    primaryCtaLabel: "Explore Courses",
    secondaryCtaLabel: "Apply for Admission",
    bannerTitle: "Your Potential. Your Journey.",
    bannerLead:
      "Take the first step towards building your practical knowledge, confidence, and career with Keshab Skill Development Foundation.",
    contactPhone: "+91 6728 240 112",
    contactHours: "Mon–Sat · 9:00 AM – 6:00 PM",
  },
  about: {
    seo: {
      metaTitle: "About Us | Keshab Skill Development Foundation",
      metaDescription:
        "Registered Non-Profit Company (CIN: U85221OD2026NPL055882, ROC Cuttack) delivering lab-first vocational education across Odisha.",
      ogImage: "/images/stitch/practical_workshop_wide.jpg",
    },
    heroKicker: "About Keshab Skill Development Foundation",
    heroTitle: "Empowering Odisha’s Youth Through",
    heroHighlight: "Practical Mastery.",
    heroLead:
      "Registered as a Non-Profit Company under ROC Cuttack (CIN: U85221OD2026NPL055882), KSDF bridges classroom theory and local industry employability with real lab training.",
    primaryCtaLabel: "Partner With Us",
    secondaryCtaLabel: "Verify a Certificate",
    bannerTitle: "Education That Goes Beyond the Classroom",
    bannerLead:
      "Too many graduates leave college without touching the tools employers use every day. At KSDF, every learner spends the majority of batch hours at dedicated lab benches.",
    contactPhone: "+91 6728 240 112",
    contactHours: "At-Bidapada, Jajpur · Cuttack · Bhubaneswar",
  },
  courses: {
    seo: {
      metaTitle: "Course Catalog | Keshab Skill Development Foundation",
      metaDescription:
        "Explore structured 6-to-16 week Digital, Electronics, and Business skill programs with hands-on labs and QR-verified certificates.",
      ogImage: "/images/stitch/course_digital_web.jpg",
    },
    heroKicker: "KSDF Course Catalog · 2026 Admissions Open",
    heroTitle: "Practical Programs Built for",
    heroHighlight: "Real Careers.",
    heroLead:
      "Explore structured classroom and lab tracks across Digital, Electronics, and Business. Every program combines hands-on equipment practice with QR-verified assessment.",
    primaryCtaLabel: "Request Counseling",
    secondaryCtaLabel: "",
    bannerTitle: "Speak With a KSDF Academic Counselor",
    bannerLead:
      "Visit our Bidapada, Cuttack, or Bhubaneswar centers or submit an admission enquiry for free guidance on batch timings and prerequisites.",
    contactPhone: "+91 6728 240 112",
    contactHours: "6–16 Weeks · Flexible Batch Durations",
  },
  centers: {
    seo: {
      metaTitle: "Training Centers in Odisha | Keshab Skill Development Foundation",
      metaDescription:
        "Visit authorized KSDF training campuses in Jajpur (Bidapada Flagship), Cuttack (Link Road), and Bhubaneswar (Saheed Nagar).",
      ogImage: "/images/stitch/center_jajpur_campus.jpg",
    },
    heroKicker: "Authorized Odisha Campuses",
    heroTitle: "Training Centers Across",
    heroHighlight: "Odisha.",
    heroLead:
      "Visit our equipped campuses in Jajpur, Cuttack, and Bhubaneswar for morning or afternoon lab batches and academic counseling.",
    primaryCtaLabel: "Book Campus Visit",
    secondaryCtaLabel: "",
    bannerTitle: "Walk-in counseling available at all 3 centers.",
    bannerLead: "",
    contactPhone: "+91 6728 240 112",
    contactHours: "Mon–Sat · 9:00 AM – 6:00 PM",
  },
  inquire: {
    seo: {
      metaTitle: "Admissions & Enquiries | Keshab Skill Development Foundation",
      metaDescription:
        "Submit an admission or partnership enquiry online with KSDF. Our counselors respond within one working day across Odisha.",
      ogImage: "/images/stitch/center_jajpur_campus.jpg",
    },
    heroKicker: "Admissions & Student Counseling",
    heroTitle: "Start Your Skill Journey",
    heroHighlight: "Today.",
    heroLead:
      "Submit your admission enquiry online. Our campus coordinator will call you within one working day to confirm batch availability and schedule a lab visit.",
    primaryCtaLabel: "Submit Admission Enquiry",
    secondaryCtaLabel: "",
    bannerTitle: "Simple 3-Step Enrollment",
    bannerLead: "Fill in your details below. No application fee is charged for counseling or campus visits.",
    contactPhone: "+91 6728 240 112",
    contactHours: "Mon–Sat · 9:00 AM – 6:00 PM",
  },
};

export function isValidCmsSlug(slug: string): slug is CmsSlug {
  return (CMS_SLUGS as readonly string[]).includes(slug);
}
