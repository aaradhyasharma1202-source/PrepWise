import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  subjects as fallbackSubjects,
  studySessions as fallbackSessions,
} from '../data/data';

// LocalStorage persistence cache key for student study sessions/tasks
const SESSIONS_STORAGE_KEY = 'prepwise_study_sessions_v1';

function getStoredSessions() {
  try {
    const raw = localStorage.getItem(SESSIONS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((s) => ({
          ...s,
          date: new Date(s.date),
        }));
      }
    }
  } catch (e) {
    console.warn('Failed to load study sessions from localStorage:', e);
  }
  // Initialize with fallback sessions
  saveStoredSessions(fallbackSessions);
  return fallbackSessions;
}

function saveStoredSessions(sessions) {
  try {
    localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions));
  } catch (e) {
    console.warn('Failed to save study sessions to localStorage:', e);
  }
}

// LocalStorage persistence cache key for subjects and topics
const SUBJECTS_STORAGE_KEY = 'prepwise_subjects_v1';

function getStoredSubjects() {
  try {
    const raw = localStorage.getItem(SUBJECTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((s) => ({
          ...s,
          examDate: s.examDate ? new Date(s.examDate) : new Date(),
        }));
      }
    }
  } catch (e) {
    console.warn('Failed to load subjects from localStorage:', e);
  }
  // Initialize with fallback subjects
  saveStoredSubjects(fallbackSubjects);
  return fallbackSubjects;
}

function saveStoredSubjects(subjects) {
  try {
    localStorage.setItem(SUBJECTS_STORAGE_KEY, JSON.stringify(subjects));
  } catch (e) {
    console.warn('Failed to save subjects to localStorage:', e);
  }
}

// Helper to transform Supabase rows to app domain model
export const studentService = {
  // 1. Fetch Subjects & Topics
  async getSubjects(userId) {
    if (!isSupabaseConfigured() || !supabase) {
      const local = getStoredSubjects();
      return { data: local, error: null };
    }

    try {
      const { data: dbSubjects, error: subError } = await supabase
        .from('subjects')
        .select('*')
        .order('exam_date', { ascending: true });

      if (subError) throw subError;

      // Fetch topics for current user or global topics
      let topicsQuery = supabase.from('topics').select('*');
      if (userId) {
        topicsQuery = topicsQuery.or(`user_id.eq.${userId},user_id.is.null`);
      }
      const { data: dbTopics, error: topError } = await topicsQuery;

      if (topError) console.warn('Could not load topics:', topError);

      const subjectsWithTopics = (dbSubjects || []).map((sub) => {
        const topicsForSub = (dbTopics || []).filter((t) => t.subject_id === sub.id);
        return {
          id: sub.code.toLowerCase(),
          dbId: sub.id,
          name: sub.short_name || sub.name,
          fullName: sub.name,
          code: sub.code,
          examDate: sub.exam_date ? new Date(sub.exam_date) : new Date(Date.now() + 14 * 86400000),
          difficulty: sub.difficulty || 'Medium',
          credits: sub.credits,
          faculty: sub.faculty,
          syllabusProgress: sub.syllabus_progress || 0,
          topics: topicsForSub.map((t) => ({
            id: t.id,
            name: t.name,
            status: t.status || 'not-started',
          })),
        };
      });

      saveStoredSubjects(subjectsWithTopics);
      return { data: subjectsWithTopics, error: null };
    } catch (err) {
      console.error('Error in studentService.getSubjects:', err);
      return { data: getStoredSubjects(), error: err };
    }
  },

  // 2. Add a new Subject
  async createSubject(subjectData) {
    const currentSubjects = getStoredSubjects();
    const newSub = {
      id: subjectData.id || subjectData.code.toLowerCase(),
      name: subjectData.name,
      fullName: subjectData.fullName || subjectData.name,
      code: subjectData.code,
      examDate: subjectData.examDate ? new Date(subjectData.examDate) : new Date(Date.now() + 14 * 86400000),
      difficulty: subjectData.difficulty || 'Medium',
      credits: subjectData.credits || 4,
      faculty: subjectData.faculty || 'Unassigned',
      syllabusProgress: 0,
      topics: subjectData.topics || [],
    };
    saveStoredSubjects([...currentSubjects, newSub]);

    if (!isSupabaseConfigured() || !supabase) {
      return { data: newSub, error: null };
    }

    try {
      const { data, error } = await supabase
        .from('subjects')
        .insert({
          code: subjectData.code.trim().toUpperCase(),
          name: subjectData.fullName || subjectData.name,
          short_name: subjectData.name,
          difficulty: subjectData.difficulty || 'Medium',
          exam_date: subjectData.examDate ? new Date(subjectData.examDate).toISOString() : null,
          credits: 4,
          syllabus_progress: 0,
        })
        .select()
        .single();

      if (error) throw error;
      return { data, error: null };
    } catch (err) {
      return { data: newSub, error: err };
    }
  },

  // 3. Add a Topic to a Subject
  async addTopic(subjectIdentifier, topicName, userId) {
    if (!topicName || !topicName.trim()) {
      return { data: null, error: new Error('Topic name cannot be empty') };
    }

    const trimmedName = topicName.trim();
    const tempId = `t-${Date.now()}`;
    const newTopic = {
      id: tempId,
      name: trimmedName,
      status: 'not-started',
    };

    // Update in local cache first for instant persistence in demo mode & offline
    const currentSubjects = getStoredSubjects();
    const updatedSubjects = currentSubjects.map((sub) => {
      const match =
        sub.id === subjectIdentifier ||
        sub.dbId === subjectIdentifier ||
        sub.code?.toLowerCase() === String(subjectIdentifier).toLowerCase();
      if (match) {
        return {
          ...sub,
          topics: [...(sub.topics || []), newTopic],
        };
      }
      return sub;
    });
    saveStoredSubjects(updatedSubjects);

    if (!isSupabaseConfigured() || !supabase) {
      return { data: newTopic, error: null };
    }

    try {
      // Find the Supabase UUID for this subject if subjectIdentifier is not already a UUID
      let targetDbId = subjectIdentifier;
      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(subjectIdentifier);
      if (!isUUID) {
        const { data: matchedSub } = await supabase
          .from('subjects')
          .select('id')
          .or(`code.ilike.${subjectIdentifier},short_name.ilike.${subjectIdentifier},name.ilike.${subjectIdentifier}`)
          .maybeSingle();

        if (matchedSub?.id) {
          targetDbId = matchedSub.id;
        }
      }

      const insertPayload = {
        name: trimmedName,
        status: 'not-started',
      };
      if (targetDbId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(targetDbId)) {
        insertPayload.subject_id = targetDbId;
      }
      if (userId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)) {
        insertPayload.user_id = userId;
      }

      const { data, error } = await supabase
        .from('topics')
        .insert(insertPayload)
        .select()
        .single();

      if (error) {
        console.warn('Supabase topic insert notice, preserved locally:', error);
        return { data: newTopic, error: null };
      }

      if (data?.id) {
        newTopic.id = data.id;
        const finalSubjects = getStoredSubjects().map((sub) => ({
          ...sub,
          topics: (sub.topics || []).map((t) => (t.id === tempId ? { ...t, id: data.id } : t)),
        }));
        saveStoredSubjects(finalSubjects);
      }

      return { data: newTopic, error: null };
    } catch (err) {
      console.warn('Notice in addTopic with Supabase, saved locally:', err);
      return { data: newTopic, error: null };
    }
  },

  // 4. Update Topic Status
  async updateTopicStatus(topicId, status) {
    const currentSubjects = getStoredSubjects();
    const updated = currentSubjects.map((sub) => ({
      ...sub,
      topics: (sub.topics || []).map((t) => (t.id === topicId ? { ...t, status } : t)),
    }));
    saveStoredSubjects(updated);

    if (!isSupabaseConfigured() || !supabase) {
      return { success: true };
    }

    try {
      const { error } = await supabase
        .from('topics')
        .update({ status })
        .eq('id', topicId);

      if (error) throw error;
      return { success: true };
    } catch (err) {
      console.warn('Error updating topic status in Supabase:', err);
      return { success: false, error: err };
    }
  },

  // 5. Delete Topic
  async deleteTopic(topicId) {
    const currentSubjects = getStoredSubjects();
    const updated = currentSubjects.map((sub) => ({
      ...sub,
      topics: (sub.topics || []).map((t) => t.id !== topicId),
    }));
    saveStoredSubjects(updated);

    if (!isSupabaseConfigured() || !supabase) {
      return { success: true };
    }

    try {
      const { error } = await supabase.from('topics').delete().eq('id', topicId);
      if (error) throw error;
      return { success: true };
    } catch (err) {
      console.warn('Error deleting topic in Supabase:', err);
      return { success: false, error: err };
    }
  },

  // 6. Fetch Study Sessions (With LocalStorage demo persistence)
  async getStudySessions(userId) {
    if (!isSupabaseConfigured() || !supabase || !userId) {
      const local = getStoredSessions();
      return { data: local, error: null };
    }

    try {
      const { data, error } = await supabase
        .from('study_sessions')
        .select('*')
        .eq('user_id', userId)
        .order('session_date', { ascending: true });

      if (error) throw error;

      const formatted = (data || []).map((s) => ({
        id: s.id,
        subjectId: (s.subject_code || '').toLowerCase(),
        subject: s.subject_name || s.subject_code,
        subjectCode: s.subject_code,
        topic: s.topic_name,
        date: new Date(s.session_date),
        duration: s.duration,
        priority: s.priority,
        notes: s.notes || '',
        completed: s.completed,
      }));

      saveStoredSessions(formatted);
      return { data: formatted, error: null };
    } catch (err) {
      console.warn('Falling back to local cached sessions:', err);
      return { data: getStoredSessions(), error: err };
    }
  },

  // 7. Create Study Session
  async createStudySession(sessionData, userId) {
    const sessionObj = {
      id: sessionData.id || `s-${Date.now()}`,
      subjectId: sessionData.subjectId || (sessionData.subjectCode || '').toLowerCase(),
      subject: sessionData.subject || sessionData.subjectCode,
      subjectCode: sessionData.subjectCode || sessionData.subject,
      topic: sessionData.topic,
      date: new Date(sessionData.date),
      duration: Number(sessionData.duration) || 60,
      priority: sessionData.priority || 'Normal',
      notes: sessionData.notes || '',
      completed: Boolean(sessionData.completed),
    };

    if (!isSupabaseConfigured() || !supabase || !userId) {
      const current = getStoredSessions();
      const updated = [...current, sessionObj];
      saveStoredSessions(updated);
      return {
        data: sessionObj,
        error: null,
      };
    }

    try {
      const { data, error } = await supabase
        .from('study_sessions')
        .insert({
          user_id: userId,
          subject_code: sessionData.subjectCode || sessionData.subject,
          subject_name: sessionData.subject || sessionData.subjectCode,
          topic_name: sessionData.topic,
          session_date: new Date(sessionData.date).toISOString(),
          duration: Number(sessionData.duration) || 60,
          priority: sessionData.priority || 'Normal',
          notes: sessionData.notes || '',
          completed: false,
        })
        .select()
        .single();

      if (error) throw error;

      const createdObj = {
        ...sessionObj,
        id: data.id,
      };

      const current = getStoredSessions();
      saveStoredSessions([...current, createdObj]);

      return { data: createdObj, error: null };
    } catch (err) {
      console.error('Error in createStudySession with Supabase, saving to local cache:', err);
      const current = getStoredSessions();
      saveStoredSessions([...current, sessionObj]);
      return { data: sessionObj, error: err };
    }
  },

  // 8. Toggle Study Session Completion
  async toggleStudySession(sessionId, currentCompleted) {
    const current = getStoredSessions();
    const updated = current.map((s) =>
      s.id === sessionId ? { ...s, completed: !currentCompleted } : s
    );
    saveStoredSessions(updated);

    if (!isSupabaseConfigured() || !supabase) {
      return { success: true };
    }

    try {
      const { error } = await supabase
        .from('study_sessions')
        .update({ completed: !currentCompleted })
        .eq('id', sessionId);

      if (error) throw error;
      return { success: true };
    } catch (err) {
      console.error('Error toggling study session in Supabase:', err);
      return { success: false, error: err };
    }
  },

  // 9. Delete Study Session
  async deleteStudySession(sessionId) {
    const current = getStoredSessions();
    const updated = current.filter((s) => s.id !== sessionId);
    saveStoredSessions(updated);

    if (!isSupabaseConfigured() || !supabase) {
      return { success: true };
    }

    try {
      const { error } = await supabase
        .from('study_sessions')
        .delete()
        .eq('id', sessionId);

      if (error) throw error;
      return { success: true };
    } catch (err) {
      console.error('Error deleting study session in Supabase:', err);
      return { success: false, error: err };
    }
  },
};
