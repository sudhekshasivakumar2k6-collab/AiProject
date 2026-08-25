import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataFilePath = path.join(__dirname, '..', '..', 'data_store.json');

export async function seedDatabase() {
  console.log('🌱 Starting comprehensive database seeding...');

  const passwordHash = await bcrypt.hash('Password@123', 10);
  const tempPasswordHash = await bcrypt.hash('Temp@2026', 10);

  // 1. Company Settings
  const companySettings = [{
    id: uuidv4(),
    company_name: 'Odoo India',
    company_prefix: 'OI',
    work_start_time: '09:00:00',
    work_end_time: '18:00:00',
    standard_hours_per_day: 8.0,
    default_pf_rate: 12.00,
    default_pt_rate: 200.00
  }];

  // 2. Departments
  const deptEngId = uuidv4();
  const deptHrId = uuidv4();
  const deptSalesId = uuidv4();
  const deptFinanceId = uuidv4();

  const departments = [
    { id: deptEngId, name: 'Engineering', code: 'ENG', manager_id: null, created_at: new Date().toISOString() },
    { id: deptHrId, name: 'Human Resources', code: 'HR', manager_id: null, created_at: new Date().toISOString() },
    { id: deptSalesId, name: 'Sales & Marketing', code: 'SAL', manager_id: null, created_at: new Date().toISOString() },
    { id: deptFinanceId, name: 'Finance & Accounts', code: 'FIN', manager_id: null, created_at: new Date().toISOString() }
  ];

  // 3. Designations
  const desigLeadEngId = uuidv4();
  const desigSrDevId = uuidv4();
  const desigHrMgrId = uuidv4();
  const desigSalesExecId = uuidv4();

  const designations = [
    { id: desigLeadEngId, title: 'Lead Software Architect', department_id: deptEngId },
    { id: desigSrDevId, title: 'Senior Full-Stack Developer', department_id: deptEngId },
    { id: desigHrMgrId, title: 'Senior HR Manager', department_id: deptHrId },
    { id: desigSalesExecId, title: 'Enterprise Account Executive', department_id: deptSalesId }
  ];

  // 4. Users
  const adminUserId = uuidv4();
  const hrUserId = uuidv4();
  const emp1UserId = uuidv4();
  const emp2UserId = uuidv4();
  const emp3UserId = uuidv4();

  const users = [
    {
      id: adminUserId,
      login_id: 'OIADMI20220001',
      email: 'admin@odooindia.com',
      password_hash: passwordHash,
      role: 'SUPER_ADMIN',
      must_change_password: false,
      is_active: true,
      created_at: new Date().toISOString()
    },
    {
      id: hrUserId,
      login_id: 'OIHRUS20220002',
      email: 'hr@odooindia.com',
      password_hash: passwordHash,
      role: 'HR_OFFICER',
      must_change_password: false,
      is_active: true,
      created_at: new Date().toISOString()
    },
    {
      id: emp1UserId,
      login_id: 'OIJODO20220001',
      email: 'john.doe@odooindia.com',
      password_hash: passwordHash,
      role: 'EMPLOYEE',
      must_change_password: false,
      is_active: true,
      created_at: new Date().toISOString()
    },
    {
      id: emp2UserId,
      login_id: 'OIJASM20230002',
      email: 'jane.smith@odooindia.com',
      password_hash: passwordHash,
      role: 'EMPLOYEE',
      must_change_password: false,
      is_active: true,
      created_at: new Date().toISOString()
    },
    {
      id: emp3UserId,
      login_id: 'OIBOWI20230003',
      email: 'bob.wilson@odooindia.com',
      password_hash: tempPasswordHash,
      role: 'EMPLOYEE',
      must_change_password: true, // Needs first login password change
      is_active: true,
      created_at: new Date().toISOString()
    }
  ];

  // 5. Employees
  const adminEmpId = uuidv4();
  const hrEmpId = uuidv4();
  const emp1Id = uuidv4();
  const emp2Id = uuidv4();
  const emp3Id = uuidv4();

  const employees = [
    {
      id: adminEmpId,
      user_id: adminUserId,
      employee_code: 'EMP-001',
      first_name: 'Arthur',
      last_name: 'Dent',
      work_email: 'admin@odooindia.com',
      work_mobile: '+91 98765 43210',
      company_name: 'Odoo India',
      department_id: deptEngId,
      designation_id: desigLeadEngId,
      manager_id: null,
      work_location: 'Bangalore, India',
      avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      resume_url: null,
      date_of_birth: '1988-04-12',
      gender: 'Male',
      marital_status: 'Married',
      nationality: 'Indian',
      residential_address: 'Flat 402, Palm Heights, Indiranagar, Bangalore',
      personal_email: 'arthur.personal@gmail.com',
      date_of_joining: '2022-01-10',
      bank_name: 'HDFC Bank',
      bank_account_number: '50100234567890',
      bank_ifsc_code: 'HDFC0001234',
      pan_number: 'ABCDE1234F',
      uan_number: '100902345678',
      is_active: true,
      created_at: new Date().toISOString()
    },
    {
      id: hrEmpId,
      user_id: hrUserId,
      employee_code: 'EMP-002',
      first_name: 'Sarah',
      last_name: 'Connor',
      work_email: 'hr@odooindia.com',
      work_mobile: '+91 98765 43211',
      company_name: 'Odoo India',
      department_id: deptHrId,
      designation_id: desigHrMgrId,
      manager_id: adminEmpId,
      work_location: 'Bangalore, India',
      avatar_url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
      resume_url: null,
      date_of_birth: '1990-08-23',
      gender: 'Female',
      marital_status: 'Single',
      nationality: 'Indian',
      residential_address: 'Villa 12, Green Glen, Bellandur, Bangalore',
      personal_email: 'sarah.c@gmail.com',
      date_of_joining: '2022-02-15',
      bank_name: 'ICICI Bank',
      bank_account_number: '001201567890',
      bank_ifsc_code: 'ICIC0000012',
      pan_number: 'BCDEF2345G',
      uan_number: '100902345679',
      is_active: true,
      created_at: new Date().toISOString()
    },
    {
      id: emp1Id,
      user_id: emp1UserId,
      employee_code: 'EMP-003',
      first_name: 'John',
      last_name: 'Doe',
      work_email: 'john.doe@odooindia.com',
      work_mobile: '+91 98765 43212',
      company_name: 'Odoo India',
      department_id: deptEngId,
      designation_id: desigSrDevId,
      manager_id: adminEmpId,
      work_location: 'Bangalore, India',
      avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      resume_url: 'https://example.com/resumes/john_doe_resume.pdf',
      date_of_birth: '1994-06-15',
      gender: 'Male',
      marital_status: 'Single',
      nationality: 'Indian',
      residential_address: '24, 7th Cross, Koramangala 4th Block, Bangalore',
      personal_email: 'johndoe.dev@gmail.com',
      date_of_joining: '2022-05-01',
      bank_name: 'State Bank of India',
      bank_account_number: '304567890123',
      bank_ifsc_code: 'SBIN0004567',
      pan_number: 'CDEFG3456H',
      uan_number: '100902345680',
      is_active: true,
      created_at: new Date().toISOString()
    },
    {
      id: emp2Id,
      user_id: emp2UserId,
      employee_code: 'EMP-004',
      first_name: 'Jane',
      last_name: 'Smith',
      work_email: 'jane.smith@odooindia.com',
      work_mobile: '+91 98765 43213',
      company_name: 'Odoo India',
      department_id: deptSalesId,
      designation_id: desigSalesExecId,
      manager_id: adminEmpId,
      work_location: 'Bangalore, India',
      avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
      resume_url: null,
      date_of_birth: '1995-11-30',
      gender: 'Female',
      marital_status: 'Married',
      nationality: 'Indian',
      residential_address: '88, Lake View Apts, HSR Layout, Bangalore',
      personal_email: 'jane.smith95@gmail.com',
      date_of_joining: '2023-01-15',
      bank_name: 'Axis Bank',
      bank_account_number: '915010045678901',
      bank_ifsc_code: 'UTIB0000123',
      pan_number: 'DEFGH4567I',
      uan_number: '100902345681',
      is_active: true,
      created_at: new Date().toISOString()
    },
    {
      id: emp3Id,
      user_id: emp3UserId,
      employee_code: 'EMP-005',
      first_name: 'Bob',
      last_name: 'Wilson',
      work_email: 'bob.wilson@odooindia.com',
      work_mobile: '+91 98765 43214',
      company_name: 'Odoo India',
      department_id: deptEngId,
      designation_id: desigSrDevId,
      manager_id: adminEmpId,
      work_location: 'Bangalore, India',
      avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
      resume_url: null,
      date_of_birth: '1996-03-21',
      gender: 'Male',
      marital_status: 'Single',
      nationality: 'Indian',
      residential_address: '15/A, 12th Main, BTM Layout 2nd Stage, Bangalore',
      personal_email: 'bob.wilson.work@gmail.com',
      date_of_joining: '2023-03-01',
      bank_name: 'Kotak Mahindra Bank',
      bank_account_number: '431200567890',
      bank_ifsc_code: 'KKBK0000234',
      pan_number: 'EFGHI5678J',
      uan_number: '100902345682',
      is_active: true,
      created_at: new Date().toISOString()
    }
  ];

  // 6. Leave Types
  const ptoTypeId = uuidv4();
  const sickTypeId = uuidv4();
  const unpaidTypeId = uuidv4();

  const leaveTypes = [
    { id: ptoTypeId, name: 'Paid Time Off', code: 'PTO', default_days_per_year: 24.0, is_paid: true, requires_attachment: false, color_code: '#22c55e' },
    { id: sickTypeId, name: 'Sick Leave', code: 'SICK', default_days_per_year: 7.0, is_paid: true, requires_attachment: true, color_code: '#ef4444' },
    { id: unpaidTypeId, name: 'Unpaid Leaves', code: 'UNPAID', default_days_per_year: 0.0, is_paid: false, requires_attachment: false, color_code: '#64748b' }
  ];

  // 7. Leave Balances for current year
  const currentYear = 2026;
  const leaveBalances = [
    // John Doe balances
    { id: uuidv4(), employee_id: emp1Id, leave_type_id: ptoTypeId, year: currentYear, total_allocated: 24.0, used_days: 2.0, pending_days: 0.0 },
    { id: uuidv4(), employee_id: emp1Id, leave_type_id: sickTypeId, year: currentYear, total_allocated: 7.0, used_days: 0.0, pending_days: 0.0 },
    { id: uuidv4(), employee_id: emp1Id, leave_type_id: unpaidTypeId, year: currentYear, total_allocated: 0.0, used_days: 0.0, pending_days: 0.0 },
    // Jane Smith balances
    { id: uuidv4(), employee_id: emp2Id, leave_type_id: ptoTypeId, year: currentYear, total_allocated: 24.0, used_days: 4.0, pending_days: 0.0 },
    { id: uuidv4(), employee_id: emp2Id, leave_type_id: sickTypeId, year: currentYear, total_allocated: 7.0, used_days: 2.0, pending_days: 0.0 },
    { id: uuidv4(), employee_id: emp2Id, leave_type_id: unpaidTypeId, year: currentYear, total_allocated: 0.0, used_days: 0.0, pending_days: 0.0 },
    // Bob Wilson balances
    { id: uuidv4(), employee_id: emp3Id, leave_type_id: ptoTypeId, year: currentYear, total_allocated: 24.0, used_days: 0.0, pending_days: 0.0 },
    { id: uuidv4(), employee_id: emp3Id, leave_type_id: sickTypeId, year: currentYear, total_allocated: 7.0, used_days: 0.0, pending_days: 0.0 },
    { id: uuidv4(), employee_id: emp3Id, leave_type_id: unpaidTypeId, year: currentYear, total_allocated: 0.0, used_days: 0.0, pending_days: 0.0 }
  ];

  // 8. Leave Requests (Jane Smith is currently on approved leave today -> Airplane Icon status!)
  const todayStr = new Date().toISOString().split('T')[0];
  const leaveRequests = [
    {
      id: uuidv4(),
      employee_id: emp2Id,
      leave_type_id: ptoTypeId,
      start_date: todayStr,
      end_date: todayStr,
      requested_days: 1.0,
      reason: 'Personal family emergency',
      attachment_url: null,
      status: 'APPROVED',
      rejection_reason: null,
      action_by: adminUserId,
      action_at: new Date().toISOString(),
      created_at: new Date().toISOString()
    }
  ];

  // 9. Attendance (John Doe is Present today -> Green Dot status!)
  const todayMorning = new Date();
  todayMorning.setHours(9, 30, 0, 0);

  const attendance = [
    {
      id: uuidv4(),
      employee_id: emp1Id,
      date: todayStr,
      check_in: todayMorning.toISOString(),
      check_out: null,
      work_hours: 0.00,
      extra_hours: 0.00,
      status: 'PRESENT',
      created_at: new Date().toISOString()
    }
  ];

  // 10. Holidays
  const holidays = [
    { id: uuidv4(), name: 'New Year Day', date: '2026-01-01', is_optional: false },
    { id: uuidv4(), name: 'Republic Day', date: '2026-01-26', is_optional: false },
    { id: uuidv4(), name: 'Labor Day', date: '2026-05-01', is_optional: false },
    { id: uuidv4(), name: 'Independence Day', date: '2026-08-15', is_optional: false },
    { id: uuidv4(), name: 'Gandhi Jayanti', date: '2026-10-02', is_optional: false },
    { id: uuidv4(), name: 'Diwali', date: '2026-11-08', is_optional: false },
    { id: uuidv4(), name: 'Christmas', date: '2026-12-25', is_optional: false }
  ];

  // 11. Salary Structure (John Doe Monthly Wage: ₹50,000)
  const johnSalaryStructId = uuidv4();
  const salaryStructures = [
    {
      id: johnSalaryStructId,
      employee_id: emp1Id,
      wage_type: 'Fixed Wage',
      monthly_wage: 50000.00,
      yearly_wage: 600000.00,
      pf_rate: 12.00,
      professional_tax: 200.00,
      tds_percentage: 5.00,
      effective_from: '2022-05-01'
    }
  ];

  // 12. Salary Components for John Doe (Matching screenshot exact formula: Basic 50% = 25,000, HRA 50% of Basic = 12,500, Standard = 3,500, Performance Bonus = 4,000, LTA = 2,500, Fixed = 2,500)
  const salaryComponents = [
    { id: uuidv4(), salary_structure_id: johnSalaryStructId, name: 'Basic Salary', calculation_type: 'PERCENTAGE', percentage_value: 50.0, percentage_base: 'MONTHLY_WAGE', fixed_amount: null, calculated_amount: 25000.00, is_taxable: true },
    { id: uuidv4(), salary_structure_id: johnSalaryStructId, name: 'House Rent Allowance', calculation_type: 'PERCENTAGE', percentage_value: 50.0, percentage_base: 'BASIC_SALARY', fixed_amount: null, calculated_amount: 12500.00, is_taxable: true },
    { id: uuidv4(), salary_structure_id: johnSalaryStructId, name: 'Standard Allowance', calculation_type: 'FIXED', percentage_value: null, percentage_base: null, fixed_amount: 3500.00, calculated_amount: 3500.00, is_taxable: true },
    { id: uuidv4(), salary_structure_id: johnSalaryStructId, name: 'Performance Bonus', calculation_type: 'FIXED', percentage_value: null, percentage_base: null, fixed_amount: 4000.00, calculated_amount: 4000.00, is_taxable: true },
    { id: uuidv4(), salary_structure_id: johnSalaryStructId, name: 'Leave Travel Allowance', calculation_type: 'FIXED', percentage_value: null, percentage_base: null, fixed_amount: 2500.00, calculated_amount: 2500.00, is_taxable: true },
    { id: uuidv4(), salary_structure_id: johnSalaryStructId, name: 'Fixed Allowance', calculation_type: 'FIXED', percentage_value: null, percentage_base: null, fixed_amount: 2500.00, calculated_amount: 2500.00, is_taxable: true }
  ];

  // 13. Notifications
  const notifications = [
    {
      id: uuidv4(),
      user_id: emp1UserId,
      title: 'Welcome to Odoo India HRMS',
      message: 'Your employee profile has been set up successfully.',
      type: 'INFO',
      is_read: false,
      link: '/home',
      created_at: new Date().toISOString()
    }
  ];

  const fullDataStore = {
    company_settings: companySettings,
    departments,
    designations,
    users,
    employees,
    leave_types: leaveTypes,
    leave_balances: leaveBalances,
    leave_requests: leaveRequests,
    attendance,
    holidays,
    salary_structures: salaryStructures,
    salary_components: salaryComponents,
    payroll: [],
    payroll_items: [],
    documents: [],
    notifications
  };

  fs.writeFileSync(dataFilePath, JSON.stringify(fullDataStore, null, 2), 'utf8');
  console.log('✅ Comprehensive database seeded successfully with Admin, HR, Employees, Leaves, Attendance, and Salary structures!');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  seedDatabase().then(() => process.exit(0)).catch(err => { console.error(err); process.exit(1); });
}
