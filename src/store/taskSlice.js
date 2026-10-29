import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { studentService } from '../services/studentService';

// ================================================================
// Redux Toolkit Async Thunks (FEE-II Syllabus Requirement)
// ================================================================

// 1. Fetch study tasks/sessions asynchronously
export const fetchTasks = createAsyncThunk(
  'tasks/fetchTasks',
  async (userId, { rejectWithValue }) => {
    try {
      const res = await studentService.getStudySessions(userId);
      if (res.error) {
        return rejectWithValue(res.error.message || 'Failed to load study sessions');
      }
      return res.data || [];
    } catch (err) {
      return rejectWithValue(err.message || 'Network error fetching tasks');
    }
  }
);

// 2. Add a new study task/session asynchronously
export const addTaskThunk = createAsyncThunk(
  'tasks/addTaskThunk',
  async ({ taskData, userId }, { rejectWithValue }) => {
    try {
      const res = await studentService.createStudySession(taskData, userId);
      if (res.error && !res.data) {
        return rejectWithValue(res.error.message || 'Failed to save task');
      }
      return res.data;
    } catch (err) {
      return rejectWithValue(err.message || 'Network error saving task');
    }
  }
);

// 3. Toggle task completion asynchronously
export const toggleTaskThunk = createAsyncThunk(
  'tasks/toggleTaskThunk',
  async ({ id, currentCompleted }, { rejectWithValue }) => {
    try {
      const res = await studentService.toggleStudySession(id, currentCompleted);
      if (!res.success && res.error) {
        return rejectWithValue(res.error.message || 'Failed to update task completion');
      }
      return { id, completed: !currentCompleted };
    } catch (err) {
      return rejectWithValue(err.message || 'Network error updating task');
    }
  }
);

// 4. Delete task asynchronously
export const deleteTaskThunk = createAsyncThunk(
  'tasks/deleteTaskThunk',
  async (id, { rejectWithValue }) => {
    try {
      const res = await studentService.deleteStudySession(id);
      if (!res.success && res.error) {
        return rejectWithValue(res.error.message || 'Failed to delete task');
      }
      return id;
    } catch (err) {
      return rejectWithValue(err.message || 'Network error deleting task');
    }
  }
);

// ================================================================
// Task Slice
// ================================================================
const taskSlice = createSlice({
  name: 'tasks',
  initialState: {
    items: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    isSaving: false,
  },
  reducers: {
    setTasks(state, action) {
      state.items = action.payload;
    },
    optimisticAddTask(state, action) {
      state.items.push(action.payload);
    },
    optimisticToggleTask(state, action) {
      const target = state.items.find((item) => item.id === action.payload);
      if (target) {
        target.completed = !target.completed;
      }
    },
    clearTaskError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // --- Fetch Tasks Lifecycle ---
      .addCase(fetchTasks.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Failed to fetch tasks';
      })

      // --- Add Task Lifecycle ---
      .addCase(addTaskThunk.pending, (state) => {
        state.isSaving = true;
        state.error = null;
      })
      .addCase(addTaskThunk.fulfilled, (state, action) => {
        state.isSaving = false;
        // If an item with temp ID already exists (optimistic), replace it with the confirmed one
        const index = state.items.findIndex((item) => item.id === action.payload.id);
        if (index >= 0) {
          state.items[index] = action.payload;
        } else {
          state.items.push(action.payload);
        }
      })
      .addCase(addTaskThunk.rejected, (state, action) => {
        state.isSaving = false;
        state.error = action.payload || 'Failed to create task';
      })

      // --- Toggle Task Lifecycle ---
      .addCase(toggleTaskThunk.fulfilled, (state, action) => {
        const item = state.items.find((i) => i.id === action.payload.id);
        if (item) {
          item.completed = action.payload.completed;
        }
      })

      // --- Delete Task Lifecycle ---
      .addCase(deleteTaskThunk.fulfilled, (state, action) => {
        state.items = state.items.filter((i) => i.id !== action.payload);
      });
  },
});

export const { setTasks, optimisticAddTask, optimisticToggleTask, clearTaskError } =
  taskSlice.actions;

export default taskSlice.reducer;
