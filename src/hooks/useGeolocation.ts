'use client';

import { useState, useCallback } from 'react';

export interface GeolocationState {
  latitude: number | null;
  longitude: number | null;
  accuracy: number | null;
  loading: boolean;
  error: string | null;
}

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    latitude: 35.1568, // Default to Busanjin Seomyeon center
    longitude: 129.0560,
    accuracy: null,
    loading: false,
    error: null,
  });

  const getCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setState(prev => ({ ...prev, error: '이 브라우저는 GPS 위치 조회를 지원하지 않습니다.' }));
      return;
    }

    setState(prev => ({ ...prev, loading: true, error: null }));

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setState({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          loading: false,
          error: null,
        });
      },
      (error) => {
        let msg = '위치 정보를 가져올 수 없습니다.';
        if (error.code === error.PERMISSION_DENIED) msg = 'GPS 위치 접근 권한이 거부되었습니다.';
        else if (error.code === error.POSITION_UNAVAILABLE) msg = '위치 정보를 확인할 수 없습니다.';
        else if (error.code === error.TIMEOUT) msg = '위치 정보 요청 시간이 초과되었습니다.';

        setState(prev => ({ ...prev, loading: false, error: msg }));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  }, []);

  return { ...state, getCurrentLocation };
}
