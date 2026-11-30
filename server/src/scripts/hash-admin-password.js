const bcrypt = require('bcryptjs');

const input = process.stdin;
const output = process.stdout;

if (!input.isTTY || typeof input.setRawMode !== 'function') {
  console.error('Run this command in an interactive terminal.');
  process.exitCode = 1;
} else {
  let password = '';
  output.write('Admin password (minimum 12 characters; input hidden): ');
  input.setRawMode(true);
  input.resume();
  input.setEncoding('utf8');

  const finish = async () => {
    input.setRawMode(false);
    input.pause();
    input.removeAllListeners('data');
    output.write('\n');

    if (password.length < 12) {
      password = '';
      console.error('Password must be at least 12 characters.');
      process.exitCode = 1;
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);
    password = '';
    console.log(`ADMIN_PASSWORD_HASH=${passwordHash}`);
  };

  input.on('data', (chunk) => {
    for (const character of chunk) {
      if (character === '\u0003') {
        input.setRawMode(false);
        input.pause();
        password = '';
        output.write('\nPassword hashing cancelled.\n');
        process.exitCode = 1;
        return;
      }
      if (character === '\r' || character === '\n') {
        finish().catch((error) => {
          password = '';
          console.error('Unable to hash password:', error.message);
          process.exitCode = 1;
        });
        return;
      }
      if (character === '\u007f' || character === '\b') {
        password = password.slice(0, -1);
      } else {
        password += character;
      }
    }
  });
}
