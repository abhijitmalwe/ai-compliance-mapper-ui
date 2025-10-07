// import { Component } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { FormsModule } from '@angular/forms';

// @Component({
//   selector: 'app-dashboard',
//   standalone: true,
//   imports: [CommonModule, FormsModule],
//   templateUrl: './dashboard.component.html',
//   styleUrls: ['./dashboard.component.css']
// })
// export class DashboardComponent {
//   showAddKeyForm = false;
//   repoSettings = {
//     githubUrl: 'https://github.com/healthcare-org/patient-portal',
//     branch: 'main',
//     webhookSecret: ''
//   };

//   metrics = {
//     highRisk: 8,
//     mediumRisk: 23,
//     lowRisk: 45,
//     complianceScore: 87
//   };

//   riskChart = {
//     high: 72,
//     medium: 108,
//     low: 180
//   };

//   recentScans = [
//     {
//       type: 'SAST Security Scan',
//       timestamp: new Date('2024-01-15T10:30:00'),
//       status: 'completed',
//       findings: { high: 3, medium: 7, low: 12 }
//     },
//     {
//       type: 'DAST Penetration Test',
//       timestamp: new Date('2024-01-15T09:15:00'),
//       status: 'completed',
//       findings: { high: 2, medium: 5, low: 8 }
//     },
//     {
//       type: 'Secrets Detection',
//       timestamp: new Date('2024-01-15T08:45:00'),
//       status: 'running',
//       findings: { high: 0, medium: 1, low: 3 }
//     }
//   ];

//   complianceStandards = [
//     { name: 'HIPAA Security Rule', coverage: 92, covered: 46, total: 50 },
//     { name: 'OWASP Top 10', coverage: 85, covered: 17, total: 20 },
//     { name: 'SOC 2 Type II', coverage: 78, covered: 31, total: 40 }
//   ];

//   criticalFindings = [
//     {
//       severity: 'high',
//       title: 'SQL Injection Vulnerability',
//       description: 'User input not properly sanitized in patient lookup endpoint',
//       file: '/api/patients.php',
//       timestamp: new Date('2024-01-15T10:25:00')
//     },
//     {
//       severity: 'high',
//       title: 'Exposed API Key',
//       description: 'Database credentials found in configuration file',
//       file: '/config/database.yml',
//       timestamp: new Date('2024-01-15T09:45:00')
//     },
//     {
//       severity: 'medium',
//       title: 'Missing HTTPS Encryption',
//       description: 'Patient data transmitted over unencrypted connection',
//       file: '/login/authenticate.js',
//       timestamp: new Date('2024-01-15T09:12:00')
//     }
//   ];

//   saveRepoSettings() {
//     alert('Repository settings saved successfully!');
//   }

//   testConnection() {
//     alert('Testing GitHub connection...\n\n✅ Connection successful!\nRepository: healthcare-org/patient-portal\nBranch: main\nWebhook: Configured');
//   }
// }

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ScanRequestDto, SecurityService } from '../services/security.service';
import { HttpClient } from '@angular/common/http';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
interface SecurityFinding {
  file: string;
  issue: string;
  evidence: string;
  severity: string;
  recommendation: string;
  expanded?: boolean;
  title?: string;
  description?: string;
  timeAgo?: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent {
  // Form data
  repositoryUrl = '';
  selectedBranch: string = 'main';
  selectedSeverity: string = '';
  isLoading = false;

  // Overview metrics
  overallScore: number = 0;
  criticalIssues: number = 0;
  mediumIssues: number = 0;
  passedChecks: number = 0;
  filteredFindings: SecurityFinding[] = [];
  allFindings: SecurityFinding[] = [];
  isExportEnabled = false;
  private lastPdfBlob: Blob | null = null;

  // Security findings

  //filteredFindings: SecurityFinding[] = [...this.securityFindings];

  constructor(
    private securityService: SecurityService,
    private http: HttpClient
  ) {}

  testCompliance(): void {
    // Validate input
    const repo = this.repositoryUrl.trim();

    if (!repo) {
      alert('⚠️ Please enter a repository URL.');
      return;
    }

    // ✅ Allow only PUBLIC git repository URLs
    const gitUrlPattern =
      /^(https:\/\/|http:\/\/)?(www\.)?(github\.com|gitlab\.com|bitbucket\.org)\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/?$/;

    if (!gitUrlPattern.test(repo)) {
      alert(
        '❌ Please enter a valid public Git URL (e.g., https://github.com/user/repo)'
      );
      return;
    }

    this.isLoading = true;
    this.isExportEnabled = false;

    // Request body for API
    const requestBody = {
      repoUrl: this.repositoryUrl,
      branchName: this.selectedBranch,
    };

    console.log('🔍 Sending compliance scan request:', requestBody);

    this.http
      .post<any>('https://localhost:7110/api/HipaaRisk/hipaa', requestBody)
      .subscribe({
        next: (response) => {
          console.log('✅ HIPAA API Response:', response);

          // --- 1️⃣ Assign Dashboard Metrics ---
          this.overallScore = response.overallScore || 0;
          this.criticalIssues = response.criticalIssues || 0;
          this.mediumIssues = response.mediumIssues || 0;
          this.passedChecks = response.passedCheck || 0;

          // --- 2️⃣ Map Risks to UI Structure ---
          this.allFindings = (response.risks || []).map((risk: any) => {
            // Normalize severity labels (API can send 'High' / 'Critical' / etc.)
            let severity = (risk.severity || '').toLowerCase();
            if (severity === 'high' || severity === 'critical')
              severity = 'critical';
            else if (severity === 'medium') severity = 'medium';
            else severity = 'low';

            return {
              file: risk.file,
              issue: risk.issue,
              evidence: risk.evidence,
              severity: severity,
              recommendation: risk.recommendation,
              title: risk.issue,
              description: `Evidence: ${risk.evidence}`,
              timeAgo: 'Just now',
              expanded: false,
            };
          });

          // --- 3️⃣ Set to Filtered Findings for Display ---
          this.filteredFindings = [...this.allFindings];
          if (this.filteredFindings.length === 0) {
            this.filteredFindings = [
              {
                title: '✅ No compliance issues found!',
                description: 'Your repository passed all checks successfully.',
                severity: 'none',
                expanded: false,
                recommendation: '',
                file: '',
                issue: '',
                evidence: '',
                timeAgo: '',
              },
            ];
          }

          // --- 4️⃣ Enable Export & Stop Loader ---
          this.isExportEnabled = this.allFindings.length > 0;
          this.isLoading = false;
        },
        error: (error) => {
          console.error('❌ Error during compliance check:', error);
          this.isLoading = false;
          alert(
            'Failed to analyze repository. Please verify the backend service is running on https://localhost:7110'
          );
        },
      });
  }

  // testCompliance(): void {
  //   this.isLoading = true;

  //   // Simulate API call
  //   setTimeout(() => {
  //     // Update metrics with random values to simulate scan results
  //     this.overallScore = Math.floor(Math.random() * 30) + 70; // 70-100%
  //     this.criticalIssues = Math.floor(Math.random() * 10) + 5; // 5-15
  //     this.mediumIssues = Math.floor(Math.random() * 15) + 10; // 10-25
  //     this.passedChecks = Math.floor(Math.random() * 20) + 40; // 40-60

  //     // Add a new finding to simulate real-time updates
  //     const newFinding: SecurityFinding = {
  //       id: 'FND-' + String(Date.now()).slice(-3),
  //       severity: Math.random() > 0.5 ? 'critical' : 'medium',
  //       title: 'New Security Issue Detected',
  //       description: 'A new security vulnerability has been identified in the latest scan of your repository.',
  //       file: 'src/components/PatientForm.jsx:89',
  //       timeAgo: 'Just now',
  //       recommendation: 'Review and implement the suggested security measures immediately to maintain HIPAA compliance.',
  //       expanded: false
  //     };

  //     this.securityFindings.unshift(newFinding);
  //     this.filterFindings();
  //     this.isLoading = false;
  //   }, 2000);
  // }

  // testCompliance(): void {
  //   this.isLoading = true;

  //   const request: ScanRequestDto = {
  //     cloneUrl: this.repositoryUrl,
  //     branch: this.selectedBranch
  //   };

  //   this.securityService.scanRepo(request).subscribe({
  //     next: (pdfBlob) => {
  //       this.isLoading = false;

  //       // 👉 Download the PDF report
  //       const url = window.URL.createObjectURL(pdfBlob);
  //       const a = document.createElement('a');
  //       a.href = url;
  //       a.download = 'scan-report.pdf';
  //       a.click();
  //       window.URL.revokeObjectURL(url);

  //     },
  //     error: (err) => {
  //       this.isLoading = false;
  //       console.error('Scan failed:', err);
  //     }
  //   });
  // }

  // testCompliance(): void {
  //   if (!this.repositoryUrl.trim()) {
  //     alert('Please enter a valid repository URL');
  //     return;
  //   }

  //   this.isLoading = true;
  //   this.isExportEnabled = false;

  //   const requestBody = {
  //     repoUrl: this.repositoryUrl,
  //     branchName: this.selectedBranch
  //   };

  //   this.http.post<any>('https://localhost:7110/api/HipaaRisk/hipaa', requestBody)
  //     .subscribe({
  //       next: (response:any) => {
  //         console.log('API Response:', response);

  //         // Assign top-level metrics
  //         this.overallScore = response.overallScore || 0;
  //         this.criticalIssues = response.criticalIssues || 0;
  //         this.mediumIssues = response.mediumIssues || 0;
  //         this.passedChecks = response.passedCheck || 0;

  //         // Map risks to UI-friendly format
  //         this.allFindings = (response.risks || []).map((risk: any) => ({
  //           file: risk.file,
  //           issue: risk.issue,
  //           evidence: risk.evidence,
  //           severity: (risk.severity || '').toLowerCase(),
  //           recommendation: risk.recommendation,
  //           title: risk.issue,
  //           description: `Evidence: ${risk.evidence}`,
  //           timeAgo: 'Just now',
  //           expanded: false
  //         }));

  //         this.filteredFindings = [...this.allFindings];
  //         this.isExportEnabled = true;
  //         this.isLoading = false;
  //       },
  //       error: (error:any) => {
  //         console.error('Error during API call:', error);
  //         alert('Failed to analyze repository. Please check the backend connection.');
  //         this.isLoading = false;
  //       }
  //     });
  // }

  // testCompliance(): void {
  //   debugger
  //   if (!this.repositoryUrl || !this.selectedBranch) {
  //     console.error('Repository URL and branch are required');
  //     return;
  //   }

  //   const match = this.repositoryUrl.match(/github\.com\/([^/]+)\/([^/]+)(\.git)?$/);
  //   const repoOwner = match ? match[1] : '';
  //   const repoName = match ? match[2] : '';

  //   const requestPayload = {
  //     repoUrl: this.repositoryUrl,
  //     branch: this.selectedBranch,
  //     forceRefresh: "",  // keep empty for public repos
  //   };

  //   this.isLoading = true;
  //    this.isExportEnabled = false;
  //   this.securityService.scanRepo(requestPayload).subscribe({
  //     next: (pdfBlob: Blob) => {
  //       this.isLoading = false;

  //       // Save PDF blob in memory
  //       this.lastPdfBlob = pdfBlob;

  //       // Enable export button
  //       this.isExportEnabled = true;
  //     },
  //     error: (err) => {
  //       this.isLoading = false;
  //       console.error('Compliance scan failed:', err);
  //       this.isExportEnabled = false;
  //       this.lastPdfBlob = null;
  //     }
  //   });
  // }

  //   exportReport(): void {
  //   const request = {
  //     cloneUrl: this.repositoryUrl,
  //     branch: this.selectedBranch
  //   };

  //   this.isLoading = true;
  //   this.securityService.scanRepo(request).subscribe({
  //     next: (pdfBlob) => {
  //       this.isLoading = false;

  //       // trigger file download
  //       const url = window.URL.createObjectURL(pdfBlob);
  //       const a = document.createElement('a');
  //       a.href = url;
  //       a.download = 'scan-report.pdf';
  //       a.click();
  //       window.URL.revokeObjectURL(url);
  //     },
  //     error: (err) => {
  //       this.isLoading = false;
  //       console.error('Export failed:', err);
  //     }
  //   });
  // }

  exportReport(): void {
  if (!this.allFindings || this.allFindings.length === 0) {
    alert('⚠️ No findings available to export.');
    return;
  }

  // ✅ Use Landscape for wider width
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const marginLeft = 40;
  const currentDate = new Date().toLocaleString();

  // --- 1️⃣ Report Header ---
  doc.setFontSize(20);
  doc.text('HIPAA Compliance Scan Report', marginLeft, 40);
  doc.setFontSize(11);
  doc.setTextColor(100);
  doc.text(`Generated on: ${currentDate}`, marginLeft, 60);
  doc.text(`Repository: ${this.repositoryUrl}`, marginLeft, 75);
  doc.text(`Branch: ${this.selectedBranch}`, marginLeft, 90);

  // --- 2️⃣ Summary Section ---
  doc.setFontSize(13);
  doc.setTextColor(0);
  doc.text('Summary:', marginLeft, 110);

  autoTable(doc, {
    startY: 120,
    head: [['Metric', 'Value']],
    body: [
      ['Overall Score', this.overallScore.toString()],
      ['Critical Issues', this.criticalIssues.toString()],
      ['Medium Issues', this.mediumIssues.toString()],
      ['Passed Checks', this.passedChecks.toString()],
    ],
    theme: 'striped',
    styles: { fontSize: 10 },
    headStyles: { fillColor: [0, 57, 107], textColor: 255 },
    margin: { left: marginLeft },
    tableWidth: pageWidth - marginLeft * 2,
  });

  // --- 3️⃣ Risk Findings Section ---
  let startY = (doc as any).lastAutoTable.finalY + 30;
  doc.setFontSize(13);
  doc.text('Detailed Risk Findings:', marginLeft, startY - 10);

  // Prepare data for the findings table
  const findingsData = this.allFindings.map((f: any, index: number) => [
    index + 1,
    f.file || '-',
    f.issue || '-',
    f.evidence || '-',
    f.recommendation || '-',
    f.severity ? f.severity.toUpperCase() : '-',
  ]);

  // --- 4️⃣ Single Unified Findings Table ---
  autoTable(doc, {
    startY,
    head: [['#', 'File', 'Issue', 'Evidence', 'Recommendation', 'Severity']],
    body: findingsData,
    theme: 'grid',
    styles: {
      fontSize: 9,
      cellPadding: 4,
      overflow: 'linebreak',
      valign: 'middle',
      lineColor: [230, 230, 230],
      lineWidth: 0.2,
    },
    columnStyles: {
      0: { cellWidth: 30 }, // #
      1: { cellWidth: 150 }, // File
      2: { cellWidth: 160 }, // Issue
      3: { cellWidth: 160 }, // Evidence
      4: { cellWidth: 180 }, // Recommendation
      5: { cellWidth: 70 },  // Severity
    },
    headStyles: { fillColor: [0, 57, 107], textColor: 255 },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 5) {
        const sev = (data.cell.text[0] || '').toLowerCase();
        if (sev === 'critical') data.cell.styles.textColor = [255, 0, 0]; // red
        else if (sev === 'medium') data.cell.styles.textColor = [255, 140, 0]; // orange
        else if (sev === 'low') data.cell.styles.textColor = [0, 128, 0]; // green
        else data.cell.styles.textColor = [0, 0, 0];
      }
    },
    margin: { left: marginLeft, right: marginLeft },
    tableWidth: pageWidth - marginLeft * 2,
  });

  // --- 5️⃣ Save PDF ---
  doc.save('compliance-scan-report.pdf');
}
  // exportReport(): void {
  //   if (!this.allFindings || this.allFindings.length === 0) {
  //     alert('⚠️ No findings available to export.');
  //     return;
  //   }

  //   const doc = new jsPDF();
  //   const currentDate = new Date().toLocaleString();

  //   // --- 1️⃣ Report Header ---
  //   doc.setFontSize(18);
  //   doc.text('HIPAA Compliance Scan Report', 14, 20);
  //   doc.setFontSize(11);
  //   doc.setTextColor(100);
  //   doc.text(`Generated on: ${currentDate}`, 14, 28);
  //   doc.text(`Repository: ${this.repositoryUrl}`, 14, 34);
  //   doc.text(`Branch: ${this.selectedBranch}`, 14, 40);

  //   // --- 2️⃣ Summary Section ---
  //   doc.setFontSize(13);
  //   doc.setTextColor(0);
  //   doc.text('Summary:', 14, 50);

  //   autoTable(doc, {
  //     startY: 54,
  //     head: [['Metric', 'Value']],
  //     body: [
  //       ['Overall Score', this.overallScore.toString()],
  //       ['Critical Issues', this.criticalIssues.toString()],
  //       ['Medium Issues', this.mediumIssues.toString()],
  //       ['Passed Checks', this.passedChecks.toString()],
  //     ],
  //     theme: 'striped',
  //     styles: { fontSize: 10 },
  //     headStyles: { fillColor: [0, 57, 107] },
  //   });

  //   // --- 3️⃣ Risk Findings Table ---
  //   let startY = (doc as any).lastAutoTable.finalY + 10;
  //   doc.setFontSize(13);
  //   doc.setTextColor(0);
  //   doc.text('Detailed Risk Findings:', 14, startY);

  //   // Prepare data for the table
  //   const findingsData = this.allFindings.map((f: any, index: number) => [
  //     index + 1,
  //     f.file || '-',
  //     f.issue || '-',
  //     f.evidence || '-',
  //     f.recommendation || '-',
  //     f.severity.toUpperCase(),
  //   ]);

  //   // --- 4️⃣ Color by Severity ---
  //   autoTable(doc, {
  //     startY: startY + 6,
  //     head: [['#', 'File', 'Issue', 'Evidence', 'Recommendation', 'Severity']],
  //     body: findingsData,
  //     theme: 'grid',
  //     styles: {
  //       fontSize: 9,
  //       cellPadding: 3,
  //       overflow: 'linebreak',
  //       valign: 'middle',
  //     },
  //     headStyles: { fillColor: [0, 57, 107], textColor: 255 },
  //     didParseCell: (data) => {
  //       if (data.section === 'body' && data.column.index === 5) {
  //         const sev = (data.cell.text[0] || '').toLowerCase();
  //         if (sev === 'critical')
  //           data.cell.styles.textColor = [255, 0, 0]; // red
  //         else if (sev === 'medium')
  //           data.cell.styles.textColor = [255, 140, 0]; // orange
  //         else if (sev === 'low') data.cell.styles.textColor = [0, 128, 0]; // green
  //       }
  //     },
  //   });

  //   // --- 5️⃣ Save PDF ---
  //   doc.save('compliance-scan-report.pdf');
  // }

  toggleFinding(finding: SecurityFinding): void {
    finding.expanded = !finding.expanded;
  }

  filterFindings(): void {
    if (!this.selectedSeverity) {
      this.filteredFindings = [...this.allFindings];
    } else {
      this.filteredFindings = this.allFindings.filter(
        (f) => f.severity === this.selectedSeverity.toLowerCase()
      );
    }
  }

  loadMoreFindings(): void {
    alert(
      'Load more functionality can be implemented if pagination is added in API.'
    );
  }
}
