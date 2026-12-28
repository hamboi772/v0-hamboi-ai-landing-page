// Isolated in-memory PostgreSQL via PGlite. No network, Supabase keys, or user data.
// Run from the repo root with @electric-sql/pglite installed in a disposable test environment.
const { PGlite } = require("@electric-sql/pglite")
const fs = require("node:fs")
const path = require("node:path")
const assert = require("node:assert/strict")

const root = path.resolve(__dirname, "../..")
const read = name => fs.readFileSync(path.join(root, "scripts", name), "utf8")
const A = "11111111-1111-4111-8111-111111111111"
const B = "22222222-2222-4222-8222-222222222222"
const tables = [
  { name: "moods", columns: "mood_value,note", values: "3,'synthetic'", update: "note='updated'" },
  { name: "journal_entries", columns: "title,content", values: "'synthetic','test only'", update: "title='updated'" },
  { name: "chat_conversations", columns: "title,messages", values: "'synthetic','[]'::jsonb", update: "title='updated'" },
]
const retired = ["referral_conversions", "reading_progress"]

async function run() {
  const db = new PGlite()
  try {
    // Simulate only Supabase's PostgreSQL roles and JWT subject function.
    // It does not model the hosted auth server or network.
    await db.exec(`
      CREATE ROLE anon NOLOGIN;
      CREATE ROLE authenticated NOLOGIN;
      CREATE SCHEMA auth;
      CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS
      $$ SELECT NULLIF(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      GRANT USAGE ON SCHEMA auth TO anon, authenticated;
      GRANT EXECUTE ON FUNCTION auth.uid() TO anon, authenticated;
    `)
    // Explicitly ordered local legacy baseline, deliberately worst case.
    // Never run these old setup scripts against the hosted project.
    await db.exec(read("002_create_mood_journal_referral_tables.sql"))
    await db.exec(read("003_create_reading_progress_table.sql"))
    await db.exec(read("004_saved_chat_conversations.sql"))
    for (const t of tables) {
      await db.query(`INSERT INTO public.${t.name}(user_id,${t.columns}) VALUES ($1,${t.values}),($2,${t.values})`,[A,B])
    }
    await db.query("INSERT INTO referrals(referrer_id,referral_code) VALUES ($1,'TESTAAAA'),($2,'TESTBBBB')",[A,B])
    await db.query("INSERT INTO referral_conversions(referral_code,referred_user_id) VALUES ('TESTAAAA',$1)",[B])
    await db.query("INSERT INTO reading_progress(user_id,book_id) VALUES ($1,'synthetic-book')",[A])
    // Prove a restrictive policy will survive extra legacy permissive policies.
    for (const name of [...tables.map(t=>t.name),"referrals",...retired]) {
      await db.exec(`GRANT ALL ON public.${name} TO anon, authenticated;
        CREATE POLICY "synthetic extra legacy allow" ON public.${name} FOR ALL TO PUBLIC USING (true) WITH CHECK (true);`)
    }
    const migration = read("005_private_data_access_review.sql")
    await db.exec(migration)
    await db.exec(migration) // idempotence
    const as = async (role, id="") => {
      await db.exec("RESET ROLE")
      await db.exec(`SET ROLE ${role}`)
      await db.query("SELECT set_config('request.jwt.claim.sub',$1,false)",[id])
    }
    const denied = async (statement,args=[]) => {
      try { await db.query(statement,args); assert.fail("Unexpected permission: "+statement) }
      catch(e) { assert.ok(e.code==="42501",String(e)) }
    }
    await as("anon")
    for (const name of [...tables.map(t=>t.name),"referrals",...retired]) await denied(`SELECT * FROM public.${name}`)
    await as("authenticated",A)
    for (const t of tables) {
      const own=(await db.query(`SELECT id,user_id FROM public.${t.name}`)).rows
      assert.equal(own.length,1); assert.equal(own[0].user_id,A)
      assert.equal((await db.query(`SELECT id FROM public.${t.name} WHERE user_id=$1`,[B])).rows.length,0)
      const created=(await db.query(`INSERT INTO public.${t.name}(user_id,${t.columns}) VALUES ($1,${t.values}) RETURNING id`,[A])).rows[0]
      assert.ok(created.id)
      await denied(`INSERT INTO public.${t.name}(user_id,${t.columns}) VALUES ($1,${t.values})`,[B])
      await denied(`UPDATE public.${t.name} SET user_id=$1 WHERE id=$2`,[B,created.id])
      assert.equal((await db.query(`UPDATE public.${t.name} SET ${t.update} WHERE user_id=$1 RETURNING id`,[B])).rows.length,0)
      assert.equal((await db.query(`DELETE FROM public.${t.name} WHERE user_id=$1 RETURNING id`,[B])).rows.length,0)
      assert.equal((await db.query(`UPDATE public.${t.name} SET ${t.update} WHERE id=$1 RETURNING id`,[created.id])).rows.length,1)
      assert.equal((await db.query(`DELETE FROM public.${t.name} WHERE id=$1 RETURNING id`,[created.id])).rows.length,1)
      console.log("PASS:",t.name,"owner CRUD; cross-account read/write/reassignment denied")
    }
    const refs=(await db.query("SELECT referrer_id,referral_code FROM referrals")).rows
    assert.deepEqual(refs,[{referrer_id:A,referral_code:"TESTAAAA"}])
    await denied("INSERT INTO referrals(referrer_id,referral_code) VALUES ($1,'TESTCCCC')",[A])
    for (const name of retired) await denied(`SELECT * FROM public.${name}`)
    await as("authenticated",B)
    for(const t of tables) assert.deepEqual((await db.query(`SELECT user_id FROM public.${t.name}`)).rows,[{user_id:B}])
    assert.deepEqual((await db.query("SELECT referrer_id FROM referrals")).rows,[{referrer_id:B}])

    // Even if a future accidental grant is made, restrictive gates still deny legacy
    // direct reads and writes, and an anonymous subject sees zero private rows.
    await db.exec("RESET ROLE")
    await db.exec("GRANT ALL ON referrals,referral_conversions,reading_progress TO authenticated; GRANT SELECT ON moods,journal_entries,chat_conversations,referrals TO anon")
    await as("authenticated",A)
    for(const name of retired) assert.equal((await db.query(`SELECT * FROM public.${name}`)).rows.length,0)
    await denied("INSERT INTO reading_progress(user_id,book_id) VALUES ($1,'legacy-test')",[A])
    await denied("INSERT INTO referral_conversions(referral_code,referred_user_id) VALUES ('TESTAAAA',$1)",[A])
    await denied("INSERT INTO referrals(referrer_id,referral_code) VALUES ($1,'TESTCCCC')",[A])
    assert.equal((await db.query("UPDATE referrals SET referred_count=999 RETURNING id")).rows.length,0)
    await as("anon")
    for(const name of [...tables.map(t=>t.name),"referrals"]) assert.equal((await db.query(`SELECT * FROM public.${name}`)).rows.length,0)
    await db.exec("RESET ROLE")
    assert.equal((await db.query("SELECT count(*)::int AS n FROM reading_progress")).rows[0].n,1)
    assert.equal((await db.query("SELECT count(*)::int AS n FROM referral_conversions")).rows[0].n,1)
    console.log("PASS: anonymous and other-account access denied, own historical referral reads only, legacy records preserved, migration idempotent")
  } finally {
    await db.close()
  }
}
run().catch(error=>{console.error(error);process.exitCode=1})
