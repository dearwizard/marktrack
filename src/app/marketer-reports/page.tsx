'use client';

import { useState, useEffect } from 'react';
import { auth } from '@/lib/firebase';
import ActivityReportForm from '@/components/ActivityReportForm';

export default function MarketerReportsPage() {
  const [userEmail, setUserEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'form' | 'table'>('form');

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user?.email) {
        setUserEmail(user.email);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }

  return (
    <div>
      <ActivityReportForm />
    </div>
  );
}
