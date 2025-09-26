import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Report {
  id: string;
  name: string;
  type: 'security-scan' | 'compliance-audit' | 'vulnerability-assessment' | 'penetration-test';
  status: 'generating' | 'ready' | 'failed';
  date: Date;
  size: string;
  findings: {
    high: number;
    medium: number;
    low: number;
  };
}

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.css']
})

export class ReportsComponent {
  selectedReport: Report | null = null;

  reports: Report[] = [
    {
      id: 'RPT-2024-001',
      name: 'Quarterly Security Assessment Q1 2024',
      type: 'security-scan',
      status: 'ready',
      date: new Date('2024-01-15T14:30:00'),
      size: '4.2 MB',
      findings: { high: 3, medium: 8, low: 15 }
    },
    {
      id: 'RPT-2024-002',
      name: 'HIPAA Compliance Audit Report',
      type: 'compliance-audit',
      status: 'ready',
      date: new Date('2024-01-12T09:15:00'),
      size: '2.8 MB',
      findings: { high: 1, medium: 5, low: 12 }
    },
    {
      id: 'RPT-2024-003',
      name: 'Vulnerability Assessment - Patient Portal',
      type: 'vulnerability-assessment',
      status: 'generating',
      date: new Date('2024-01-15T16:45:00'),
      size: 'Generating...',
      findings: { high: 0, medium: 0, low: 0 }
    },
    {
      id: 'RPT-2024-004',
      name: 'Penetration Test Results',
      type: 'penetration-test',
      status: 'ready',
      date: new Date('2024-01-10T11:20:00'),
      size: '6.1 MB',
      findings: { high: 2, medium: 6, low: 9 }
    },
    {
      id: 'RPT-2024-005',
      name: 'API Security Scan',
      type: 'security-scan',
      status: 'failed',
      date: new Date('2024-01-08T13:30:00'),
      size: 'Failed',
      findings: { high: 0, medium: 0, low: 0 }
    }
  ];

  getTypeLabel(type: string): string {
    const labels: { [key: string]: string } = {
      'security-scan': 'Security Scan',
      'compliance-audit': 'Compliance Audit',
      'vulnerability-assessment': 'Vulnerability Assessment',
      'penetration-test': 'Penetration Test'
    };
    return labels[type] || type;
  }

  selectReport(report: Report) {
    if (report.status === 'ready') {
      this.selectedReport = report;
    }
  }

  viewReport(report: Report) {
    if (report.status === 'ready') {
      this.selectedReport = report;
    }
  }

  downloadReport(report: Report) {
    if (report.status === 'ready') {
      // Mock download functionality
      alert(`Downloading report: ${report.name}\n\nFile size: ${report.size}\nFormat: PDF`);
    }
  }

  generateReport() {
    // Mock report generation
    alert('Generate New Report\n\nSelect report type:\n- Security Scan\n- Compliance Audit\n- Vulnerability Assessment\n- Penetration Test\n\nThis would open a wizard to configure scan parameters.');
  }

  closeModal() {
    this.selectedReport = null;
  }
}