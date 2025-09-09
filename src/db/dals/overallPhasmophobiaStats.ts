import { Pool } from "pg";
import {
  OverallPhasmophobiaStats,
  OverallPhasmophobiaStatsData,
} from "../../interfaces/overallPhasmophobiaStats";
import logger from "../../utils/logger";
import { AppError, HttpCode } from "../../types";

export const OverallPhasmophobiaStatsDAL = (pool: Pool) => ({
  async upsert(
    stats: OverallPhasmophobiaStatsData
  ): Promise<OverallPhasmophobiaStats> {
    const currentStats = await this.get();

    if (!currentStats) {
      throw new AppError("Overall stats not found", HttpCode.NOT_FOUND);
    }

    const mergeJsonObjects = (
      current: Record<string, any>,
      newData: Record<string, any>
    ) => {
      const merged = { ...current };
      
      if (newData) {
        Object.entries(newData).forEach(([key, value]) => {
          // Convert both values to numbers and handle NaN/undefined
          const currentValue = Number(merged[key]) || 0;
          const newValue = Number(value) || 0;
          
          merged[key] = currentValue + newValue;
        });
      }
      
      return merged;
    };

    // Merge the new stats with existing stats
    const mergedStats = {
      moneyEarned: (currentStats.moneyEarned || 0) + (stats.moneyEarned || 0),
      moneySpent: (currentStats.moneySpent || 0) + (stats.moneySpent || 0),
      ghostsIdentified:
        (currentStats.ghostsIdentified || 0) + (stats.ghostsIdentified || 0),
      ghostsMisidentified:
        (currentStats.ghostsMisidentified || 0) +
        (stats.ghostsMisidentified || 0),
      deaths: (currentStats.deaths || 0) + (stats.deaths || 0),
      ghosts: mergeJsonObjects(currentStats.ghosts, stats.ghosts),
      ghostsKills: mergeJsonObjects(
        currentStats.ghostsKills,
        stats.ghostsKills
      ),
      cursedItems: mergeJsonObjects(
        currentStats.cursedItems,
        stats.cursedItems
      ),
      bones: mergeJsonObjects(currentStats.bones, stats.bones),
      monkeyPawWishes: mergeJsonObjects(
        currentStats.monkeyPawWishes,
        stats.monkeyPawWishes
      ),
      tarotCards: mergeJsonObjects(currentStats.tarotCards, stats.tarotCards),
      timesRevived:
        (currentStats.timesRevived || 0) + (stats.timesRevived || 0),
      itemsBought: (currentStats.itemsBought || 0) + (stats.itemsBought || 0),
      itemsLost: (currentStats.itemsLost || 0) + (stats.itemsLost || 0),
      maps: mergeJsonObjects(currentStats.maps, stats.maps),
    };

    // Sanitize NaN values
    const sanitizedStats = {
      moneyEarned: isNaN(mergedStats.moneyEarned) ? 0 : mergedStats.moneyEarned,
      moneySpent: isNaN(mergedStats.moneySpent) ? 0 : mergedStats.moneySpent,
      ghostsIdentified: isNaN(mergedStats.ghostsIdentified)
        ? 0
        : mergedStats.ghostsIdentified,
      ghostsMisidentified: isNaN(mergedStats.ghostsMisidentified)
        ? 0
        : mergedStats.ghostsMisidentified,
      deaths: isNaN(mergedStats.deaths) ? 0 : mergedStats.deaths,
      ghosts: mergedStats.ghosts,
      ghostsKills: mergedStats.ghostsKills,
      cursedItems: mergedStats.cursedItems,
      bones: mergedStats.bones,
      monkeyPawWishes: mergedStats.monkeyPawWishes,
      tarotCards: mergedStats.tarotCards,
      timesRevived: isNaN(mergedStats.timesRevived)
        ? 0
        : mergedStats.timesRevived,
      itemsBought: isNaN(mergedStats.itemsBought) ? 0 : mergedStats.itemsBought,
      itemsLost: isNaN(mergedStats.itemsLost) ? 0 : mergedStats.itemsLost,
      maps: mergedStats.maps,
    };

    // Update the database using the ID from currentStats
    const q = `
        UPDATE overall_phasmophobia_stats SET
          money_earned = $1,
          money_spent = $2,
          ghosts_identified = $3,
          ghosts_misidentified = $4,
          deaths = $5,
          ghosts = $6,
          ghosts_kills = $7,
          cursed_items = $8,
          bones = $9,
          monkey_paw_wishes = $10,
          tarot_cards = $11,
          times_revived = $12,
          items_bought = $13,
          items_lost = $14,
          maps = $15,
          updated_at = NOW()
        WHERE id = $16
        RETURNING *
      `;

    const result = await pool.query(q, [
      sanitizedStats.moneyEarned,
      sanitizedStats.moneySpent,
      sanitizedStats.ghostsIdentified,
      sanitizedStats.ghostsMisidentified,
      sanitizedStats.deaths,
      JSON.stringify(sanitizedStats.ghosts),
      JSON.stringify(sanitizedStats.ghostsKills),
      JSON.stringify(sanitizedStats.cursedItems),
      JSON.stringify(sanitizedStats.bones),
      JSON.stringify(sanitizedStats.monkeyPawWishes),
      JSON.stringify(sanitizedStats.tarotCards),
      sanitizedStats.timesRevived,
      sanitizedStats.itemsBought,
      sanitizedStats.itemsLost,
      JSON.stringify(sanitizedStats.maps),
      currentStats.id,
    ]);

    const dbStats = result.rows[0];

    return {
      id: dbStats.id,
      moneyEarned: parseInt(dbStats.money_earned),
      moneySpent: parseInt(dbStats.money_spent),
      ghostsIdentified: parseInt(dbStats.ghosts_identified),
      ghostsMisidentified: parseInt(dbStats.ghosts_misidentified),
      deaths: parseInt(dbStats.deaths),
      ghosts: typeof dbStats.ghosts === 'string' ? JSON.parse(dbStats.ghosts) : dbStats.ghosts,
      ghostsKills: typeof dbStats.ghosts_kills === 'string' ? JSON.parse(dbStats.ghosts_kills) : dbStats.ghosts_kills,
      cursedItems: typeof dbStats.cursed_items === 'string' ? JSON.parse(dbStats.cursed_items) : dbStats.cursed_items,
      bones: typeof dbStats.bones === 'string' ? JSON.parse(dbStats.bones) : dbStats.bones,
      monkeyPawWishes: typeof dbStats.monkey_paw_wishes === 'string' ? JSON.parse(dbStats.monkey_paw_wishes) : dbStats.monkey_paw_wishes,
      tarotCards: typeof dbStats.tarot_cards === 'string' ? JSON.parse(dbStats.tarot_cards) : dbStats.tarot_cards,
      timesRevived: parseInt(dbStats.times_revived),
      itemsBought: parseInt(dbStats.items_bought),
      itemsLost: parseInt(dbStats.items_lost),
      maps: typeof dbStats.maps === 'string' ? JSON.parse(dbStats.maps) : dbStats.maps,
      createdAt: dbStats.created_at || null,
      updatedAt: dbStats.updated_at || null,
    };
  },

  async get(): Promise<OverallPhasmophobiaStats | null> {
    const q = `
        SELECT 
          id,
          money_earned as "moneyEarned",
          money_spent as "moneySpent",
          ghosts_identified as "ghostsIdentified",
          ghosts_misidentified as "ghostsMisidentified",
          deaths,
          ghosts,
          ghosts_kills as "ghostsKills",
          cursed_items as "cursedItems",
          bones,
          monkey_paw_wishes as "monkeyPawWishes",
          tarot_cards as "tarotCards",
          times_revived as "timesRevived",
          items_bought as "itemsBought",
          items_lost as "itemsLost",
          maps,
          created_at as "createdAt",
          updated_at as "updatedAt"
        FROM overall_phasmophobia_stats
        LIMIT 1;
      `;
    const result = await pool.query(q);

    if (result.rows.length === 0) {
      logger.crit("Overall phasmophobia stats not found");
      return null;
    }

    const row = result.rows[0];
    return {
      id: row.id,
      moneyEarned: parseInt(row.moneyEarned),
      moneySpent: parseInt(row.moneySpent),
      ghostsIdentified: parseInt(row.ghostsIdentified),
      ghostsMisidentified: parseInt(row.ghostsMisidentified),
      deaths: parseInt(row.deaths),
      ghosts: row.ghosts,
      ghostsKills: row.ghostsKills,
      cursedItems: row.cursedItems,
      bones: row.bones,
      monkeyPawWishes: row.monkeyPawWishes,
      tarotCards: row.tarotCards,
      timesRevived: parseInt(row.timesRevived),
      itemsBought: parseInt(row.itemsBought),
      itemsLost: parseInt(row.itemsLost),
      maps: row.maps,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  },
});
