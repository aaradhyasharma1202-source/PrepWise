import { api } from '../lib/api';

function mapTopic(topic) {
  return {
    id: topic.id,
    name: topic.name,
    status: topic.status.toLowerCase().replaceAll('_', '-'),
  };
}

function mapSubject(subject) {
  return {
    id: subject.code.toLowerCase(),
    dbId: subject.id,
    name: subject.code,
    fullName: subject.name,
    code: subject.code,
    examDate: new Date(subject.examDate),
    difficulty: subject.difficulty.charAt(0) + subject.difficulty.slice(1).toLowerCase(),
    credits: 4,
    faculty: 'Unassigned',
    syllabusProgress: 0,
    topics: (subject.topics || []).map(mapTopic),
  };
}

function mapSession(session) {
  return {
    id: session.id,
    subjectId: session.subjectId,
    subject: session.subject,
    subjectCode: session.subjectCode,
    topic: session.topic,
    date: new Date(session.date),
    duration: session.duration,
    priority: session.priority,
    notes: session.notes,
    completed: session.completed,
  };
}

export const studentService = {
  async getSubjects() {
    const subjects = await api.get('/subjects');
    return { data: subjects.map(mapSubject), error: null };
  },

  async createSubject(subjectData) {
    const subject = await api.post('/subjects', {
      code: subjectData.code,
      name: subjectData.fullName || subjectData.name,
      examDate: new Date(subjectData.examDate).toISOString(),
      difficulty: subjectData.difficulty,
    });

    const created = mapSubject(subject);
    for (const topic of subjectData.topics || []) {
      const result = await this.addTopic(created.dbId, topic.name);
      created.topics.push(result.data);
    }
    return { data: created, error: null };
  },

  async addTopic(subjectId, topicName) {
    if (!topicName || !topicName.trim()) {
      return { data: null, error: new Error('Topic name cannot be empty') };
    }
    const topic = await api.post(`/subjects/${encodeURIComponent(subjectId)}/topics`, {
      name: topicName.trim(),
    });
    return { data: mapTopic(topic), error: null };
  },

  async updateTopicStatus(topicId, status) {
    await api.patch(`/topics/${encodeURIComponent(topicId)}`, { status });
    return { success: true };
  },

  async deleteTopic(topicId) {
    await api.delete(`/topics/${encodeURIComponent(topicId)}`);
    return { success: true };
  },

  async getStudySessions() {
    const sessions = await api.get('/sessions');
    return { data: sessions.map(mapSession), error: null };
  },

  async createStudySession(sessionData) {
    const session = await api.post('/sessions', {
      subjectCode: sessionData.subjectCode || sessionData.subject,
      topic: sessionData.topic,
      date: new Date(sessionData.date).toISOString(),
      duration: Number(sessionData.duration) || 60,
      priority: sessionData.priority || 'Normal',
      notes: sessionData.notes || '',
    });
    return { data: mapSession(session), error: null };
  },

  async toggleStudySession(sessionId, currentCompleted) {
    await api.patch(`/sessions/${encodeURIComponent(sessionId)}/complete`, {
      completed: !currentCompleted,
    });
    return { success: true };
  },

  async deleteStudySession(sessionId) {
    await api.delete(`/sessions/${encodeURIComponent(sessionId)}`);
    return { success: true };
  },
};
