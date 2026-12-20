function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Environment variable ${name} is not set. Copy .env.example to .env and fill it in.`);
  }
  return value;
}

export const env = {
  get baseUrl(): string {
    return required('BASE_URL');
  },
  get adminUsername(): string {
    return required('ADMIN_USERNAME');
  },
  get adminPassword(): string {
    return required('ADMIN_PASSWORD');
  },
};
