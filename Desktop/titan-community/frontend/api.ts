import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:4000/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add a request interceptor to include the auth token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;

export const authApi = {
    signup: (data: any) => api.post('/auth/signup', data),
    login: (data: any) => api.post('/auth/login', data),
};

export const postsApi = {
    list: (category?: string, search?: string) => {
        const params: any = {};
        if (category && category !== 'All') params.category = category;
        if (search) params.search = search;
        return api.get('/posts', { params });
    },
    get: (id: number) => api.get(`/posts/${id}`),
    create: (data: any) => api.post('/posts', data),
    toggleLike: (id: number) => api.put(`/posts/${id}/like`),
};

export const commentsApi = {
    create: (data: any) => api.post('/comments', data),
};

export const aiApi = {
    summarize: (content: string) => api.post('/ai/summarize', { content }),
};
