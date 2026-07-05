const path = require('path');

const { validateStaticMvpHandoffManifest } = require('./static_mvp_snapshot');

function main() {
  const root = path.resolve(__dirname, '..');
  const errors = validateStaticMvpHandoffManifest(root);

  if (errors.length > 0) {
    console.error('check_static_mvp_package_inventory: FAIL');
    for (const error of errors) {
      console.error(`- ${error}`);
    }
    process.exit(1);
    return;
  }

  console.log('check_static_mvp_package_inventory: PASS');
}

if (require.main === module) {
  main();
}

module.exports = {
  main,
};
