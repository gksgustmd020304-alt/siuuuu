'use client';

import React, { useState } from 'react';
import { User, UserRole } from '@/types';
import { UserPlus, Shield, User as UserIcon, Trash2, Edit } from 'lucide-react';
import { saveStoredUsers } from '@/lib/offlineStorage';

interface UserManagerProps {
  users: User[];
  onUpdateUsers: (users: User[]) => void;
}

export function UserManager({ users, onUpdateUsers }: UserManagerProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [dept, setDept] = useState('부산진구청 건축과');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('surveyor');

  const handleRoleChange = (userId: string, newRole: UserRole) => {
    const updated = users.map(u => u.id === userId ? { ...u, 권한: newRole } : u);
    onUpdateUsers(updated);
    saveStoredUsers(updated);
  };

  const handleDelete = (userId: string) => {
    if (confirm('사용자를 시스템에서 삭제하시겠습니까?')) {
      const updated = users.filter(u => u.id !== userId);
      onUpdateUsers(updated);
      saveStoredUsers(updated);
    }
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;

    const newUser: User = {
      id: `USR-${String(users.length + 1).padStart(3, '0')}`,
      이름: name,
      소속: dept,
      권한: role,
      이메일: email,
    };

    const updated = [...users, newUser];
    onUpdateUsers(updated);
    saveStoredUsers(updated);
    setIsModalOpen(false);
    setName('');
    setEmail('');
  };

  return (
    <div className="space-y-4 text-slate-200">
      
      <div className="flex items-center justify-between bg-slate-900/80 p-4 rounded-2xl border border-slate-800">
        <div>
          <h3 className="font-bold text-white text-base">사용자 및 조사원 권한 관리</h3>
          <p className="text-xs text-slate-400 mt-0.5">시스템 접속 권한 (관리자 / 조사원) 지정</p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-600/20 flex items-center space-x-1.5 transition-all"
        >
          <UserPlus className="w-4 h-4" />
          <span>신규 사용자 등록</span>
        </button>
      </div>

      <div className="bg-slate-900/80 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-300">
            <thead className="bg-slate-800/80 text-slate-400 font-semibold border-b border-slate-700">
              <tr>
                <th className="p-3">ID</th>
                <th className="p-3">이름</th>
                <th className="p-3">이메일</th>
                <th className="p-3">소속</th>
                <th className="p-3">권한</th>
                <th className="p-3 text-right">삭제</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="p-3 font-mono text-slate-400">{user.id}</td>
                  <td className="p-3 font-bold text-white">{user.이름}</td>
                  <td className="p-3 text-slate-400">{user.이메일}</td>
                  <td className="p-3">{user.소속}</td>
                  <td className="p-3">
                    <select
                      value={user.권한}
                      onChange={(e) => handleRoleChange(user.id, e.target.value as UserRole)}
                      className="bg-slate-800 border border-slate-700 text-white text-xs rounded-lg px-2.5 py-1 outline-none focus:ring-2 focus:ring-sky-500"
                    >
                      <option value="surveyor">일반 조사자 (Surveyor)</option>
                      <option value="admin">관리자 (Admin)</option>
                    </select>
                  </td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => handleDelete(user.id)}
                      className="p-1.5 bg-slate-800 hover:bg-slate-700 text-rose-400 rounded-lg transition-colors"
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

      {/* Add User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <form onSubmit={handleAddUser} className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-5 space-y-4 shadow-2xl">
            <h3 className="font-bold text-white text-base">신규 조사자 / 관리자 등록</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">이름 *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">이메일 *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">소속 기관</label>
                <input
                  type="text"
                  value={dept}
                  onChange={(e) => setDept(e.target.value)}
                  className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-300 mb-1">권한 설정</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full p-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white outline-none"
                >
                  <option value="surveyor">일반 조사자</option>
                  <option value="admin">최고 관리자</option>
                </select>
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
                className="px-4 py-2 bg-indigo-600 text-white font-bold rounded-xl text-xs"
              >
                등록
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
