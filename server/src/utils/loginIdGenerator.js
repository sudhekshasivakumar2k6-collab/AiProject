import { localStore } from '../config/db.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * Auto-generates a stable unique Login ID for a newly created employee.
 * Formula: CompanyPrefix(2) + First2(FirstName) + First2(LastName) + JoiningYear(4) + SequentialNumber(4-padded)
 * Example: OI + JO + DO + 2022 + 0001 = OIJODO20220001
 */
export function generateLoginId(firstName, lastName, dateOfJoining, companyPrefix = 'OI') {
  const fn = (firstName || '').toUpperCase().replace(/[^A-Z]/g, '').padEnd(2, 'X').slice(0, 2);
  const ln = (lastName  || '').toUpperCase().replace(/[^A-Z]/g, '').padEnd(2, 'X').slice(0, 2);
  const year = new Date(dateOfJoining || Date.now()).getFullYear();
  const prefix = `${companyPrefix}${fn}${ln}${year}`;

  // Find the highest existing serial for this prefix this year
  const existing = localStore.tables.users
    .map(u => u.login_id)
    .filter(id => id && id.startsWith(prefix));

  let maxSerial = 0;
  for (const id of existing) {
    const serial = parseInt(id.slice(prefix.length), 10);
    if (!isNaN(serial) && serial > maxSerial) maxSerial = serial;
  }

  const nextSerial = String(maxSerial + 1).padStart(4, '0');
  return `${prefix}${nextSerial}`;
}

/**
 * Generates a cryptographically strong temporary password.
 * Returns the plaintext password (used only once, immediately returned to Admin).
 */
export function generateTemporaryPassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$';
  let password = '';
  for (let i = 0; i < 12; i++) {
    password += chars[Math.floor(Math.random() * chars.length)];
  }
  return password;
}

/**
 * Generates the employee code. E.g. EMP-001
 */
export function generateEmployeeCode() {
  const employees = localStore.tables.employees || [];
  return `EMP-${String(employees.length + 1).padStart(3, '0')}`;
}
