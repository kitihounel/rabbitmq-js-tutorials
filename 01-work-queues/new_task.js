#!/usr/bin/env node

const amqp = require('amqplib');

async function main() {
  const connection = await amqp.connect('amqp://localhost');
  const channel = await connection.createChannel();
  const queue = 'task_queue';

  await channel.assertQueue(queue, {
    durable: true,
    arguments: {
      'x-queue-type': 'quorum'
    }
  });

  for (let i = 0; i < 7; ++i) {
    const msg = i % 2 === 1 ? '.' : '.'.repeat(4); 
    channel.sendToQueue(queue, Buffer.from(msg), {
      persistent: true
    });
    console.log(" [x] Sent '%s'", msg);
  }

  setTimeout(function() {
    connection.close();
    process.exit(0);
  }, 500);
}

main();
