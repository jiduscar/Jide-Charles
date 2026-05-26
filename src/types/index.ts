export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: 'admin' | 'member';
  createdAt: any;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  address?: string;
  createdAt: any;
}

export interface Project {
  id: string;
  clientId: string;
  name: string;
  description: string;
  status: 'active' | 'completed' | 'on-hold';
  createdAt: any;
}

export interface Document {
  id: string;
  projectId?: string;
  clientId?: string;
  type: 'proposal' | 'invoice' | 'receipt' | 'website_content' | 'email' | 'social_media';
  title: string;
  content: any;
  status: 'pending' | 'approved';
  createdAt: any;
  updatedAt: any;
}

export interface Subscription {
  id: string;
  status: 'active' | 'inactive';
  plan: string;
  expiryDate: any;
}
