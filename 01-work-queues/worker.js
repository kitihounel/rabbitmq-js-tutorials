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
  channel.prefetch(1);

  console.log(" [*] Waiting for messages in %s. To exit press CTRL+C", queue);

  const handler = (msg) => {
    const str = msg.content.toString();
    const n = str.split('.').length;

    console.log(" [x] Received %s", str);
    setTimeout(() => {
      console.log(" [x] Done");
      channel.ack(msg);
    }, n * 1000);
  };

  channel.consume(queue, handler, {
    // Manual acknowledgment mode, see /docs/confirms for details
    noAck: false
  });
}

main();
