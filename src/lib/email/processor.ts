import type { EmailPayload } from './template';
export type QueueItem = { id: string; lease_token: string };
export type SendResult = { id?: string; error?: string; retrySafe?: boolean };
export type DeliveryDeps = {
  claim: () => Promise<QueueItem[]>;
  prepare: (item: QueueItem) => Promise<EmailPayload | null>;
  send: (payload: EmailPayload, key: string) => Promise<SendResult>;
  finish: (item: QueueItem, result: SendResult) => Promise<void>;
};
export async function processQueue(deps: DeliveryDeps) {
  const rows = await deps.claim();
  let sent = 0,
    failed = 0,
    skipped = 0;
  for (const item of rows) {
    try {
      const payload = await deps.prepare(item);
      if (!payload) {
        skipped++;
        continue;
      }
      const result = await deps.send(payload, 'gurkha-reminder/' + item.id);
      await deps.finish(item, result);
      if (result.id) sent++;
      else failed++;
    } catch {
      failed++; /* Leave the lease for recovery. Never invent a successful delivery or send with a new key. */
    }
  }
  return { claimed: rows.length, sent, failed, skipped };
}
