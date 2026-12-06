import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  DEFAULT_CONFIG,
  normalizeConfig,
  isRepoExcluded,
  mergeRepositories,
  getAvailableLanguages,
  applyFiltersAndSort,
  buildCloneCommands,
  getBannerCandidates,
} from './script.js';

test('config.json is valid JSON and normalizes cleanly for alyachan000', () => {
  const raw = JSON.parse(fs.readFileSync(new URL('./config.json', import.meta.url), 'utf8'));
  const normalized = normalizeConfig(raw);

  assert.equal(normalized.site.title, 'alyachan000 Portal');
  assert.equal(normalized.profile.name, 'alyachan000');
  assert.equal(normalized.profile.handle, 'alyachan000');
  assert.equal(normalized.profile.accounts.length, 2);
  assert.equal(normalized.profile.accounts[0].username, 'alyachan000');
  assert.equal(normalized.profile.accounts[0].url, 'https://github.com/alyachan000');
  assert.equal(normalized.repositories.length, 8);
  assert.equal(normalized.assetPaths.mathanimations, './assets/repos/mathanimations.jpg');

  const mathRepo = normalized.repositories.find((r) => r.name === 'MathAnimations');
  assert.equal(mathRepo.bannerImage, './assets/repos/mathanimations.jpg');
  assert.equal(mathRepo.htmlUrl, 'https://github.com/alyachan000/MathAnimations');

  const fsmRepo = normalized.repositories.find((r) => r.name === 'fsm');
  assert.ok(fsmRepo);
  assert.equal(fsmRepo.isRecommended, true);
  assert.equal(fsmRepo.bannerImage, null);
  assert.notEqual(fsmRepo.description, mathRepo.description);

  const recommended = normalized.repositories.filter((r) => r.isRecommended).map((r) => r.name);
  assert.deepEqual(recommended, ['MathAnimations', 'fsm']);
});

test('excluded repositories (robotics, alyachan000.github.io, bacondev123.github.io) are filtered out', () => {
  assert.equal(isRepoExcluded('robotics'), true);
  assert.equal(isRepoExcluded('alyachan000.github.io'), true);
  assert.equal(isRepoExcluded('bacondev123.github.io'), true);
  assert.equal(isRepoExcluded('Project-Isla'), true);
  assert.equal(isRepoExcluded('MathAnimations'), false);
  assert.equal(isRepoExcluded('robotics_2026'), false);
  assert.equal(isRepoExcluded('meteor-dodge'), false);
});

test('mergeRepositories preserves existing isRecommended=false and excludes legacy repos', () => {
  const base = DEFAULT_CONFIG.repositories;
  const fetched = [
    { name: 'robotics', fullName: 'alyachan000/robotics', stargazersCount: 99 },
    { name: 'alyachan000.github.io', fullName: 'alyachan000/alyachan000.github.io', stargazersCount: 10 },
    { name: 'meteor-dodge', fullName: 'alyachan000/meteor-dodge', stargazersCount: 50, account: 'main' },
    { name: 'MathAnimations', fullName: 'alyachan000/MathAnimations', stargazersCount: 80, account: 'main' },
    { name: 'new-experimental-repo', fullName: 'alyachan000/new-experimental-repo', stargazersCount: 3, account: 'main' },
  ];

  const merged = mergeRepositories(base, fetched, DEFAULT_CONFIG.githubSync.excludedRepos, ['MathAnimations', 'fsm']);
  const names = merged.map((r) => r.name);
  assert.equal(names.includes('robotics'), false);
  assert.equal(names.includes('alyachan000.github.io'), false);
  assert.equal(names.includes('new-experimental-repo'), true);

  const meteor = merged.find((r) => r.name === 'meteor-dodge');
  assert.equal(meteor.isRecommended, false);
  assert.equal(meteor.stargazersCount, 50);

  const math = merged.find((r) => r.name === 'MathAnimations');
  assert.equal(math.isRecommended, true);
  assert.equal(math.stargazersCount, 80);
});

test('applyFiltersAndSort filters by search, account, language, recommended and sorts accurately', () => {
  const repos = DEFAULT_CONFIG.repositories;

  assert.deepEqual(getAvailableLanguages(repos), ['C#', 'JavaScript', 'Luau', 'Markdown', 'Python']);

  const recOnly = applyFiltersAndSort(repos, { onlyRecommended: true });
  assert.deepEqual(recOnly.map((r) => r.name), ['MathAnimations', 'fsm']);

  const altOnly = applyFiltersAndSort(repos, { accountFilter: 'alt', sortBy: 'name' });
  assert.deepEqual(altOnly.map((r) => r.name), ['Chinese-game-project', 'profile']);

  const searchManim = applyFiltersAndSort(repos, { search: 'manim' });
  assert.deepEqual(searchManim.map((r) => r.name), ['MathAnimations']);

  const byName = applyFiltersAndSort(repos, { sortBy: 'name' });
  assert.equal(byName[0].name, 'Chinese-game-project');
  assert.equal(byName[byName.length - 1].name, 'Project-SAO-Temporary-Discontinued-');
});

test('buildCloneCommands builds HTTPS, SSH, and GitHub CLI strings', () => {
  const cmds = buildCloneCommands({
    htmlUrl: 'https://github.com/alyachan000/MathAnimations',
    fullName: 'alyachan000/MathAnimations',
  });
  assert.equal(cmds.https, 'git clone https://github.com/alyachan000/MathAnimations.git');
  assert.equal(cmds.ssh, 'git clone git@github.com:alyachan000/MathAnimations.git');
  assert.equal(cmds.cli, 'gh repo clone alyachan000/MathAnimations');
});

test('getBannerCandidates prioritizes configured path and deduplicates common extensions', () => {
  const mathCandidates = getBannerCandidates({
    name: 'MathAnimations',
    bannerImage: './assets/repos/mathanimations.jpg',
  });
  assert.equal(mathCandidates[0], './assets/repos/mathanimations.jpg');
  assert.deepEqual(mathCandidates, [
    './assets/repos/mathanimations.jpg',
    './assets/repos/mathanimations.png',
    './assets/repos/mathanimations.jpeg',
    './assets/repos/mathanimations.webp',
    './assets/repos/mathanimations.svg',
  ]);

  const saoCandidates = getBannerCandidates(
    { name: 'Project-SAO-Temporary-Discontinued-' },
    { 'project-sao-temporary-discontinued-': './assets/repos/project-sao.png' },
  );
  assert.equal(saoCandidates[0], './assets/repos/project-sao.png');
  assert.ok(saoCandidates.includes('./assets/repos/project-sao.jpg'));
  assert.ok(saoCandidates.includes('./assets/repos/project-sao-temporary-discontinued-.jpg'));
  assert.equal(new Set(saoCandidates).size, saoCandidates.length);

  assert.deepEqual(getBannerCandidates({}), []);
});
