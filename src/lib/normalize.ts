export const mobileNumber = (value: string) =>
  value && !/^([6-9]\d{9})$/.test(value) ? 'Invalid mobile number' : undefined;
