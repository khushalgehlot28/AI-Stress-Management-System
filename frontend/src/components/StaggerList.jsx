import React, { children as _children } from 'react';

export default function StaggerList({ children, baseDelay = 80, className = '' }) {
  return (
    <div className={className}>
      {React.Children.map(children, (child, i) => {
        const delay = baseDelay * i;
        return (
          <div
            className={`stagger-child fade-in-up`}
            style={{ animationDelay: `${delay}ms` }}
          >
            {child}
          </div>
        );
      })}
    </div>
  );
}
