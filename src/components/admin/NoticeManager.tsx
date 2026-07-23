'use client';

import React, { useState } from 'react';
import { Notice } from '@/types';
import { Plus, Bell, Trash2, Edit, Save, X } from 'lucide-react';
import { saveStoredNotices } from '@/lib/offlineStorage';
import { useAuth } from '@/hooks/useAuth';

interface NoticeManagerProps {
  notices: Notice[];
  onUpdateNotices: (notices: Notice[]) => void;
}

export function NoticeManager({ notices, onUpdateNotices }: NoticeManagerProps) {
  const { user } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNotice, setEditingNotice] = useState<Notice | null>(null);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const handleOpenAdd = () => {
    setEditingNotice(null);
    setTitle('');
    setContent('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (n: Notice) => {
    setEditingNotice(n);
    setTitle(n.제목);
    setContent(n.내용);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('해당 공지사항을 삭제하시겠습니까?')) {
      const updated = notices.filter(n => n.id !== id);
      onUpdateNotices(updated);
      saveStoredNotices(updated);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return;

    let updated: Notice[];
    if (editingNotice) {
      updated = notices.map(n => n.id === editingNotice.id ? { ...n, 제목: title, 내용: content } : n);
    } else {
      const newNotice: Notice = {
        id: `NOT-${String(notices.length + 1).padStart(3, '0')}`,
        제목: title,
        내용: content,
        작성일: new Date().toISOString().split('T')[0],
        작성자: user ? user.이름 : '관리자'
      };
      updated = [newNotice, ...notices];
    }

    onUpdateNotices(updated);
    saveStoredNotices(updated);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-4 text-slate-200">
      
      <div className="flex items-center justify-between bg-slate-900/80 p-4 rounded-2xl border border-slate-800">
        <div>
          <h3 className="font-bold text-white text-base">공지사항 관리</h3>
          <p className="text-xs text-slate-400 mt-0.5">조사원 전용 전달 사항 및 지침 게시판</p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-sky-500/20 flex items-center space-x-1.5 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>공지사항 등록</span>
        </button>
      </div>

      <div className="space-y-3">
        {notices.map((n) => (
          <div key={n.id} className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800 space-y-2 relative group hover:border-slate-700 transition-colors">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[11px] text-sky-400 font-mono font-semibold">{n.id} | {n.작성일}</span>
                <h4 className="text-sm font-bold text-white mt-0.5">{n.제목}</h4>
              </div>
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => handleOpenEdit(n)}
                  className="p-1.5 bg-slate-800 text-sky-400 rounded-lg hover:bg-slate-700"
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(n.id)}
                  className="p-1.5 bg-slate-800 text-rose-400 rounded-lg hover:bg-slate-700"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">{n.내용}</p>
            <div className="text-[10px] text-slate-500 pt-1">작성자: {n.작성자}</div>
          </div>
        ))}
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base">
                {editingNotice ? '공지사항 수정' : '신규 공지사항 작성'}
              </h3>
              <button type="button" onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">제목 *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">내용 *</label>
                <textarea
                  rows={5}
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl font-semibold text-xs"
              >
                취소
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-sky-500 text-slate-950 font-bold rounded-xl text-xs"
              >
                게시하기
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
