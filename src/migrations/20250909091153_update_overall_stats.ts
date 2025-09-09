import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable("overall_phasmophobia_stats", (table) => {
    table.json("maps").defaultTo("[]");
  });
}


export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable("overall_phasmophobia_stats", (table) => {
    table.dropColumn("maps");
  });
}

