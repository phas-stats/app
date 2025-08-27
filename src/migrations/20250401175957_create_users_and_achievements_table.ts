import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  if (!(await knex.schema.hasTable("users"))) {
    await knex.schema.createTable("users", (table) => {
      table.bigInteger("steam_id").primary();
      table.string("persona_name").notNullable();
      table.integer("community_visibility_state").notNullable();
      table.string("profile_url").notNullable();
      table.string("avatar_full").notNullable();
      table.string("country_code").nullable();
      table.string("state_code").nullable();
      table.integer("city_id").nullable();
      table.timestamp("time_created").nullable();
      table.timestamps(true, true);
    });
  }

  if (!(await knex.schema.hasTable("games"))) {
    await knex.schema.createTable("games", (table) => {
      table.bigInteger("app_id").primary();
      table.string("name").notNullable();
      table.timestamps(true, true);
    });
  }

  if (!(await knex.schema.hasTable("user_game"))) {
    await knex.schema.createTable("user_game", (table) => {
      table.bigInteger("app_id").notNullable();
      table.bigInteger("steam_id").notNullable();
      table.primary(["app_id", "steam_id"]);
      table
        .foreign("steam_id")
        .references("steam_id")
        .inTable("users")
        .onDelete("CASCADE");
      table
        .foreign("app_id")
        .references("app_id")
        .inTable("games")
        .onDelete("CASCADE");

      table.float("playtime_hours").defaultTo(0);
      table.timestamp("last_played").nullable();
      table.timestamps(true, true);
    });
  }

  if (!(await knex.schema.hasTable("game_achievement"))) {
    await knex.schema.createTable("game_achievement", (table) => {
      table.increments("id").primary();
      table.bigInteger("app_id").notNullable();
      table
        .foreign("app_id")
        .references("app_id")
        .inTable("games")
        .onDelete("CASCADE");
      table.string("name").notNullable();
      table.unique(["app_id", "name"]);

      table.boolean("hidden").defaultTo(false);
      table.string("icon").notNullable();
      table.string("icon_gray").notNullable();

      table.string("display_name_en").notNullable();
      table.string("description_en").nullable();
      table.string("display_name_ru").notNullable();
      table.string("description_ru").nullable();
      table.string("display_name_de").notNullable();
      table.string("description_de").nullable();

      table.float("global_percentage").defaultTo(0);

      table.timestamps(true, true);
    });
  }

  if (!(await knex.schema.hasTable("phasmophobia_stats"))) {
    await knex.schema.createTable("phasmophobia_stats", (table) => {
      table.increments("id").primary();
      table.bigInteger("steam_id").notNullable();
      table
        .foreign("steam_id")
        .references("steam_id")
        .inTable("users")
        .onDelete("CASCADE");
      table.json("data").defaultTo([]);
      table.timestamps(true, true);
      table.unique(["steam_id"]);
    });
  }

  if (!(await knex.schema.hasTable("user_game_achievement"))) {
    await knex.schema.createTable("user_game_achievement", (table) => {
      table.bigIncrements("id").primary();

      table.bigInteger("app_id").notNullable();
      table.bigInteger("steam_id").notNullable();

      table
        .foreign(["app_id", "steam_id"])
        .references(["app_id", "steam_id"])
        .inTable("user_game")
        .onDelete("CASCADE");

      table.string("achievement_name").notNullable();
      table.boolean("completed").defaultTo(false);
      table.timestamp("unlocked_at").nullable();
      table.integer("hours_since_unlock").nullable();
      table.string("formatted_date").nullable();

      table.unique(["app_id", "steam_id", "achievement_name"]);
    });
  }

  if (!(await knex.schema.hasTable("overall_phasmophobia_stats"))) {
    await knex.schema.createTable("overall_phasmophobia_stats", (table) => {
      table.increments("id").primary();
      table.bigInteger("money_earned").defaultTo(0);
      table.bigInteger("money_spent").defaultTo(0);
      table.bigInteger("ghosts_identified").defaultTo(0);
      table.bigInteger("ghosts_misidentified").defaultTo(0);
      table.bigInteger("deaths").defaultTo(0);
      table.json("ghosts").defaultTo("[]");
      table.json("ghosts_kills").defaultTo("[]");
      table.json("cursed_items").defaultTo("[]");
      table.json("bones").defaultTo("[]");
      table.json("monkey_paw_wishes").defaultTo("[]");
      table.json("tarot_cards").defaultTo("[]");
      table.integer("times_revived").defaultTo(0);
      table.integer("items_bought").defaultTo(0);
      table.integer("items_lost").defaultTo(0);
      table.timestamps(true, true);
    });
  }
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("overall_phasmophobia_stats");
  await knex.schema.dropTableIfExists("phasmophobia_stats");
  await knex.schema.dropTableIfExists("user_game_achievement");
  await knex.schema.dropTableIfExists("game_achievement");
  await knex.schema.dropTableIfExists("user_game");
  await knex.schema.dropTableIfExists("games");
  await knex.schema.dropTableIfExists("users");
}
