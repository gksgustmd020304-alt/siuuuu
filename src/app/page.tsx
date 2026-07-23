'use client';

import React, { useState, useEffect } from 'react';
import { MapView } from '@/components/map/MapView';
import { MapFilterBar } from '@/components/map/MapFilterBar';
import { OpenSpaceDrawer } from '@/components/map/OpenSpaceDrawer';
import { PhotoComparisonModal } from '@/components/survey/PhotoComparisonModal';
import { OpenSpace, SurveyRecord, SurveyStatus } from '@/types';
import { getStoredOpenSpaces, getStoredSurveyRecords } from '@/lib/offlineStorage';

export default function HomePage() {
  const [openSpaces, setOpenSpaces] = useState<OpenSpace[]>([]);
  const [surveyRecords, setSurveyRecords] = useState<SurveyRecord[]>([]);
  const [selectedSpace, setSelectedSpace] = useState<OpenSpace | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | SurveyStatus>('ALL');
  const [isPhotoComparisonOpen, setIsPhotoComparisonOpen] = useState(false);

  useEffect(() => {
    setOpenSpaces(getStoredOpenSpaces());
    setSurveyRecords(getStoredSurveyRecords());
  }, []);

  const filteredSpaces = openSpaces.filter((space) => {
    const matchesSearch =
      space.건물명.toLowerCase().includes(searchQuery.toLowerCase()) ||
      space.주소.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || space.조사상태 === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const recentRecord = selectedSpace
    ? surveyRecords.find((r) => r.공개공지ID === selectedSpace.id)
    : undefined;

  const pastRecords = selectedSpace
    ? surveyRecords.filter((r) => r.공개공지ID === selectedSpace.id)
    : [];

  return (
    <main className="relative min-h-[calc(100vh-4rem)] bg-slate-950 p-2 md:p-4">
      
      {/* Map Filter Controls */}
      <MapFilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        totalCount={openSpaces.length}
        filteredCount={filteredSpaces.length}
      />

      {/* Main Map View */}
      <MapView
        openSpaces={filteredSpaces}
        selectedSpace={selectedSpace}
        onSelectSpace={setSelectedSpace}
      />

      {/* Side/Bottom Drawer for Selected Space */}
      <OpenSpaceDrawer
        space={selectedSpace}
        onClose={() => setSelectedSpace(null)}
        recentSurveyRecord={recentRecord}
        onOpenPhotoComparison={() => setIsPhotoComparisonOpen(true)}
      />

      {/* Before / After Photo Comparison Modal */}
      {isPhotoComparisonOpen && selectedSpace && (
        <PhotoComparisonModal
          openSpace={selectedSpace}
          pastRecords={pastRecords}
          currentPhotos={recentRecord?.사진}
          onClose={() => setIsPhotoComparisonOpen(false)}
        />
      )}

    </main>
  );
}
