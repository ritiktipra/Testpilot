export const validUser = {
  name: 'Ritik Chauhan',
  email: 'ritik.chauhan@example.com',
  password: 'Str0ngPass!',
};

export const longName = 'A'.repeat(51);
export const longMessage = 'x'.repeat(501);

export const invalidEmails = ['plainaddress', 'a@b', 'user@', '@example.com', 'user @example.com', 'user@example.'];

export const xssPayloads = [
  '<img src=x onerror="window.__xss=1">',
  '<script>window.__xss=1</script>',
];
