import { readFile, writeFile } from 'node:fs/promises';
import { setTimeout as wait } from 'node:timers/promises';

const day = new Date().toISOString().slice(0, 10);
const output = process.argv[2] || 'daily.json';
let data = {};
try { data = JSON.parse(await readFile(output, 'utf8')); }
catch (e) { if (e.code !== 'ENOENT') throw e; }

const UA = 'Prajwal020-portfolio-stats';

async function request(url, options = {}) {
  const headers = { 'User-Agent': UA, ...options.headers };
  const response = await fetch(url, { signal: AbortSignal.timeout(20000), ...options, headers });
  if (!response.ok) throw Error(new URL(url).hostname + ' HTTP ' + response.status);
  return response;
}

async function github() {
  const repos = [];
  const apiHeaders = process.env.GH_TOKEN ? { Authorization: 'Bearer ' + process.env.GH_TOKEN } : {};
  for (let page = 1; ; page++) {
    const response = await request('https://api.github.com/users/Prajwal020/repos?type=owner&per_page=100&page=' + page,
      { headers: apiHeaders });
    const batch = await response.json();
    repos.push(...batch);
    if (batch.length < 100) break;
  }
  const stars = repos.reduce((n, r) => n + r.stargazers_count, 0);
  const html = await (await request('https://github.com/users/Prajwal020/contributions')).text();
  const calendar = new Map();
  const counts = new Map();
  const tips = new Map();
  for (const [,tag,total] of html.matchAll(/<tool-tip\b([^>]*)>\s*(No|[\d,]+) contributions? on /gi)) {
    const id = tag.match(/\bfor="([^"]+)"/)?.[1];
    if (id) tips.set(id, total.toLowerCase()==='no' ? 0 : Number(total.replaceAll(',','')));
  }
  for (const [tag] of html.matchAll(/<td\b[^>]*>/g)) {
    const date = tag.match(/data-date="([0-9-]+)"/)?.[1];
    const level = tag.match(/data-level="([0-4])"/)?.[1];
    if (date && level) {
      calendar.set(date, level);
      counts.set(date, tips.get(tag.match(/\bid="([^"]+)"/)?.[1]));
    }
  }
  const dates = [...calendar.keys()].sort();
  const start = dates[0];
  const end = Date.parse(dates.at(-1));
  if (!repos.length || !Number.isInteger(stars) || dates.length < 365 || dates.length > 372 ||
    end - Date.parse(start) !== (dates.length - 1) * 86400000 || Math.abs(end - Date.parse(day)) > 86400000)
    throw Error('Incomplete GitHub activity');
  const daily = dates.map(d=>counts.get(d));
  if (!daily.every(n=>Number.isSafeInteger(n) && n>=0)) throw Error('Missing daily contribution counts');
  const languages = {};
  for (const {language} of repos) {
    if (language) languages[language]=(languages[language]||0)+1;
  }
  return { date: day, repositories: repos.length, stars, start, daily, languages,
    levels: dates.map(d => calendar.get(d)).join('') };
}

async function leetcode() {
  const query = `{ matchedUser(username:"PujariPajju") {
    username submitStats { acSubmissionNum { difficulty count } } userCalendar { streak }
  } userContestRanking(username:"PujariPajju") { rating attendedContestsCount } }`;
  const response = await request('https://leetcode.com/graphql/', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Referer: 'https://leetcode.com/u/PujariPajju/' },
    body: JSON.stringify({ query })
  });
  const payload = await response.json();
  const user = payload?.data?.matchedUser;
  const ranking = payload?.data?.userContestRanking;
  if (!user?.submitStats?.acSubmissionNum || !user.userCalendar) throw Error('Incomplete LeetCode stats');
  const counts = Object.fromEntries(user.submitStats.acSubmissionNum.map(x => [x.difficulty, x.count]));
  const { All: total, Easy: easy, Medium: medium, Hard: hard } = counts;
  const streak = user.userCalendar.streak;
  if (user.username.toLowerCase() !== 'pujaripajju' || total !== easy + medium + hard || !total ||
    ![easy, medium, hard, streak].every(n => Number.isInteger(n) && n >= 0)) throw Error('Incomplete LeetCode stats');
  return { date: day, total, easy, medium, hard, streak, rating: ranking?.attendedContestsCount ? Math.round(ranking.rating) : null };
}

for (const [key, load] of Object.entries({ github, leetcode })) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      data[key] = await load();
      console.log(key, JSON.stringify({ ...data[key], levels: undefined, daily: undefined }));
      break;
    } catch (error) {
      console.warn(key, error.message);
      if (attempt < 3) await wait(2500 * attempt);
      else {
        console.error('::warning::Keeping previous ' + key + ' stats');
        process.exitCode = 1;
      }
    }
  }
}
if (data.github || data.leetcode) await writeFile(output, JSON.stringify(data, null, 2) + '\n');
