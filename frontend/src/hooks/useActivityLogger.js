import { useCallback } from 'react';
import api from '../api/axios';

/**
 * Custom hook for logging user activities
 * @returns {Function} logActivity function
 */
const useActivityLogger = () => {
    const logActivity = useCallback(async (type, action, description, metadata = {}) => {
        try {
            await api.post('/activities/log', {
                type,
                action,
                description,
                metadata
            });
        } catch (error) {
            console.error('Error logging activity:', error);
            // Don't throw - activity logging should not break user experience
        }
    }, []);

    return logActivity;
};

export default useActivityLogger;
