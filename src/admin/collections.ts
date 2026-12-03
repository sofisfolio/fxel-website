// Describes each admin-editable table. The generic editor in Collection.tsx
// builds its list and form from this config, so adding a content type means
// adding an entry here (plus the table and RLS policies in Supabase).

export type FieldType = 'text' | 'textarea' | 'url' | 'date' | 'datetime' | 'number' | 'list' | 'select' | 'email' | 'readonly';

export interface Field {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: string[];
  hint?: string;
  listOnly?: boolean; // hidden from the form
}

export interface Collection {
  table: string;
  label: string;
  singular: string;
  titleKey: string;
  listKeys: string[];
  hasSlug: boolean;
  publishable: boolean;
  fields: Field[];
}

const publishing: Field[] = [
  { key: 'status', label: 'Status', type: 'select', options: ['draft', 'published'], required: true },
  {
    key: 'published_at',
    label: 'Publish at',
    type: 'datetime',
    hint: 'Leave empty to publish immediately. Set a future time to schedule.',
  },
  { key: 'sort_order', label: 'Display order', type: 'number', hint: 'Lower numbers show first.' },
];

export const collections: Record<string, Collection> = {
  'case-studies': {
    table: 'case_studies',
    label: 'Case studies',
    singular: 'case study',
    titleKey: 'title',
    listKeys: ['title', 'category', 'status', 'published_at'],
    hasSlug: true,
    publishable: true,
    fields: [
      { key: 'title', label: 'Client / project name', type: 'text', required: true },
      { key: 'slug', label: 'URL slug', type: 'text', required: true, hint: 'Used in the page address, e.g. /case-studies/my-client' },
      { key: 'tagline', label: 'Tagline', type: 'text' },
      { key: 'summary', label: 'Summary (listing card)', type: 'textarea' },
      { key: 'category', label: 'Category', type: 'text', hint: 'e.g. Debt advisory, Equity' },
      { key: 'body', label: 'Full story (Markdown)', type: 'textarea' },
      { key: 'cover_url', label: 'Cover image URL', type: 'url' },
      { key: 'pdf_url', label: 'PDF URL', type: 'url' },
      { key: 'video_url', label: 'Video URL', type: 'url' },
      { key: 'website_url', label: 'Client website URL', type: 'url' },
      { key: 'services', label: 'Services', type: 'list', hint: 'Comma separated' },
      { key: 'industries', label: 'Industries', type: 'list', hint: 'Comma separated' },
      { key: 'tech_stack', label: 'Tech stack', type: 'list', hint: 'Comma separated' },
      ...publishing,
    ],
  },
  blogs: {
    table: 'blog_posts',
    label: 'Blog posts',
    singular: 'post',
    titleKey: 'title',
    listKeys: ['title', 'category', 'status', 'published_at'],
    hasSlug: true,
    publishable: true,
    fields: [
      { key: 'title', label: 'Title', type: 'text', required: true },
      { key: 'slug', label: 'URL slug', type: 'text', required: true },
      { key: 'excerpt', label: 'Excerpt', type: 'textarea', hint: 'Shown on the listing page' },
      { key: 'category', label: 'Category', type: 'text' },
      { key: 'author', label: 'Author', type: 'text' },
      { key: 'body', label: 'Body (Markdown)', type: 'textarea' },
      { key: 'cover_url', label: 'Cover image URL', type: 'url' },
      { key: 'meta_description', label: 'Meta description', type: 'textarea', hint: 'Up to about 160 characters, shown in search results' },
      { key: 'keywords', label: 'Keywords', type: 'list', hint: 'Comma separated' },
      ...publishing,
    ],
  },
  jobs: {
    table: 'jobs',
    label: 'Jobs',
    singular: 'job',
    titleKey: 'title',
    listKeys: ['title', 'location', 'status', 'closes_at'],
    hasSlug: true,
    publishable: true,
    fields: [
      { key: 'title', label: 'Job title', type: 'text', required: true },
      { key: 'slug', label: 'URL slug', type: 'text', required: true },
      { key: 'department', label: 'Department', type: 'text' },
      { key: 'location', label: 'Location', type: 'text' },
      { key: 'employment_type', label: 'Employment type', type: 'text', hint: 'e.g. Full-time, Contract' },
      { key: 'description', label: 'Description (Markdown)', type: 'textarea' },
      { key: 'apply_url', label: 'Apply URL', type: 'url', hint: 'Leave empty to send applicants to the contact page' },
      { key: 'closes_at', label: 'Applications close', type: 'date' },
      ...publishing,
    ],
  },
  testimonials: {
    table: 'testimonials',
    label: 'Testimonials',
    singular: 'testimonial',
    titleKey: 'person_name',
    listKeys: ['person_name', 'company', 'status'],
    hasSlug: false,
    publishable: true,
    fields: [
      { key: 'quote', label: 'Quote', type: 'textarea', required: true },
      { key: 'person_name', label: 'Person name', type: 'text', required: true },
      { key: 'role', label: 'Role', type: 'text' },
      { key: 'company', label: 'Company', type: 'text' },
      ...publishing,
    ],
  },
  leads: {
    table: 'leads',
    label: 'Enquiries',
    singular: 'enquiry',
    titleKey: 'name',
    listKeys: ['name', 'company', 'service', 'status', 'created_at'],
    hasSlug: false,
    publishable: false,
    fields: [
      { key: 'name', label: 'Name', type: 'readonly' },
      { key: 'email', label: 'Email', type: 'readonly' },
      { key: 'company', label: 'Company', type: 'readonly' },
      { key: 'service', label: 'Service of interest', type: 'readonly' },
      { key: 'message', label: 'Message', type: 'readonly' },
      {
        key: 'status',
        label: 'Status',
        type: 'select',
        options: ['new', 'contacted', 'qualified', 'won', 'lost', 'spam'],
        required: true,
      },
    ],
  },
};
