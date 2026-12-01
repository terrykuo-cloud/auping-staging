// Artifact storage may finish before the Actions REST listing is consistent.
// Unique attempt names also prevent a retry from selecting an older upload.
async function main() {
  const { GITHUB_API_URL, GITHUB_REPOSITORY, GITHUB_RUN_ID, GH_TOKEN, ARTIFACT_NAME } = process.env;
  if (!GH_TOKEN || !GITHUB_REPOSITORY || !GITHUB_RUN_ID || !ARTIFACT_NAME) throw Error('Missing Actions environment');
  const url = `${GITHUB_API_URL || 'https://api.github.com'}/repos/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}/artifacts?per_page=100`;
  for (let attempt = 0; attempt < 20; attempt++) {
    const response = await fetch(url, { headers: { Authorization: `Bearer ${GH_TOKEN}`, Accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw Error(`Artifact metadata HTTP ${response.status}`);
    const data = await response.json();
    const matches = data.artifacts.filter(a => a.name === ARTIFACT_NAME && !a.expired);
    if (matches.length === 1) { console.log('Uploaded artifact metadata is available.'); return; }
    if (matches.length > 1) throw Error('Duplicate artifact name');
    await new Promise(resolve => setTimeout(resolve, 3000));
  }
  throw Error('Uploaded artifact metadata did not become available');
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
