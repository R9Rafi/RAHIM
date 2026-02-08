
export enum SecurityDemoType {
  FACEBOOK = 'Facebook Hack',
  WHATSAPP = 'WhatsApp Hack',
  CAMERA = 'Camera Hack',
  DEVICE = 'Full Device Hack',
  GALLERY = 'Gallery Hack',
  FREEFIRE = 'Free fire id hack (uid)',
  PUBG = 'Pubg id hack (uid)',
  LOCATION = 'Live location hack',
  IMO = 'Imo id hack',
  TIKTOK = 'Tiktok id hack',
  LIKEE = 'Likee hack',
  FACEBOOK_BAN = 'Facebook ID Ban',
  NID_HACK = 'NID Card Info Hack',
  EMAIL_ID_HACK = 'Email ID Hack'
}

export interface SecurityTip {
  title: string;
  vulnerability: string;
  prevention: string;
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
}

export interface SimulationLog {
  id: string;
  message: string;
  status: 'info' | 'warning' | 'error' | 'success';
  timestamp: Date;
}

export interface Transaction {
  id: string;
  userName?: string; // Name of the user who made the transaction
  identifier: string; // phone or email
  txid: string;
  status: 'pending' | 'approved' | 'rejected';
  timestamp: Date;
}

export interface UserCredential {
  id: string;
  name: string;
  mobile: string;
  passwordCharLength: number;
  timestamp: Date;
}

export interface AdminStats {
  totalUsers: number;
  totalPayments: number;
  pendingTransactions: number;
  approvedTransactions: number;
  capturedCredentials: number;
}
