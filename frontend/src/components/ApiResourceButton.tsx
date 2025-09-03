import React, { useState } from 'react';

interface ApiResourceButtonProps {
  endpoint: string;
  buttonText: string;
  modalTitle: string;
}

const ApiResourceButton: React.FC<ApiResourceButtonProps> = ({ endpoint, buttonText, modalTitle }) => {
  const [data, setData] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`http://localhost:3000${endpoint}`);
      if (!response.ok) {
        throw new Error('Erreur lors de la récupération');
      }
      const result = await response.json();
      setData(result);
      setShowModal(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="api-resource-container">
      <button className="api-resource-btn" onClick={fetchData} disabled={loading}>
        {loading ? 'Chargement...' : buttonText}
      </button>
      {error && <div className="api-resource-error">Erreur : {error}</div>}
      {showModal && data && (
        <div className="modal-overlay">
          <div className="modal-content">
            <button className="modal-close" onClick={() => setShowModal(false)}>✖</button>
            <h2>{modalTitle}</h2>
            <pre>{JSON.stringify(data, null, 2)}</pre>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApiResourceButton;
