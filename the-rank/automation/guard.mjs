#!/usr/bin/env node
/**
 * Cron runs in UTC, so each weekly workflow is scheduled twice (GMT and BST).
 * This decides whether this particular run is the one that lands on the right
 * London hour, using the hour the cron was *scheduled* for (GitHub often starts
 * scheduled runs late, so the clock time can't be trusted).
 *
 *   node automation/guard.mjs <target London hour> "<cron expression>"
 *
 * Writes run=true|false to $GITHUB_OUTPUT. Manual runs always go ahead.
 */
import fs from 'node:fs';

const [target, schedule = ''] = process.argv.slice(2);
let run = true;
if (process.env.GITHUB_EVENT_NAME === 'schedule' && schedule) {
  const cronHour = Number(schedule.trim().split(/\s+/)[1]);
  const londonHour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', hour: '2-digit', hour12: false }).format(new Date()));
  const utcHour = new Date().getUTCHours();
  const offset = (londonHour - utcHour + 24) % 24; // 0 in winter, 1 in summer
  const landsOn = (cronHour + offset) % 24;
  run = landsOn === Number(target);
  console.log(`cron "${schedule}" = ${landsOn}:00 London; target ${target}:00, so ${run ? 'run' : 'skip (the other cron covers this)'}`);
} else {
  console.log(`${process.env.GITHUB_EVENT_NAME || 'local'} run: going ahead`);
}
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `run=${run}\n`);
