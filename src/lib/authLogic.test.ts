import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADMIN_SCREENS,
  canAccessAdminScreen,
  canPerformShoppingAction,
  formatPendingActionSummary,
  isAdminScreen,
  isValidEmail,
  mapAdminAccessDeniedMessage,
  mapAuthErrorMessage,
  parsePendingAction,
  serializePendingAction,
  validateLoginInput,
  validateRegisterInput,
} from './authLogic';
import { Product } from '../types';

const sampleProduct: Product = {
  id: 'statue-print-hoodie',
  name: 'Statue Print Hoodie',
  price: 90,
  categoryId: 'hoodie',
  description: 'Heavyweight cotton hoodie',
  colors: [{ id: 'gray', name: 'ប្រផេះ', hex: '#8E8E93' }],
  stockBySize: { S: 2, M: 2, L: 2, XL: 2, XXL: 2 },
};

test('isValidEmail validates format and length bounds', () => {
  assert.equal(isValidEmail('user@example.com'), true);
  assert.equal(isValidEmail('  dara.krama@mail.com.kh  '), true);
  assert.equal(isValidEmail(''), false);
  assert.equal(isValidEmail('not-an-email'), false);
  assert.equal(isValidEmail('a@b'), false);
  assert.equal(isValidEmail('user@domain.c'), false);
});

test('validateLoginInput checks email and minimum password length', () => {
  assert.equal(validateLoginInput('', '123456').valid, false);
  assert.equal(validateLoginInput('bad-email', '123456').valid, false);
  assert.equal(validateLoginInput('user@example.com', '12345').valid, false);
  assert.equal(validateLoginInput('user@example.com', '123456').valid, true);
});

test('validateRegisterInput checks name, email, password, and confirm match', () => {
  assert.equal(validateRegisterInput('', 'user@example.com', '123456', '123456').valid, false);
  assert.equal(validateRegisterInput('A', 'user@example.com', '123456', '123456').valid, false);
  assert.equal(validateRegisterInput('Dara', 'bad', '123456', '123456').valid, false);
  assert.equal(validateRegisterInput('Dara', 'dara@example.com', '12345', '12345').valid, false);
  assert.equal(validateRegisterInput('Dara', 'dara@example.com', '123456', '654321').valid, false);
  assert.equal(validateRegisterInput('Dara', 'dara@example.com', '123456', '123456').valid, true);
});

test('mapAuthErrorMessage maps Firebase error codes clearly in both languages', () => {
  assert.match(
    mapAuthErrorMessage({ code: 'auth/email-already-in-use' }, 'en'),
    /already registered/i
  );
  assert.match(
    mapAuthErrorMessage({ code: 'auth/email-already-in-use' }, 'km'),
    /ប្រើរួចហើយ/
  );
  assert.match(
    mapAuthErrorMessage({ code: 'auth/invalid-credential' }, 'en'),
    /Invalid email or password/i
  );
  assert.match(
    mapAuthErrorMessage({ code: 'auth/wrong-password' }, 'km'),
    /មិនត្រឹមត្រូវ/
  );
  assert.match(
    mapAuthErrorMessage({ code: 'auth/operation-not-allowed' }, 'en'),
    /Firebase Console/i
  );
});

test('canPerformShoppingAction enforces auth and suspension rules', () => {
  assert.deepEqual(canPerformShoppingAction(false, 'active', false), {
    allowed: false,
    reason: 'auth_required',
  });
  assert.deepEqual(canPerformShoppingAction(true, 'suspended', false), {
    allowed: false,
    reason: 'suspended',
  });
  assert.deepEqual(canPerformShoppingAction(true, 'suspended', true), {
    allowed: true,
  });
  assert.deepEqual(canPerformShoppingAction(true, 'active', false), {
    allowed: true,
  });
});

test('canAccessAdminScreen blocks guests, loading state, and regular users from all admin screens', () => {
  assert.equal(isAdminScreen('home'), false);
  assert.equal(isAdminScreen('admin_login'), false);
  for (const s of ADMIN_SCREENS) {
    assert.equal(isAdminScreen(s), true);
    assert.deepEqual(canAccessAdminScreen(s, false, false, false), {
      allowed: false,
      reason: 'auth_loading',
    });
    assert.deepEqual(canAccessAdminScreen(s, true, false, false), {
      allowed: false,
      reason: 'auth_required',
    });
    assert.deepEqual(canAccessAdminScreen(s, true, true, false), {
      allowed: false,
      reason: 'forbidden',
    });
    assert.deepEqual(canAccessAdminScreen(s, true, true, true), {
      allowed: true,
    });
  }
  assert.deepEqual(canAccessAdminScreen('home', true, false, false), {
    allowed: true,
  });
});

test('mapAdminAccessDeniedMessage explains unverified and non-admin denials clearly', () => {
  assert.match(mapAdminAccessDeniedMessage('unverified', 'km'), /ផ្ទៀងផ្ទាត់/);
  assert.match(mapAdminAccessDeniedMessage('unverified', 'en'), /not verified/i);
  assert.match(mapAdminAccessDeniedMessage('not_admin', 'km'), /មិនមានសិទ្ធិ Admin/);
  assert.match(mapAdminAccessDeniedMessage('not_admin', 'en'), /Admin permission/i);
});

test('pending shopping action round-trips safely and rejects corrupted data', () => {
  const action = {
    type: 'buy_now' as const,
    product: sampleProduct,
    size: 'XL' as const,
    color: sampleProduct.colors[0],
    returnScreen: 'featured_product' as const,
  };
  const serialized = serializePendingAction(action);
  const parsed = parsePendingAction(serialized);
  assert.deepEqual(parsed, action);
  assert.match(formatPendingActionSummary(parsed, 'en') || '', /Statue Print Hoodie/);
  assert.match(formatPendingActionSummary(parsed, 'km') || '', /XL/);
  assert.equal(parsePendingAction('not-json'), null);
  assert.equal(parsePendingAction('{"type":"unknown"}'), null);
});
