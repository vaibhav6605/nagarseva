import React, { createContext, useReducer, useCallback, useEffect } from 'react';
import MOCK_COMPLAINTS from './mockData';

export const ComplaintContext = createContext();

const initialState = {
  complaints: MOCK_COMPLAINTS.map(complaint => ({
    ...complaint,
    timestamp: typeof complaint.timestamp === 'string' 
      ? new Date(complaint.timestamp) 
      : complaint.timestamp,
  })),
};

function complaintReducer(state, action) {
  switch (action.type) {
    case 'ADD_COMPLAINT':
      return {
        ...state,
        complaints: [action.payload, ...state.complaints],
      };
    case 'UPDATE_ESCALATIONS':
      return {
        ...state,
        complaints: state.complaints.map(complaint => {
          const ageMinutes = (Date.now() - complaint.timestamp) / (1000 * 60);
          const shouldEscalate = ageMinutes >= 0.5 && !complaint.escalated;
          if (shouldEscalate) {
            return { ...complaint, escalated: true, status: 'Escalated' };
          }
          return complaint;
        }),
      };
    case 'UPDATE_COMPLAINT_STATUS':
      return {
        ...state,
        complaints: state.complaints.map(complaint =>
          complaint.id === action.payload.id
            ? { ...complaint, ...action.payload.updates }
            : complaint
        ),
      };
    default:
      return state;
  }
}

export function ComplaintProvider({ children }) {
  const [state, dispatch] = useReducer(complaintReducer, initialState);

  // Auto-escalation effect: fire immediately on mount, then check every 10 seconds
  useEffect(() => {
    // Fire immediately on mount to escalate any old complaints
    dispatch({ type: 'UPDATE_ESCALATIONS' });
    
    const interval = setInterval(() => {
      dispatch({ type: 'UPDATE_ESCALATIONS' });
    }, 10000);
    return () => clearInterval(interval);
  }, []);


  const addComplaint = useCallback((complaint) => {
    dispatch({ type: 'ADD_COMPLAINT', payload: complaint });
  }, []);

  const updateComplaintStatus = useCallback((id, updates) => {
    dispatch({ type: 'UPDATE_COMPLAINT_STATUS', payload: { id, updates } });
  }, []);

  return (
    <ComplaintContext.Provider value={{ 
      complaints: state.complaints, 
      addComplaint,
      updateComplaintStatus 
    }}>
      {children}
    </ComplaintContext.Provider>
  );
}

export function useComplaints() {
  const context = React.useContext(ComplaintContext);
  if (!context) {
    throw new Error('useComplaints must be used within ComplaintProvider');
  }
  return context;
}
