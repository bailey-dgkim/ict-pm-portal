import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import ProjectSelector from '../components/ProcessManagement/ProjectSelector';
import ChecklistMain from '../components/ProcessManagement/ChecklistMain';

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
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Link to="/process" style={{ fontSize: 12, color: '#1F4E78', textDecoration: 'none' }}>
          ← 프로젝트 목록
        </Link>
        <span style={{ color: '#ccc', fontSize: 12 }}>/</span>
        <span style={{ fontSize: 12, color: '#888' }}>{projectName || projectId}</span>
      </div>

      <div className="card" style={{ padding: 20 }}>
        <ChecklistMain projectId={projectId} projectName={projectName || projectId} />
      </div>
    </div>
  );
};

export default ProcessManagementPage;
