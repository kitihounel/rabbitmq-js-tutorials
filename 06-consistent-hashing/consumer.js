#!/usr/bin/env node

const amqp = require('amqplib');

async function main() {
  const connection = await amqp.connect('amqp://localhost');
  const channel = await connection.createChannel();

  const exchange = 'transactions';

  await channel.assertExchange(exchange, 'x-consistent-hash', {
    durable: false
  });

  const q = await channel.assertQueue('', {
    exclusive: true
  });

  channel.bindQueue(q.queue, exchange, '1');

  const bankIds = new Set();
  let txCount = 0;

  channel.consume(q.queue, function (msg) {
    const json = msg.content.toString();
    const tx = JSON.parse(json);
    ++txCount;

    console.log('  [c:%d] Received tx for account %s', txCount, tx.account.id);
    bankIds.add(tx.account.bank.id)
  }, {
    noAck: true
  });

  process.on('SIGINT', () => {
    console.log('  [c] Number of banks: %d, transactions: %d', bankIds.size, txCount);
    connection.close();
    process.exit(0);
  });

  console.log('  [c] Waiting for transactions. To exit press CTRL+C');
}

main();
