
import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const API = axios.create({
    baseURL: 'http://192.168.1.13:5000/api',
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Automatically attach JWT to requests
API.interceptors.request.use(
    async (config) => {
        const token = await SecureStore.getItemAsync('userToken');

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default API;
