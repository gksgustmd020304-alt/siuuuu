'use client';

import React, { useState } from 'react';
import { OpenSpace } from '@/types';
import { Plus, Edit2, Trash2, MapPin, Building2, Save, X, Search } from 'lucide-react';
import { saveStoredOpenSpaces } from '@/lib/offlineStorage';

interface OpenSpaceManagerProps {
  openSpaces: OpenSpace[];
  onUpdateSpaces: (spaces: OpenSpace[]) => void;
}

export function OpenSpaceManager({ openSpaces, onUpdateSpaces }: OpenSpaceManagerProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSpace, setEditingSpace] = useState<OpenSpace | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Form State
  const [formData, setFormData] = useState<Partial<OpenSpace>>({
    건물명: '',
    주소: '',
    위도: 35.1568,
    경도: 129.0560,
    공개공지면적: 500,
    지정일: new Date().toISOString().split('T')[0],
    관리기관: '부산진구청 건축과',
    사진URL: 'https://images.unsplash.com/photo-1577083552431-6e5fd01988ec?q=80&w=800&auto=format&fit=crop',
    최근조사일: '',
    조사상태: '미조사',
    메모: '',
  });

  const handleOpenAddModal = () => {
    setEditingSpace(null);
    setFormData({
      id: `OS-${String(openSpaces.length + 1).padStart(3, '0')}`,
      건물명: '',
      주소: '',
      위도: 35.1568,
      경도: 129.0560,
      공개공지면적: 500,
      지정일: new Date().toISOString().split('T')[0],
      관리기관: '부산진구청 건축과',
      사진URL: 'https://images.unsplash.com/photo-1577083552431-6e5fd01988ec?q=80&w=800&auto=format&fit=crop',
      최근조사일: '',
      조사상태: '미조사',
      메모: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (space: OpenSpace) => {
    setEditingSpace(space);
    setFormData(space);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('해당 공개공지 정보를 삭제하시겠습니까?')) {
      const updated = openSpaces.filter(s => s.id !== id);
      onUpdateSpaces(updated);
      saveStoredOpenSpaces(updated);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.건물명 || !formData.주소) {
      alert('건물명과 주소를 입력해주세요.');
      return;
    }

    let updated: OpenSpace[];
    if (editingSpace) {
      updated = openSpaces.map(s => s.id === editingSpace.id ? (formData as OpenSpace) : s);
    } else {
      updated = [formData as OpenSpace, ...openSpaces];
    }

    onUpdateSpaces(updated);
    saveStoredOpenSpaces(updated);
    setIsModalOpen(false);
  };

  const filteredSpaces = openSpaces.filter(s =>
    s.건물명.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.주소.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-4 text-slate-200">
      
      {/* Search & Add Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900/80 p-4 rounded-2xl border border-slate-800">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="공개공지 검색..."
            className="w-full pl-9 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>

        <button
          onClick={handleOpenAddModal}
          className="w-full sm:w-auto px-4 py-2.5 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-sky-500/20 flex items-center justify-center space-x-1.5 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>신규 공개공지 추가</span>
        </button>
      </div>

      {/* Table */}
      <div className="bg-slate-900/80 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-300">
            <thead className="bg-slate-800/80 text-slate-400 font-semibold border-b border-slate-700">
              <tr>
                <th className="p-3">ID</th>
                <th className="p-3">건물명</th>
                <th className="p-3">주소</th>
                <th className="p-3">면적</th>
                <th className="p-3">관리기관</th>
                <th className="p-3">상태</th>
                <th className="p-3 text-right">관리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredSpaces.map((space) => (
                <tr key={space.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-3 font-mono text-slate-400">{space.id}</td>
                  <td className="p-3 font-bold text-white">{space.건물명}</td>
                  <td className="p-3 text-slate-400 max-w-xs truncate">{space.주소}</td>
                  <td className="p-3 font-medium">{space.공개공지면적} ㎡</td>
                  <td className="p-3">{space.관리기관}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      space.조사상태 === '조사완료' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                      space.조사상태 === '문제있음' ? 'bg-rose-950 text-rose-400 border border-rose-800' :
                      'bg-amber-950 text-amber-400 border border-amber-800'
                    }`}>
                      {space.조사상태}
                    </span>
                  </td>
                  <td className="p-3 text-right space-x-1">
                    <button
                      onClick={() => handleOpenEditModal(space)}
                      className="p-1.5 bg-slate-800 hover:bg-slate-700 text-sky-400 rounded-lg transition-colors"
                      title="수정"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(space.id)}
                      className="p-1.5 bg-slate-800 hover:bg-slate-700 text-rose-400 rounded-lg transition-colors"
                      title="삭제"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <form onSubmit={handleFormSubmit} className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base">
                {editingSpace ? '공개공지 정보 수정' : '신규 공개공지 등록'}
              </h3>
              <button type="button" onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="col-span-2">
                <label className="block text-slate-300 font-semibold mb-1">건물명 *</label>
                <input
                  type="text"
                  required
                  value={formData.건물명}
                  onChange={(e) => setFormData({ ...formData, 건물명: e.target.value })}
                  className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-slate-300 font-semibold mb-1">주소 *</label>
                <input
                  type="text"
                  required
                  value={formData.주소}
                  onChange={(e) => setFormData({ ...formData, 주소: e.target.value })}
                  className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">위도 (Latitude)</label>
                <input
                  type="number"
                  step="any"
                  value={formData.위도}
                  onChange={(e) => setFormData({ ...formData, 위도: parseFloat(e.target.value) })}
                  className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">경도 (Longitude)</label>
                <input
                  type="number"
                  step="any"
                  value={formData.경도}
                  onChange={(e) => setFormData({ ...formData, 경도: parseFloat(e.target.value) })}
                  className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">면적 (㎡)</label>
                <input
                  type="number"
                  value={formData.공개공지면적}
                  onChange={(e) => setFormData({ ...formData, 공개공지면적: parseFloat(e.target.value) })}
                  className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">지정일</label>
                <input
                  type="date"
                  value={formData.지정일}
                  onChange={(e) => setFormData({ ...formData, 지정일: e.target.value })}
                  className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-slate-300 font-semibold mb-1">관리기관</label>
                <input
                  type="text"
                  value={formData.관리기관}
                  onChange={(e) => setFormData({ ...formData, 관리기관: e.target.value })}
                  className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none"
                />
              </div>

            </div>

            <div className="pt-2 flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-semibold text-xs"
              >
                취소
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold rounded-xl text-xs"
              >
                저장하기
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
