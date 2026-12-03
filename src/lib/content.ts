import { supabase } from './supabase';

// Published items only: RLS already enforces this for anonymous visitors,
// the filter here keeps the query intent explicit.
const publishedNow = (q: any) =>
  q.eq('status', 'published').or(`published_at.is.null,published_at.lte.${new Date().toISOString()}`);

export interface CaseStudy {
  id: string;
  slug: string;
  title: string;
  tagline: string | null;
  summary: string | null;
  category: string | null;
  body: string | null;
  cover_url: string | null;
  pdf_url: string | null;
  video_url: string | null;
  website_url: string | null;
  industries: string[];
  services: string[];
  tech_stack: string[];
  published_at: string | null;
  sort_order: number;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  category: string | null;
  author: string | null;
  body: string | null;
  cover_url: string | null;
  meta_description: string | null;
  keywords: string[];
  published_at: string | null;
}

export interface Job {
  id: string;
  slug: string;
  title: string;
  department: string | null;
  location: string | null;
  employment_type: string | null;
  description: string | null;
  apply_url: string | null;
  closes_at: string | null;
  published_at: string | null;
}

export interface Testimonial {
  id: string;
  quote: string;
  person_name: string;
  role: string | null;
  company: string | null;
}

export async function getCaseStudies(limit?: number) {
  let q = publishedNow(supabase.from('case_studies').select('*')).order('sort_order').order('published_at', { ascending: false });
  if (limit) q = q.limit(limit);
  const { data, error } = await q;
  if (error) throw error;
  return data as CaseStudy[];
}

export async function getCaseStudy(slug: string) {
  const { data, error } = await publishedNow(supabase.from('case_studies').select('*').eq('slug', slug)).maybeSingle();
  if (error) throw error;
  return data as CaseStudy | null;
}

export async function getBlogPosts(limit?: number) {
  let q = publishedNow(supabase.from('blog_posts').select('*')).order('published_at', { ascending: false });
  if (limit) q = q.limit(limit);
  const { data, error } = await q;
  if (error) throw error;
  return data as BlogPost[];
}

export async function getBlogPost(slug: string) {
  const { data, error } = await publishedNow(supabase.from('blog_posts').select('*').eq('slug', slug)).maybeSingle();
  if (error) throw error;
  return data as BlogPost | null;
}

export async function getJobs() {
  const { data, error } = await publishedNow(supabase.from('jobs').select('*')).order('published_at', { ascending: false });
  if (error) throw error;
  return data as Job[];
}

export async function getJob(slug: string) {
  const { data, error } = await publishedNow(supabase.from('jobs').select('*').eq('slug', slug)).maybeSingle();
  if (error) throw error;
  return data as Job | null;
}

export async function getTestimonials(limit?: number) {
  let q = publishedNow(supabase.from('testimonials').select('*')).order('sort_order');
  if (limit) q = q.limit(limit);
  const { data, error } = await q;
  if (error) throw error;
  return data as Testimonial[];
}

export async function submitLead(lead: {
  name: string;
  email: string;
  company?: string;
  service?: string;
  message?: string;
}) {
  const { error } = await supabase.from('leads').insert({ ...lead, source: 'contact-form' });
  if (error) throw error;
}
