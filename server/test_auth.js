import app from './src/app.js';
import http from 'http';
import { AuthService } from './src/services/authService.js';
import { seedDatabase } from './src/db/seed.js';

async function runAuthTests() {
  console.log('🧪 Running Phase 3 Authentication Verification Tests...');
  
  await seedDatabase();

  let passed = 0;
  let failed = 0;

  const assert = (condition, msg) => {
    if (condition) {
      console.log(`  ✅ PASS: ${msg}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${msg}`);
      failed++;
    }
  };

  // Test 1: Admin Login with Email
  try {
    const res = await AuthService.login('admin@odooindia.com', 'Password@123');
    assert(res.token && res.user.role === 'SUPER_ADMIN', 'Super Admin can log in with Email');
    assert(res.user.mustChangePassword === false, 'Super Admin does not require password change');
  } catch (e) {
    assert(false, `Super Admin login with email failed: ${e.message}`);
  }

  // Test 2: Admin Login with Login ID
  try {
    const res = await AuthService.login('OIADMI20220001', 'Password@123');
    assert(res.token && res.user.loginId === 'OIADMI20220001', 'Super Admin can log in with Login ID (OIADMI20220001)');
  } catch (e) {
    assert(false, `Super Admin login with Login ID failed: ${e.message}`);
  }

  // Test 3: HR Officer Login
  try {
    const res = await AuthService.login('hr@odooindia.com', 'Password@123');
    assert(res.token && res.user.role === 'HR_OFFICER', 'HR Officer logs in with role HR_OFFICER');
  } catch (e) {
    assert(false, `HR Officer login failed: ${e.message}`);
  }

  // Test 4: Employee Login
  try {
    const res = await AuthService.login('OIJODO20220001', 'Password@123');
    assert(res.token && res.user.role === 'EMPLOYEE' && res.user.employeeId !== null, 'Employee logs in with role EMPLOYEE and associated profile');
  } catch (e) {
    assert(false, `Employee login failed: ${e.message}`);
  }

  // Test 5: Invalid Password Rejection
  try {
    await AuthService.login('admin@odooindia.com', 'WrongPassword!');
    assert(false, 'Invalid password should throw error');
  } catch (e) {
    assert(e.statusCode === 401, 'Invalid password rejected with status 401');
  }

  // Test 6: Must Change Password Flag for New Employee (Bob Wilson)
  try {
    const res = await AuthService.login('bob.wilson@odooindia.com', 'Temp@2026');
    assert(res.user.mustChangePassword === true, 'New employee with temporary password has must_change_password = true');
    
    // Test Change Password Flow
    const changeRes = await AuthService.changePassword(res.user.id, 'Temp@2026', 'NewSecurePassword@2026', 'NewSecurePassword@2026');
    assert(changeRes.success === true, 'Successfully updated temporary password to new permanent password');

    // Test Login with new password
    const newLoginRes = await AuthService.login('bob.wilson@odooindia.com', 'NewSecurePassword@2026');
    assert(newLoginRes.user.mustChangePassword === false, 'must_change_password flag is now false after password change');
  } catch (e) {
    assert(false, `Temporary password change flow failed: ${e.message}`);
  }

  console.log(`\n📊 Authentication Test Summary: ${passed} Passed, ${failed} Failed\n`);
  if (failed > 0) process.exit(1);
}

runAuthTests();
