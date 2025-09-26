import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.css']
})
export class SettingsComponent {
  showAddKeyForm = false;
  
  repoSettings = {
    githubUrl: 'https://github.com/healthcare-org/patient-portal',
    branch: 'main',
    webhookSecret: ''
  };

  apiKeys = [
    { id: 1, name: 'Hugging Face Transformers', service: 'huggingface', status: 'active' },
    { id: 2, name: 'OpenAI GPT-4', service: 'openai', status: 'active' },
    { id: 3, name: 'Ollama Local Model', service: 'ollama', status: 'inactive' }
  ];

  newApiKey = {
    service: '',
    key: ''
  };

  schedulerSettings = {
    onPush: true,
    nightly: true,
    weekly: false,
    scanTypes: {
      sast: true,
      dast: true,
      secrets: true,
      compliance: false
    }
  };

  notificationSettings = {
    email: true,
    slack: false,
    webhook: false
  };

  saveRepoSettings() {
    alert('Repository settings saved successfully!');
  }

  testConnection() {
    alert('Testing GitHub connection...\n\n✅ Connection successful!\nRepository: healthcare-org/patient-portal\nBranch: main\nWebhook: Configured');
  }

  addApiKey() {
    if (this.newApiKey.service && this.newApiKey.key) {
      this.apiKeys.push({
        id: Date.now(),
        name: this.getServiceName(this.newApiKey.service),
        service: this.newApiKey.service,
        status: 'active'
      });
      
      this.newApiKey = { service: '', key: '' };
      this.showAddKeyForm = false;
      alert('API key added successfully!');
    }
  }

  editApiKey(key: any) {
    alert(`Edit API key: ${key.name}\n\nThis would open a form to update the API key configuration.`);
  }

  revokeApiKey(key: any) {
    if (confirm(`Are you sure you want to revoke the API key for ${key.name}?`)) {
      key.status = 'inactive';
      alert('API key revoked successfully.');
    }
  }

  saveSchedulerSettings() {
    alert('Scheduler settings saved successfully!\n\nActive scans:\n- On Push: ' + 
          (this.schedulerSettings.onPush ? 'Enabled' : 'Disabled') + '\n- Nightly: ' +
          (this.schedulerSettings.nightly ? 'Enabled' : 'Disabled') + '\n- Weekly: ' +
          (this.schedulerSettings.weekly ? 'Enabled' : 'Disabled'));
  }

  runManualScan() {
    alert('Manual scan initiated!\n\nScan types:\n- SAST: ' + 
          (this.schedulerSettings.scanTypes.sast ? 'Running' : 'Skipped') +
          '\n- DAST: ' + (this.schedulerSettings.scanTypes.dast ? 'Running' : 'Skipped') +
          '\n- Secrets: ' + (this.schedulerSettings.scanTypes.secrets ? 'Running' : 'Skipped') +
          '\n- Compliance: ' + (this.schedulerSettings.scanTypes.compliance ? 'Running' : 'Skipped') +
          '\n\nEstimated completion: 15 minutes');
  }

  saveNotificationSettings() {
    alert('Notification settings saved successfully!');
  }

  private getServiceName(service: string): string {
    const names: { [key: string]: string } = {
      'huggingface': 'Hugging Face',
      'ollama': 'Ollama',
      'openai': 'OpenAI'
    };
    return names[service] || service;
  }
}