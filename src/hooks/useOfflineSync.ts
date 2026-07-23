'use client';

import { useState, useEffect } from 'react';
import { getStoredSurveyRecords, saveStoredSurveyRecords } from '@/lib/offlineStorage';
import { syncSurveyRecordToGAS } from '@/lib/gasClient';

export function useOfflineSync() {
  const [isOnline, setIsOnline] = useState(true);
  const [pendingSyncCount, setPendingSyncCount] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    setIsOnline(navigator.onLine);

    const handleOnline = () => {
      setIsOnline(true);
      triggerAutoSync();
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial check for un-synced items
    checkPendingSync();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const checkPendingSync = () => {
    const records = getStoredSurveyRecords();
    const unsynced = records.filter(r => !r.syncedToGAS);
    setPendingSyncCount(unsynced.length);
  };

  const triggerAutoSync = async () => {
    if (isSyncing || !navigator.onLine) return;
    setIsSyncing(true);

    const records = getStoredSurveyRecords();
    let updated = false;

    for (let i = 0; i < records.length; i++) {
      if (!records[i].syncedToGAS) {
        const result = await syncSurveyRecordToGAS(records[i]);
        if (result.success) {
          records[i].syncedToGAS = true;
          updated = true;
        }
      }
    }

    if (updated) {
      saveStoredSurveyRecords(records);
      checkPendingSync();
    }

    setIsSyncing(false);
  };

  return {
    isOnline,
    pendingSyncCount,
    isSyncing,
    triggerAutoSync,
  };
}
