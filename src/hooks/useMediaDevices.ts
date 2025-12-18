'use client';

import { useState, useEffect, useCallback } from 'react';
import type { MediaDevice } from '@/types';

// ============================================
// useMediaDevices Hook
// ============================================

interface UseMediaDevicesResult {
    // State
    hasCamera: boolean;
    hasMicrophone: boolean;
    cameraPermission: PermissionState | 'unknown';
    microphonePermission: PermissionState | 'unknown';
    isLoading: boolean;
    error: string | null;

    // Device lists
    cameras: MediaDevice[];
    microphones: MediaDevice[];
    speakers: MediaDevice[];

    // Selected devices
    selectedCamera: string | null;
    selectedMicrophone: string | null;

    // Actions
    requestCameraPermission: () => Promise<boolean>;
    requestMicrophonePermission: () => Promise<boolean>;
    requestAllPermissions: () => Promise<boolean>;
    selectCamera: (deviceId: string) => void;
    selectMicrophone: (deviceId: string) => void;
    refreshDevices: () => Promise<void>;

    // Stream management
    getCameraStream: (constraints?: MediaStreamConstraints) => Promise<MediaStream | null>;
    getMicrophoneStream: (constraints?: MediaStreamConstraints) => Promise<MediaStream | null>;
    stopStream: (stream: MediaStream) => void;
}

export function useMediaDevices(): UseMediaDevicesResult {
    const [hasCamera, setHasCamera] = useState(false);
    const [hasMicrophone, setHasMicrophone] = useState(false);
    const [cameraPermission, setCameraPermission] = useState<PermissionState | 'unknown'>('unknown');
    const [microphonePermission, setMicrophonePermission] = useState<PermissionState | 'unknown'>('unknown');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [cameras, setCameras] = useState<MediaDevice[]>([]);
    const [microphones, setMicrophones] = useState<MediaDevice[]>([]);
    const [speakers, setSpeakers] = useState<MediaDevice[]>([]);

    const [selectedCamera, setSelectedCamera] = useState<string | null>(null);
    const [selectedMicrophone, setSelectedMicrophone] = useState<string | null>(null);

    // Enumerate and categorize devices
    const refreshDevices = useCallback(async () => {
        try {
            const devices = await navigator.mediaDevices.enumerateDevices();

            const cameraList: MediaDevice[] = [];
            const microphoneList: MediaDevice[] = [];
            const speakerList: MediaDevice[] = [];

            devices.forEach((device) => {
                const mediaDevice: MediaDevice = {
                    deviceId: device.deviceId,
                    label: device.label || `${device.kind} ${device.deviceId.slice(0, 5)}`,
                    kind: device.kind as MediaDevice['kind'],
                };

                switch (device.kind) {
                    case 'videoinput':
                        cameraList.push(mediaDevice);
                        break;
                    case 'audioinput':
                        microphoneList.push(mediaDevice);
                        break;
                    case 'audiooutput':
                        speakerList.push(mediaDevice);
                        break;
                }
            });

            setCameras(cameraList);
            setMicrophones(microphoneList);
            setSpeakers(speakerList);
            setHasCamera(cameraList.length > 0);
            setHasMicrophone(microphoneList.length > 0);

            // Set default selections
            if (cameraList.length > 0 && !selectedCamera) {
                setSelectedCamera(cameraList[0].deviceId);
            }
            if (microphoneList.length > 0 && !selectedMicrophone) {
                setSelectedMicrophone(microphoneList[0].deviceId);
            }
        } catch (err) {
            console.error('Error enumerating devices:', err);
            setError('Failed to enumerate media devices');
        }
    }, [selectedCamera, selectedMicrophone]);

    // Check permissions
    const checkPermissions = useCallback(async () => {
        try {
            if ('permissions' in navigator) {
                try {
                    const cameraStatus = await navigator.permissions.query({ name: 'camera' as PermissionName });
                    setCameraPermission(cameraStatus.state);
                    cameraStatus.addEventListener('change', () => {
                        setCameraPermission(cameraStatus.state);
                    });
                } catch {
                    // Camera permission query not supported
                }

                try {
                    const micStatus = await navigator.permissions.query({ name: 'microphone' as PermissionName });
                    setMicrophonePermission(micStatus.state);
                    micStatus.addEventListener('change', () => {
                        setMicrophonePermission(micStatus.state);
                    });
                } catch {
                    // Microphone permission query not supported
                }
            }
        } catch (err) {
            console.error('Error checking permissions:', err);
        }
    }, []);

    // Initialize
    useEffect(() => {
        const init = async () => {
            setIsLoading(true);
            await checkPermissions();
            await refreshDevices();
            setIsLoading(false);
        };

        if (typeof window !== 'undefined' && 'mediaDevices' in navigator) {
            init();

            // Listen for device changes
            navigator.mediaDevices.addEventListener('devicechange', refreshDevices);

            return () => {
                navigator.mediaDevices.removeEventListener('devicechange', refreshDevices);
            };
        } else {
            setError('Media devices not supported in this browser');
            setIsLoading(false);
        }
    }, [checkPermissions, refreshDevices]);

    // Request camera permission
    const requestCameraPermission = useCallback(async (): Promise<boolean> => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            stream.getTracks().forEach(track => track.stop());
            setCameraPermission('granted');
            await refreshDevices();
            return true;
        } catch (err) {
            console.error('Camera permission denied:', err);
            setCameraPermission('denied');
            setError('Camera permission denied');
            return false;
        }
    }, [refreshDevices]);

    // Request microphone permission
    const requestMicrophonePermission = useCallback(async (): Promise<boolean> => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            stream.getTracks().forEach(track => track.stop());
            setMicrophonePermission('granted');
            await refreshDevices();
            return true;
        } catch (err) {
            console.error('Microphone permission denied:', err);
            setMicrophonePermission('denied');
            setError('Microphone permission denied');
            return false;
        }
    }, [refreshDevices]);

    // Request all permissions
    const requestAllPermissions = useCallback(async (): Promise<boolean> => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            stream.getTracks().forEach(track => track.stop());
            setCameraPermission('granted');
            setMicrophonePermission('granted');
            await refreshDevices();
            return true;
        } catch (err) {
            console.error('Media permissions denied:', err);
            setError('Media permissions denied');
            return false;
        }
    }, [refreshDevices]);

    // Get camera stream
    const getCameraStream = useCallback(async (
        constraints?: MediaStreamConstraints
    ): Promise<MediaStream | null> => {
        try {
            const defaultConstraints: MediaStreamConstraints = {
                video: selectedCamera
                    ? { deviceId: { exact: selectedCamera } }
                    : true,
                audio: false,
            };

            return await navigator.mediaDevices.getUserMedia(
                constraints || defaultConstraints
            );
        } catch (err) {
            console.error('Error getting camera stream:', err);
            setError('Failed to access camera');
            return null;
        }
    }, [selectedCamera]);

    // Get microphone stream
    const getMicrophoneStream = useCallback(async (
        constraints?: MediaStreamConstraints
    ): Promise<MediaStream | null> => {
        try {
            const defaultConstraints: MediaStreamConstraints = {
                video: false,
                audio: selectedMicrophone
                    ? { deviceId: { exact: selectedMicrophone } }
                    : true,
            };

            return await navigator.mediaDevices.getUserMedia(
                constraints || defaultConstraints
            );
        } catch (err) {
            console.error('Error getting microphone stream:', err);
            setError('Failed to access microphone');
            return null;
        }
    }, [selectedMicrophone]);

    // Stop stream
    const stopStream = useCallback((stream: MediaStream) => {
        stream.getTracks().forEach(track => track.stop());
    }, []);

    // Select devices
    const selectCamera = useCallback((deviceId: string) => {
        setSelectedCamera(deviceId);
    }, []);

    const selectMicrophone = useCallback((deviceId: string) => {
        setSelectedMicrophone(deviceId);
    }, []);

    return {
        hasCamera,
        hasMicrophone,
        cameraPermission,
        microphonePermission,
        isLoading,
        error,
        cameras,
        microphones,
        speakers,
        selectedCamera,
        selectedMicrophone,
        requestCameraPermission,
        requestMicrophonePermission,
        requestAllPermissions,
        selectCamera,
        selectMicrophone,
        refreshDevices,
        getCameraStream,
        getMicrophoneStream,
        stopStream,
    };
}
