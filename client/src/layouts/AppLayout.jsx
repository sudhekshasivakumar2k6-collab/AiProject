import React from 'react';
import { Outlet } from 'react-router-dom';
import HeaderNav from '../components/common/HeaderNav';

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <HeaderNav />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Outlet />
      </main>
    </div>
  );
}
