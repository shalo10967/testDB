import {
  validateEmail,
  validatePassword,
  validatePasswordMatch,
  validateDateOfBirth,
} from '../validation';

describe('validation', () => {
  describe('validateEmail', () => {
    it('returns error when email is empty', () => {
      expect(validateEmail('')).not.toBeNull();
      expect(validateEmail('   ')).not.toBeNull();
    });

    it('returns null for valid emails', () => {
      expect(validateEmail('a@b.co')).toBeNull();
      expect(validateEmail('user@domain.es')).toBeNull();
      expect(validateEmail('user.name+tag@sub.domain.com')).toBeNull();
    });

    it('returns error for invalid emails', () => {
      expect(validateEmail('invalid')).not.toBeNull();
      expect(validateEmail('@domain.com')).not.toBeNull();
      expect(validateEmail('user@')).not.toBeNull();
      expect(validateEmail('user@domain')).not.toBeNull();
    });
  });

  describe('validatePassword', () => {
    it('returns error when too short', () => {
      expect(validatePassword('Ab1!')).not.toBeNull();
    });

    it('returns error when missing lowercase', () => {
      expect(validatePassword('PASSWORD1!')).not.toBeNull();
    });

    it('returns error when missing uppercase', () => {
      expect(validatePassword('password1!')).not.toBeNull();
    });

    it('returns error when missing number', () => {
      expect(validatePassword('Password!')).not.toBeNull();
    });

    it('returns error when missing special character', () => {
      expect(validatePassword('Password1')).not.toBeNull();
    });

    it('returns null for valid password', () => {
      expect(validatePassword('Password1!')).toBeNull();
      expect(validatePassword('Abcdef12@')).toBeNull();
    });
  });

  describe('validatePasswordMatch', () => {
    it('returns error when passwords do not match', () => {
      expect(validatePasswordMatch('Password1!', 'Password2!')).not.toBeNull();
    });

    it('returns null when passwords match', () => {
      expect(validatePasswordMatch('Password1!', 'Password1!')).toBeNull();
    });
  });

  describe('validateDateOfBirth', () => {
    it('returns error for invalid date', () => {
      expect(validateDateOfBirth('not-a-date')).not.toBeNull();
    });

    it('returns error for future date', () => {
      const future = new Date();
      future.setFullYear(future.getFullYear() + 1);
      expect(validateDateOfBirth(future)).not.toBeNull();
    });

    it('returns error for year before 1900', () => {
      expect(validateDateOfBirth('1899-06-15')).not.toBeNull();
    });

    it('returns null for valid past date', () => {
      expect(validateDateOfBirth('1990-05-20')).toBeNull();
      const past = new Date();
      past.setFullYear(past.getFullYear() - 30);
      expect(validateDateOfBirth(past)).toBeNull();
    });
  });
});
