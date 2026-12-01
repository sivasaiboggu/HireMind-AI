import React from 'react';
import { Video, BookOpen, Terminal, CheckCircle2, ExternalLink } from 'lucide-react';
import { Resource } from '../../types';
import '../../styles/globals.css';

interface ResourceLinksProps {
  resources: Resource[];
}

export const ResourceLinks: React.FC<ResourceLinksProps> = ({ resources }) => {
  const getResourceIcon = (type: 'video' | 'article' | 'project' | 'quiz') => {
    switch (type) {
      case 'video':
        return <Video style={{ width: '16px', height: '16px', color: 'var(--accent-secondary)' }} />;
      case 'article':
        return <BookOpen style={{ width: '16px', height: '16px', color: 'var(--accent-primary)' }} />;
      case 'project':
        return <Terminal style={{ width: '16px', height: '16px', color: 'var(--accent-primary)' }} />;
      case 'quiz':
        return <CheckCircle2 style={{ width: '16px', height: '16px', color: 'var(--accent-primary)' }} />;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%' }}>
      <span style={{ fontSize: 'var(--text-xs)', fontWeight: 600, color: 'var(--text-muted)' }}>
        Curated Study Materials
      </span>
      <div 
        style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', 
          gap: '8px' 
        }}
      >
        {resources.map((res, idx) => (
          <a
            key={idx}
            href={res.url}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 14px',
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-sm)',
              textDecoration: 'none',
              color: 'var(--text-secondary)',
              fontSize: 'var(--text-xs)',
              fontWeight: 500,
              transition: 'transform 180ms var(--spring)'
            }}
            className="resource-link"
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {getResourceIcon(res.type)}
              <span>{res.title}</span>
            </div>
            <ExternalLink style={{ width: '16px', height: '16px', flexShrink: 0, color: 'var(--text-muted)' }} />
          </a>
        ))}
      </div>
    </div>
  );
};
export default ResourceLinks;
