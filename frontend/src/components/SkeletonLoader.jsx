import React from 'react';

export default function SkeletonLoader({ type = 'card', className = '' }) {
  if (type === 'avatar') {
    return <div className={`skeleton shimmer rounded-full`} style={{ width: 48, height: 48 }} />;
  }

  if (type === 'line') {
    return <div className={`skeleton shimmer ${className}`} style={{ height: 12, width: '100%', borderRadius: 6 }} />;
  }

  return (
    <div className={`skeleton shimmer ${className}`} style={{ padding: 12, borderRadius: 10 }}>
      <div style={{ height: 12, width: '60%', marginBottom: 8, borderRadius: 6 }} />
      <div style={{ height: 12, width: '80%', marginBottom: 8, borderRadius: 6 }} />
      <div style={{ height: 12, width: '40%', borderRadius: 6 }} />
    </div>
  );
}
