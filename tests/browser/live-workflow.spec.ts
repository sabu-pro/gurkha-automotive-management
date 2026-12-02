import { test, expect } from '@playwright/test';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { loadEnvConfig } from '@next/env';
import { randomBytes } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
loadEnvConfig(process.cwd());
const enabled = process.env.RUN_LIVE_TESTS === 'true';
const tag = 'QA' + randomBytes(4).toString('hex').toUpperCase();
const email = tag.toLowerCase() + '@example.test',
  password = randomBytes(32).toString('base64url');
let client: SupabaseClient, userId: string, outsiderId: string, customerId: string, jobId: string;
test.describe('authorised synthetic live workflow', () => {
  test.skip(!enabled, 'Explicit RUN_LIVE_TESTS=true and configured service credentials required.');
  test.beforeAll(async () => {
    if (process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://pvpvgbxtgbowwjenuwmn.supabase.co')
      throw Error('Wrong project');
    client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );
    const created = await client.auth.admin.createUser({ email, password, email_confirm: true });
    if (created.error) throw Error('Unable to create authorised test staff');
    userId = created.data.user.id;
    const { error } = await client
      .from('staff_profiles')
      .insert({ id: userId, full_name: tag + ' Test Staff', role: 'staff' });
    if (error) throw Error('Unable to create test membership');
    const outsider = await client.auth.admin.createUser({
      email: 'outsider-' + email,
      password,
      email_confirm: true,
    });
    if (outsider.error) throw Error('Unable to create test outsider');
    outsiderId = outsider.data.user.id;
  });
  test.afterAll(async () => {
    if (!client) return;
    // Owner explicitly authorised deletion of this run's synthetic fixtures only.
    const { data: customers } = await client
      .from('customers')
      .select('id')
      .like('full_name', tag + '%');
    const ids = (customers || []).map((c) => c.id);
    if (ids.length) {
      const { data: vehicles } = await client.from('vehicles').select('id').in('customer_id', ids);
      const vids = (vehicles || []).map((v) => v.id);
      if (vids.length) {
        const { data: jobs } = await client.from('job_cards').select('id').in('vehicle_id', vids);
        await client.from('service_reminders').delete().in('vehicle_id', vids);
        await client.from('job_cards').delete().in('vehicle_id', vids);
        await client.from('vehicles').delete().in('id', vids);
        await client
          .from('audit_logs')
          .delete()
          .in('entity_id', [...vids, ...(jobs || []).map((j) => j.id)]);
      }
      await client.from('customers').delete().in('id', ids);
      await client.from('audit_logs').delete().in('entity_id', ids);
    }
    for (const id of [userId, outsiderId].filter(Boolean)) {
      await client.from('audit_logs').delete().eq('actor_id', id);
      await client.from('audit_logs').delete().eq('entity_id', id);
      await client.from('staff_profiles').delete().eq('id', id);
      const { error } = await client.auth.admin.deleteUser(id);
      if (error) throw Error('Test fixture cleanup requires review');
    }
  });
  test('rejects invalid login and authenticated non-staff', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email address').fill(email);
    await page.getByLabel('Password', { exact: true }).fill('incorrect-test-password');
    await page.getByRole('button', { name: 'Sign in to your workspace' }).click();
    await expect(page.locator('.notice.error[role=alert]')).toContainText('Unable to sign in');
    await page.getByLabel('Email address').fill('outsider-' + email);
    await page.getByLabel('Password', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Sign in to your workspace' }).click();
    await expect(page.locator('.notice.error[role=alert]')).toContainText(
      'does not have active staff access',
    );
  });
  test('creates, edits and completes a service, preserves snapshots, and downloads its private PDF', async ({
    page,
  }) => {
    test.setTimeout(180000);
    await page.goto('/login');
    await page.getByLabel('Email address').fill(email);
    await page.getByLabel('Password', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Sign in to your workspace' }).click();
    await expect(page).toHaveURL(/dashboard/);
    await expect(page.getByRole('heading', { name: /Welcome back/ })).toBeVisible();
    await page.goto('/customers/new');
    await page.getByLabel('Full name', { exact: true }).fill(tag + ' Fictional Customer');
    await page.getByLabel('Phone number').fill('0400000000');
    await page.getByLabel('Email address').fill('fictional@example.test');
    await page.getByLabel('Customer has agreed').check();
    await page.getByRole('button', { name: 'Save customer' }).click();
    await expect(page).toHaveURL(/customers\/[0-9a-f-]+\?saved=1/);
    customerId = new URL(page.url()).pathname.split('/').pop()!;
    await page.getByRole('link', { name: 'Add vehicle', exact: true }).click();
    await page.getByLabel('Registration', { exact: true }).fill(tag);
    await page.getByLabel('Make', { exact: true }).fill('Toyota');
    await page.getByLabel('Model', { exact: true }).fill('Corolla');
    await page.getByLabel('Manufacturing year').fill('2018');
    await page.getByLabel('Recorded odometer').fill('84000');
    await page.getByRole('button', { name: 'Save vehicle' }).click();
    await expect(page).toHaveURL(/vehicles\/[0-9a-f-]+\?saved=1/);
    await page.getByRole('link', { name: 'Create job card', exact: true }).click();
    await page
      .getByLabel('Requested work and reported issues')
      .fill('Synthetic service request. Check brakes.');
    await page.getByRole('button', { name: 'Save job card' }).click();
    await expect(page).toHaveURL(/job-cards\/[0-9a-f-]+\?saved=1/);
    jobId = new URL(page.url()).pathname.split('/').pop()!;
    await page.getByRole('link', { name: 'Edit job card', exact: true }).click();
    await page.getByLabel('Job status').selectOption('In Progress');
    await page.getByRole('button', { name: 'Save job card' }).click();
    await expect(page.getByText('In Progress', { exact: true })).toBeVisible();
    await page.getByRole('link', { name: 'Edit job card', exact: true }).click();
    await page
      .getByLabel('Work performed and findings')
      .fill('Synthetic inspection complete. No real vehicle serviced.');
    await page.getByLabel('Technician name').fill('Synthetic Technician');
    await page.getByLabel('Job status').selectOption('Completed');
    const dateIn = await page.getByLabel('Date in', { exact: true }).inputValue();
    await page.getByLabel('Date completed', { exact: true }).fill(dateIn);
    await page.getByRole('button', { name: 'Complete and save service' }).click();
    await expect(page).toHaveURL(/saved=1/);
    await expect(page.getByText('Completed', { exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Edit job card' })).toHaveCount(0);
    const download = page.waitForEvent('download');
    await page.getByRole('link', { name: 'Download PDF', exact: true }).click();
    const file = await download;
    mkdirSync('output/pdf', { recursive: true });
    await file.saveAs('output/pdf/live-synthetic-job-card.pdf');
    expect(file.suggestedFilename()).toMatch(/Gurkha-Automotive-Job-Card-GA-/);
    await page.screenshot({
      path: 'output/screenshots/live-job-card.png',
      fullPage: true,
      caret: 'initial',
    });
    await page.goto('/customers/' + customerId + '?edit=1');
    await page.getByLabel('Full name', { exact: true }).fill(tag + ' Changed Current Name');
    await page.getByRole('button', { name: 'Save customer' }).click();
    await expect(page.getByRole('status')).toContainText('Customer saved');
    await page.goto('/job-cards/' + jobId);
    await expect(page.getByText(tag + ' Fictional Customer', { exact: true })).toBeVisible();
    await page.goto('/dashboard');
    await page.getByRole('textbox', { name: 'Search all workshop records' }).fill(tag);
    await expect(page.locator('.search-result').first()).toBeVisible();
    await page.getByRole('textbox', { name: 'Search all workshop records' }).fill('');
    await page.screenshot({
      path: 'output/screenshots/dashboard-desktop.png',
      fullPage: true,
      caret: 'initial',
    });
    const { data: reminder } = await client
      .from('service_reminders')
      .select('*')
      .eq('job_card_id', jobId)
      .single();
    expect(reminder.status).toBe('Pending');
    expect(reminder.scheduled_date).toBeTruthy();
    await page.goto('/reminders');
    await expect(
      page.getByRole('cell', { name: new RegExp(tag + ' Changed Current Name') }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL(/login/);
    mkdirSync('output', { recursive: true });
    writeFileSync(
      'output/live-workflow-result.json',
      JSON.stringify(
        {
          synthetic: true,
          successful: true,
          cleanup: 'performed by afterAll',
          checks: [
            'invalid-login',
            'nonstaff-denied',
            'staff-login',
            'customer-create-edit',
            'vehicle-create',
            'pending-job',
            'in-progress-job',
            'complete-job',
            'snapshot-preservation',
            'global-search',
            'private-pdf-download',
            'reminder-created',
            'logout',
          ],
        },
        null,
        2,
      ),
    );
  });
});
