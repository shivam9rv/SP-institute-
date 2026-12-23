export type HomePayload = {
  hero: { headline: string; body?: string | null; buttons: { label: string; href: string }[] };
  introduction?: { heading?: string | null; body?: string | null } | null;
  programmes: { slug: string; name: string; level: string; is_demo: boolean }[];
  departments: { slug: string; name: string; is_demo: boolean }[];
  why_choose?: { heading?: string | null; body?: string | null } | null;
  research?: { heading?: string | null; body?: string | null } | null;
  campus_life?: { heading?: string | null; body?: string | null } | null;
  news: { slug: string; title: string; excerpt?: string | null; is_demo: boolean }[];
  events: { slug: string; title: string; starts_at: string; is_demo: boolean }[];
  admission_announcement?: { heading?: string | null; body?: string | null } | null;
  announcements: { id: string; title: string; href?: string | null; is_demo: boolean }[];
  is_placeholder?: boolean;
};

export type ProgrammeListItem = {
  slug: string;
  name: string;
  level: string;
  duration_months: number;
  study_mode: string;
  department: string;
  is_demo: boolean;
};

export type ProgrammeDetail = ProgrammeListItem & {
  overview?: string | null;
  eligibility_summary?: string | null;
};

export type DepartmentItem = {
  slug: string;
  name: string;
  summary?: string | null;
  is_demo: boolean;
};

export type NewsItem = { slug: string; title: string; excerpt?: string | null; is_demo: boolean };
export type NewsDetail = { slug: string; title: string; body: string; is_demo: boolean };
export type EventItem = {
  slug: string;
  title: string;
  summary?: string | null;
  venue?: string | null;
  starts_at: string;
  is_demo: boolean;
};
export type EventDetail = EventItem & { body?: string | null };

export type CmsPage = {
  slug: string;
  title: string;
  is_placeholder: boolean;
  sections: { key?: string; heading?: string | null; body?: string | null }[];
};

export type ContactPayload = {
  address: string;
  phone: string;
  email: string;
  departments: { name: string; email: string }[];
};

export type SearchPayload = Record<string, { slug: string; name?: string; title?: string; is_demo: boolean }[]>;
