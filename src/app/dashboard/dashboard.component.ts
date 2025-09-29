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

interface SecurityFinding {
  id: string;
  severity: 'critical' | 'medium' | 'low';
  title: string;
  description: string;
  file: string;
  timeAgo: string;
  recommendation: string;
  expanded?: boolean;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent {
  // Form data
  repositoryUrl = 'https://github.com/username/repo';
  selectedBranch = 'main';
  selectedSeverity = '';
  isLoading = false;

  // Overview metrics
  overallScore = 75;
  criticalIssues = 8;
  mediumIssues = 12;
  passedChecks = 45;

  // Security findings
  securityFindings: SecurityFinding[] = [
    {
      id: 'FND-001',
      severity: 'critical',
      title: 'Hardcoded Database Credentials',
      description: 'Database credentials found in plaintext within configuration files. This violates HIPAA\'s Administrative Safeguards (§164.308) requiring secure access controls.',
      file: 'config/database.js:23',
      timeAgo: '2 minutes ago',
      recommendation: 'Use environment variables or secure key management systems. Implement proper encryption for sensitive data storage.',
      expanded: false
    },
    {
      id: 'FND-002',
      severity: 'critical',
      title: 'Missing Data Encryption',
      description: 'Patient data transmitted without encryption. Violates HIPAA\'s Technical Safeguards (§164.312) requiring encryption of PHI in transit.',
      file: 'api/patient-routes.js:45',
      timeAgo: '5 minutes ago',
      recommendation: 'Implement TLS/SSL encryption for all data transmissions. Use HTTPS endpoints exclusively.',
      expanded: false
    },
    {
      id: 'FND-003',
      severity: 'medium',
      title: 'Insufficient Access Logging',
      description: 'Missing comprehensive access logging for patient data. Required by HIPAA\'s Administrative Safeguards for logging access patterns.',
      file: 'middleware/auth.js:12',
      timeAgo: '8 minutes ago',
      recommendation: 'Implement comprehensive audit logging with user identification, timestamps, and access details.',
      expanded: false
    },
    {
      id: 'FND-004',
      severity: 'medium',
      title: 'Weak Password Policy',
      description: 'Password requirements do not meet healthcare security standards for protecting patient data access.',
      file: 'utils/validation.js:67',
      timeAgo: '12 minutes ago',
      recommendation: 'Implement stronger password requirements including minimum length, complexity, and regular rotation policies.',
      expanded: false
    },
    {
      id: 'FND-005',
      severity: 'low',
      title: 'Missing Security Headers',
      description: 'HTTP security headers are not properly configured, potentially exposing the application to various attacks.',
      file: 'server/app.js:15',
      timeAgo: '15 minutes ago',
      recommendation: 'Configure security headers including Content-Security-Policy, X-Frame-Options, and X-Content-Type-Options.',
      expanded: false
    }
  ];

  filteredFindings: SecurityFinding[] = [...this.securityFindings];

  testCompliance(): void {
    this.isLoading = true;
    
    // Simulate API call
    setTimeout(() => {
      // Update metrics with random values to simulate scan results
      this.overallScore = Math.floor(Math.random() * 30) + 70; // 70-100%
      this.criticalIssues = Math.floor(Math.random() * 10) + 5; // 5-15
      this.mediumIssues = Math.floor(Math.random() * 15) + 10; // 10-25
      this.passedChecks = Math.floor(Math.random() * 20) + 40; // 40-60
      
      // Add a new finding to simulate real-time updates
      const newFinding: SecurityFinding = {
        id: 'FND-' + String(Date.now()).slice(-3),
        severity: Math.random() > 0.5 ? 'critical' : 'medium',
        title: 'New Security Issue Detected',
        description: 'A new security vulnerability has been identified in the latest scan of your repository.',
        file: 'src/components/PatientForm.jsx:89',
        timeAgo: 'Just now',
        recommendation: 'Review and implement the suggested security measures immediately to maintain HIPAA compliance.',
        expanded: false
      };
      
      this.securityFindings.unshift(newFinding);
      this.filterFindings();
      this.isLoading = false;
    }, 2000);
  }

  toggleFinding(finding: SecurityFinding): void {
    finding.expanded = !finding.expanded;
  }

  filterFindings(): void {
    if (!this.selectedSeverity) {
      this.filteredFindings = [...this.securityFindings];
    } else {
      this.filteredFindings = this.securityFindings.filter(
        finding => finding.severity === this.selectedSeverity
      );
    }
  }

  loadMoreFindings(): void {
    // Mock loading more findings
    const additionalFindings: SecurityFinding[] = [
      {
        id: 'FND-006',
        severity: 'medium',
        title: 'Cross-Site Scripting (XSS) Vulnerability',
        description: 'User input displayed without proper escaping in patient notes section, potentially allowing malicious script injection.',
        file: 'components/PatientNotes.jsx:34',
        timeAgo: '18 minutes ago',
        recommendation: 'Implement proper input sanitization and output encoding to prevent XSS attacks.',
        expanded: false
      },
      {
        id: 'FND-007',
        severity: 'low',
        title: 'Outdated Dependencies',
        description: 'Several npm packages have known security vulnerabilities and should be updated to their latest versions.',
        file: 'package.json',
        timeAgo: '25 minutes ago',
        recommendation: 'Update all dependencies to their latest secure versions and implement automated dependency scanning.',
        expanded: false
      },
      {
        id: 'FND-008',
        severity: 'low',
        title: 'Missing Rate Limiting',
        description: 'API endpoints lack proper rate limiting, potentially allowing abuse and denial of service attacks.',
        file: 'api/routes/index.js:12',
        timeAgo: '30 minutes ago',
        recommendation: 'Implement rate limiting middleware to prevent API abuse and ensure service availability.',
        expanded: false
      }
    ];

    this.securityFindings.push(...additionalFindings);
    this.filterFindings();
  }
}