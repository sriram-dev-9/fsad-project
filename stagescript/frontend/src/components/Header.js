import React from 'react';
import styled from './Header.module.css';

export default function Header({ activeTab, onTabChange }) {
  const tabs = [
    { id: 'editor',     label: 'Script Editor',    icon: '✍️' },
    { id: 'characters', label: 'Characters',        icon: '🎭' },
    { id: 'roles',      label: 'Role Assignments',  icon: '🎪' },
  ];

  return (
    <>
      <header className={styled.header}>
        <div className={styled.logo}>
          <span>🎭</span>
          <div>
            StageScript
            <span className={styled.sub}>Collaborative Playwriting</span>
          </div>
        </div>
        <div className={styled.right}>
          <span className={styled.apiBadge}>
            <span className={styled.dot} /> Spring Boot API
          </span>
          <span className={styled.badge}>ET2 Project</span>
        </div>
      </header>

      <nav className={styled.nav}>
        {tabs.map(t => (
          <button
            key={t.id}
            className={`${styled.tab} ${activeTab === t.id ? styled.active : ''}`}
            onClick={() => onTabChange(t.id)}
          >
            <span>{t.icon}</span> {t.label}
          </button>
        ))}
      </nav>
    </>
  );
}
