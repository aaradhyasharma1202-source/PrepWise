import { configureStore } from '@reduxjs/toolkit';
import taskReducer from './taskSlice';

export const store = configureStore({
  reducer: {
    tasks: taskReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Date objects are used in study sessions; allow them in action payloads and state
        ignoredActionPaths: ['payload.date', 'meta.arg.taskData.date'],
        ignoredPaths: ['tasks.items'],
      },
    }),
});

export default store;
