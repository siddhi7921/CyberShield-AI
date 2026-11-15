import { pgTable, serial, text } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: text('name'),
});

export const incidents = pgTable('incidents', {
  id: serial('id').primaryKey(),
  description: text('description'),
});
