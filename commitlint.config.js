export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    // Bot commits (Dependabot, release notes) carry long URLs in the body and footer.
    'body-max-line-length': [0],
    'footer-max-line-length': [0],
    'subject-case': [0],
  },
}
