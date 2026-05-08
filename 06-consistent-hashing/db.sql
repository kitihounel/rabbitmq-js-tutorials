create table transactions (
    id varchar primary key,
    account_id varchar not null,
    amount integer not null check (amount > 0),
    created_at datetime default current_timestamp
);

CREATE INDEX idx_tx_account_id ON transactions (account_id);
