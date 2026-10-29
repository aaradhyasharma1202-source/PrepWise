import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  initialStudents,
  initialSubjects,
  initialAssignments,
  initialExams,
  initialSchedule,
  initialActivityLogs,
} from '../data/adminData';

export const adminService = {
  // 1. Students / Profiles
  async getStudents() {
    if (!isSupabaseConfigured() || !supabase) {
      return { data: initialStudents, error: null };
    }
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formatted = (data || []).map((p) => ({
        id: p.id,
        enrollmentId: p.enrollment_id || 'PW-2024-001',
        name: p.full_name,
        email: p.email,
        department: p.department || 'Computer Science',
        semester: p.semester || 'Semester 4',
        status: p.role === 'admin' ? 'Active' : (p.attendance_rate < 70 ? 'Probation' : 'Active'),
        attendanceRate: Number(p.attendance_rate) || 90,
        cgpa: Number(p.cgpa) || 3.5,
        registrationDate: p.created_at ? p.created_at.split('T')[0] : '2024-01-15',
        phone: p.phone || '',
        avatar: p.avatar || (p.full_name ? p.full_name[0].toUpperCase() : 'S'),
        enrolledSubjects: ['CS301', 'CS302', 'CS303'],
      }));

      return { data: formatted.length > 0 ? formatted : initialStudents, error: null };
    } catch (err) {
      console.warn('Falling back to local students dataset:', err);
      return { data: initialStudents, error: err };
    }
  },

  async updateStudent(id, fields) {
    if (!isSupabaseConfigured() || !supabase) {
      return { success: true };
    }
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: fields.name,
          department: fields.department,
          semester: fields.semester,
          attendance_rate: fields.attendanceRate,
          cgpa: fields.cgpa,
          phone: fields.phone,
        })
        .eq('id', id);

      if (error) throw error;
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  async deleteStudent(id) {
    if (!isSupabaseConfigured() || !supabase) {
      return { success: true };
    }
    try {
      const { error } = await supabase.from('profiles').delete().eq('id', id);
      if (error) throw error;
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  // 2. Subjects
  async getSubjects() {
    if (!isSupabaseConfigured() || !supabase) {
      return { data: initialSubjects, error: null };
    }
    try {
      const { data, error } = await supabase
        .from('subjects')
        .select('*')
        .order('code', { ascending: true });

      if (error) throw error;

      const formatted = (data || []).map((s) => ({
        id: s.id,
        code: s.code,
        name: s.name,
        shortName: s.short_name || s.name,
        department: s.department,
        semester: s.semester,
        credits: s.credits,
        faculty: s.faculty,
        difficulty: s.difficulty,
        enrolledStudents: 120,
        syllabusProgress: s.syllabus_progress || 0,
        topicsCount: s.topics_count || 6,
      }));

      return { data: formatted.length > 0 ? formatted : initialSubjects, error: null };
    } catch (err) {
      return { data: initialSubjects, error: err };
    }
  },

  async createSubject(sub) {
    if (!isSupabaseConfigured() || !supabase) {
      return { data: { id: `sub-${Date.now()}`, ...sub }, error: null };
    }
    try {
      const { data, error } = await supabase
        .from('subjects')
        .insert({
          code: sub.code.toUpperCase(),
          name: sub.name,
          short_name: sub.shortName || sub.name,
          department: sub.department,
          semester: sub.semester,
          credits: Number(sub.credits) || 4,
          faculty: sub.faculty,
          difficulty: sub.difficulty,
          syllabus_progress: Number(sub.syllabusProgress) || 0,
        })
        .select()
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err.message };
    }
  },

  async updateSubject(id, sub) {
    if (!isSupabaseConfigured() || !supabase) {
      return { success: true };
    }
    try {
      const { error } = await supabase
        .from('subjects')
        .update({
          name: sub.name,
          short_name: sub.shortName,
          department: sub.department,
          semester: sub.semester,
          credits: sub.credits,
          faculty: sub.faculty,
          difficulty: sub.difficulty,
          syllabus_progress: sub.syllabusProgress,
        })
        .eq('id', id);

      if (error) throw error;
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  async deleteSubject(id) {
    if (!isSupabaseConfigured() || !supabase) {
      return { success: true };
    }
    try {
      const { error } = await supabase.from('subjects').delete().eq('id', id);
      if (error) throw error;
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  // 3. Assignments
  async getAssignments() {
    if (!isSupabaseConfigured() || !supabase) {
      return { data: initialAssignments, error: null };
    }
    try {
      const { data, error } = await supabase
        .from('assignments')
        .select('*')
        .order('due_date', { ascending: true });

      if (error) throw error;

      const formatted = (data || []).map((a) => ({
        id: a.id,
        title: a.title,
        subjectCode: a.subject_code,
        subjectName: a.subject_name,
        dueDate: a.due_date ? a.due_date.split('T')[0] : '2026-11-15',
        maxMarks: a.max_marks,
        submissionsCount: 85,
        totalStudents: 120,
        status: a.status,
      }));

      return { data: formatted.length > 0 ? formatted : initialAssignments, error: null };
    } catch (err) {
      return { data: initialAssignments, error: err };
    }
  },

  async createAssignment(asg) {
    if (!isSupabaseConfigured() || !supabase) {
      return { data: { id: `asg-${Date.now()}`, ...asg }, error: null };
    }
    try {
      const { data, error } = await supabase
        .from('assignments')
        .insert({
          title: asg.title,
          subject_code: asg.subjectCode,
          subject_name: asg.subjectName || asg.subjectCode,
          due_date: new Date(asg.dueDate).toISOString(),
          max_marks: Number(asg.maxMarks) || 100,
          status: asg.status || 'Published',
        })
        .select()
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err.message };
    }
  },

  async deleteAssignment(id) {
    if (!isSupabaseConfigured() || !supabase) {
      return { success: true };
    }
    try {
      const { error } = await supabase.from('assignments').delete().eq('id', id);
      if (error) throw error;
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  // 4. Exams
  async getExams() {
    if (!isSupabaseConfigured() || !supabase) {
      return { data: initialExams, error: null };
    }
    try {
      const { data, error } = await supabase
        .from('exams')
        .select('*')
        .order('exam_date', { ascending: true });

      if (error) throw error;

      const formatted = (data || []).map((e) => ({
        id: e.id,
        subjectCode: e.subject_code,
        subjectName: e.subject_name,
        type: e.type,
        date: e.exam_date ? e.exam_date.split('T')[0] : '2026-11-20',
        time: e.time_slot,
        venue: e.venue,
        durationMinutes: e.duration_minutes,
        registeredStudents: e.registered_students || 120,
        status: e.status,
      }));

      return { data: formatted.length > 0 ? formatted : initialExams, error: null };
    } catch (err) {
      return { data: initialExams, error: err };
    }
  },

  async createExam(exam) {
    if (!isSupabaseConfigured() || !supabase) {
      return { data: { id: `ex-${Date.now()}`, ...exam }, error: null };
    }
    try {
      const { data, error } = await supabase
        .from('exams')
        .insert({
          subject_code: exam.subjectCode,
          subject_name: exam.subjectName || exam.subjectCode,
          type: exam.type,
          exam_date: new Date(exam.date).toISOString(),
          time_slot: exam.time || '10:00 AM - 01:00 PM',
          venue: exam.venue || 'Main Auditorium',
          duration_minutes: Number(exam.durationMinutes) || 180,
          registered_students: Number(exam.registeredStudents) || 120,
          status: 'Upcoming',
        })
        .select()
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err.message };
    }
  },

  async deleteExam(id) {
    if (!isSupabaseConfigured() || !supabase) {
      return { success: true };
    }
    try {
      const { error } = await supabase.from('exams').delete().eq('id', id);
      if (error) throw error;
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  // 5. Timetable / Schedule
  async getSchedule() {
    if (!isSupabaseConfigured() || !supabase) {
      return { data: initialSchedule, error: null };
    }
    try {
      const { data, error } = await supabase
        .from('timetable_slots')
        .select('*')
        .order('day', { ascending: true });

      if (error) throw error;

      const formatted = (data || []).map((s) => ({
        id: s.id,
        day: s.day,
        time: s.time_slot,
        subjectCode: s.subject_code,
        subjectName: s.subject_name,
        type: s.type,
        venue: s.venue,
        faculty: s.faculty,
      }));

      return { data: formatted.length > 0 ? formatted : initialSchedule, error: null };
    } catch (err) {
      return { data: initialSchedule, error: err };
    }
  },

  async createScheduleSlot(slot) {
    if (!isSupabaseConfigured() || !supabase) {
      return { data: { id: slot.id || `sch-${Date.now()}`, ...slot }, error: null };
    }
    try {
      let subjectUUID = null;
      if (slot.subjectId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slot.subjectId)) {
        subjectUUID = slot.subjectId;
      } else if (slot.subjectCode) {
        const { data: matchedSub } = await supabase
          .from('subjects')
          .select('id')
          .eq('code', slot.subjectCode)
          .maybeSingle();
        if (matchedSub?.id) subjectUUID = matchedSub.id;
      }

      const payload = {
        day: slot.day,
        time_slot: slot.time,
        subject_code: slot.subjectCode,
        subject_name: slot.subjectName || slot.subjectCode,
        type: slot.type || 'Lecture',
        venue: slot.venue,
        faculty: slot.faculty || 'Unassigned',
      };
      if (subjectUUID) {
        payload.subject_id = subjectUUID;
      }

      const { data, error } = await supabase
        .from('timetable_slots')
        .insert(payload)
        .select()
        .single();

      if (error) {
        console.warn('Notice from Supabase schedule slot insert:', error.message);
        return { data: { id: slot.id || `sch-${Date.now()}`, ...slot }, error: error.message };
      }
      return { data: { ...slot, id: data.id }, error: null };
    } catch (err) {
      console.warn('Error saving schedule slot in Supabase, preserved locally:', err);
      return { data: { id: slot.id || `sch-${Date.now()}`, ...slot }, error: err.message };
    }
  },

  async deleteScheduleSlot(id) {
    if (!isSupabaseConfigured() || !supabase) {
      return { success: true };
    }
    try {
      const { error } = await supabase.from('timetable_slots').delete().eq('id', id);
      if (error) throw error;
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  // 6. Activity Logs
  async getActivityLogs() {
    if (!isSupabaseConfigured() || !supabase) {
      return { data: initialActivityLogs, error: null };
    }
    try {
      const { data, error } = await supabase
        .from('activity_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;

      const formatted = (data || []).map((l) => ({
        id: l.id,
        type: l.type,
        title: l.title,
        description: l.description,
        time: l.created_at ? new Date(l.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recently',
        tag: l.tag || 'System',
      }));

      return { data: formatted.length > 0 ? formatted : initialActivityLogs, error: null };
    } catch (err) {
      return { data: initialActivityLogs, error: err };
    }
  },

  async logActivity(type, title, description, tag = 'Admin') {
    if (!isSupabaseConfigured() || !supabase) {
      return { success: true };
    }
    try {
      await supabase.from('activity_logs').insert({
        type,
        title,
        description,
        tag,
      });
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },
};
