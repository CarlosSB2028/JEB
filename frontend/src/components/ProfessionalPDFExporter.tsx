import React, { useState } from 'react';
import createProfessionalPDF from '../utils/professionalPDF';
import { KPI } from '../interfaces/KPI.interface';
import { PieChartData } from '../interfaces/PieChartData.interface';
import { Startup, Event, News, User } from './EntityConfigurations';
import '../../SCSS/ProfessionalPDFExporter.scss';

interface ProfessionalPDFExporterProps {
  kpis: KPI[];
  users: User[];
  startups: Startup[];
  events: Event[];
  news: News[];
  userRoleData: PieChartData[];
  projectMaturityData: PieChartData[];
}

const ProfessionalPDFExporter: React.FC<ProfessionalPDFExporterProps> = ({
  kpis,
  users,
  startups,
  events,
  news,
  userRoleData,
  projectMaturityData
}) => {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    
    try {
      await createProfessionalPDF({
        kpis,
        users,
        startups,
        events,
        news,
        userRoleData,
        projectMaturityData
      });
    } catch (error) {
      console.error('Error creating PDF:', error);
      alert('An error occurred while creating the PDF. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="professional-pdf-exporter">
      <button 
        className="export-btn professional"
        onClick={handleExport}
        disabled={isExporting}
      >
        {isExporting ? (
          <>
            <div className="spinner"></div>
            <span>Creating PDF...</span>
          </>
        ) : (
          <>
            <svg className="export-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3M3 17V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
            </svg>
            <span>Export Professional PDF</span>
          </>
        )}
      </button>
    </div>
  );
};

export default ProfessionalPDFExporter;
