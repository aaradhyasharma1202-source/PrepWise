-- ============================================================
-- PrepWise Academic Planner — Full-Stack PostgreSQL Schema & Migrations
-- Designed for Supabase with Row Level Security (RLS)
-- ============================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------
-- 1. PROFILES TABLE (Linked to auth.users)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
    department TEXT DEFAULT 'Computer Science',
    semester TEXT DEFAULT 'Semester 4',
    enrollment_id TEXT UNIQUE,
    attendance_rate NUMERIC(5,2) DEFAULT 90.0,
    cgpa NUMERIC(3,2) DEFAULT 3.50,
    phone TEXT,
    avatar TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index on role for fast policy evaluations
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);

-- ------------------------------------------------------------
-- 2. SUBJECTS TABLE (Academic Catalog)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.subjects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    short_name TEXT,
    department TEXT DEFAULT 'Computer Science',
    semester TEXT DEFAULT 'Semester 4',
    credits INTEGER DEFAULT 4,
    faculty TEXT,
    difficulty TEXT DEFAULT 'Medium' CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
    exam_date TIMESTAMPTZ,
    syllabus_progress INTEGER DEFAULT 0,
    topics_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_subjects_code ON public.subjects(code);

-- ------------------------------------------------------------
-- 3. TOPICS TABLE
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.topics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    status TEXT DEFAULT 'not-started' CHECK (status IN ('not-started', 'in-progress', 'completed')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_topics_subject_user ON public.topics(subject_id, user_id);

-- ------------------------------------------------------------
-- 4. ENROLLMENTS TABLE
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.enrollments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
    enrolled_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(student_id, subject_id)
);

CREATE INDEX IF NOT EXISTS idx_enrollments_student ON public.enrollments(student_id);

-- ------------------------------------------------------------
-- 5. STUDY SESSIONS TABLE
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.study_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL,
    subject_code TEXT,
    subject_name TEXT,
    topic_name TEXT NOT NULL,
    session_date TIMESTAMPTZ NOT NULL,
    duration INTEGER NOT NULL DEFAULT 60,
    priority TEXT DEFAULT 'Normal' CHECK (priority IN ('Low', 'Normal', 'High')),
    notes TEXT,
    completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_study_sessions_user_date ON public.study_sessions(user_id, session_date);

-- ------------------------------------------------------------
-- 6. ASSIGNMENTS TABLE
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject_id UUID REFERENCES public.subjects(id) ON DELETE CASCADE,
    subject_code TEXT NOT NULL,
    subject_name TEXT NOT NULL,
    title TEXT NOT NULL,
    due_date TIMESTAMPTZ NOT NULL,
    max_marks INTEGER DEFAULT 100,
    status TEXT DEFAULT 'Published' CHECK (status IN ('Published', 'Draft', 'Graded')),
    created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_assignments_subject ON public.assignments(subject_code);

-- ------------------------------------------------------------
-- 7. ASSIGNMENT SUBMISSIONS TABLE
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.assignment_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assignment_id UUID NOT NULL REFERENCES public.assignments(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    submitted_at TIMESTAMPTZ DEFAULT NOW(),
    status TEXT DEFAULT 'Submitted' CHECK (status IN ('Submitted', 'Graded', 'Late')),
    grade NUMERIC(5,2),
    feedback TEXT,
    UNIQUE(assignment_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_submissions_student ON public.assignment_submissions(student_id);

-- ------------------------------------------------------------
-- 8. EXAMS TABLE
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.exams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject_id UUID REFERENCES public.subjects(id) ON DELETE CASCADE,
    subject_code TEXT NOT NULL,
    subject_name TEXT NOT NULL,
    type TEXT NOT NULL,
    exam_date TIMESTAMPTZ NOT NULL,
    time_slot TEXT NOT NULL,
    venue TEXT NOT NULL,
    duration_minutes INTEGER DEFAULT 180,
    registered_students INTEGER DEFAULT 0,
    status TEXT DEFAULT 'Upcoming' CHECK (status IN ('Upcoming', 'Completed', 'Cancelled')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_exams_date ON public.exams(exam_date);

-- ------------------------------------------------------------
-- 9. TIMETABLE SLOTS TABLE
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.timetable_slots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    day TEXT NOT NULL,
    time_slot TEXT NOT NULL,
    subject_id UUID REFERENCES public.subjects(id) ON DELETE CASCADE,
    subject_code TEXT NOT NULL,
    subject_name TEXT NOT NULL,
    type TEXT DEFAULT 'Lecture',
    venue TEXT NOT NULL,
    faculty TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------
-- 10. ACTIVITY LOGS TABLE
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.activity_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    tag TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_created ON public.activity_logs(created_at DESC);


-- ============================================================
-- HELPER FUNCTIONS & TRIGGERS (SECURITY & USER SYNCHRONIZATION)
-- ============================================================

-- Function: Check if the current authenticated user has the 'admin' role
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin'
    );
$$;

-- Trigger Function: Automatically create profile on new user registration in auth.users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    gen_enrollment_id TEXT;
    user_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO user_count FROM public.profiles;
    gen_enrollment_id := 'PW-2024-' || LPAD((user_count + 1)::TEXT, 3, '0');

    -- Insert profile strictly as 'student' by default. Users cannot self-elevate to admin.
    INSERT INTO public.profiles (
        id,
        email,
        full_name,
        role,
        department,
        semester,
        enrollment_id,
        avatar
    ) VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', SPLIT_PART(NEW.email, '@', 1)),
        'student', -- Always enforced as student on public sign up
        COALESCE(NEW.raw_user_meta_data->>'department', 'Computer Science'),
        COALESCE(NEW.raw_user_meta_data->>'semester', 'Semester 4'),
        gen_enrollment_id,
        UPPER(SUBSTRING(COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email) FROM 1 FOR 1))
    );
    RETURN NEW;
END;
$$;

-- Drop trigger if exists and recreate
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- Trigger Function: Prevent non-admin users from escalating their own role to 'admin'
CREATE OR REPLACE FUNCTION public.prevent_role_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    -- If role is changing, verify that the executing user is already an admin
    IF NEW.role IS DISTINCT FROM OLD.role THEN
        IF NOT public.is_admin() AND auth.uid() IS NOT NULL THEN
            RAISE EXCEPTION 'Access Denied: You cannot modify your own administrative role.';
        END IF;
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_role_escalation ON public.profiles;
CREATE TRIGGER trg_prevent_role_escalation
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.prevent_role_escalation();


-- ============================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================

-- Enable RLS across all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignment_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.timetable_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- 1. Profiles Policies
CREATE POLICY "Users can read own profile"
    ON public.profiles FOR SELECT
    USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "Users can update own profile non-role info"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = id OR public.is_admin())
    WITH CHECK (auth.uid() = id OR public.is_admin());

CREATE POLICY "Admins can delete profiles"
    ON public.profiles FOR DELETE
    USING (public.is_admin());

-- 2. Subjects Policies (Read by all students, write by admins)
CREATE POLICY "Authenticated users can read subjects"
    ON public.subjects FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Admins can insert subjects"
    ON public.subjects FOR INSERT
    WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update subjects"
    ON public.subjects FOR UPDATE
    USING (public.is_admin());

CREATE POLICY "Admins can delete subjects"
    ON public.subjects FOR DELETE
    USING (public.is_admin());

-- 3. Topics Policies (Strict per-student isolation)
CREATE POLICY "Users can read own topics or global topics"
    ON public.topics FOR SELECT
    USING (auth.uid() = user_id OR user_id IS NULL OR public.is_admin());

CREATE POLICY "Users can insert own topics"
    ON public.topics FOR INSERT
    WITH CHECK (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Users can update own topics"
    ON public.topics FOR UPDATE
    USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Users can delete own topics"
    ON public.topics FOR DELETE
    USING (auth.uid() = user_id OR public.is_admin());

-- 4. Enrollments Policies
CREATE POLICY "Students can view own enrollments"
    ON public.enrollments FOR SELECT
    USING (auth.uid() = student_id OR public.is_admin());

CREATE POLICY "Admins or students can enroll"
    ON public.enrollments FOR INSERT
    WITH CHECK (auth.uid() = student_id OR public.is_admin());

CREATE POLICY "Admins or students can remove enrollments"
    ON public.enrollments FOR DELETE
    USING (auth.uid() = student_id OR public.is_admin());

-- 5. Study Sessions Policies (Private to each student)
CREATE POLICY "Students can select own study sessions"
    ON public.study_sessions FOR SELECT
    USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Students can insert own study sessions"
    ON public.study_sessions FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Students can update own study sessions"
    ON public.study_sessions FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Students can delete own study sessions"
    ON public.study_sessions FOR DELETE
    USING (auth.uid() = user_id);

-- 6. Assignments Policies
CREATE POLICY "Authenticated users can read assignments"
    ON public.assignments FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Admins can manage assignments"
    ON public.assignments FOR ALL
    USING (public.is_admin());

-- 7. Assignment Submissions Policies
CREATE POLICY "Students can view own submissions, Admins view all"
    ON public.assignment_submissions FOR SELECT
    USING (auth.uid() = student_id OR public.is_admin());

CREATE POLICY "Students can submit assignments"
    ON public.assignment_submissions FOR INSERT
    WITH CHECK (auth.uid() = student_id);

CREATE POLICY "Students can edit own submissions, Admins grade"
    ON public.assignment_submissions FOR UPDATE
    USING (auth.uid() = student_id OR public.is_admin());

-- 8. Exams Policies
CREATE POLICY "Authenticated users can read exams"
    ON public.exams FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Admins can manage exams"
    ON public.exams FOR ALL
    USING (public.is_admin());

-- 9. Timetable Slots Policies
CREATE POLICY "Authenticated users can view timetable slots"
    ON public.timetable_slots FOR SELECT
    USING (auth.role() = 'authenticated');

CREATE POLICY "Admins can manage timetable slots"
    ON public.timetable_slots FOR ALL
    USING (public.is_admin());

-- 10. Activity Logs Policies
CREATE POLICY "Users can read own activity or Admins read all"
    ON public.activity_logs FOR SELECT
    USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "System and Admins can log activity"
    ON public.activity_logs FOR INSERT
    WITH CHECK (auth.role() = 'authenticated');


-- ============================================================
-- INITIAL SEED DATA (Curriculum & Academic Catalog)
-- ============================================================

INSERT INTO public.subjects (code, name, short_name, department, semester, credits, faculty, difficulty, syllabus_progress, topics_count)
VALUES
    ('CS301', 'Database Management Systems', 'DBMS', 'Computer Science', 'Semester 4', 4, 'Dr. Raymond Holt', 'Hard', 68, 8),
    ('CS302', 'Object Oriented Programming with Java', 'Java', 'Computer Science', 'Semester 4', 4, 'Prof. Amy Santiago', 'Medium', 75, 6),
    ('CS303', 'Data Structures & Algorithms', 'DSA', 'Computer Science', 'Semester 4', 4, 'Dr. Terry Jeffords', 'Hard', 60, 8),
    ('CS304', 'Operating Systems & Architecture', 'OS', 'Computer Science', 'Semester 4', 3, 'Prof. Rosa Diaz', 'Medium', 52, 6),
    ('CS305', 'Computer Networks & Security', 'CN', 'Computer Science', 'Semester 4', 3, 'Dr. Charles Boyle', 'Easy', 80, 5),
    ('MA301', 'Engineering Mathematics III', 'Mathematics', 'Mathematics', 'Semester 4', 4, 'Dr. Eleanor Bishop', 'Hard', 45, 5),
    ('AI301', 'Foundations of Artificial Intelligence', 'AI', 'Data Science', 'Semester 4', 4, 'Prof. Grace Hopper', 'Hard', 70, 7),
    ('CS306', 'Web Engineering & Cloud Systems', 'Web Eng', 'Information Technology', 'Semester 6', 3, 'Prof. Alan Turing', 'Medium', 85, 6)
ON CONFLICT (code) DO NOTHING;

-- Initial Assignments
INSERT INTO public.assignments (subject_code, subject_name, title, due_date, max_marks, status)
VALUES
    ('CS301', 'Database Management Systems', 'Normalization & Schema Refinement', NOW() + INTERVAL '7 days', 50, 'Published'),
    ('CS302', 'Object Oriented Programming with Java', 'Multi-threaded Producer Consumer Simulation', NOW() + INTERVAL '10 days', 100, 'Published'),
    ('CS303', 'Data Structures & Algorithms', 'Dynamic Programming & Graph Traversals Problem Set', NOW() + INTERVAL '15 days', 100, 'Published'),
    ('CS304', 'Operating Systems & Architecture', 'Banker''s Deadlock Avoidance Algorithm in C', NOW() - INTERVAL '5 days', 50, 'Graded'),
    ('CS305', 'Computer Networks & Security', 'Subnetting & Routing Table Design', NOW() + INTERVAL '19 days', 40, 'Published')
ON CONFLICT DO NOTHING;

-- Initial Exams
INSERT INTO public.exams (subject_code, subject_name, type, exam_date, time_slot, venue, duration_minutes, registered_students, status)
VALUES
    ('CS301', 'Database Management Systems', 'Final Theory Exam', NOW() + INTERVAL '14 days', '10:00 AM - 01:00 PM', 'Hall 301, Block A', 180, 124, 'Upcoming'),
    ('CS302', 'Object Oriented Programming', 'Mid-Term Lab Practical', NOW() + INTERVAL '17 days', '02:00 PM - 05:00 PM', 'Computer Lab 4 (Systems Wing)', 180, 118, 'Upcoming'),
    ('CS303', 'Data Structures & Algorithms', 'Final Theory Exam', NOW() + INTERVAL '21 days', '09:30 AM - 12:30 PM', 'Main Auditorium (Seats A1-D30)', 180, 132, 'Upcoming'),
    ('CS304', 'Operating Systems', 'Theory Mid-Term', NOW() + INTERVAL '24 days', '11:00 AM - 01:00 PM', 'Seminar Hall 2', 120, 110, 'Upcoming')
ON CONFLICT DO NOTHING;

-- Initial Timetable
INSERT INTO public.timetable_slots (day, time_slot, subject_code, subject_name, type, venue, faculty)
VALUES
    ('Monday', '09:00 - 10:30', 'CS301', 'Database Management Systems', 'Lecture', 'Hall 301', 'Dr. Raymond Holt'),
    ('Monday', '11:00 - 12:30', 'CS303', 'Data Structures & Algorithms', 'Lecture', 'Hall 204', 'Dr. Terry Jeffords'),
    ('Tuesday', '10:00 - 12:00', 'CS302', 'Java Programming', 'Practical Lab', 'Lab 4', 'Prof. Amy Santiago'),
    ('Wednesday', '09:00 - 10:30', 'CS304', 'Operating Systems', 'Lecture', 'Hall 108', 'Prof. Rosa Diaz'),
    ('Thursday', '14:00 - 15:30', 'CS305', 'Computer Networks', 'Lecture', 'Hall 301', 'Dr. Charles Boyle'),
    ('Friday', '10:00 - 12:00', 'MA301', 'Engineering Mathematics', 'Tutorial & Problem Solving', 'Hall 201', 'Dr. Eleanor Bishop')
ON CONFLICT DO NOTHING;

-- ============================================================
-- HOW TO CREATE YOUR FIRST ADMIN USER:
-- 1. Sign up a new account through the PrepWise app or Supabase Auth.
-- 2. Execute the following SQL statement in your Supabase SQL Editor:
--    UPDATE public.profiles SET role = 'admin' WHERE email = 'your-admin-email@example.com';
-- ============================================================
