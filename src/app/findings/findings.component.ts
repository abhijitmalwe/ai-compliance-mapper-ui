import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Finding {
  id: string;
  severity: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  file: string;
  lineNumber: number;
  evidence: string;
  status: 'open' | 'in-progress' | 'resolved';
  hipaaMapping: string;
  owaspMapping: string;
  timestamp: Date;
  type: string;
}

@Component({
  selector: 'app-findings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './findings.component.html',
  styleUrls: ['./findings.component.css']
})
export class FindingsComponent {
  selectedFinding: Finding | null = null;
  
  filters = {
    severity: '',
    type: '',
    status: '',
    search: ''
  };

  findings: Finding[] = [
    {
      id: 'FND-2024-001',
      severity: 'high',
      title: 'SQL Injection in Patient Search',
      description: 'User input is not properly sanitized in the patient lookup endpoint, allowing for potential SQL injection attacks.',
      file: '/api/patients/search.php',
      lineNumber: 42,
      evidence: `$query = "SELECT * FROM patients WHERE name LIKE '%" + $_GET['name'] + "%'";
$result = mysqli_query($connection, $query);`,
      status: 'open',
      hipaaMapping: 'HIPAA-164.312(a)(1)',
      owaspMapping: 'A03:2021-Injection',
      timestamp: new Date('2024-01-15T10:25:00'),
      type: 'sql-injection'
    },
    {
      id: 'FND-2024-002',
      severity: 'high',
      title: 'Database Credentials Exposed',
      description: 'Database connection credentials found in publicly accessible configuration file.',
      file: '/config/database.yml',
      lineNumber: 8,
      evidence: `production:
  host: localhost
  username: admin
  password: SuperSecret123!
  database: healthcare_db`,
      status: 'in-progress',
      hipaaMapping: 'HIPAA-164.312(a)(2)(i)',
      owaspMapping: 'A07:2021-ID-AuthN-Failures',
      timestamp: new Date('2024-01-15T09:45:00'),
      type: 'secrets'
    },
    {
      id: 'FND-2024-003',
      severity: 'medium',
      title: 'Missing HTTPS on Login Form',
      description: 'Patient login credentials are transmitted over unencrypted HTTP connection.',
      file: '/login/authenticate.js',
      lineNumber: 15,
      evidence: `fetch('http://api.hospital.com/auth/login', {
  method: 'POST',
  body: JSON.stringify(credentials)
});`,
      status: 'open',
      hipaaMapping: 'HIPAA-164.312(e)(1)',
      owaspMapping: 'A02:2021-Cryptographic-Failures',
      timestamp: new Date('2024-01-15T09:12:00'),
      type: 'encryption'
    },
    {
      id: 'FND-2024-004',
      severity: 'medium',
      title: 'Cross-Site Scripting (XSS)',
      description: 'User input displayed without proper escaping in patient notes section.',
      file: '/components/PatientNotes.jsx',
      lineNumber: 67,
      evidence: `const renderNote = (note) => {
  return <div dangerouslySetInnerHTML={{__html: note.content}} />;
};`,
      status: 'resolved',
      hipaaMapping: 'HIPAA-164.312(a)(1)',
      owaspMapping: 'A03:2021-Injection',
      timestamp: new Date('2024-01-14T16:30:00'),
      type: 'xss'
    },
    {
      id: 'FND-2024-005',
      severity: 'low',
      title: 'Weak Password Policy',
      description: 'Password requirements do not meet healthcare security standards.',
      file: '/utils/validation.js',
      lineNumber: 23,
      evidence: `function validatePassword(password) {
  return password.length >= 6;
}`,
      status: 'open',
      hipaaMapping: 'HIPAA-164.308(a)(5)(ii)(D)',
      owaspMapping: 'A07:2021-ID-AuthN-Failures',
      timestamp: new Date('2024-01-14T14:15:00'),
      type: 'authentication'
    }
  ];

  filteredFindings: Finding[] = [...this.findings];

  applyFilters() {
    this.filteredFindings = this.findings.filter(finding => {
      const matchesSeverity = !this.filters.severity || finding.severity === this.filters.severity;
      const matchesType = !this.filters.type || finding.type === this.filters.type;
      const matchesStatus = !this.filters.status || finding.status === this.filters.status;
      const matchesSearch = !this.filters.search || 
        finding.title.toLowerCase().includes(this.filters.search.toLowerCase()) ||
        finding.description.toLowerCase().includes(this.filters.search.toLowerCase()) ||
        finding.file.toLowerCase().includes(this.filters.search.toLowerCase());

      return matchesSeverity && matchesType && matchesStatus && matchesSearch;
    });
  }

  selectFinding(finding: Finding) {
    this.selectedFinding = finding;
  }

  closeFindingDetails() {
    this.selectedFinding = null;
  }

  viewDetails(finding: Finding) {
    this.selectFinding(finding);
  }

  createGithubIssue(finding: Finding) {
    // Mock GitHub issue creation
    alert(`Creating GitHub issue for: ${finding.title}\n\nThis would integrate with GitHub API to create an issue with:\n- Title: ${finding.title}\n- Description: ${finding.description}\n- Labels: security, ${finding.severity}-severity`);
  }

  updateStatus(finding: Finding) {
    // Mock status update
    const newStatus = finding.status === 'open' ? 'in-progress' : 
                     finding.status === 'in-progress' ? 'resolved' : 'open';
    finding.status = newStatus as any;
    alert(`Status updated to: ${newStatus}`);
  }

  exportFinding(finding: Finding) {
    // Mock report export
    alert(`Exporting detailed report for: ${finding.title}\n\nThis would generate a PDF report with:\n- Technical details\n- Compliance mapping\n- Remediation steps`);
  }
}