import pg from "pg";
import crypto from "crypto";
import { DATABASE_URL } from "./config.js";

const db = new pg.Pool({ connectionString: DATABASE_URL });
db.on("error", e => console.error(e));
const first = async (sql, params) => (await db.query(sql, params)).rows[0];

export const initDb = () => db.query(`create table if not exists quotes(
  id serial primary key, token text unique not null, customer text not null, title text not null,
  items jsonb not null, tax numeric not null, notes text not null default '',
  status text not null default 'draft', version int not null default 1, updated timestamptz default now())`);

export const listQuotes = async () => (await db.query("select * from quotes order by id desc")).rows;
export const getById = id => first("select * from quotes where id=$1", [id]);
export const getByToken = token => first("select * from quotes where token=$1", [token]);

export const createQuote = q => first(
  "insert into quotes(token,customer,title,items,tax,notes) values($1,$2,$3,$4,$5,$6) returning *",
  [crypto.randomBytes(16).toString("hex"), q.customer, q.title, JSON.stringify(q.items), q.tax, q.notes]);

// Any edit returns the quote to draft. Accepted quotes are locked.
export const updateQuote = (id, q) => first(
  `update quotes set customer=$2,title=$3,items=$4,tax=$5,notes=$6,status='draft',version=version+1,updated=now()
   where id=$1 and status<>'accepted' returning *`,
  [id, q.customer, q.title, JSON.stringify(q.items), q.tax, q.notes]);

export const publishQuote = id => db.query("update quotes set status='pending' where id=$1 and status='draft'", [id]);

// The version check stops a customer answering an outdated copy.
export const answerQuote = (token, answer, version) => db.query(
  "update quotes set status=$1,updated=now() where token=$2 and status='pending' and version=$3",
  [answer, token, version]);
