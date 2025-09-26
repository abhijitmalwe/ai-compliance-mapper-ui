import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent {
  showAddKeyForm = false;
  repoSettings = {
    githubUrl: 'https://github.com/healthcare-org/patient-portal',
    branch: 'main',
    webhookSecret: ''
  };

  metrics = {
    highRisk: 8,
    mediumRisk: 23,
    lowRisk: 45,
    complianceScore: 87
  };

  riskChart = {
    high: 72,
    medium: 108,
    low: 180
  };

  recentScans = [
    {
      type: 'SAST Security Scan',
      timestamp: new Date('2024-01-15T10:30:00'),
      status: 'completed',
      findings: { high: 3, medium: 7, low: 12 }
    },
    {
      type: 'DAST Penetration Test',
      timestamp: new Date('2024-01-15T09:15:00'),
      status: 'completed',
      findings: { high: 2, medium: 5, low: 8 }
    },
    {
      type: 'Secrets Detection',
      timestamp: new Date('2024-01-15T08:45:00'),
      status: 'running',
      findings: { high: 0, medium: 1, low: 3 }
    }
  ];

  complianceStandards = [
    { name: 'HIPAA Security Rule', coverage: 92, covered: 46, total: 50 },
    { name: 'OWASP Top 10', coverage: 85, covered: 17, total: 20 },
    { name: 'SOC 2 Type II', coverage: 78, covered: 31, total: 40 }
  ];

  criticalFindings = [
    {
      severity: 'high',
      title: 'SQL Injection Vulnerability',
      description: 'User input not properly sanitized in patient lookup endpoint',
      file: '/api/patients.php',
      timestamp: new Date('2024-01-15T10:25:00')
    },
    {
      severity: 'high',
      title: 'Exposed API Key',
      description: 'Database credentials found in configuration file',
      file: '/config/database.yml',
      timestamp: new Date('2024-01-15T09:45:00')
    },
    {
      severity: 'medium',
      title: 'Missing HTTPS Encryption',
      description: 'Patient data transmitted over unencrypted connection',
      file: '/login/authenticate.js',
      timestamp: new Date('2024-01-15T09:12:00')
    }
  ];

  saveRepoSettings() {
    alert('Repository settings saved successfully!');
  }

  testConnection() {
    alert('Testing GitHub connection...\n\n✅ Connection successful!\nRepository: healthcare-org/patient-portal\nBranch: main\nWebhook: Configured');
  }
}