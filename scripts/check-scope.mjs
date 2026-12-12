import { execFileSync } from 'node:child_process'

function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8' }).trimEnd()
}

const branch = process.env.PR_BRANCH || git('branch', '--show-current')
const role = branch.split('/')[0]
const owners = {
  customer: ['src/views/concept/', 'src/views/customer-flow/', 'src/features/request/'],
  contractor: ['src/views/contractor-flow/'],
}
for (const [name, paths] of Object.entries(owners)) {
  paths.push('src/app/(product)/' + name + '/', 'tests/' + name + '/',
    'public/' + name + '/', 'docs/' + name + '/')
  for (const layer of ['entities', 'features', 'widgets', 'views']) {
    paths.push('src/' + layer + '/' + name + '-')
  }
}
const allowed = owners[role]
if (!Array.isArray(allowed) && role !== 'shared') {
  console.error('Use customer/*, contractor/* or shared/* for a pull request.')
  process.exit(1)
}
const base = git('merge-base', 'HEAD', process.env.PR_BASE || 'origin/main')
const changed = new Set([
  ...git('diff', '--no-renames', '--name-only', '-z', base, '--').split('\0'),
  ...git('ls-files', '--others', '--exclude-standard', '-z').split('\0'),
].filter(Boolean))
const violations = []
for (const path of changed) {
  const owner = Object.keys(owners).find(name => owners[name].some(prefix => path.startsWith(prefix))) || 'shared'
  if (owner !== role) violations.push(owner + ' → ' + path)
}
if (violations.length) {
  console.error('Вынесите изменения в отдельную ветку соответствующей зоны:\n' + violations.join('\n'))
  process.exitCode = 1
} else console.log(branch + ': проверено файлов — ' + changed.size)
