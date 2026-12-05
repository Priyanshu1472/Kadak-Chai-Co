// Runs once before all tests: brings the TEST database schema up to date.
import 'dotenv/config';
import { execSync } from 'node:child_process';

export function assertSafeTestDatabase(testUrl, devUrl) {
  if (!testUrl) return false;
  const dbName = new URL(testUrl).pathname.slice(1);
  if (testUrl === devUrl || !/test/i.test(dbName)) {
    throw new Error('TEST_DATABASE_URL must point to a separate database whose name contains "test". Refusing to run DB tests.');
  }
  return true;
}

export default function setup() {
  const testUrl = process.env.TEST_DATABASE_URL;
  if (!assertSafeTestDatabase(testUrl, process.env.DATABASE_URL)) {
    console.warn('\n[tests] TEST_DATABASE_URL not set: database integration tests will be skipped.\n');
    return;
  }
  try {
    execSync('npx prisma migrate deploy', {
      env: { ...process.env, DATABASE_URL: testUrl },
      stdio: 'pipe',
    });
  } catch (error) {
    // Print Prisma's message without the connection string.
    const output = `${error.stdout ?? ''}${error.stderr ?? ''}`.replace(/postgres(ql)?:\/\/\S+/g, '[url hidden]');
    throw new Error(`Could not migrate the test database:\n${output}`);
  }
}
