import jsPDF from 'jspdf';
import { KPI } from '../interfaces/KPI.interface';
import { PieChartData } from '../interfaces/PieChartData.interface';
import { Startup, Event, News, User } from '../components/EntityConfigurations';

interface PDFData {
  kpis: KPI[];
  users: User[];
  startups: Startup[];
  events: Event[];
  news: News[];
  userRoleData: PieChartData[];
  projectMaturityData: PieChartData[];
}

export const createProfessionalPDF = async (data: PDFData, filename: string = 'admin-dashboard.pdf') => {
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - 2 * margin;
  let currentY = margin;

  const primaryColor = '#4169E1';
  const textColor = '#333333';
  const lightGray = '#f8f9fa';
  const addTitle = (text: string, fontSize: number = 16, color: string = primaryColor) => {
    pdf.setFontSize(fontSize);
    pdf.setTextColor(color);
    pdf.setFont('helvetica', 'bold');
    pdf.text(text, margin, currentY);
    currentY += fontSize * 0.6;

    pdf.setDrawColor(primaryColor);
    pdf.setLineWidth(0.5);
    pdf.line(margin, currentY, pageWidth - margin, currentY);
    currentY += 8;
  };

  const addSubTitle = (text: string) => {
    pdf.setFontSize(12);
    pdf.setTextColor(textColor);
    pdf.setFont('helvetica', 'bold');
    pdf.text(text, margin, currentY);
    currentY += 10;
  };

  const addText = (text: string, x: number = margin, fontSize: number = 10) => {
    pdf.setFontSize(fontSize);
    pdf.setTextColor(textColor);
    pdf.setFont('helvetica', 'normal');
    pdf.text(text, x, currentY);
  };

  const drawPieChart = (data: PieChartData[], centerX: number, centerY: number, radius: number, title: string) => {
    pdf.setFontSize(11);
    pdf.setTextColor(textColor);
    pdf.setFont('helvetica', 'bold');
    pdf.text(title, centerX - 40, centerY - radius - 10);
    
    const colors = [
      [65, 105, 225],
      [255, 99, 132],
      [255, 205, 86],
      [75, 192, 192],
      [153, 102, 255],
      [255, 159, 64],
      [199, 199, 199],
      [83, 102, 255]
    ];
    
    const total = data.reduce((sum, item) => sum + item.value, 0);
    let currentAngle = -Math.PI / 2;

    data.forEach((item, index) => {
      const segmentAngle = (item.value / total) * 2 * Math.PI;
      const endAngle = currentAngle + segmentAngle;

      const color = colors[index % colors.length];
      pdf.setFillColor(color[0], color[1], color[2]);
      const steps = Math.max(3, Math.ceil(segmentAngle * 20));
      
      pdf.setFillColor(color[0], color[1], color[2]);
      for (let step = 0; step < steps; step++) {
        const angle1 = currentAngle + (segmentAngle * step / steps);
        const angle2 = currentAngle + (segmentAngle * (step + 1) / steps);
        
        const x1 = centerX + radius * Math.cos(angle1);
        const y1 = centerY + radius * Math.sin(angle1);
        const x2 = centerX + radius * Math.cos(angle2);
        const y2 = centerY + radius * Math.sin(angle2);
        pdf.triangle(centerX, centerY, x1, y1, x2, y2, 'F');
      }
      
      currentAngle = endAngle;
    });
    pdf.setDrawColor(255, 255, 255);
    pdf.setLineWidth(1);
    pdf.circle(centerX, centerY, radius, 'S');

    let legendY = centerY + radius + 15;
    const legendStartX = centerX - 40;
    
    data.forEach((item, index) => {
      const color = colors[index % colors.length];
      pdf.setFillColor(color[0], color[1], color[2]);
      pdf.rect(legendStartX, legendY - 3, 4, 4, 'F');
      pdf.setFontSize(8);
      pdf.setTextColor(textColor);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`${item.label}: ${item.percentage}%`, legendStartX + 6, legendY);
      legendY += 7;
    });
    
    return legendY + 5;
  };

  const checkPageBreak = (neededHeight: number) => {
    if (currentY + neededHeight > pageHeight - margin) {
      pdf.addPage();
      currentY = margin;
      return true;
    }
    return false;
  };

  const addTable = (headers: string[], rows: any[][], title: string, forceNewPage: boolean = false) => {
    if (forceNewPage) {
      pdf.addPage();
      currentY = margin;
    }

    addSubTitle(`${title} (${rows.length} total)`);
    
    const rowHeight = 8;
    const headerHeight = 10;
    const colWidth = contentWidth / headers.length;
    checkPageBreak(headerHeight + rowHeight * Math.min(rows.length, 5));
    pdf.setFillColor(65, 105, 225);
    pdf.rect(margin, currentY, contentWidth, headerHeight, 'F');
    
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'bold');
    
    headers.forEach((header, i) => {
      pdf.text(header, margin + (i * colWidth) + 2, currentY + 7);
    });
    
    currentY += headerHeight;
    rows.forEach((row, rowIndex) => {
      if (checkPageBreak(rowHeight + 5)) {
        pdf.setFillColor(65, 105, 225);
        pdf.rect(margin, currentY, contentWidth, headerHeight, 'F');
        
        pdf.setTextColor(255, 255, 255);
        pdf.setFontSize(9);
        pdf.setFont('helvetica', 'bold');
        
        headers.forEach((header, i) => {
          pdf.text(header, margin + (i * colWidth) + 2, currentY + 7);
        });
        
        currentY += headerHeight;
      }
      if (rowIndex % 2 === 0) {
        pdf.setFillColor(248, 249, 250);
        pdf.rect(margin, currentY, contentWidth, rowHeight, 'F');
      }
      pdf.setTextColor(textColor);
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'normal');
      
      row.forEach((cell, cellIndex) => {
        const cellText = String(cell || 'N/A');
        const maxWidth = colWidth - 4;
        const truncatedText = cellText.length > 25 ? cellText.substring(0, 22) + '...' : cellText;
        
        if (cellIndex === 0) {
          pdf.setFont('helvetica', 'bold');
          pdf.setTextColor(primaryColor);
        } else {
          pdf.setFont('helvetica', 'normal');
          pdf.setTextColor(textColor);
        }
        
        pdf.text(truncatedText, margin + (cellIndex * colWidth) + 2, currentY + 6);
      });
      
      currentY += rowHeight;
    });
    
    currentY += 10;
  };
  addTitle('Global Admin Dashboard', 20);
  
  const today = new Date();
  addText(`Exported on ${today.toLocaleDateString('en-US')} at ${today.toLocaleTimeString('en-US')}`, margin, 10);
  currentY += 15;
  addSubTitle('General Statistics');
  
  const statsPerRow = 4;
  const statWidth = contentWidth / statsPerRow;
  
  data.kpis.forEach((kpi, index) => {
    const x = margin + (index % statsPerRow) * statWidth;
    const y = currentY;
    
    if (index % statsPerRow === 0 && index > 0) {
      currentY += 25;
    }
    pdf.setFillColor(248, 249, 250);
    pdf.roundedRect(x, y, statWidth - 5, 20, 3, 3, 'F');
    pdf.setFontSize(16);
    pdf.setTextColor(primaryColor);
    pdf.setFont('helvetica', 'bold');
    pdf.text(String(kpi.value), x + 5, y + 8);
    pdf.setFontSize(9);
    pdf.setTextColor(textColor);
    pdf.setFont('helvetica', 'normal');
    pdf.text(kpi.title, x + 5, y + 15);
  });
  
  currentY += 35;
  checkPageBreak(80);
  const chartRadius = 25;
  const chart1X = margin + 60;
  const chart1Y = currentY + 30;
  const chart2X = pageWidth - margin - 80;
  const chart2Y = currentY + 30;

  let maxChartHeight = 0;
  if (data.userRoleData.length > 0) {
    const endY = drawPieChart(data.userRoleData, chart1X, chart1Y, chartRadius, 'User Roles Distribution');
    maxChartHeight = Math.max(maxChartHeight, endY - chart1Y + chartRadius);
  }
  if (data.projectMaturityData.length > 0) {
    const endY = drawPieChart(data.projectMaturityData, chart2X, chart2Y, chartRadius, 'Project Maturity Distribution');
    maxChartHeight = Math.max(maxChartHeight, endY - chart2Y + chartRadius);
  }

  currentY += maxChartHeight + 15;
  if (currentY > pageHeight - margin - 30) {
    pdf.addPage();
    currentY = margin;
  }
  if (currentY > margin + 10) {
    pdf.addPage();
    currentY = margin;
  }
  const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US');
  };
  const userRows = data.users.map(user => [
    user.id,
    user.name || user.username,
    user.email,
    user.role
  ]);
  addTable(['ID', 'Name', 'Email', 'Role'], userRows, 'Users', false);
  const projectRows = data.startups.map(startup => [
    startup.id,
    startup.name,
    (startup as any).sector || startup.industry,
    (startup as any).maturity || 'N/A'
  ]);
  addTable(['ID', 'Name', 'Sector', 'Maturity'], projectRows, 'Projects', true);
  const eventRows = data.events.map(event => [
    event.id,
    event.title,
    formatDate(event.date),
    event.location
  ]);
  addTable(['ID', 'Name', 'Date', 'Location'], eventRows, 'Events', true);
  const newsRows = data.news.map(article => [
    article.id,
    article.title,
    formatDate(article.publication_date)
  ]);
  addTable(['ID', 'Title', 'Publication Date'], newsRows, 'News', true);
  pdf.save(filename);
};

export default createProfessionalPDF;
