import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from '../../utils/supabase/info';

export const supabase = createClient(
  `https://${projectId}.supabase.co`,
  publicAnonKey
);

// ── Types matching your Supabase tables ───────────────

export interface DbSection {
  id: string;          // e.g. 's1'
  name: string;        // e.g. 'Seksyen 1'
  full_name: string;
}

export interface DbTask {
  id: number;
  section_id: string;
  bil: number;
  aktiviti: string;
  sasaran: number;
  unit: string;
  type: 'percent' | 'count';
  pencapaian: number;
  status: 'Selesai' | 'Dalam Proses' | 'Belum Mula';
  updated_at?: string;
  updated_by?: string;
}

export interface DbMeetingReport {
  id: string;
  title: string;
  section_id: string;
  uploader: string;
  date?: string;       // may not exist in older table
  size?: string;
  file_url?: string;
  created_at?: string;
}

export interface DbAccessRequest {
  id: string;
  name: string;
  email: string;
  section: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  password?: string;
  created_at?: string;
}

// ── Access Requests ───────────────────────────────────
export async function sbGetRequests(): Promise<DbAccessRequest[]> {
  try {
    const { data, error } = await supabase
      .from('access_requests')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) return []; // table not yet created — silent fail
    return data ?? [];
  } catch { return []; }
}

export async function sbSubmitRequest(req: Omit<DbAccessRequest, 'id' | 'created_at' | 'status'>): Promise<void> {
  const { error } = await supabase.from('access_requests').insert({ ...req, status: 'pending' });
  if (error) console.error('sbSubmitRequest:', error.message);
}

export async function sbApproveRequest(id: string, password: string): Promise<void> {
  const { error } = await supabase.from('access_requests').update({ status: 'approved', password }).eq('id', id);
  if (error) console.error('sbApproveRequest:', error.message);
}

export async function sbRejectRequest(id: string): Promise<void> {
  const { error } = await supabase.from('access_requests').update({ status: 'rejected' }).eq('id', id);
  if (error) console.error('sbRejectRequest:', error.message);
}

// ── Tasks — kemaskini pencapaian ──────────────────────
export async function sbUpdatePencapaian(
  taskId: number,
  pencapaian: number,
  updatedBy: string
): Promise<void> {
  const { error } = await supabase.from('tasks').upsert({
    id: taskId,
    pencapaian,
    updated_by: updatedBy,
    updated_at: new Date().toISOString(),
  }, { onConflict: 'id' });
  if (error) console.error('sbUpdatePencapaian:', error.message);
}

export async function sbGetPencapaian(): Promise<Record<number, number>> {
  const { data, error } = await supabase.from('tasks').select('id, pencapaian');
  if (error) { console.error('sbGetPencapaian:', error.message); return {}; }
  const map: Record<number, number> = {};
  (data ?? []).forEach(row => { map[row.id] = row.pencapaian; });
  return map;
}

// ── Meeting Reports ───────────────────────────────────
export async function sbGetReports(): Promise<DbMeetingReport[]> {
  try {
    const { data, error } = await supabase
      .from('meeting_reports')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) return [];
    return data ?? [];
  } catch { return []; }
}

// Upload PDF file to Supabase Storage and save record
export async function sbUploadReport(
  file: File,
  sectionId: string,
  uploader: string
): Promise<DbMeetingReport | null> {
  const fileName = `${sectionId}/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;

  // 1. Upload file to Storage bucket
  const { error: uploadError } = await supabase.storage
    .from('meeting-reports')
    .upload(fileName, file, { upsert: false });

  if (uploadError) {
    console.error('sbUploadReport storage:', uploadError.message);
    // If bucket doesn't exist yet, still save record without URL
  }

  // 2. Get public URL
  const { data: urlData } = supabase.storage
    .from('meeting-reports')
    .getPublicUrl(fileName);
  const file_url = uploadError ? undefined : urlData.publicUrl;

  // 3. Save record in DB
  const sizeMB = (file.size / 1024 / 1024).toFixed(1);
  const payload: Record<string, string> = {
    title:      file.name.replace('.pdf', ''),
    section_id: sectionId,
    uploader:   uploader,
    size:       `${sizeMB} MB`,
  };
  if (file_url) payload['file_url'] = file_url;

  const { data, error } = await supabase.from('meeting_reports').insert(payload).select().single();
  if (error) { console.error('sbUploadReport db:', error.message); return null; }
  return data;
}

export async function sbAddReport(report: Omit<DbMeetingReport, 'id' | 'created_at'>): Promise<DbMeetingReport | null> {
  const payload: Record<string, string> = {
    title:      report.title,
    section_id: report.section_id,
    uploader:   report.uploader,
  };
  if (report.size)     payload['size']     = report.size;
  if (report.file_url) payload['file_url'] = report.file_url;
  const { data, error } = await supabase.from('meeting_reports').insert(payload).select().single();
  if (error) { console.error('sbAddReport:', error.message); return null; }
  return data;
}

export async function sbUpdateReport(id: string, title: string): Promise<void> {
  const { error } = await supabase.from('meeting_reports').update({ title }).eq('id', id);
  if (error) console.error('sbUpdateReport:', error.message);
}

export async function sbDeleteReport(id: string): Promise<void> {
  const { error } = await supabase.from('meeting_reports').delete().eq('id', id);
  if (error) console.error('sbDeleteReport:', error.message);
}
