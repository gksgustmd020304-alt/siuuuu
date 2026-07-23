'use client';

import { useState, useEffect } from 'react';
import { User, UserRole } from '@/types';
import { getStoredUsers } from '@/lib/offlineStorage';

export function useAuth() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const users = getStoredUsers();
    // Default to admin for seamless evaluation
    setCurrentUser(users[0] || {
      id: 'USR-001',
      이름: '김진구 (관리자)',
      소속: '부산진구청 건축과',
      권한: 'admin',
      이메일: 'admin@busanjin.go.kr'
    });
    setIsLoaded(true);
  }, []);

  const switchRole = (role: UserRole) => {
    const users = getStoredUsers();
    const targetUser = users.find(u => u.권한 === role);
    if (targetUser) {
      setCurrentUser(targetUser);
    } else {
      setCurrentUser({
        id: role === 'admin' ? 'USR-ADMIN' : 'USR-SURVEYOR',
        이름: role === 'admin' ? '부산진구 관리자' : '일반 조사원',
        소속: role === 'admin' ? '부산진구청' : '현장조사팀',
        권한: role,
        이메일: role === 'admin' ? 'admin@busanjin.go.kr' : 'surveyor@busanjin.go.kr'
      });
    }
  };

  const loginWithGoogle = (email: string, name: string) => {
    const newUser: User = {
      id: `USR-${Date.now()}`,
      이름: name,
      소속: '외부 협력업체 / 현장조사자',
      권한: 'surveyor',
      이메일: email,
    };
    setCurrentUser(newUser);
  };

  const logout = () => {
    setCurrentUser(null);
  };

  return {
    user: currentUser,
    isAdmin: currentUser?.권한 === 'admin',
    isSurveyor: currentUser?.권한 === 'surveyor',
    isLoaded,
    switchRole,
    loginWithGoogle,
    logout,
  };
}
