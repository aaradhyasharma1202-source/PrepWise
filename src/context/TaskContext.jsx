import { createContext, useContext, useReducer } from 'react';

// ================================================================
// Context API + useReducer Implementation (FEE-II Syllabus Requirement)
// ================================================================

// 1. Action Types Definition
export const TASK_ACTIONS = {
  SET_SELECTED_DATE: 'SET_SELECTED_DATE',
  SET_WEEK_OFFSET: 'SET_WEEK_OFFSET',
  INCREMENT_WEEK: 'INCREMENT_WEEK',
  DECREMENT_WEEK: 'DECREMENT_WEEK',
  RESET_TO_TODAY: 'RESET_TO_TODAY',
  SET_FILTER_PRIORITY: 'SET_FILTER_PRIORITY',
  OPEN_MODAL: 'OPEN_MODAL',
  CLOSE_MODAL: 'CLOSE_MODAL',
};

// 2. Initial State
const initialState = {
  selectedDate: new Date(),
  weekOffset: 0,
  filterPriority: 'All',
  isModalOpen: false,
};

// 3. Reducer Function with pure state transitions
export function taskReducer(state, action) {
  switch (action.type) {
    case TASK_ACTIONS.SET_SELECTED_DATE:
      return {
        ...state,
        selectedDate: action.payload,
      };

    case TASK_ACTIONS.SET_WEEK_OFFSET:
      return {
        ...state,
        weekOffset: action.payload,
      };

    case TASK_ACTIONS.INCREMENT_WEEK:
      return {
        ...state,
        weekOffset: state.weekOffset + 1,
      };

    case TASK_ACTIONS.DECREMENT_WEEK:
      return {
        ...state,
        weekOffset: state.weekOffset - 1,
      };

    case TASK_ACTIONS.RESET_TO_TODAY:
      return {
        ...state,
        weekOffset: 0,
        selectedDate: new Date(),
      };

    case TASK_ACTIONS.SET_FILTER_PRIORITY:
      return {
        ...state,
        filterPriority: action.payload,
      };

    case TASK_ACTIONS.OPEN_MODAL:
      return {
        ...state,
        isModalOpen: true,
      };

    case TASK_ACTIONS.CLOSE_MODAL:
      return {
        ...state,
        isModalOpen: false,
      };

    default:
      return state;
  }
}

// 4. Create Context
const TaskContext = createContext();

// 5. Context Provider wrapping reducer state and dispatch
export function TaskProvider({ children }) {
  const [state, dispatch] = useReducer(taskReducer, initialState);

  // Helper action dispatchers
  const setSelectedDate = (date) =>
    dispatch({ type: TASK_ACTIONS.SET_SELECTED_DATE, payload: date });

  const setWeekOffset = (offset) =>
    dispatch({ type: TASK_ACTIONS.SET_WEEK_OFFSET, payload: offset });

  const incrementWeek = () => dispatch({ type: TASK_ACTIONS.INCREMENT_WEEK });
  const decrementWeek = () => dispatch({ type: TASK_ACTIONS.DECREMENT_WEEK });
  const resetToToday = () => dispatch({ type: TASK_ACTIONS.RESET_TO_TODAY });

  const setFilterPriority = (priority) =>
    dispatch({ type: TASK_ACTIONS.SET_FILTER_PRIORITY, payload: priority });

  const openModal = () => dispatch({ type: TASK_ACTIONS.OPEN_MODAL });
  const closeModal = () => dispatch({ type: TASK_ACTIONS.CLOSE_MODAL });

  const value = {
    state,
    dispatch,
    setSelectedDate,
    setWeekOffset,
    incrementWeek,
    decrementWeek,
    resetToToday,
    setFilterPriority,
    openModal,
    closeModal,
  };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

// 6. Custom Consumer Hook with boundary check
export function useTaskContext() {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTaskContext must be used within a <TaskProvider>');
  }
  return context;
}
