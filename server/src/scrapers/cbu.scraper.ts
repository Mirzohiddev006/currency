// ════════════════════════════════════════════════════════════
// CBU SCRAPER — Central Bank of Uzbekistan API client
// ════════════════════════════════════════════════════════════

import * as cheerio from 'cheerio';
import { cbuHttpClient, scraperHttpClient } from '../lib/http-client';
import { withRetry } from '../lib/retry';
import { logger } from '../config/logger';
import { PRIORITY_CURRENCIES } from '../config/banks';
import { CBURateResponse } from '../types';

export async function fetchCBURates(): Promise<CBURateResponse[]> {
  return withRetry(
    async () => {
      const response = await cbuHttpClient.get<CBURateResponse[]>(
        'https://cbu.uz/uz/arkhiv-kursov-valyut/json/'
      );

      if (!Array.isArray(response.data) || response.data.length === 0) {
        throw new Error('CBU API bo\'sh yoki noto\'g\'ri javob qaytardi');
      }

      return sortByPriority(response.data);
    },
    { maxRetries: 1, label: 'CBU API' }
  );
}

/**
 * Berilgan sana (YYYY-MM-DD) uchun e'lon qilingan rasmiy kurs, hali e'lon
 * qilinmagan bo'lsa null.
 *
 * Kurs chiqmagan sana so'ralsa CBU xato bermaydi, oxirgi kursni o'z sanasi
 * bilan qaytaradi. Shuning uchun javobdagi sana albatta solishtiriladi.
 * JSON eskirgan nusxa qaytarishi mumkin (?v= shuning uchun), u holda bosh
 * sahifadagi "Valyuta kurslari" blokiga qaraymiz.
 */
export async function fetchCBURateForDate(
  code: string,
  isoDate: string
): Promise<number | null> {
  const date = isoDate.split('-').reverse().join('.');

  try {
    const { data } = await cbuHttpClient.get<CBURateResponse[]>(
      `https://cbu.uz/uz/arkhiv-kursov-valyut/json/${code}/${isoDate}/`,
      { params: { v: Date.now() } }
    );
    const item = Array.isArray(data) ? data.find((r) => r.Ccy === code) : undefined;
    if (item?.Date === date) {
      const rate = Number.parseFloat(item.Rate) / (Number.parseInt(item.Nominal, 10) || 1);
      if (rate > 0) return rate;
    }
  } catch (error: any) {
    logger.warn(`CBU JSON (${isoDate}) olinmadi: ${error.message}`);
  }

  try {
    const { data } = await scraperHttpClient.get<string>('https://cbu.uz/uz/', {
      params: { v: Date.now() },
    });
    return parseCBUHomepageRate(data, code, date);
  } catch (error: any) {
    logger.warn(`CBU bosh sahifasi olinmadi: ${error.message}`);
    return null;
  }
}

/** Bosh sahifadagi "26.12.2026 dan ... USD = 12186.46" blokidan kursni oladi. */
export function parseCBUHomepageRate(
  html: string,
  code: string,
  date: string
): number | null {
  const $ = cheerio.load(html);
  $('script, style').remove();
  const text = $('body').text().replace(/\s+/g, ' ');
  const match = new RegExp(`${code}\\s*=\\s*(\\d+(?:\\.\\d+)?)`).exec(text);
  if (!match) return null;
  // Kursga eng yaqin oldingi "DD.MM.YYYY dan": blokning sanasi.
  const dates = text.slice(0, match.index).match(/\d{2}\.\d{2}\.\d{4}(?=\s*dan)/g);
  return dates?.[dates.length - 1] === date ? Number.parseFloat(match[1]) : null;
}

function sortByPriority(rates: CBURateResponse[]): CBURateResponse[] {
  return rates.sort((a, b) => {
    const aIdx = PRIORITY_CURRENCIES.indexOf(a.Ccy);
    const bIdx = PRIORITY_CURRENCIES.indexOf(b.Ccy);
    if (aIdx !== -1 && bIdx !== -1) return aIdx - bIdx;
    if (aIdx !== -1) return -1;
    if (bIdx !== -1) return 1;
    return a.Ccy.localeCompare(b.Ccy);
  });
}
