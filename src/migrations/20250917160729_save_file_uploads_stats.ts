import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {
  if (!(await knex.schema.hasTable("upload_stats"))) {
    await knex.schema.createTable("upload_stats", (table) => {
      table.increments("id").primary();
      table.json("data").defaultTo("{}");
      table.timestamps(true, true);
    });
  }
}


export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("upload_stats");
}

