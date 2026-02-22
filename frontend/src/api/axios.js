import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api',
    // headers: {
    //     'Content-Type': 'application/json' 
    // }
    // Let axios set content-type automatically mostly, but specifically for JSON calls we might want it.
    // Actually, setting it globally to application/json is fine for JSON calls. 
    // When sending FormData, the browser/axios will automatically set it to multipart/form-data AND add the boundary.
    // So we should NOT set it to application/json in the instance if we want flexibility, OR we override it in the call.
    // Since we override it in EditProfile.jsx, we can keep the default or remove it. 
    // Removing it to be safe and let axios infer.
});


// Add a request interceptor to add token to headers
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers['x-auth-token'] = token;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;
