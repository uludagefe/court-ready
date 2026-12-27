// GitHub project Pages serve the app under /<repo-name>.
const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1] ?? 'court-ready';
const basePath = process.env.GITHUB_ACTIONS === 'true' && !repoName.endsWith('.github.io') ? '/' + repoName : '';
export default {
  output: 'export',
  basePath,
  trailingSlash: true,
  images: { unoptimized: true }
};
