#!/usr/bin/env node

const crypto = require('node:crypto');
const timers = require('node:timers/promises');
const amqp = require('amqplib');
const { faker } = require('@faker-js/faker');

const BANK_COUNT = 77;
const ACCOUNT_COUNT = 5_000;
const TRANSACTION_COUNT = 10_000;

const banks = [];
const accounts = [];

for (let i = 0; i < BANK_COUNT; ++i) {
  banks.push({
    id: crypto.randomUUID(),
    name: faker.company.name(),
  });
}

for (let i = 0; i < ACCOUNT_COUNT; ++i) {
  const bankIndex = crypto.randomInt(2 ** 31 - 1) % BANK_COUNT;
  const bank = banks.at(bankIndex);

  accounts.push({
    id: crypto.randomUUID(),
    bank,
  });
} 

async function main() {
  const connection = await amqp.connect('amqp://localhost');
  const channel = await connection.createChannel();

  const exchange = 'transactions';

  await channel.assertExchange(exchange, 'x-consistent-hash', {
    durable: false
  });

  const selectedAccounts = new Set();
  const selectedBanks = new Set();

  for (let i = 0; i < TRANSACTION_COUNT; ++i) {
    const j = crypto.randomInt(0, ACCOUNT_COUNT);
    const account = accounts.at(j);
    const tx = {
      id: crypto.randomUUID(),
      account,
    };

    selectedAccounts.add(account.id);
    selectedBanks.add(account.bank.id);

    const routingKey = tx.account.bank.id;

    channel.publish(exchange, routingKey, Buffer.from(JSON.stringify(tx)));

    console.log('  [p:%d] Published transaction for account %s to exchange', i + 1, account.id);

    await timers.setTimeout(5);
  }

  setTimeout(function() {
    console.log('  [p] Accounts selected: %d', selectedAccounts.size);
    connection.close();
    process.exit(0);
  }, 1000);
}

main();
