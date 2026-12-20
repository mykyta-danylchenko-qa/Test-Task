import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { EmployeeName } from '../data';

const apiBase = '/web/index.php/api/v2';

export interface Employee extends EmployeeName {
  empNumber: number;
}

export interface Attachment {
  id: number;
  description: string;
  filename: string;
  size: number;
  fileType: string;
  attachedDate: string;
}

export interface NewVacancy {
  name: string;
  jobTitleId: number;
  hiringManagerEmpNumber: number;
}

interface IdResponse {
  data: { id: number };
}

export class OrangeHrmApi {
  constructor(private readonly request: APIRequestContext) {}

  async createEmployee(name: EmployeeName): Promise<Employee> {
    const response = await this.send('post', '/pim/employees', {
      firstName: name.firstName,
      middleName: '',
      lastName: name.lastName,
      employeeId: '',
    });
    const { data } = (await response.json()) as { data: { empNumber: number } };
    return { ...name, empNumber: data.empNumber };
  }

  async deleteEmployee(empNumber: number): Promise<void> {
    await this.send('delete', '/pim/employees', { ids: [empNumber] });
  }

  async deleteUsersByUsername(username: string): Promise<void> {
    const response = await this.send('get', `/admin/users?username=${encodeURIComponent(username)}`);
    const { data } = (await response.json()) as { data: { id: number; userName: string }[] };
    const ids = data.filter((user) => user.userName === username).map((user) => user.id);
    if (ids.length > 0) {
      await this.send('delete', '/admin/users', { ids });
    }
  }

  async getMyEmpNumber(): Promise<number> {
    const response = await this.send('get', '/pim/myself');
    const { data } = (await response.json()) as { data: { empNumber: number } };
    return data.empNumber;
  }

  async getAttachments(empNumber: number): Promise<Attachment[]> {
    const response = await this.send('get', `/pim/employees/${empNumber}/screen/personal/attachments?limit=0`);
    const { data } = (await response.json()) as { data: Attachment[] };
    return data;
  }

  async findAttachmentByDescription(empNumber: number, description: string): Promise<Attachment | undefined> {
    const attachments = await this.getAttachments(empNumber);
    return attachments.find((attachment) => attachment.description === description);
  }

  async deleteAttachmentsByDescription(empNumber: number, description: string): Promise<void> {
    const ids = (await this.getAttachments(empNumber))
      .filter((attachment) => attachment.description === description)
      .map((attachment) => attachment.id);
    if (ids.length > 0) {
      await this.send('delete', `/pim/employees/${empNumber}/screen/personal/attachments`, { ids });
    }
  }

  async getDateFormat(): Promise<string> {
    const response = await this.send('get', '/admin/localization');
    const { data } = (await response.json()) as { data: { dateFormat: string } };
    return data.dateFormat;
  }

  async createJobTitle(title: string): Promise<number> {
    const response = await this.send('post', '/admin/job-titles', { title, description: '', note: '' });
    return ((await response.json()) as IdResponse).data.id;
  }

  async deleteJobTitle(id: number): Promise<void> {
    await this.send('delete', '/admin/job-titles', { ids: [id] });
  }

  async createVacancy(vacancy: NewVacancy): Promise<number> {
    const response = await this.send('post', '/recruitment/vacancies', {
      name: vacancy.name,
      jobTitleId: vacancy.jobTitleId,
      employeeId: vacancy.hiringManagerEmpNumber,
      numOfPositions: null,
      description: '',
      status: true,
      isPublished: true,
    });
    return ((await response.json()) as IdResponse).data.id;
  }

  async deleteVacancy(id: number): Promise<void> {
    await this.send('delete', '/recruitment/vacancies', { ids: [id] });
  }

  private async send(method: 'get' | 'post' | 'delete', path: string, data?: object): Promise<APIResponse> {
    const response = await this.request[method](`${apiBase}${path}`, { data });
    if (!response.ok()) {
      throw new Error(`${method.toUpperCase()} ${path} failed: ${response.status()} ${await response.text()}`);
    }
    return response;
  }
}
