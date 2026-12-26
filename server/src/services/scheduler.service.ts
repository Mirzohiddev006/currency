// ════════════════════════════════════════════════════════════
// SCHEDULER SERVICE — Cron job management (refactored)
// ════════════════════════════════════════════════════════════

import cron from 'node-cron';
import { logger } from '../config/logger';
import { ratesService } from './rates.service';
import { fetchCBURateForDate } from '../scrapers/cbu.scraper';
import { env } from '../config/env';
import { notifyUsersAboutRates } from './telegram.service';
import { SchedulerStatus } from '../types';

let isRunning = false;
let lastRun: Date | null = null;

// Scrape har soatda ishlaydi, lekin foydalanuvchilarga xabar faqat shu
// Toshkent soatlarida yuboriladi (har soatda spam bo'lmasligi uchun).
const NOTIFY_HOURS = [9];
// SCRAPE_INTERVAL soatiga bir martadan tez-tez bo'lsa ham, bir slotga bitta xabar.
let lastNotifiedSlot: string | null = null;

// CBU ertangi kursni ish kunlari 17:30 da e'lon qiladi. 17:30–18:00 orasida
// har daqiqada tekshiramiz va kurs chiqishi bilan bir marta xabar beramiz.
const TOMORROW_CHECK_CRONS = ['30-59 17 * * *', '0 18 * * *'];
let isCheckingTomorrow = false;
let lastTomorrowDate: string | null = null;

export async function checkTomorrowRate(): Promise<void> {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toLocaleDateString(
    'en-CA',
    { timeZone: 'Asia/Tashkent' }
  );
  if (isCheckingTomorrow || lastTomorrowDate === tomorrow) return;

  isCheckingTomorrow = true;
  try {
    const cbRate = await fetchCBURateForDate('USD', tomorrow);
    if (cbRate === null) {
      logger.info(`⏳ CBU: ${tomorrow} kursi hali e'lon qilinmagan`);
      return;
    }
    if (await notifyUsersAboutRates({ isoDate: tomorrow, cbRate })) {
      lastTomorrowDate = tomorrow;
    }
  } catch (error) {
    logger.error('❌ Tomorrow rate notification error:', error);
  } finally {
    isCheckingTomorrow = false;
  }
}

export function startScheduler(): void {
  const cronExpression = env.SCRAPE_INTERVAL;

  if (!cron.validate(cronExpression)) {
    logger.error(`❌ Invalid cron expression: "${cronExpression}"`);
    return;
  }

  cron.schedule(cronExpression, async () => {
    if (isRunning) {
      logger.warn('⏭️  Scheduler: previous job still running, skipping...');
      return;
    }

    isRunning = true;
    logger.info('⏰ Scheduler: Starting daily rates refresh...');

    try {
      const result = await ratesService.refreshAllRates();
      lastRun = new Date();
      logger.info(
        `✅ Scheduler: Done. CBU: ${result.cbuRates} rates. Banks: ${result.bankResults.length}. ` +
        `Duration: ${result.totalDuration}ms. Errors: ${result.errors.length}`
      );

      // Notify only at the configured Tashkent hours (09:00).
      const now = new Date();
      const tashkentHour =
        Number(
          new Intl.DateTimeFormat('en-GB', {
            timeZone: 'Asia/Tashkent',
            hour: 'numeric',
            hour12: false,
          }).format(now)
        ) % 24;
      const slot = `${now.toLocaleDateString('en-CA', { timeZone: 'Asia/Tashkent' })}T${tashkentHour}`;
      if (
        result.cbuRates > 0 &&
        NOTIFY_HOURS.includes(tashkentHour) &&
        lastNotifiedSlot !== slot
      ) {
        lastNotifiedSlot = slot;
        try {
          await notifyUsersAboutRates();
        } catch (notifError) {
          logger.error('❌ Notification error:', notifError);
        }
      }
    } catch (error) {
      logger.error('❌ Scheduler error:', error);
    } finally {
      isRunning = false;
    }
  }, {
    // Cron hours are interpreted in Uzbekistan local time, not the
    // server's UTC. So "0 9,16 * * *" means 09:00 and 16:00 in Tashkent.
    timezone: 'Asia/Tashkent',
  });

  for (const expression of TOMORROW_CHECK_CRONS) {
    cron.schedule(expression, checkTomorrowRate, { timezone: 'Asia/Tashkent' });
  }

  logger.info(`✅ Scheduler started. Cron: "${cronExpression}" (Asia/Tashkent)`);
}

export function getSchedulerStatus(): SchedulerStatus {
  return {
    isRunning,
    lastRun,
    nextRun: env.SCRAPE_INTERVAL,
  };
}
