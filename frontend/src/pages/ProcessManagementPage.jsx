import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import ProjectSelector from '../components/ProcessManagement/ProjectSelector';
import ChecklistMain from '../components/ProcessManagement/ChecklistMain';

const FONT = "'Inter', -apple-system, sans-serif";

const ProcessManagementPage = () => {
  const { projectId } = useParams();
  const [projectName, setProjectName] = useState('');

  useEffect(() => {
    if (!projectId) return;
    axios.get(`/api/projects/${projectId}`)
      .then(res => setProjectName(res.data?.project?.name || projectId))
      .catch(() => setProjectName(projectId));
  }, [projectId]);

  if (!projectId) {
    return (
      <div className="card">
        <ProjectSelector />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, fontFamily: FONT }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Link
          to="/process"
          style={{ fontSize: 12, color: '#4A7DB5', textDecoration: 'none', fontWeight: 500 }}
        >
          ← 프로젝트 목록
        </Link>
        <span style={{ color: '#DDD8D0', fontSize: 12 }}>/</span>
        <span style={{ fontSize: 12, color: '#7A7470' }}>{projectName || projectId}</span>
      </div>

      <div className="card" style={{ padding: 20 }}>
        <ChecklistMain projectId={projectId} projectName={projectName || projectId} />
      </div>
    </div>
  );
};

export default ProcessManagementPage;
