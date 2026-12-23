
import { useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SecureStore from 'expo-secure-store';

import API from '../src/services/api';

export default function RootLayout() {

    const router = useRouter();
    const segments = useSegments();

    const [authChecked, setAuthChecked] = useState(false);

    useEffect(() => {
        let isActive = true;

        const checkAuthentication = async () => {
            try {
                const token = await SecureStore.getItemAsync('userToken');
                const userData = await SecureStore.getItemAsync('userData');

                let loggedIn = false;
                let user = null;

                if (token && userData) {
                    try {
                        await API.get('/users/profile');

                        user = JSON.parse(userData);
                        loggedIn = true;

                    } catch (error) {
                        await SecureStore.deleteItemAsync('userToken');
                        await SecureStore.deleteItemAsync('userData');
                    }
                }

                if (!isActive) return;

                const currentScreen = segments[0];

                const inCustomerTabs = currentScreen === '(tabs)';
                const inProviderTabs = currentScreen === '(provider-tabs)';

                const inAuthScreens =
                    currentScreen === 'login' ||
                    currentScreen === 'register' ||
                    currentScreen === 'provider-register';

                const inProtectedScreens =
                    inCustomerTabs ||
                    inProviderTabs ||
                    currentScreen === 'provider-dashboard' ||
                    currentScreen === 'edit-profile' ||
                    currentScreen === 'booking-form' ||
                    currentScreen === 'service-details' ;

                if (!loggedIn && inProtectedScreens) {
                    router.replace('/login');
                }

                else if (loggedIn && user.role === 'customer') {

                    if (
                        inAuthScreens ||
                        currentScreen === 'index' ||
                        inProviderTabs ||
                        currentScreen === 'provider-dashboard'
                    ) {
                        router.replace('/(tabs)/home');
                    }

                }

                else if (loggedIn && user.role === 'provider') {

                    if (
                        inAuthScreens ||
                        currentScreen === 'index' ||
                        inCustomerTabs ||
                        currentScreen === 'provider-dashboard'
                    ) {
                        router.replace('/(provider-tabs)');
                    }

                }

                setAuthChecked(true);

            } catch (error) {
                console.log('Authentication check failed:', error);

                await SecureStore.deleteItemAsync('userToken');
                await SecureStore.deleteItemAsync('userData');

                if (!isActive) return;

                if (
                    segments[0] === '(tabs)' ||
                    segments[0] === '(provider-tabs)' ||
                    segments[0] === 'provider-dashboard' ||
                    segments[0] === 'edit-profile'
                ) {
                    router.replace('/login');
                }

                setAuthChecked(true);
            }
        };

        checkAuthentication();

        return () => {
            isActive = false;
        };

    }, [segments.join('/')]);

    if (!authChecked) {
        return null;
    }
    return (
        <Stack screenOptions={{ headerShown: false }}>

            <Stack.Screen name="index" />

            <Stack.Screen name="login" />

            <Stack.Screen name="register" />

            <Stack.Screen name="provider-register" />

            <Stack.Screen name="(tabs)" />

            <Stack.Screen name="(provider-tabs)" />

            <Stack.Screen name="provider-dashboard" />

            <Stack.Screen name="edit-profile" />

        </Stack>
    );
}
